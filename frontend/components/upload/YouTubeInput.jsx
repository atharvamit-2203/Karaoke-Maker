import React, { useState } from 'react';
import { parseYouTube } from '../../utils/parseYouTube';
import { uploadService } from '../../services/uploadService';

export default function YouTubeInput() {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [videoId, setVideoId] = useState(null);

  const handleUrlChange = (e) => {
    const inputUrl = e.target.value;
    setUrl(inputUrl);

    if (inputUrl) {
      const id = parseYouTube(inputUrl);
      if (id) {
        setVideoId(id);
        setError('');
      } else {
        setVideoId(null);
        setError('Please enter a valid YouTube URL.');
      }
    } else {
      setVideoId(null);
      setError('');
    }
  };

  const handleSubmit = () => {
    if (videoId) {
      console.log('Processing YouTube video:', videoId);
      // In real app, call API with videoId and navigate to /processing
      window.location.href = '/processing';
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="youtube-url" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          YouTube URL
        </label>
        <input
          type="url"
          id="youtube-url"
          value={url}
          onChange={handleUrlChange}
          placeholder="https://www.youtube.com/watch?v=..."
          className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
        />
      </div>

      {error && (
        <div className="text-sm text-red-600 dark:text-red-400">{error}</div>
      )}

      {videoId && (
        <div className="space-y-4">
          <div className="aspect-video">
            <iframe
              src={`https://www.youtube.com/embed/${videoId}`}
              title="YouTube video"
              className="w-full h-full rounded-lg"
              allowFullScreen
            ></iframe>
          </div>
          <button
            onClick={handleSubmit}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Process Video
          </button>
        </div>
      )}
    </div>
  );
}
