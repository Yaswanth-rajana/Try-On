import { fetchClothingItems } from './api';
import { ClothingItem } from '../types';

export const getClothingItems = async (): Promise<ClothingItem[]> => {
    const items = await fetchClothingItems();
    return items.map((item: any) => {
        // Enriched with mock metadata for demo purposes
        let metadata = {
            widthMultiplier: 2.4, // Default
            verticalOffset: 0.45,
            rotationOffset: 0
        };

        const nameLower = item.name.toLowerCase();
        const categoryLower = (item.category || '').toLowerCase();

        if (categoryLower === 'dresses' || nameLower.includes('dress')) {
            metadata = { ...metadata, widthMultiplier: 2.2, verticalOffset: 0.45 }; // Slimmer fit
        } else if (nameLower.includes('oversized') || nameLower.includes('jacket') || nameLower.includes('hoodie')) {
            metadata = { ...metadata, widthMultiplier: 2.7, verticalOffset: 0.4 }; // Wider fit, slightly higher
        } else if (nameLower.includes('t-shirt') || nameLower.includes('polo')) {
            metadata = { ...metadata, widthMultiplier: 2.5, verticalOffset: 0.45 };
        }

        return {
            ...item,
            id: item._id || item.id,
            metadata
        };
    });
};
