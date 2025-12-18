"use client";

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { processingService } from '../../services/processingService';

const steps = [
  { id: 'upload', label: 'Uploading file', duration: 2000 },
  { id: 'separate', label: 'Separating vocals and instruments', duration: 5000 },
  { id: 'karaoke', label: 'Generating karaoke track', duration: 3000 },
  { id: 'chorus', label: 'Detecting and removing chorus sections', duration: 2000 },
  { id: 'lyrics', label: 'Syncing lyrics', duration: 3000 },
];

export default function ProcessingPage() {
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [taskId, setTaskId] = useState(null);
  const [fileId, setFileId] = useState(null);
  const [taskProgress, setTaskProgress] = useState(0);
  const [error, setError] = useState(null);

  // Initialize task_id from URL params or localStorage
  useEffect(() => {
    const urlTaskId = searchParams?.get('task_id');
    const storedTaskId = localStorage.getItem('karaoke_task_id');
    const storedFileId = localStorage.getItem('karaoke_file_id');
    
    if (urlTaskId) {
      setTaskId(urlTaskId);
      localStorage.setItem('karaoke_task_id', urlTaskId);
    } else if (storedTaskId) {
      setTaskId(storedTaskId);
    }
    
    if (storedFileId) {
      setFileId(storedFileId);
    }
  }, [searchParams]);

  // Poll task status if we have a task_id
  useEffect(() => {
    if (!taskId) return;
    
    const pollTaskStatus = async () => {
      try {
        const status = await processingService.getStatus(taskId);
        
        // Update progress based on backend progress (0-1 scale)
        setTaskProgress(status.progress * 100);
        
        // Map backend progress to steps
        const stepIndex = Math.floor(status.progress * steps.length);
        if (stepIndex < steps.length) {
          setCurrentStep(stepIndex);
          setProgress((status.progress * steps.length - stepIndex) * 100);
        }
        
        if (status.status === 'completed') {
          setCompleted(true);
          setCurrentStep(steps.length - 1);
          setProgress(100);
          
          // Store file_id if available
          if (status.download_url) {
            const extractedFileId = status.download_url.match(/\/([^/]+)\.wav$/)?.[1];
            if (extractedFileId) {
              setFileId(extractedFileId);
              localStorage.setItem('karaoke_file_id', extractedFileId);
            }
          }
        } else if (status.status === 'error') {
          setError(status.error || 'Processing failed');
        } else if (status.status === 'processing') {
          // Continue polling
          setTimeout(pollTaskStatus, 2000);
        }
      } catch (err) {
        console.error('Error polling task status:', err);
        setError('Failed to check processing status');
      }
    };
    
    pollTaskStatus();
  }, [taskId]);

  // Fallback: animate steps if no task_id (simulation mode)
  useEffect(() => {
    if (taskId) return; // Don't run simulation if we have a real task
    
    if (currentStep < steps.length) {
      const step = steps[currentStep];
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              if (currentStep + 1 >= steps.length) {
                setCompleted(true);
              } else {
                setCurrentStep((prevStep) => prevStep + 1);
                setProgress(0);
              }
            }, 500);
            return 100;
          }
          return prev + (100 / (step.duration / 100));
        });
      }, 100);

      return () => clearInterval(interval);
    }
  }, [currentStep, steps.length, taskId]);

  const overallProgress = taskId 
    ? taskProgress 
    : ((currentStep + (progress / 100)) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {completed ? 'Processing Complete!' : 'Processing Your Song'}
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              {completed
                ? 'Your karaoke track is ready to play.'
                : 'Our AI is working its magic. This may take a few minutes.'
              }
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            {!completed && (
              <div className="mb-6">
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                  <span>Overall Progress</span>
                  <span>{Math.round(overallProgress)}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${overallProgress}%` }}
                  ></div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center space-x-4">
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    index < currentStep
                      ? 'bg-green-500 text-white'
                      : index === currentStep && !completed
                      ? 'bg-blue-500 text-white animate-pulse'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-400'
                  }`}>
                    {index < currentStep ? (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    ) : index === currentStep && !completed ? (
                      <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      <span className="text-sm font-medium">{index + 1}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${
                      index <= currentStep ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {step.label}
                    </p>
                    {index === currentStep && !completed && (
                      <div className="mt-1">
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1">
                          <div
                            className="bg-blue-600 h-1 rounded-full transition-all duration-100"
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <div className="mt-8 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-800 dark:text-red-200 font-medium">Error</p>
                <p className="text-red-600 dark:text-red-300 text-sm mt-1">{error}</p>
              </div>
            )}

            {completed && !error && (
              <div className="mt-8 text-center">
                <Link
                  href={`/player?task_id=${taskId || ''}&file_id=${fileId || ''}`}
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Start Singing
                  <svg className="ml-2 -mr-1 w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
