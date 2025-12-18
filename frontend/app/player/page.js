"use client";

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import AudioPlayer from '../../components/player/AudioPlayer';
import { processingService } from '../../services/processingService';
import { API_BASE_URL } from '../../utils/constants';

export default function PlayerPage() {
  const searchParams = useSearchParams();
  const [audioSrc, setAudioSrc] = useState(null);
  const [lyrics, setLyrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadPlayerData = async () => {
      try {
        // Get task_id or file_id from URL params or localStorage
        const taskId = searchParams?.get('task_id') || localStorage.getItem('karaoke_task_id');
        const fileId = searchParams?.get('file_id') || localStorage.getItem('karaoke_file_id');

        if (!taskId && !fileId) {
          setError('No task ID or file ID provided');
          setLoading(false);
          return;
        }

        // If we have task_id, fetch task status to get file_id and lyrics
        if (taskId) {
          try {
            const taskStatus = await processingService.getStatus(taskId);
            
            if (taskStatus.status === 'completed') {
              if (taskStatus.download_url) {
                setAudioSrc(`${API_BASE_URL}${taskStatus.download_url}`);
              }
              if (taskStatus.lyrics) {
                setLyrics(taskStatus.lyrics);
              }
            } else if (taskStatus.status === 'processing') {
              // Still processing, poll again
              setTimeout(() => loadPlayerData(), 2000);
              return;
            } else if (taskStatus.status === 'error') {
              setError(taskStatus.error || 'Processing error');
            }
          } catch (err) {
            console.error('Error fetching task status:', err);
            // Continue to try with file_id
          }
        }

        // If we have file_id but no audio src yet, construct it
        if (fileId && !audioSrc) {
          setAudioSrc(`${API_BASE_URL}/output/${fileId}.wav`);
        }

        // If we have file_id but no lyrics, try to get from localStorage
        if (fileId && !lyrics) {
          const savedLyrics = localStorage.getItem(`karaoke_lyrics_${fileId}`);
          if (savedLyrics) {
            try {
              setLyrics(JSON.parse(savedLyrics));
            } catch (e) {
              console.error('Error parsing saved lyrics:', e);
            }
          }
        }

        setLoading(false);
      } catch (err) {
        console.error('Error loading player data:', err);
        setError('Failed to load player data');
        setLoading(false);
      }
    };

    loadPlayerData();
  }, [searchParams]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="text-gray-600 dark:text-gray-400">Loading player...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-red-800 dark:text-red-200 mb-2">Error</h2>
              <p className="text-red-600 dark:text-red-300">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!audioSrc) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-yellow-800 dark:text-yellow-200 mb-2">No Audio File</h2>
              <p className="text-yellow-600 dark:text-yellow-300">Please upload a file first.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Karaoke Player</h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Sing along with synchronized lyrics and enjoy your custom karaoke track.
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <AudioPlayer src={audioSrc} lyrics={lyrics} />
          </div>
        </div>
      </div>
    </div>
  );
}
