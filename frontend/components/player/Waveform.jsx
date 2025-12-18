import React from 'react';

// Sample waveform data
const bars = [45, 62, 38, 71, 29, 55, 48, 67, 33, 59, 41, 74, 26, 52, 46, 69, 31, 57, 43, 76, 28, 54, 49, 65, 35, 61, 40, 72, 25, 53, 47, 68, 30, 56, 42, 75, 27, 51, 44, 70, 32, 58, 39, 73, 24, 50, 45, 66, 34, 60, 37, 71, 29, 55, 48, 67, 33, 59, 41, 74, 26, 52, 46, 69, 31, 57, 43, 76, 28, 54, 49, 65, 35, 61, 40, 72, 25, 53, 47, 68, 30, 56, 42, 75, 27, 51, 44, 70, 32, 58, 39, 73, 24, 50, 45, 66, 34, 60, 37, 71];

export default function Waveform({ currentTime, duration }) {

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
      <div className="flex items-end space-x-1 h-20">
        {bars.map((height, index) => {
          const isPlayed = index < progressPercent;
          return (
            <div
              key={index}
              className={`w-1 rounded-sm transition-colors ${
                isPlayed ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
              }`}
              style={{ height: `${height}%` }}
            ></div>
          );
        })}
      </div>
      <div className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
        Audio Waveform
      </div>
    </div>
  );
}
