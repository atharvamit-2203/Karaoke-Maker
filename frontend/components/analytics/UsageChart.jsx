import React from 'react';

const data = [
  { month: 'Jan', songs: 45 },
  { month: 'Feb', songs: 52 },
  { month: 'Mar', songs: 48 },
  { month: 'Apr', songs: 61 },
  { month: 'May', songs: 55 },
  { month: 'Jun', songs: 67 },
];

export default function UsageChart() {
  const maxSongs = Math.max(...data.map(d => d.songs));

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Songs Processed Over Time</h3>
      <div className="space-y-4">
        {data.map((item) => (
          <div key={item.month} className="flex items-center">
            <div className="w-12 text-sm text-gray-600 dark:text-gray-400">{item.month}</div>
            <div className="flex-1 ml-4">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                <div
                  className="bg-blue-600 h-4 rounded-full"
                  style={{ width: `${(item.songs / maxSongs) * 100}%` }}
                ></div>
              </div>
            </div>
            <div className="ml-4 text-sm font-medium text-gray-900 dark:text-white">{item.songs}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
