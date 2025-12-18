import os
import json
import aiohttp
import base64
from typing import Dict, Optional, List, Tuple
import logging

# Configure logging
logger = logging.getLogger(__name__)

class AIService:
    def __init__(self, openai_key: str = None, openrouter_key: str = None):
        self.openai_key = openai_key or os.getenv("OPENAI_API_KEY")
        self.openrouter_key = openrouter_key or os.getenv("OPENROUTER_API_KEY")

        # If no OpenRouter key provided, use the one from user
        if not self.openrouter_key:
            self.openrouter_key = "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"

        self.providers = []

        # Add OpenAI if key available
        if self.openai_key:
            self.providers.append({
                "name": "openai",
                "base_url": "https://api.openai.com/v1",
                "key": self.openai_key,
                "models": ["gpt-4o-mini", "gpt-4", "gpt-3.5-turbo"]
            })

        # Add OpenRouter if key available
        if self.openrouter_key:
            self.providers.append({
                "name": "openrouter",
                "base_url": "https://openrouter.ai/api/v1",
                "key": self.openrouter_key,
                "models": ["anthropic/claude-3-haiku:beta", "openai/gpt-4o-mini", "meta-llama/llama-3.1-8b-instruct"]
            })

        if not self.providers:
            raise ValueError("No API keys provided for AI services")

    def _get_provider(self, preferred_provider=None):
        """Get the best available provider."""
        if preferred_provider:
            for provider in self.providers:
                if provider["name"] == preferred_provider:
                    return provider

        # Return first available (prioritize OpenRouter for better models)
        for provider in self.providers:
            if provider["name"] == "openrouter":
                return provider
        return self.providers[0]

    async def _make_request(self, provider, endpoint: str, payload: dict) -> dict:
        """Make API request with fallback providers."""
        headers = {
            "Authorization": f"Bearer {provider['key']}",
            "Content-Type": "application/json"
        }

        url = f"{provider['base_url']}{endpoint}"

        try:
            async with aiohttp.ClientSession() as session:
                async with session.post(url, headers=headers, json=payload, timeout=30) as response:
                    if response.status == 200:
                        return await response.json()
                    else:
                        error = await response.text()
                        logger.warning(f"{provider['name']} API error: {error}")
                        raise Exception(f"API error: {error}")
        except Exception as e:
            logger.warning(f"{provider['name']} request failed: {e}")
            raise e
    
    async def generate_lyrics(self, prompt: str, language: str = "english", style: str = None) -> str:
        """Generate lyrics using AI based on a prompt."""
        system_prompt = (
            f"You are a professional songwriter. Generate lyrics in {language} language. "
            f"{f'Style: {style}' if style else ''} "
            "Make sure the lyrics are suitable for karaoke (clearly structured, with verses and choruses)."
        )

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt}
        ]

        # Try OpenRouter first for better quality, fallback to OpenAI
        for provider in self.providers:
            try:
                model = provider["models"][0]  # Use first available model
                payload = {
                    "model": model,
                    "messages": messages,
                    "temperature": 0.8,
                    "max_tokens": 2000
                }

                result = await self._make_request(provider, "/chat/completions", payload)
                return result['choices'][0]['message']['content'].strip()

            except Exception as e:
                logger.warning(f"Failed with {provider['name']}: {e}")
                continue

        logger.error("All AI providers failed for lyrics generation")
        return None
    
    async def translate_lyrics(self, lyrics: str, target_language: str) -> str:
        """Translate lyrics to another language using AI."""
        system_prompt = (
            f"You are a professional translator. Translate the following lyrics to {target_language} "
            "while preserving the original meaning, rhyme, and rhythm. "
            "Maintain the same structure and line breaks as the original."
        )

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": lyrics}
        ]

        # Try providers in order
        for provider in self.providers:
            try:
                model = provider["models"][0]
                payload = {
                    "model": model,
                    "messages": messages,
                    "temperature": 0.3,
                    "max_tokens": 2000
                }

                result = await self._make_request(provider, "/chat/completions", payload)
                return result['choices'][0]['message']['content'].strip()

            except Exception as e:
                logger.warning(f"Failed with {provider['name']}: {e}")
                continue

        logger.error("All AI providers failed for lyrics translation")
        return None
    
    async def improve_lyrics(self, lyrics: str, style: str = None) -> str:
        """Improve existing lyrics using AI."""
        system_prompt = (
            "You are a lyrics formatting expert. Clean up and format the following transcribed lyrics. "
            f"{'The language/style is: ' + style + '. ' if style else ''}"
            "CRITICAL RULES:\n"
            "1. Keep the EXACT same language and script (e.g., if Hindi in Devanagari, keep Devanagari)\n"
            "2. Do NOT translate or transliterate to any other language or script\n"
            "3. Only remove filler words, repetitions, and format into clean lines\n"
            "4. Preserve all original words and their exact spelling/script\n"
            "Return ONLY the cleaned lyrics, no explanations."
        )

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": lyrics}
        ]

        # Try providers in order
        for provider in self.providers:
            try:
                model = provider["models"][0]
                payload = {
                    "model": model,
                    "messages": messages,
                    "temperature": 0.7,
                    "max_tokens": 2000
                }

                result = await self._make_request(provider, "/chat/completions", payload)
                return result['choices'][0]['message']['content'].strip()

            except Exception as e:
                logger.warning(f"Failed with {provider['name']}: {e}")
                continue

        logger.error("All AI providers failed for lyrics improvement")
        return None
    
    async def transcribe_audio(self, audio_file_path: str, language: Optional[str] = None) -> Optional[str]:
        """Transcribe audio file to text using AI (Whisper via OpenAI-compatible API).
        Note: This method is a placeholder. The actual transcription is done using the Whisper library
        in the main.py file for better reliability and language support.
        """
        # This method is kept for API compatibility but actual transcription
        # is handled by Whisper library in process_audio_task
        return None
    
    async def sync_lyrics_with_timestamps(self, lyrics: str, duration: float, language: str = "auto", translate_to: str = "english") -> List[Tuple[float, str]]:
        """Use AI to synchronize lyrics with timestamps based on audio duration."""
        try:
            system_prompt = (
                f"You are a karaoke lyrics synchronizer. Given lyrics and song duration ({duration:.2f} seconds), "
                "create timestamped lyrics in LRC format. Each line should have a timestamp in [mm:ss.xx] format. "
                "Distribute the timestamps evenly across the duration, accounting for pauses, verses, and choruses. "
                "\nIMPORTANT: Keep the EXACT lyrics as provided - do not change, translate, or modify any words. "
                "Only add timestamps in [mm:ss.xx] format before each line. "
                "Return ONLY the LRC formatted lyrics with timestamps, one line per lyric line, no explanations."
            )

            user_prompt = f"Lyrics:\n{lyrics}\n\nAdd timestamps to these exact lyrics for this {duration:.2f} second song. Do not modify the text."

            messages = [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ]

            # Try providers in order
            for provider in self.providers:
                try:
                    model = provider["models"][0]
                    payload = {
                        "model": model,
                        "messages": messages,
                        "temperature": 0.3,
                        "max_tokens": 2000
                    }

                    result = await self._make_request(provider, "/chat/completions", payload)
                    lrc_content = result['choices'][0]['message']['content'].strip()

                    # Parse LRC format into timestamps
                    timestamps = []
                    import re
                    for line in lrc_content.split('\n'):
                        match = re.match(r'^\[(\d+):(\d+)(?:\.(\d+))?\](.*)', line.strip())
                        if match:
                            minutes, seconds, millis, text = match.groups()
                            minutes = int(minutes)
                            seconds = int(seconds)
                            millis = int(millis) if millis else 0
                            timestamp = minutes * 60 + seconds + millis / 100.0
                            if text.strip():
                                timestamps.append((timestamp, text.strip()))

                    return timestamps if timestamps else None

                except Exception as e:
                    logger.warning(f"Failed with {provider['name']}: {e}")
                    continue

            logger.error("All AI providers failed for lyrics synchronization")
            return None
        except Exception as e:
            logger.error(f"Error syncing lyrics: {e}")
            return None
    
    async def extract_lyrics_from_audio(self, audio_file_path: str, duration: float, language_hint: Optional[str] = None) -> Optional[Dict]:
        """Extract and synchronize lyrics from audio file using AI."""
        try:
            # Step 1: Transcribe audio
            logger.info(f"Transcribing audio: {audio_file_path}")
            transcription = await self.transcribe_audio(audio_file_path, language_hint)
            
            if not transcription:
                # Fallback: Use Whisper library if available, or ask AI to help
                logger.info("Direct transcription failed, trying alternative approach")
                # For now, we'll prompt the user or try a different approach
                # In production, you'd want to use a proper Whisper implementation
                return None
            
            logger.info(f"Transcription successful: {len(transcription)} characters")
            
            # Step 2: Format and clean the transcription
            lyrics_text = transcription.strip()
            
            # Step 3: Synchronize with timestamps
            logger.info("Synchronizing lyrics with timestamps")
            timestamps = await self.sync_lyrics_with_timestamps(lyrics_text, duration, language_hint or "auto")
            
            if timestamps:
                return {
                    'lyrics': lyrics_text,
                    'synced': True,
                    'timestamps': timestamps,
                    'language': language_hint or 'auto',
                    'source': 'ai_transcription'
                }
            else:
                # Return unsynced lyrics
                return {
                    'lyrics': lyrics_text,
                    'synced': False,
                    'language': language_hint or 'auto',
                    'source': 'ai_transcription'
                }
        except Exception as e:
            logger.error(f"Error extracting lyrics from audio: {e}")
            return None

# Initialize the AI service with API keys from environment variables
# Set these in your .env file or environment:
# OPENAI_API_KEY=your_openai_key_here
# OPENROUTER_API_KEY=your_openrouter_key_here
ai_service = AIService()
