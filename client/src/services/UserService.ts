import apiClient from '../utils/apiClient.js';

export const createUser = async (userData: any) => {
    const response = await apiClient.post('/users', userData);
    return response.data;
};

export const getAllUsers = async () => {
    const response = await apiClient.get('/users');
    return response.data;
};

export const deactivateUser = async (userId: number) => {
    const response = await apiClient.put(`/users/${userId}/deactivate`);
    return response.data;
};
