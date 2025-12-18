import { useState } from 'react';

export function useLyricsSync() {
  const [currentTime, setCurrentTime] = useState(0);
  return { currentTime, setCurrentTime };
}
