# 🔒 Security & Setup Guide

## ✅ What Was Done

Your Karaoke Maker application has been successfully pushed to GitHub with **secure API key handling**:

### Security Measures Implemented

1. **✅ API Keys Removed**: All hardcoded API keys removed from `backend/ai_services.py`
2. **✅ .gitignore Created**: Comprehensive ignore rules to prevent sensitive files
3. **✅ .env.example Added**: Template for environment variables without actual keys
4. **✅ Clean Repository**: No uploads, outputs, or large FFmpeg files included

### Files Excluded from Git

- `.env` - Your actual API keys
- `backend/uploads/*` - User uploaded files
- `backend/output/*` - Generated karaoke files
- `ffmpeg/` and `ffmpeg*.zip` - Large FFmpeg installations
- `*.wav`, `*.mp3`, `*.webm` - Audio files
- Test and build scripts

## 🚀 Setup Instructions for Others

When someone clones your repository, they need to:

### 1. Clone the Repository
```bash
git clone https://github.com/atharvamit-2203/Karaoke-Maker.git
cd Karaoke-Maker
```

### 2. Setup Environment Variables
```bash
# Copy the example file
cp .env.example .env

# Edit .env and add actual API keys
# OPENAI_API_KEY=sk-...your-actual-key...
# OPENROUTER_API_KEY=sk-or-...your-actual-key...
```

### 3. Install Backend Dependencies
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate  # Windows
# source .venv/bin/activate  # Mac/Linux
pip install -r requirements.txt
```

### 4. Download FFmpeg
- Download from: https://www.gyan.dev/ffmpeg/builds/
- Extract to project root as `ffmpeg-8.0.1-essentials_build`
- Or add FFmpeg to system PATH

### 5. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### 6. Run the Application
Terminal 1:
```bash
cd backend
python -m uvicorn main:app --reload
```

Terminal 2:
```bash
cd frontend
npm run dev
```

## 🔑 Getting API Keys

### OpenAI API Key (Required)
1. Visit: https://platform.openai.com/api-keys
2. Sign up / Log in
3. Create a new API key
4. Add to `.env` file as `OPENAI_API_KEY=sk-...`

### OpenRouter API Key (Optional)
1. Visit: https://openrouter.ai/keys
2. Sign up / Log in
3. Create a new API key
4. Add to `.env` file as `OPENROUTER_API_KEY=sk-or-...`

## 📝 Important Notes

### For You (Repository Owner)

**Never commit your actual `.env` file!** It contains your real API keys.

If you accidentally commit sensitive data:
1. Immediately revoke the exposed API keys
2. Create new keys
3. Update your local `.env` file
4. Use `git filter-branch` or BFG Repo-Cleaner to remove from history

### For Contributors

- Always use `.env.example` as a template
- Never hardcode API keys in source files
- Test with your own API keys locally
- Don't commit personal configuration files

## 🛡️ Best Practices

1. **Keep `.env` in .gitignore** ✅ (Already done)
2. **Use environment variables for secrets** ✅ (Already done)
3. **Provide .env.example template** ✅ (Already done)
4. **Document setup process** ✅ (You're reading it!)
5. **Regular security audits** - Check for exposed secrets periodically

## 📞 Troubleshooting

### "API key error" or "Authentication failed"
- Check `.env` file exists in project root
- Verify API keys are correctly formatted
- Ensure no extra spaces or quotes around keys

### "Module not found" errors
- Make sure you activated the virtual environment
- Run `pip install -r requirements.txt` again

### Can't find FFmpeg
- Check FFmpeg is downloaded and extracted
- Add FFmpeg bin folder to PATH
- Or modify backend startup to include FFmpeg path

## ✨ Repository Link

Your code is now available at:
**https://github.com/atharvamit-2203/Karaoke-Maker**

Anyone can clone it, set up their own API keys, and start creating karaoke tracks!

---

**Security Status**: ✅ Safe to share publicly - No secrets exposed
