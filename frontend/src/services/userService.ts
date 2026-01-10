import axios from 'axios';
import { API_BASE_URL } from './api';

const api = axios.create({
  baseURL: `${API_BASE_URL}/v1`,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface FavoriteItem {
  _id: string;
  id: string;
  name: string;
  image: string;
  category: string;
}

export const userService = {
  // Get all favorites
  getFavorites: async (): Promise<string[]> => {
    const response = await api.get('/users/favorites');
    return response.data;
  },

  // Toggle favorite
  toggleFavorite: async (clothingId: string): Promise<string[]> => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      throw new Error("No authentication token found");
    }
    console.log(`[UserService] Toggling favorite for ID: ${clothingId}`);
    try {
      const response = await api.post('/users/favorites', { clothingId });
      return response.data;
    } catch (error: any) {
      console.error("[UserService] Toggle favorite failed:", error);
      if (error.response) {
        console.error("[UserService] Server Error Details:", error.response.data);
      }
      throw error;
    }
  },

  // Get history
  getHistory: async () => {
    const response = await api.get('/users/history');
    return response.data;
  },

  // Add to history
  addToHistory: async (image: string, clothingId: string) => {
    const response = await api.post('/users/history', { image, clothingId });
    return response.data;
  },

  // Get User Wardrobe (Imported Items)
  getWardrobe: async () => {
    const response = await api.get('/users/wardrobe');
    return response.data;
  },

  // Add to Wardrobe
  addToWardrobe: async (image: string, originalUrl?: string, name?: string, category?: string, publicId?: string, imageHash?: string) => {
    const response = await api.post('/users/wardrobe', { image, originalUrl, name, category, publicId, imageHash });
    return response.data;
  },

  // Remove from Wardrobe
  removeFromWardrobe: async (itemId: string) => {
    const response = await api.delete(`/users/wardrobe/${itemId}`);
    return response.data;
  }
};

