# 🎤 Karaoke Maker

A powerful web application that converts YouTube videos or audio files into karaoke tracks with synchronized lyrics. Uses AI-powered vocal removal and transcription to create professional karaoke experiences.

## ✨ Features

- **🎵 Vocal Removal**: Professional-grade vocal separation using Demucs AI model
- **📝 Automatic Lyrics**: AI-powered transcription using OpenAI Whisper (supports multiple languages)
- **⏱️ Smart Sync**: Automatic timestamp synchronization for lyrics
- **🎬 YouTube Support**: Download and process videos directly from YouTube
- **🌍 Multi-language**: Automatic language detection with proper script support (Hindi Devanagari, etc.)
- **🎯 Interactive Player**: Click-to-seek, keyboard shortcuts, auto-scrolling lyrics
- **⚡ Fast Processing**: Optimized pipeline for quick results

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Node.js 16+
- FFmpeg (essentials build)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/atharvamit-2203/Karaoke-Maker.git
   cd Karaoke-Maker
   ```

2. **Setup Backend**
   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\activate  # On Windows
   # source .venv/bin/activate  # On Mac/Linux
   pip install -r requirements.txt
   ```

3. **Configure API Keys**
   ```bash
   # Copy the example environment file
   cp ../.env.example ../.env
   
   # Edit .env and add your API keys:
   # OPENAI_API_KEY=your_key_here
   # OPENROUTER_API_KEY=your_key_here (optional)
   ```

4. **Download FFmpeg**
   - Download FFmpeg essentials build from: https://www.gyan.dev/ffmpeg/builds/
   - Extract to `ffmpeg-8.0.1-essentials_build` in project root
   - Or place it anywhere and add to PATH

5. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   ```

6. **Run the Application**

   Terminal 1 (Backend):
   ```bash
   cd backend
   $env:PATH = "d:\Karaoke Maker\ffmpeg-8.0.1-essentials_build\bin;$env:PATH"  # Windows
   # export PATH="/path/to/ffmpeg/bin:$PATH"  # Mac/Linux
   python -m uvicorn main:app --reload
   ```

   Terminal 2 (Frontend):
   ```bash
   cd frontend
   npm run dev
   ```

7. **Open Browser**
   - Navigate to http://localhost:3000
   - Start creating karaoke tracks!

## 📖 Usage

1. **Upload Method**:
   - Click "Upload Audio" tab
   - Select an audio file (MP3, WAV, etc.)
   - Or paste a YouTube URL in "YouTube URL" tab

2. **Processing**:
   - Watch the progress in real-time
   - Backend logs show each processing step:
     - 📥 Downloading/uploading
     - 🎤 Transcribing lyrics
     - 🤖 Cleaning up lyrics
     - ⏱️ Creating timestamps
     - 🎵 Removing vocals

3. **Play Karaoke**:
   - Use the interactive player
   - Click on lyrics to jump to that timestamp
   - Use keyboard shortcuts (Space, Arrow keys)
   - Enjoy vocals-free music with synchronized lyrics!

## 🛠️ Technology Stack

### Backend
- **FastAPI**: High-performance Python web framework
- **Demucs 4.0**: State-of-the-art vocal separation AI model
- **OpenAI Whisper**: Automatic speech recognition (Tiny model for speed)
- **yt-dlp**: YouTube video/audio downloader
- **PyTorch**: Deep learning framework (CPU version)
- **FFmpeg**: Audio processing and conversion

### Frontend
- **Next.js 14**: React framework with App Router
- **React 18**: UI library
- **Tailwind CSS**: Utility-first styling
- **Web Audio API**: Audio playback control

## 📁 Project Structure

```
Karaoke-Maker/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── ai_services.py       # AI/OpenAI integration
│   ├── requirements.txt     # Python dependencies
│   ├── uploads/            # Temporary upload storage
│   └── output/             # Processed karaoke files
├── frontend/
│   ├── app/                # Next.js app routes
│   ├── components/         # React components
│   ├── services/          # API services
│   ├── styles/            # CSS stylesheets
│   └── public/            # Static assets
├── .env.example           # Environment variables template
├── .gitignore            # Git ignore rules
└── README.md             # This file
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Required for AI lyrics processing
OPENAI_API_KEY=your_openai_api_key_here

# Optional - alternative AI provider
OPENROUTER_API_KEY=your_openrouter_api_key_here
```

### FFmpeg Setup

The application requires FFmpeg for audio processing. You can:

1. **Use local FFmpeg** (recommended):
   - Download from https://www.gyan.dev/ffmpeg/builds/
   - Extract to project root or add to system PATH

2. **System FFmpeg**:
   - Install via package manager (apt, brew, choco)
   - Ensure `ffmpeg` command is available in PATH

## 🎯 Features in Detail

### Vocal Removal
- Uses Demucs htdemucs model for high-quality separation
- MP3 output (320kbps) for compatibility
- Automatic conversion to WAV format
- Professional karaoke-grade results

### Lyrics Processing
- Whisper Tiny model for fast transcription
- Multi-language support with auto-detection
- Proper script support (Devanagari for Hindi, etc.)
- AI cleanup for better formatting
- Smart timestamp distribution

### Player Features
- Click-to-seek on lyrics
- Auto-scrolling synchronized lyrics
- Keyboard shortcuts (Space: play/pause, Arrow keys: seek)
- Progress bar with visual feedback
- Volume control

## 🐛 Troubleshooting

### Backend Issues

**"Demucs failed"**
- Ensure PyTorch is installed: `pip install torch torchaudio`
- Check FFmpeg is in PATH
- Try using MP3 output mode (already configured)

**"Whisper model not found"**
- Install Whisper: `pip install openai-whisper`
- Models download automatically on first run

**"API key error"**
- Check `.env` file exists in project root
- Verify API keys are correct
- Ensure environment variables are loaded

### Frontend Issues

**"Cannot connect to backend"**
- Ensure backend is running on http://127.0.0.1:8000
- Check CORS settings in main.py
- Verify no other service is using port 8000

**"Audio won't play"**
- Check browser console for errors
- Ensure WAV file was created in backend/output/
- Try a different browser (Chrome recommended)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Demucs** by Facebook Research for vocal separation
- **OpenAI Whisper** for speech recognition
- **yt-dlp** for YouTube downloading
- **FFmpeg** for audio processing
- **FastAPI** and **Next.js** communities

## 📞 Support

If you encounter any issues or have questions:
- Open an issue on GitHub
- Check the troubleshooting section
- Review backend logs for detailed error messages

## 🔮 Future Enhancements

- [ ] GPU support for faster processing
- [ ] Batch processing multiple files
- [ ] Custom timestamp editing
- [ ] More vocal separation models
- [ ] Pitch shift and tempo control
- [ ] Export to various karaoke formats
- [ ] User accounts and history
- [ ] Mobile responsive design improvements

---

Made with ❤️ for karaoke enthusiasts
