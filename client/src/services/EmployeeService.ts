import apiClient from '../utils/apiClient.js';

export const getAllEmployees = async () => {
    const response = await apiClient.get('/employees');
    return response.data;
};

export const getEmployeeByUserId = async (userId: number) => {
    const response = await apiClient.get(`/employees/user/${userId}`);
    return response.data;
};

export const getTeamByManagerId = async (managerId: number) => {
    const response = await apiClient.get(`/employees/manager/${managerId}`);
    return response.data;
};

export const updateEmployeeDepartment = async (id: number, department: string) => {
    const response = await apiClient.put(`/employees/${id}/department`, { department });
    return response.data;
};

export const assignManager = async (employeeId: number, managerId: number) => {
    const response = await apiClient.put(`/employees/${employeeId}/manager`, { manager_id: managerId });
    return response.data;
};

export const getEmployeeSkills = async (employeeId: number) => {
    const response = await apiClient.get(`/employees/${employeeId}/skills`);
    return response.data;
};

export const addEmployeeSkill = async (employeeId: number, skillData: any) => {
    const response = await apiClient.post(`/employees/${employeeId}/skills`, skillData);
    return response.data;
};

export const updateEmployeeSkill = async (employeeId: number, skillId: number, proficiency: string) => {
    const response = await apiClient.put(`/employees/${employeeId}/skills/${skillId}`, { proficiency });
    return response.data;
};

export const removeEmployeeSkill = async (employeeId: number, skillId: number) => {
    const response = await apiClient.delete(`/employees/${employeeId}/skills/${skillId}`);
    return response.data;
};
