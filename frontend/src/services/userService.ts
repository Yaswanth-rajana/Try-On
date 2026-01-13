import axiosInstance from '../utils/axiosConfig';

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
    const response = await axiosInstance.get('/users/favorites');
    return response.data;
  },

  // Toggle favorite
  toggleFavorite: async (clothingId: string): Promise<string[]> => {
    console.log(`[UserService] Toggling favorite for ID: ${clothingId}`);
    try {
      const response = await axiosInstance.post('/users/favorites', { clothingId });
      return response.data;
    } catch (error: any) {
      console.error("[UserService] Toggle favorite failed:", error);
      throw error;
    }
  },

  // Get history
  getHistory: async () => {
    const response = await axiosInstance.get('/users/history');
    return response.data;
  },

  // Add to history
  addToHistory: async (image: string, clothingId: string) => {
    const response = await axiosInstance.post('/users/history', { image, clothingId });
    return response.data;
  },

  // Get User Wardrobe (Imported Items)
  getWardrobe: async () => {
    const response = await axiosInstance.get('/users/wardrobe');
    return response.data;
  },

  // Add to Wardrobe
  addToWardrobe: async (image: string, originalUrl?: string, name?: string, category?: string, publicId?: string, imageHash?: string) => {
    const response = await axiosInstance.post('/users/wardrobe', { image, originalUrl, name, category, publicId, imageHash });
    return response.data;
  },

  // Remove from Wardrobe
  removeFromWardrobe: async (itemId: string) => {
    const response = await axiosInstance.delete(`/users/wardrobe/${itemId}`);
    return response.data;
  }
};
