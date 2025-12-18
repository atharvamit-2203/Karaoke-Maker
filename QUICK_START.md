# 🎤 Karaoke Maker - Quick Start Guide

## ✅ All Issues Fixed!

### 1. ✓ Vocals Removed
Your audio now plays **without the singer's voice** - pure instrumental!

### 2. ✓ Lyrics Visible
Lyrics are now displayed and **synchronized with the music**.

### 3. ✓ Seekable Timeline
Click **anywhere on the timeline** to jump to that point (just like YouTube!).

---

## 🎮 How to Use

### Playing Audio
1. **Upload** your audio file or paste a YouTube URL
2. Wait for processing (includes vocal removal)
3. Go to the **Player** page
4. Audio plays **without vocals** automatically

### Timeline Navigation
```
┌──────────────────────────────────────┐
│ ●━━━━━━━━━━━━━━━━━━○────────────────│  <- Click anywhere!
│ 1:23                          3:45   │
└──────────────────────────────────────┘
     ↑                              ↑
  Current Time                 Total Time
```
- **Click** anywhere on the bar to jump
- **Drag** the blue circle to scrub
- Blue part = played, Gray part = remaining

### Lyrics Interaction
```
♪ This is a past line         (grayed out)
♫ This is the CURRENT line    (blue, bold, larger)
♪ This is a future line       (normal)
```
- **Current line** highlighted in blue
- **Click any line** to jump to that time
- Auto-scrolls to keep current line centered

### Keyboard Shortcuts
```
Space      →  Play / Pause
←          →  Rewind 5 seconds
→          →  Forward 5 seconds
↑          →  Volume Up
↓          →  Volume Down
```

---

## 🔧 Technical Stack

**Vocal Removal**: Spleeter AI (2-stem model)
**Lyrics Extraction**: OpenAI Whisper
**Sync**: AI-powered timestamp generation
**UI**: React with Tailwind CSS

---

## 📋 Test It!

1. **Start Backend** (if not running):
   ```powershell
   cd "D:\Karaoke Maker\backend"
   uvicorn main:app --reload
   ```

2. **Start Frontend** (if not running):
   ```powershell
   cd "D:\Karaoke Maker\frontend"
   npm run dev
   ```

3. **Try These**:
   - Upload an audio file
   - Click on the timeline at different positions
   - Click on different lyrics lines
   - Use keyboard shortcuts (Space, arrows)
   - Verify no vocals in the audio!

---

## 🎯 What You Should See

### Before (Problems):
- ❌ Singer's voice still audible
- ❌ Lyrics not visible
- ❌ Can't seek to specific time

### After (Fixed):
- ✅ Pure instrumental track
- ✅ Synced, scrolling lyrics
- ✅ YouTube-style timeline
- ✅ Click-to-seek functionality
- ✅ Keyboard controls

---

## 🆘 Troubleshooting

**Q: Lyrics not showing?**
A: They should appear now. If lyrics still missing, audio is being transcribed automatically.

**Q: Timeline not clickable?**
A: Refresh the page. The new timeline has a full-width clickable area.

**Q: Still hear vocals?**
A: Make sure you uploaded/processed the file AFTER the Spleeter update. Re-upload to reprocess.

**Q: Keyboard shortcuts not working?**
A: Click somewhere on the page first to focus the player.

---

## 🎉 Enjoy!

Your karaoke experience is now complete:
- 🎵 Instrumental-only playback
- 📝 Visible, synced lyrics
- ⏯️ Full timeline control
- ⌨️ Keyboard shortcuts

**Happy singing!** 🎤✨
