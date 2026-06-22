import apiClient from '../utils/apiClient.js';

export const createUser = async (userData: any) => {
    const response = await apiClient.post('/users', userData);
    return response.data;
};

export const getAllUsers = async () => {
    const response = await apiClient.get('/users');
    return response.data;
};

export const deactivateUser = async (identifier: string | number) => {
    const response = await apiClient.put(`/users/${identifier}/deactivate`);
    return response.data;
};

export const reactivateUser = async (userId: number) => {
    const response = await apiClient.put(`/users/${userId}/reactivate`);
    return response.data;
};

export const resetPassword = async (identifier: string | number, tempPassword: string) => {
    const response = await apiClient.put(`/users/${identifier}/reset-password`, { tempPassword });
    return response.data;
};
