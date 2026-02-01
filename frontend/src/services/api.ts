import axiosInstance from '../utils/axiosConfig';
import { API_BASE_URL as CONFIG_BASE_URL } from '../config';

export const API_BASE_URL = CONFIG_BASE_URL + '/api';

export const fetchClothingItems = async () => {
    const response = await axiosInstance.get('/clothing');
    return response.data;
};
