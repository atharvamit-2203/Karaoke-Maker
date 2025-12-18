"use client";

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Controls from './Controls';
import Waveform from './Waveform';
import LyricsPanel from './LyricsPanel';

export default function AudioPlayer({ src, lyrics }) {
  const audioRef = useRef(null);
  const audioContextRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const equalizerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  const handlePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      if (isPlaying) {
        audio.pause();
      } else {
        audio.play();
      }
      setIsPlaying(!isPlaying);
    }
  }, [isPlaying]);

  const handleSeek = useCallback((time) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const handleVolumeChange = useCallback((newVolume) => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = newVolume;
      setVolume(newVolume);
    }
  }, []);

  // Audio equalizer disabled - can be re-enabled later if needed
  // The Web Audio API was interfering with playback
  useEffect(() => {
    // Equalizer temporarily disabled for compatibility
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      const updateTime = () => setCurrentTime(audio.currentTime);
      const updateDuration = () => setDuration(audio.duration);
      const handleEnded = () => setIsPlaying(false);

      audio.addEventListener('timeupdate', updateTime);
      audio.addEventListener('loadedmetadata', updateDuration);
      audio.addEventListener('ended', handleEnded);

      // Listen for seek events from lyrics
      const handleSeekFromLyrics = (event) => {
        if (event.detail && event.detail.time !== undefined) {
          handleSeek(event.detail.time);
        }
      };
      window.addEventListener('seekToTime', handleSeekFromLyrics);

      // Keyboard shortcuts
      const handleKeyPress = (e) => {
        // Space bar: play/pause
        if (e.code === 'Space' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
          e.preventDefault();
          handlePlayPause();
        }
        // Arrow Left: rewind 5 seconds
        else if (e.code === 'ArrowLeft') {
          e.preventDefault();
          handleSeek(Math.max(0, currentTime - 5));
        }
        // Arrow Right: forward 5 seconds
        else if (e.code === 'ArrowRight') {
          e.preventDefault();
          handleSeek(Math.min(duration, currentTime + 5));
        }
        // Arrow Up: volume up
        else if (e.code === 'ArrowUp') {
          e.preventDefault();
          handleVolumeChange(Math.min(1, volume + 0.1));
        }
        // Arrow Down: volume down
        else if (e.code === 'ArrowDown') {
          e.preventDefault();
          handleVolumeChange(Math.max(0, volume - 0.1));
        }
      };
      window.addEventListener('keydown', handleKeyPress);

      return () => {
        audio.removeEventListener('timeupdate', updateTime);
        audio.removeEventListener('loadedmetadata', updateDuration);
        audio.removeEventListener('ended', handleEnded);
        window.removeEventListener('seekToTime', handleSeekFromLyrics);
        window.removeEventListener('keydown', handleKeyPress);
      };
    }
  }, [currentTime, duration, volume, handlePlayPause, handleSeek, handleVolumeChange]);

  return (
    <div className="space-y-6">
      <audio ref={audioRef} src={src} preload="metadata" />

      <Waveform currentTime={currentTime} duration={duration} />

      <Controls
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        onSeek={handleSeek}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        onVolumeChange={handleVolumeChange}
      />

      <LyricsPanel currentTime={currentTime} lyrics={lyrics} />
    </div>
  );
}
