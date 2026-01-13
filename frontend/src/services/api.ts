import axiosInstance from '../utils/axiosConfig';

export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5001/api';

export const fetchClothingItems = async () => {
    const response = await axiosInstance.get('/clothing');
    return response.data;
};
