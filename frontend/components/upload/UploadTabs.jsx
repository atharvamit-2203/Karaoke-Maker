"use client";

import React, { useState } from 'react';
import { Upload, Youtube, FileAudio, FileVideo, X, Loader2 } from 'lucide-react';

// File Upload Component
function FileUpload() {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = React.useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFile(droppedFile);
    }
  };

  const handleFileInput = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      handleFile(selectedFile);
    }
  };

  const handleFile = (file) => {
    // Basic validation
    const validTypes = ['audio/mp3', 'audio/wav', 'audio/mpeg', 'video/mp4'];
    const maxSize = 100 * 1024 * 1024; // 100MB
    
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid audio or video file (MP3, WAV, MP4)');
      return;
    }
    
    if (file.size > maxSize) {
      alert('File size should be less than 100MB');
      return;
    }
    
    setFile(file);
  };

  const removeFile = (e) => {
    e.stopPropagation();
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = () => {
    if (!file) return;
    
    setIsUploading(true);
    // Simulate upload
    setTimeout(() => {
      setIsUploading(false);
      // Redirect to processing page
      window.location.href = '/processing';
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div 
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
          isDragging 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
            : 'border-gray-300 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-600'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="space-y-3">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-900/30">
            <Upload className="h-8 w-8 text-blue-600 dark:text-blue-400" />
          </div>
          
          {!file ? (
            <>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">Drag and drop your file</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                or <span className="font-medium text-blue-600 dark:text-blue-400">click to browse</span>
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500">MP3, WAV, or MP4 (max 100MB)</p>
            </>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                {file.type.startsWith('audio/') ? (
                  <FileAudio className="h-10 w-10 text-blue-500" />
                ) : (
                  <FileVideo className="h-10 w-10 text-blue-500" />
                )}
              </div>
              <div className="flex items-center justify-center space-x-2">
                <span className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-xs">
                  {file.name}
                </span>
                <button 
                  type="button" 
                  className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
                  onClick={removeFile}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {(file.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
          )}
          
          <input
            ref={fileInputRef}
            type="file"
            accept=".mp3,.wav,.mp4,audio/*,video/*"
            className="hidden"
            onChange={handleFileInput}
          />
        </div>
      </div>
      
      <button
        type="button"
        onClick={handleUpload}
        disabled={!file || isUploading}
        className={`w-full flex justify-center py-3 px-4 rounded-lg text-white font-medium transition-colors ${
          file 
            ? 'bg-blue-600 hover:bg-blue-700' 
            : 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed'
        } ${isUploading ? 'opacity-75' : ''}`}
      >
        {isUploading ? (
          <>
            <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
            Processing...
          </>
        ) : (
          'Create Karaoke Track'
        )}
      </button>
      
      <p className="text-xs text-center text-gray-500 dark:text-gray-400">
        By uploading, you agree to our Terms of Service and Privacy Policy.
      </p>
    </div>
  );
}

// YouTube Input Component
function YouTubeInput() {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url) return;
    
    // Basic YouTube URL validation
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/;
    if (!youtubeRegex.test(url)) {
      alert('Please enter a valid YouTube URL');
      return;
    }
    
    setIsLoading(true);
    try {
      // Import upload service dynamically to avoid circular dependencies
      const { uploadService } = await import('../../services/uploadService');
      const response = await uploadService.uploadYouTube(url);
      
      // Store task_id and file_id in localStorage
      if (response.task_id) {
        localStorage.setItem('karaoke_task_id', response.task_id);
      }
      if (response.file_id) {
        localStorage.setItem('karaoke_file_id', response.file_id);
      }
      
      // Redirect to processing page with task_id
      window.location.href = `/processing?task_id=${response.task_id}`;
    } catch (error) {
      console.error('Error processing YouTube URL:', error);
      // Show more detailed error message
      const errorMessage = error.message || error.toString() || 'Unknown error occurred';
      alert(`Failed to process YouTube URL: ${errorMessage}\n\nPlease make sure:\n1. The backend server is running\n2. The YouTube URL is valid\n3. Check the browser console for more details`);
      setIsLoading(false);
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center justify-center">
          <div className="p-3 rounded-full bg-red-50 dark:bg-red-900/30">
            <Youtube className="h-8 w-8 text-red-600 dark:text-red-400" />
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-medium text-center text-gray-900 dark:text-white mb-2">
            Enter YouTube URL
          </h3>
          <p className="text-sm text-center text-gray-500 dark:text-gray-400 mb-6">
            Paste a YouTube link to create karaoke from any song
          </p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <button
              type="submit"
              disabled={!url || isLoading}
              className={`w-full flex justify-center py-3 px-4 rounded-lg text-white font-medium transition-colors ${
                url 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed'
              } ${isLoading ? 'opacity-75' : ''}`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
                  Processing...
                </>
              ) : (
                'Create from YouTube'
              )}
            </button>
          </form>
        </div>
      </div>
      
      <div className="relative">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
            or
          </span>
        </div>
      </div>
      
      <button
        type="button"
        className="w-full flex items-center justify-center py-3 px-4 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
      >
        <Upload className="h-5 w-5 mr-2 text-gray-500" />
        Upload a file instead
      </button>
    </div>
  );
}

export default function UploadTabs() {
  const [activeTab, setActiveTab] = useState('file');

  const tabs = [
    { id: 'file', label: 'Upload File', icon: Upload, component: FileUpload },
    { id: 'youtube', label: 'YouTube', icon: Youtube, component: YouTubeInput },
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component;
  const TabIcon = tabs.find(tab => tab.id === activeTab)?.icon;

  return (
    <div className="w-full">
      <div className="flex space-x-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg mb-8">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center py-3 px-4 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <Icon className={`h-5 w-5 mr-2 ${isActive ? 'text-blue-600 dark:text-blue-400' : ''}`} />
              {tab.label}
            </button>
          );
        })}
      </div>
      
      <div className="mt-2">
        {ActiveComponent && <ActiveComponent />}
      </div>
    </div>
  );
}
