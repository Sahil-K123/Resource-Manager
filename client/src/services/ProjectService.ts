import apiClient from '../utils/apiClient.js';

export const getAllProjects = async (managerId?: number) => {
    const url = managerId ? `/projects?managerId=${managerId}` : '/projects';
    const response = await apiClient.get(url);
    return response.data;
};

export const getProjectById = async (id: number) => {
    const response = await apiClient.get(`/projects/${id}`);
    return response.data;
};

export const createProject = async (projectData: any) => {
    const response = await apiClient.post('/projects', projectData);
    return response.data;
};

export const updateProject = async (id: number, projectData: any) => {
    const response = await apiClient.put(`/projects/${id}`, projectData);
    return response.data;
};

export const getMilestones = async (projectId: number) => {
    const response = await apiClient.get(`/projects/${projectId}/milestones`);
    return response.data;
};

export const addMilestone = async (projectId: number, milestoneData: any) => {
    const response = await apiClient.post(`/projects/${projectId}/milestones`, milestoneData);
    return response.data;
};

export const updateMilestone = async (projectId: number, milestoneId: number, milestoneData: any) => {
    const response = await apiClient.put(`/projects/${projectId}/milestones/${milestoneId}`, milestoneData);
    return response.data;
};
