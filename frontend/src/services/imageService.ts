import axiosInstance from '../utils/axiosConfig';

export interface ProxyImageResponse {
    imageUrl: string;
    originalUrl?: string;
    publicId?: string;
    imageHash?: string;
}

export const fetchProxyImage = async (imageUrl: string): Promise<ProxyImageResponse> => {
    // If it's already a data URI, wrap it in the object structure
    if (imageUrl.startsWith('data:')) {
        return { imageUrl, originalUrl: imageUrl };
    }

    try {
        const response = await axiosInstance.post('/fetch-image', { imageUrl });
        return response.data; // Returns { imageUrl, originalUrl, publicId, imageHash }
    } catch (error) {
        console.error("Error fetching proxy image:", error);
        throw error;
    }
};
