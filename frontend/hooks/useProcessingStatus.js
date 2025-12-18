import { useState } from 'react';

export function useProcessingStatus() {
  const [status, setStatus] = useState('idle');
  return { status, setStatus };
}
