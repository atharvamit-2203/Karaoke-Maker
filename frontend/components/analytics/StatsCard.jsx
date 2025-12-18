import React from 'react';

export default function StatsCard({ title, value, change, icon }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
            {icon}
          </div>
        </div>
        <div className="ml-4">
          <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
            {title}
          </dt>
          <dd className="text-2xl font-semibold text-gray-900 dark:text-white">
            {value}
          </dd>
          {change && (
            <dd className={`text-sm ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change > 0 ? '+' : ''}{change}% from last month
            </dd>
          )}
        </div>
      </div>
    </div>
  );
}
