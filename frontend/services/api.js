import { API_BASE_URL } from '../utils/constants';

// API service wrapper
export const api = {
  get: async (url) => {
    try {
      const response = await fetch(`${API_BASE_URL}${url}`);
      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `API error: ${response.status} ${response.statusText}`;
        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.detail || errorMessage;
        } catch {
          errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
      }
      return await response.json();
    } catch (error) {
      if (error.message) {
        throw error;
      }
      throw new Error(`Network error: ${error.message || 'Failed to connect to server'}`);
    }
  },
  post: async (url, data) => {
    try {
      const response = await fetch(`${API_BASE_URL}${url}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `API error: ${response.status} ${response.statusText}`;
        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.detail || errorMessage;
        } catch {
          errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
      }
      return await response.json();
    } catch (error) {
      if (error.message) {
        throw error;
      }
      throw new Error(`Network error: ${error.message || 'Failed to connect to server'}`);
    }
  },
  postFormData: async (url, formData) => {
    try {
      const response = await fetch(`${API_BASE_URL}${url}`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `API error: ${response.status} ${response.statusText}`;
        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.detail || errorMessage;
        } catch {
          errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
      }
      return await response.json();
    } catch (error) {
      if (error.message) {
        throw error;
      }
      throw new Error(`Network error: ${error.message || 'Failed to connect to server'}`);
    }
  }
};
