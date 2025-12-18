"use client";

import React from 'react';
import StatsCard from '../../components/analytics/StatsCard';
import UsageChart from '../../components/analytics/UsageChart';
import PerformanceTable from '../../components/analytics/PerformanceTable';

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics Dashboard</h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Track your karaoke performance and usage statistics.
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard title="Total Tracks" value="42" change="+12%" />
            <StatsCard title="Hours Sung" value="28.5h" change="+8%" />
            <StatsCard title="Avg Score" value="85%" change="+5%" />
            <StatsCard title="Top Song" value="Bohemian Rhapsody" change="" />
          </div>

          {/* Charts and Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Usage Over Time</h2>
              <UsageChart />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Performance Breakdown</h2>
              <PerformanceTable />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
