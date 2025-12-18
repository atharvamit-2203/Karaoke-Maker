"use client";

import React, { useEffect, useRef } from 'react';

export default function LyricsPanel({ currentTime, lyrics }) {
  const lyricsRef = useRef(null);
  const currentLineRef = useRef(null);

  // Parse lyrics data
  const lyricsLines = React.useMemo(() => {
    if (!lyrics) return [];
    
    if (lyrics.timestamps && lyrics.timestamps.length > 0) {
      // Use synchronized timestamps
      return lyrics.timestamps.map(([time, text]) => ({ time, text }));
    } else if (lyrics.lyrics) {
      // If we have lyrics but no timestamps, split by lines and create basic timing
      const lines = lyrics.lyrics.split('\n').filter(line => line.trim());
      const estimatedDuration = 180; // Default 3 minutes
      const timePerLine = estimatedDuration / lines.length;
      return lines.map((text, index) => ({
        time: index * timePerLine,
        text: text.trim()
      }));
    }
    return [];
  }, [lyrics]);

  // Find current line index
  const currentLineIndex = React.useMemo(() => {
    if (lyricsLines.length === 0) return -1;
    
    for (let i = lyricsLines.length - 1; i >= 0; i--) {
      if (currentTime >= lyricsLines[i].time) {
        return i;
      }
    }
    return 0;
  }, [currentTime, lyricsLines]);

  // Auto-scroll to current line
  useEffect(() => {
    if (currentLineRef.current && lyricsRef.current) {
      const container = lyricsRef.current;
      const currentLine = currentLineRef.current;
      
      const lineRect = currentLine.getBoundingClientRect();
      
      const offsetTop = currentLine.offsetTop - container.offsetTop;
      const scrollPosition = offsetTop - container.clientHeight / 2 + lineRect.height / 2;
      
      container.scrollTo({
        top: scrollPosition,
        behavior: 'smooth'
      });
    }
  }, [currentLineIndex]);

  // Always show something, even if no lyrics
  const hasLyrics = lyrics && lyricsLines.length > 0;
  
  if (!hasLyrics) {
    // If lyrics object exists but is empty string or no timestamps
    const displayText = !lyrics 
      ? "Loading lyrics..." 
      : (lyrics.lyrics || lyrics.text || "No lyrics available");
    
    return (
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Lyrics</h3>
        <div className="text-center py-8 text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
          {displayText}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Lyrics</h3>
        {lyrics.language && (
          <span className="text-sm text-gray-500 dark:text-gray-400 capitalize">
            {lyrics.language}
          </span>
        )}
      </div>
      <div 
        ref={lyricsRef}
        className="space-y-3 max-h-96 overflow-y-auto px-2"
        style={{ scrollBehavior: 'smooth' }}
      >
        {lyricsLines.map((line, index) => {
          const isCurrentLine = index === currentLineIndex;
          const isPastLine = index < currentLineIndex;
          
          return (
            <p
              key={index}
              ref={isCurrentLine ? currentLineRef : null}
              onClick={() => {
                // Allow clicking on lyrics to seek to that timestamp
                if (line.time !== undefined && typeof window !== 'undefined') {
                  const event = new CustomEvent('seekToTime', { detail: { time: line.time } });
                  window.dispatchEvent(event);
                }
              }}
              className={`text-lg leading-relaxed transition-all duration-300 cursor-pointer hover:text-blue-500 dark:hover:text-blue-300 ${
                isCurrentLine
                  ? 'text-blue-600 dark:text-blue-400 font-semibold text-xl scale-105'
                  : isPastLine
                  ? 'text-gray-400 dark:text-gray-600 opacity-60'
                  : 'text-gray-700 dark:text-gray-300 opacity-80'
              }`}
            >
              {line.text}
            </p>
          );
        })}
      </div>
    </div>
  );
}
