import { API_BASE_URL } from './api';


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
        const response = await fetch(`${API_BASE_URL}/v1/fetch-image`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ imageUrl }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to fetch image');
        }

        const data = await response.json();
        return data; // Returns { imageUrl, originalUrl, publicId, imageHash }
    } catch (error) {
        console.error("Error fetching proxy image:", error);
        throw error;
    }
};
