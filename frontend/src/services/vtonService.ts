import axiosInstance from '../utils/axiosConfig';

export interface VtonStatusResponse {
    success: boolean;
    jobId: string;
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
    resultImage?: string;
    error?: string;
    executionTimeMs?: number;
    remainingQuota?: number;
}

export const generateVton = async (personImage: File, garmentImage: File): Promise<VtonStatusResponse> => {
    const formData = new FormData();
    formData.append('person_image', personImage);
    formData.append('garment_image', garmentImage);

    const response = await axiosInstance.post('/vton/generate', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const checkVtonStatus = async (jobId: string): Promise<VtonStatusResponse> => {
    const response = await axiosInstance.get(`/vton/status/${jobId}`);
    return response.data;
};

export const getVtonStats = async () => {
    const response = await axiosInstance.get('/vton/stats');
    return response.data;
};
