import { api } from './api';

// Processing service
export const processingService = {
  getStatus: async (taskId) => {
    try {
      const response = await api.get(`/api/task/${taskId}`);
      return response;
    } catch (error) {
      console.error('Error fetching task status:', error);
      throw error;
    }
  }
};
