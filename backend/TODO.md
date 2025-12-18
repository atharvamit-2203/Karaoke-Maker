# TODO: Fix Audio Player Error and Enhance Backend for Multi-Language Karaoke

## Tasks
- [x] Update AudioPlayer component to accept dynamic src prop instead of hardcoded "/sample-song.mp3"
- [x] Modify player page to retrieve file_id from URL parameters or localStorage and pass to AudioPlayer
- [x] Enhance backend process_audio function to perform actual vocal removal using audio processing libraries
- [x] Add language detection capabilities to backend for multi-language song support
- [x] Install required audio processing dependencies (spleeter, ffmpeg, etc.)
- [x] Update requirements.txt with new dependencies
- [ ] Test audio processing pipeline with sample files
- [ ] Update frontend to handle processing status and redirect to player with correct file_id
