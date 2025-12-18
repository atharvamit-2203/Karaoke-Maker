import { useState } from 'react';

export function useAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  return { isPlaying, setIsPlaying };
}
