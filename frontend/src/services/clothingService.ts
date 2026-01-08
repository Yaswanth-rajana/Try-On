import { fetchClothingItems } from './api';
import { ClothingItem } from '../types';

export const getClothingItems = async (): Promise<ClothingItem[]> => {
    const items = await fetchClothingItems();
    return items.map((item: any) => ({
        ...item,
        id: item._id || item.id // Use _id if available (MongoDB), fallback to id
    }));
};
