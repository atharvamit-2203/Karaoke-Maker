from fastapi import FastAPI, UploadFile, File, HTTPException, Form, BackgroundTasks, Request, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from typing import Optional, Dict, Any, List, Tuple
import os
import shutil
import uuid
import subprocess
import sys
from pathlib import Path
import yt_dlp
from pydantic import BaseModel, HttpUrl, Field
import json
import asyncio
import aiohttp
from concurrent.futures import ProcessPoolExecutor
import logging
import time
import re
from urllib.parse import quote
from ai_services import ai_service
import whisper
import torch

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Check if CUDA is available for faster processing
def get_device():
    """Get the best available device for Demucs processing."""
    return 'cuda' if torch.cuda.is_available() else 'cpu'

# Global task storage for async processing
tasks: Dict[str, Dict[str, Any]] = {}

app = FastAPI(
    title="Karaoke Maker API",
    version="1.0.0",
    description="API for processing audio files and YouTube links into karaoke tracks"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure upload and output directories exist
UPLOAD_DIR = "uploads"
OUTPUT_DIR = "output"
Path(UPLOAD_DIR).mkdir(exist_ok=True)
Path(OUTPUT_DIR).mkdir(exist_ok=True)

# Mount static files for serving processed files
app.mount("/output", StaticFiles(directory=OUTPUT_DIR), name="output")

# Lyrics providers
LYRICS_PROVIDERS = [
    "https://api.lyrics.ovh/v1/{artist}/{title}",
    "https://api.lyrics.ovh/suggest/{artist}/{title}",
    "https://api.vagalume.com.br/search.php?art={artist}&mus={title}",
]

# Language detection patterns
LANGUAGE_PATTERNS = {
    'hindi': r'[\u0900-\u097F]',
    'english': r'[a-zA-Z]',
    'spanish': r'[áéíóúÁÉÍÓÚñÑ]',
    'french': r'[àâäôéèëêïîçùûüÿæœÀÂÄÔÉÈËÊÏÎŸÇÙÛÜÆŒ]',
    'german': r'[äöüßÄÖÜ]',
    'russian': r'[\u0400-\u04FF]',
    'japanese': r'[\u3040-\u30FF\uFF00-\uFFEF]',
    'korean': r'[\uAC00-\uD7AF]',
    'chinese': r'[\u4e00-\u9FFF]',
}

# Process pool removed - using asyncio instead

# Note: We're working without FFmpeg. The system will use native audio formats
# and alternative processing methods that don't require FFmpeg.

# Whisper model (loaded once and reused)
whisper_model = None

def get_whisper_model():
    """Get or load Whisper model (singleton pattern)."""
    global whisper_model
    if whisper_model is None:
        try:
            whisper_model = whisper.load_model("tiny")  # tiny model is 4x faster than base
            logger.info("Whisper model loaded successfully")
        except Exception as e:
            logger.error(f"Error loading Whisper model: {e}")
            return None
    return whisper_model

# Clean up old files (older than 24 hours)
async def cleanup_old_files():
    while True:
        try:
            now = time.time()
            for filename in os.listdir(UPLOAD_DIR):
                file_path = os.path.join(UPLOAD_DIR, filename)
                if os.path.isfile(file_path):
                    try:
                        # Delete files older than 24 hours, or temp files older than 1 hour
                        file_age = now - os.path.getmtime(file_path)
                        if '_temp' in filename and file_age > 3600:  # 1 hour for temp files
                            os.remove(file_path)
                        elif file_age > 86400:  # 24 hours for regular files
                            os.remove(file_path)
                    except (PermissionError, OSError):
                        # File might be locked, skip for now
                        pass
                    except Exception as e:
                        logger.debug(f"Error deleting file {filename}: {e}")
            for filename in os.listdir(OUTPUT_DIR):
                file_path = os.path.join(OUTPUT_DIR, filename)
                if os.path.isfile(file_path) and (now - os.path.getmtime(file_path)) > 86400:  # 24 hours
                    os.remove(file_path)
        except Exception as e:
            logger.error(f"Error cleaning up files: {e}")
        await asyncio.sleep(3600)  # Run every hour

class YouTubeURL(BaseModel):
    url: str
    artist: Optional[str] = None
    title: Optional[str] = None

class LyricsRequest(BaseModel):
    artist: str
    title: str
    duration: Optional[int] = None
    style: Optional[str] = None
    language: Optional[str] = "english"

class AILyricsRequest(BaseModel):
    prompt: str
    style: Optional[str] = None
    language: Optional[str] = "english"

class AITranslateRequest(BaseModel):
    lyrics: str
    target_language: str

class AIImproveRequest(BaseModel):
    lyrics: str
    style: Optional[str] = None

class LyricsResponse(BaseModel):
    lyrics: str
    synced: bool
    language: str
    source: str
    timestamps: Optional[List[Tuple[float, str]]] = None

class TaskStatus(BaseModel):
    task_id: str
    status: str
    progress: float
    download_url: Optional[str] = None
    lyrics: Optional[LyricsResponse] = None
    error: Optional[str] = None

async def get_audio_duration(file_path: str) -> float:
    """Get audio file duration in seconds."""
    try:
        from pydub import AudioSegment
        audio = AudioSegment.from_file(file_path)
        return len(audio) / 1000.0  # Convert milliseconds to seconds
    except Exception as e:
        logger.warning(f"Could not get audio duration: {e}")
        return 180.0  # Default to 3 minutes

async def process_audio_task(task_id: str, input_path: str, file_id: str, artist: Optional[str] = None, title: Optional[str] = None):
    try:
        tasks[task_id] = {"status": "processing", "progress": 0.1, "file_id": file_id}
        
        logger.info(f"\n{'='*60}")
        logger.info(f"🎵 STARTING KARAOKE PROCESSING")
        logger.info(f"{'='*60}\n")
        
        # Convert to WAV for processing
        output_path = os.path.join(OUTPUT_DIR, f"{file_id}.wav")
        
        # Update progress
        tasks[task_id]["progress"] = 0.2
        
        # Get audio duration
        duration = await get_audio_duration(input_path)
        logger.info(f"⏱️  Audio duration: {duration:.2f} seconds")
        
        # Try to get lyrics if artist and title are provided
        lyrics_data = None
        if artist and title:
            try:
                async with aiohttp.ClientSession() as session:
                    lyrics_data = await fetch_lyrics(artist, title, session)
                    if lyrics_data:
                        # If we have LRC format, parse it
                        if '[00:' in lyrics_data['lyrics']:
                            lyrics_data['timestamps'] = parse_lrc(lyrics_data['lyrics'])
                            lyrics_data['synced'] = True
                        tasks[task_id]['lyrics'] = lyrics_data
                        tasks[task_id]["progress"] = 0.5
            except Exception as e:
                logger.warning(f"Could not fetch lyrics from external source: {str(e)}")
        
        # If no lyrics found, extract from audio using AI
        if not lyrics_data:
            try:
                tasks[task_id]["progress"] = 0.4
                logger.info("🎶 STEP 2/5: Extracting lyrics from audio using Whisper AI...")
                
                # Use Whisper for transcription (works with any language)
                try:
                    # Whisper can handle many formats directly without FFmpeg conversion
                    # It uses librosa/soundfile internally which supports many formats
                    audio_path_for_whisper = input_path
                    file_ext = os.path.splitext(input_path)[1].lower()

                    # Whisper supports: mp3, m4a, wav, flac, ogg, and more through librosa
                    # Only try conversion if absolutely necessary and if we have the tools
                    if file_ext not in ['.wav', '.mp3', '.m4a', '.flac', '.ogg']:
                        # Try to convert using pydub with available backends (might work without ffmpeg)
                        try:
                            from pydub import AudioSegment
                            # Try to load and convert - pydub will use available backends
                            temp_wav = os.path.join(UPLOAD_DIR, f"{file_id}_temp.wav")
                            audio = AudioSegment.from_file(input_path)
                            # Export to WAV - this might work with other backends
                            audio.export(temp_wav, format="wav")
                            if os.path.exists(temp_wav):
                                audio_path_for_whisper = temp_wav
                                logger.info(f"Converted audio to WAV: {temp_wav}")
                        except Exception as conv_error:
                            logger.warning(f"Could not convert audio, trying Whisper with original format: {conv_error}")
                            # Continue with original file - Whisper might handle it

                    model = get_whisper_model()
                    if not model:
                        raise Exception("Whisper model not available. Please install: pip install openai-whisper")

                    # Transcribe - try auto-detection first for better accuracy
                    logger.info("Transcribing audio with Whisper...")
                    result = model.transcribe(
                        audio_path_for_whisper, 
                        language=None,  # Auto-detect first
                        task='transcribe',
                        fp16=False,
                        initial_prompt="This is a song with lyrics in the original language. Transcribe exactly as spoken."  # Guide Whisper
                    )

                    # Clean up temp file if created
                    if audio_path_for_whisper != input_path and os.path.exists(audio_path_for_whisper):
                        try:
                            os.remove(audio_path_for_whisper)
                        except:
                            pass

                    transcription = result["text"].strip()
                    detected_language = result.get("language", "auto")

                    logger.info(f"✓ Transcription complete! Language: {detected_language}")
                    logger.info(f"✓ Transcribed text length: {len(transcription)} characters")
                    logger.info(f"✓ First 100 chars: {transcription[:100]}")

                    tasks[task_id]["progress"] = 0.6

                    # Use AI to clean up and improve the transcription
                    logger.info("🤖 STEP 3/5: Using AI to clean up and format lyrics...")
                    try:
                        # Use AI to format the transcription into proper lyrics
                        system_prompt = (
                            f"You are a lyrics formatting expert. Clean up and format this transcribed text into proper song lyrics. "
                            f"The detected language is {detected_language}. "
                            "Remove filler words, repetitions, and noise. Format into clear lines and verses. "
                            "Keep the original meaning and words as much as possible. "
                            "Return only the cleaned lyrics, no explanations."
                        )

                        cleaned_lyrics = await ai_service.improve_lyrics(transcription, style=f"{detected_language} song lyrics")
                        if cleaned_lyrics:
                            transcription = cleaned_lyrics
                            logger.info("AI lyrics cleanup successful")
                        else:
                            logger.warning("AI lyrics cleanup failed, using raw transcription")
                    except Exception as ai_error:
                        logger.warning(f"AI lyrics cleanup failed: {ai_error}, using raw transcription")

                    # Use AI for better timestamp synchronization
                    logger.info("⏱️ STEP 4/5: Creating timestamps for lyrics sync...")
                    try:
                        ai_timestamps = await ai_service.sync_lyrics_with_timestamps(transcription, duration, detected_language)
                        if ai_timestamps and len(ai_timestamps) > 0:
                            timestamps = ai_timestamps
                            logger.info(f"AI timestamp synchronization successful: {len(timestamps)} lines")
                        else:
                            # Fallback to simple timestamps
                            logger.warning("AI timestamp sync failed, using simple timestamps")
                            lines = [line.strip() for line in transcription.split('\n') if line.strip()]
                            time_per_line = duration / len(lines) if lines else 3.0
                            timestamps = [(i * time_per_line, line) for i, line in enumerate(lines)]
                    except Exception as sync_error:
                        logger.warning(f"AI timestamp sync failed: {sync_error}, using simple timestamps")
                        lines = [line.strip() for line in transcription.split('\n') if line.strip()]
                        time_per_line = duration / len(lines) if lines else 3.0
                        timestamps = [(i * time_per_line, line) for i, line in enumerate(lines)]

                    tasks[task_id]["progress"] = 0.8

                    if timestamps:
                        lyrics_data = {
                            'lyrics': transcription,
                            'synced': True,
                            'timestamps': timestamps,
                            'language': detected_language,
                            'source': 'ai_enhanced_transcription'
                        }
                    else:
                        lyrics_data = {
                            'lyrics': transcription,
                            'synced': False,
                            'language': detected_language,
                            'source': 'ai_enhanced_transcription'
                        }

                    tasks[task_id]['lyrics'] = lyrics_data
                    
                except Exception as e:
                    logger.error(f"Whisper transcription error: {str(e)}")
                    # Try AI service transcription as fallback
                    lyrics_data = await ai_service.extract_lyrics_from_audio(input_path, duration)
                    if lyrics_data:
                        tasks[task_id]['lyrics'] = lyrics_data
                
            except Exception as e:
                logger.error(f"Error extracting lyrics from audio: {str(e)}")
        
        # Process audio with Demucs to remove vocals
        tasks[task_id]["progress"] = 0.9
        
        try:
            logger.info(f"🎵 STEP 5/5: Removing vocals using Demucs for karaoke...")
            logger.info(f"Input file: {input_path}")
            
            try:
                # Create temporary output directory for Demucs
                demucs_output_dir = os.path.join(UPLOAD_DIR, f"demucs_{file_id}")
                os.makedirs(demucs_output_dir, exist_ok=True)
                logger.info(f"Demucs output dir: {demucs_output_dir}")
                
                # Get device (CPU or CUDA)
                device = get_device()
                logger.info(f"Using device: {device}")
                
                # Run Demucs via command line using the correct Python executable
                # --two-stems vocals: Only separate vocals from everything else (faster)
                # -n htdemucs: Default model (good quality, stable)
                # --mp3 and --mp3-bitrate: Output as MP3 to avoid torchcodec issues
                cmd = [
                    sys.executable, "-m", "demucs",
                    "--two-stems", "vocals",  # Separate into vocals and no_vocals
                    "-o", demucs_output_dir,
                    "-n", "htdemucs",  # Default model with good quality and reliability
                    "--mp3",  # Output as MP3 to avoid torchcodec dependency issues
                    "--mp3-bitrate", "320",  # High quality MP3 (320kbps)
                    "--device", device,
                    input_path
                ]
                
                logger.info(f"🎵 Starting Demucs vocal removal...")
                logger.info(f"Running Demucs with: {sys.executable}")
                logger.info(f"Command: {' '.join(cmd)}")
                result = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
                
                logger.info(f"🎵 Demucs processing complete")

                logger.info(f"Demucs stdout: {result.stdout}")
                if result.stderr:
                    logger.warning(f"Demucs stderr: {result.stderr}")

                if result.returncode == 0:
                    logger.info("✓ Demucs separation complete")

                    # Find the no_vocals file (instrumental track)
                    # Demucs outputs to: output_dir/model_name/filename/no_vocals.{mp3|wav}
                    base_name = os.path.splitext(os.path.basename(input_path))[0]

                    # Try both htdemucs and mdx_extra paths, and both MP3 and WAV extensions
                    possible_models = ["htdemucs", "mdx_extra"]
                    possible_extensions = [".mp3", ".wav"]
                    no_vocals_path = None

                    for model in possible_models:
                        for ext in possible_extensions:
                            test_path = os.path.join(demucs_output_dir, model, base_name, f"no_vocals{ext}")
                            if os.path.exists(test_path):
                                no_vocals_path = test_path
                                logger.info(f"Found karaoke track using model '{model}' with format '{ext}' at: {no_vocals_path}")
                                break
                        if no_vocals_path:
                            break

                    if no_vocals_path:
                        # If it's MP3, convert to WAV using FFmpeg
                        if no_vocals_path.endswith('.mp3'):
                            logger.info("Converting MP3 karaoke track to WAV using FFmpeg...")
                            try:
                                ffmpeg_cmd = [
                                    "ffmpeg", "-i", no_vocals_path,
                                    "-ar", "44100",  # Sample rate
                                    "-ac", "2",      # Stereo
                                    "-y",            # Overwrite
                                    output_path
                                ]
                                ffmpeg_result = subprocess.run(ffmpeg_cmd, capture_output=True, text=True, timeout=60)
                                if ffmpeg_result.returncode == 0:
                                    logger.info(f"✓ MP3 to WAV conversion successful!")
                                else:
                                    logger.error(f"FFmpeg conversion failed: {ffmpeg_result.stderr}")
                                    shutil.copy(input_path, output_path)
                            except Exception as conv_error:
                                logger.error(f"Error converting MP3 to WAV: {conv_error}")
                                shutil.copy(input_path, output_path)
                        else:
                            # Copy the WAV file directly
                            shutil.copy2(no_vocals_path, output_path)
                        
                        logger.info(f"✓ Vocal removal successful! Karaoke track saved: {output_path}")
                        logger.info(f"Original size: {os.path.getsize(input_path)} bytes")
                        logger.info(f"Karaoke size: {os.path.getsize(output_path)} bytes")

                        # Clean up Demucs temporary files
                        try:
                            shutil.rmtree(demucs_output_dir)
                            logger.info("Cleaned up Demucs temp files")
                        except Exception as cleanup_error:
                            logger.warning(f"Could not clean up Demucs temp dir: {cleanup_error}")
                    else:
                        logger.error(f"✗ Karaoke track not found in any expected location")
                        # List directory for debugging
                        for model in possible_models:
                            demucs_base = os.path.join(demucs_output_dir, model, base_name)
                            if os.path.exists(demucs_base):
                                logger.info(f"Model '{model}' directory contents: {os.listdir(demucs_base)}")
                        logger.warning("Using original audio without vocal removal")
                        shutil.copy(input_path, output_path)
                else:
                    logger.error(f"✗ Demucs failed with code {result.returncode}")
                    logger.error(f"Error: {result.stderr}")
                    logger.warning("Using original audio without vocal removal")
                    shutil.copy(input_path, output_path)
                    
            except subprocess.TimeoutExpired:
                logger.error("✗ Demucs processing timed out (>5 minutes)")
                logger.warning("Using original audio without vocal removal")
                shutil.copy(input_path, output_path)
            except Exception as demucs_error:
                logger.error(f"✗ Demucs error: {str(demucs_error)}")
                import traceback
                logger.error(traceback.format_exc())
                logger.warning("Using original audio without vocal removal")
                shutil.copy(input_path, output_path)
                
        except Exception as processing_error:
            logger.error(f"✗ Audio processing failed: {processing_error}")
            import traceback
            logger.error(traceback.format_exc())
            # Fallback to original audio
            logger.warning("Falling back to original audio")
            shutil.copy(input_path, output_path)
        
        # Update task status
        tasks[task_id].update({
            "status": "completed",
            "progress": 1.0,
            "download_url": f"/output/{file_id}.wav",
            "lyrics": lyrics_data
        })
        
        logger.info(f"\n{'='*60}")
        logger.info(f"✅ KARAOKE PROCESSING COMPLETE!")
        logger.info(f"{'='*60}\n")
        
    except Exception as e:
        logger.error(f"Error processing audio: {str(e)}")
        tasks[task_id].update({
            "status": "error",
            "error": str(e)
        })

async def detect_language(text: str) -> str:
    """Detect the language of the given text."""
    for lang, pattern in LANGUAGE_PATTERNS.items():
        if re.search(pattern, text):
            return lang
    return 'english'  # Default to English if no match found

async def fetch_lyrics(artist: str, title: str, session: aiohttp.ClientSession) -> Optional[Dict]:
    """Fetch lyrics from multiple sources."""
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
    
    # Try different providers
    for provider in LYRICS_PROVIDERS:
        try:
            url = provider.format(artist=quote(artist), title=quote(title))
            async with session.get(url, headers=headers, timeout=10) as response:
                if response.status == 200:
                    data = await response.json()
                    
                    # Parse response based on provider
                    if 'lyrics' in data:  # lyrics.ovh format
                        lyrics = data['lyrics']
                        return {
                            'lyrics': lyrics,
                            'synced': False,
                            'language': await detect_language(lyrics),
                            'source': 'lyrics.ovh'
                        }
                    elif 'hits' in data and data['hits']:  # lyrics.ovh suggest format
                        hit = data['hits'][0]
                        if 'lyrics' in hit:
                            return {
                                'lyrics': hit['lyrics'],
                                'synced': False,
                                'language': await detect_language(hit['lyrics']),
                                'source': 'lyrics.ovh/suggest'
                            }
                    elif 'mus' in data and data['mus']:  # vagalume format
                        lyrics = data['mus'][0].get('text', '')
                        return {
                            'lyrics': lyrics,
                            'synced': False,
                            'language': await detect_language(lyrics),
                            'source': 'vagalume'
                        }
        except Exception as e:
            logger.warning(f"Failed to fetch from {provider}: {str(e)}")
            continue
    
    return None

async def process_youtube_task(task_id: str, youtube_url: str, file_id: str, artist: Optional[str] = None, title: Optional[str] = None):
    """Download audio from YouTube and process it."""
    try:
        tasks[task_id] = {"status": "processing", "progress": 0.1, "file_id": file_id}
        
        # Download audio from YouTube
        output_path = os.path.join(OUTPUT_DIR, f"{file_id}.wav")
        
        # Extract metadata first (before download)
        try:
            with yt_dlp.YoutubeDL({'quiet': True}) as ydl:
                info = ydl.extract_info(youtube_url, download=False)
                if not artist:
                    artist = info.get('artist') or info.get('uploader', 'Unknown Artist')
                if not title:
                    title = info.get('title', 'Unknown Title')
        except Exception as e:
            logger.warning(f"Could not extract YouTube metadata: {e}")
        
        # Download and convert to MP3 format
        try:
            # First, download the best audio available
            download_path_temp = os.path.join(UPLOAD_DIR, f"{file_id}_temp.%(ext)s")
            ydl_opts_download = {
                'format': 'bestaudio/best',
                'outtmpl': download_path_temp,
                'quiet': True,
                'no_warnings': True,
            }
            logger.info("Downloading YouTube audio...")
            
            # Download the audio file
            with yt_dlp.YoutubeDL(ydl_opts_download) as ydl:
                ydl.download([youtube_url])
            
            # Find the downloaded file
            downloaded_file_temp = None
            for ext in ['.m4a', '.webm', '.opus', '.mp3', '.ogg']:
                potential_file = os.path.join(UPLOAD_DIR, f"{file_id}_temp{ext}")
                if os.path.exists(potential_file):
                    downloaded_file_temp = potential_file
                    break
            
            if not downloaded_file_temp:
                raise Exception("Downloaded file not found")
            
            logger.info(f"Downloaded audio file: {downloaded_file_temp}")
            
            # Convert to MP3 using pydub (works with many formats without FFmpeg)
            mp3_output_path = os.path.join(UPLOAD_DIR, f"{file_id}.mp3")
            try:
                from pydub import AudioSegment
                import gc
                logger.info("Converting audio to MP3...")
                
                # Load the downloaded audio file
                audio = AudioSegment.from_file(downloaded_file_temp)
                
                # Export as MP3
                # pydub can export to MP3 if lame_enc is available, otherwise use WAV
                try:
                    audio.export(mp3_output_path, format="mp3", bitrate="192k")
                    logger.info(f"Converted to MP3: {mp3_output_path}")
                except Exception as mp3_error:
                    # If MP3 export fails, try WAV (which doesn't require codecs)
                    logger.warning(f"MP3 export failed ({mp3_error}), converting to WAV instead")
                    mp3_output_path = os.path.join(UPLOAD_DIR, f"{file_id}.wav")
                    audio.export(mp3_output_path, format="wav")
                    logger.info(f"Converted to WAV: {mp3_output_path}")
                
                # Release audio object and force garbage collection
                del audio
                gc.collect()
                
                # Wait a bit to ensure file handles are released
                await asyncio.sleep(1)
                
                # Schedule temp file for cleanup (don't delete immediately to avoid lock issues)
                # The cleanup process will handle it later
                try:
                    # Try to delete, but don't fail if it's locked
                    if os.path.exists(downloaded_file_temp):
                        os.remove(downloaded_file_temp)
                        logger.info(f"Cleaned up temporary file: {downloaded_file_temp}")
                except (PermissionError, OSError) as pe:
                    logger.info(f"Temporary file will be cleaned up later: {downloaded_file_temp}")
                    # Don't fail the process - cleanup will handle it
                except Exception as del_error:
                    logger.debug(f"Could not delete temporary file (non-critical): {del_error}")
                
                downloaded_file = mp3_output_path
                
            except Exception as conv_error:
                logger.warning(f"Audio conversion failed: {conv_error}. Using downloaded file as-is.")
                # If conversion fails, copy the temp file instead of moving to avoid lock issues
                file_ext = os.path.splitext(downloaded_file_temp)[1]
                downloaded_file = os.path.join(UPLOAD_DIR, f"{file_id}{file_ext}")
                try:
                    # Try to move first (faster)
                    shutil.move(downloaded_file_temp, downloaded_file)
                except (PermissionError, OSError):
                    # If move fails due to lock, copy instead
                    shutil.copy2(downloaded_file_temp, downloaded_file)
                    logger.info("Copied file instead of moving (original will be cleaned up later)")
                logger.info(f"Using downloaded file without conversion: {downloaded_file}")
            
            # Verify the converted file exists
            if not downloaded_file or not os.path.exists(downloaded_file):
                raise Exception("Downloaded/converted file not found")
            
            tasks[task_id]["progress"] = 0.4
            
            # Process the downloaded/converted audio file (same as upload processing)
            await process_audio_task(task_id, downloaded_file, file_id, artist, title)
            
        except Exception as e:
            logger.error(f"Error downloading YouTube video: {e}")
            tasks[task_id].update({
                "status": "error",
                "error": f"YouTube download failed: {str(e)}"
            })
            
    except Exception as e:
        logger.error(f"Error in process_youtube_task: {str(e)}")
        tasks[task_id].update({
            "status": "error",
            "error": str(e)
        })

def parse_lrc(lyrics: str) -> List[Tuple[float, str]]:
    """Parse LRC formatted lyrics into timestamped lines."""
    lines = []
    for line in lyrics.split('\n'):
        # Match [mm:ss.xx] or [mm:ss] timestamp format
        match = re.match(r'^\[(\d+):(\d+)(?:\.(\d+))?](.*)', line.strip())
        if match:
            minutes, seconds, millis, text = match.groups()
            minutes = int(minutes)
            seconds = int(seconds)
            millis = int(millis) if millis else 0
            timestamp = minutes * 60 + seconds + millis / 100.0
            lines.append((timestamp, text.strip()))
    return lines

@app.post("/api/lyrics/")
async def get_lyrics(request: LyricsRequest):
    """Get lyrics for a song by artist and title."""
    try:
        # First try to get lyrics from external APIs
        async with aiohttp.ClientSession() as session:
            lyrics_data = await fetch_lyrics(request.artist, request.title, session)
            
            # If no lyrics found, try generating with AI
            if not lyrics_data:
                prompt = f"Write lyrics for a song called '{request.title}' by {request.artist}"
                if request.style:
                    prompt += f" in {request.style} style"
                if request.language != "english":
                    prompt += f" in {request.language} language"
                
                ai_lyrics = await ai_service.generate_lyrics(
                    prompt=prompt,
                    language=request.language,
                    style=request.style
                )
                
                if ai_lyrics:
                    return {
                        "lyrics": ai_lyrics,
                        "synced": False,
                        "language": request.language,
                        "source": "ai_generated"
                    }
                
                raise HTTPException(status_code=404, detail="Lyrics not found")
                
            # If we have lyrics but need translation
            if request.language != "english" and lyrics_data.get('language', 'english').lower() != request.language.lower():
                translated = await ai_service.translate_lyrics(
                    lyrics=lyrics_data['lyrics'],
                    target_language=request.language
                )
                if translated:
                    lyrics_data['lyrics'] = translated
                    lyrics_data['language'] = request.language
            
            return lyrics_data
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_lyrics: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing lyrics: {str(e)}")

@app.post("/api/ai/generate-lyrics")
async def generate_lyrics(request: AILyricsRequest):
    """Generate lyrics using AI based on a prompt."""
    try:
        lyrics = await ai_service.generate_lyrics(
            prompt=request.prompt,
            language=request.language,
            style=request.style
        )
        
        if not lyrics:
            raise HTTPException(status_code=500, detail="Failed to generate lyrics")
            
        return {
            "lyrics": lyrics,
            "language": request.language,
            "style": request.style,
            "source": "ai_generated"
        }
        
    except Exception as e:
        logger.error(f"Error in generate_lyrics: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/ai/translate-lyrics")
async def translate_lyrics(request: AITranslateRequest):
    """Translate lyrics to another language using AI."""
    try:
        translated = await ai_service.translate_lyrics(
            lyrics=request.lyrics,
            target_language=request.target_language
        )
        
        if not translated:
            raise HTTPException(status_code=500, detail="Failed to translate lyrics")
            
        return {
            "original_lyrics": request.lyrics,
            "translated_lyrics": translated,
            "target_language": request.target_language,
            "source": "ai_translated"
        }
        
    except Exception as e:
        logger.error(f"Error in translate_lyrics: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/ai/improve-lyrics")
async def improve_lyrics(request: AIImproveRequest):
    """Improve existing lyrics using AI."""
    try:
        improved = await ai_service.improve_lyrics(
            lyrics=request.lyrics,
            style=request.style
        )
        
        if not improved:
            raise HTTPException(status_code=500, detail="Failed to improve lyrics")
            
        return {
            "original_lyrics": request.lyrics,
            "improved_lyrics": improved,
            "style": request.style,
            "source": "ai_improved"
        }
        
    except Exception as e:
        logger.error(f"Error in improve_lyrics: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/upload/")
async def upload_audio(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    artist: Optional[str] = Form(None),
    title: Optional[str] = Form(None)
):
    try:
        # Generate a unique ID for this upload
        file_id = str(uuid.uuid4())
        task_id = str(uuid.uuid4())
        
        # Save the uploaded file
        file_extension = os.path.splitext(file.filename)[1].lower()
        if file_extension not in ['.mp3', '.wav', '.m4a', '.ogg', '.flac']:
            raise HTTPException(status_code=400, detail="Unsupported file format")
            
        upload_path = os.path.join(UPLOAD_DIR, f"{file_id}{file_extension}")
        
        with open(upload_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Try to extract metadata if not provided
        if not artist or not title:
            try:
                # Simple extraction from filename (artist - title.mp3)
                filename = os.path.splitext(file.filename)[0]
                if ' - ' in filename:
                    artist, title = filename.split(' - ', 1)
                elif '-' in filename:
                    artist, title = filename.split('-', 1)
            except:
                pass
        
        # Start background task
        background_tasks.add_task(process_audio_task, task_id, upload_path, file_id, artist, title)
        
        return {
            "task_id": task_id, 
            "file_id": file_id,
            "metadata": {
                "artist": artist,
                "title": title
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/youtube/")
async def download_youtube(
    background_tasks: BackgroundTasks,
    youtube_data: YouTubeURL
):
    try:
        task_id = str(uuid.uuid4())
        file_id = str(uuid.uuid4())
        
        # If artist/title not provided, we'll try to extract from YouTube metadata
        artist = youtube_data.artist
        title = youtube_data.title
        
        # Start background task
        background_tasks.add_task(process_youtube_task, task_id, youtube_data.url, file_id, artist, title)
        
        return {
            "task_id": task_id, 
            "file_id": file_id,
            "metadata": {
                "artist": artist,
                "title": title
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/task/{task_id}", response_model=TaskStatus)
async def get_task_status(task_id: str):
    """Get the status of a processing task"""
    task = tasks.get(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    return {
        "task_id": task_id,
        "status": task["status"],
        "progress": task["progress"],
        "download_url": task.get("download_url"),
        "lyrics": task.get("lyrics"),
        "error": task.get("error")
    }

@app.get("/api/health")
async def health_check():
    return {
        "status": "ok",
        "version": "1.0.0",
        "services": ["api", "file_processing", "lyrics"],
        "lyrics_providers": ["lyrics.ovh", "vagalume"]
    }

@app.on_event("startup")
async def startup_event():
    """Startup event handler"""
    # Start the cleanup task
    asyncio.create_task(cleanup_old_files())
    
    logger.info("✓ Backend started successfully")
    logger.info("✓ Spleeter vocal removal ready")
    logger.info("✓ Whisper transcription ready")
    logger.info("✓ AI lyrics generation ready")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        workers=1  # Required for Windows
    )
