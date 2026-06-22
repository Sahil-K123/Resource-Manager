import apiClient from '../utils/apiClient.js';

export const getAllProfiles = async () => {
    const response = await apiClient.get('/employees');
    return response.data;
}

export const getProfileByUserId = async (userId: number) => {
    const response = await apiClient.get(`/employees/user/${userId}`);
    return response.data;
};

export const getTeamByManagerId = async (managerId: number) => {
    const response = await apiClient.get(`/employees/manager/${managerId}`);
    return response.data;
};

export const updateProfileDepartment = async (id: number, department: string) => {
    const response = await apiClient.put(`/employees/${id}/department`, { department });
    return response.data;
};

export const assignManager = async (profileId: number, managerId: number) => {
    const response = await apiClient.put(`/employees/${profileId}/manager`, { manager_id: managerId });
    return response.data;
};

export const getProfileSkills = async (profileId: number) => {
    const response = await apiClient.get(`/employees/${profileId}/skills`);
    return response.data;
};

export const addProfileSkill = async (profileId: number, skillData: any) => {
    const response = await apiClient.post(`/employees/${profileId}/skills`, skillData);
    return response.data;
};

export const updateProfileSkill = async (profileId: number, skillId: number, proficiency: string) => {
    const response = await apiClient.put(`/employees/${profileId}/skills/${skillId}`, { proficiency });
    return response.data;
};

export const removeProfileSkill = async (profileId: number, skillId: number) => {
    const response = await apiClient.delete(`/employees/${profileId}/skills/${skillId}`);
    return response.data;
};

export const deactivateUser = async (profileId: number) => {
    const response = await apiClient.put(`/employees/${profileId}/deactivate`);
    return response.data;
};

export const getRecentActivityTags = async (profileId: number) => {
    const response = await apiClient.get(`/employees/${profileId}/activity-tags`);
    return response.data;
};

