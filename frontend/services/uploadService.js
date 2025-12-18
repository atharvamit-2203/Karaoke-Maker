import { api } from './api';

// Upload service
export const uploadService = {
  uploadFile: async (file, artist = null, title = null) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (artist) formData.append('artist', artist);
      if (title) formData.append('title', title);
      
      const response = await api.postFormData('/api/upload/', formData);
      return response;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  },
  
  uploadYouTube: async (youtubeUrl, artist = null, title = null) => {
    try {
      const response = await api.post('/api/youtube/', {
        url: youtubeUrl,
        artist: artist,
        title: title
      });
      return response;
    } catch (error) {
      console.error('Error processing YouTube URL:', error);
      throw error;
    }
  }
};
