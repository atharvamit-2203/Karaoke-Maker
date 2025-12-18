export function validateFile(file) {
  const allowedTypes = ['audio/mpeg', 'audio/mp4', 'video/mp4'];
  const maxSize = 100 * 1024 * 1024; // 100MB

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Please upload an MP3 or MP4 file.' };
  }

  if (file.size > maxSize) {
    return { valid: false, error: 'File size must be less than 100MB.' };
  }

  return { valid: true };
}
