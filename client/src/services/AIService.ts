import apiClient from '../utils/apiClient.js';

export const matchSkills = async (prompt: string) => {
    const response = await apiClient.post('/ai/skill-match', { prompt });
    return response.data;
};

export const getRiskSummary = async (projectId: number) => {
    const response = await apiClient.get(`/ai/risk-summary/${projectId}`);
    return response.data;
};

export const teamBuilder = async (roles: any[]) => {
    const response = await apiClient.post('/ai/team-builder', { roles });
    return response.data;
};
