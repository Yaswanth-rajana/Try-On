export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5001/api';

export const fetchClothingItems = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/v1/clothing`);
        if (!response.ok) {
            throw new Error('Failed to fetch clothing items');
        }
        return await response.json();
    } catch (error) {
        console.error("Error fetching clothing:", error);
        throw error;
    }
};
