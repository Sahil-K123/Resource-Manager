import apiClient from '../utils/apiClient.js';

export const getAllAllocations = async () => {
    const response = await apiClient.get('/allocations');
    return response.data;
};

export const getAllocationsByProfile = async (profileId: number) => {
    const response = await apiClient.get(`/allocations/profile/${profileId}`);
    return response.data;
};

export const getAllocationsByProject = async (projectId: number) => {
    const response = await apiClient.get(`/allocations/project/${projectId}`);
    return response.data;
};

export const createAllocation = async (allocationData: any) => {
    const response = await apiClient.post('/allocations', allocationData);
    return response.data;
};

export const deleteAllocation = async (id: number) => {
    const response = await apiClient.delete(`/allocations/${id}`);
    return response.data;
};

export const endAllocation = async (id: number) => {
    const response = await apiClient.put(`/allocations/${id}/end`);
    return response.data;
};
