import axios from 'axios';
import { state } from './AppState.js';

const apiClient = axios.create({
    baseURL: 'http://localhost:3000/api',
});

apiClient.interceptors.request.use(
    (config) => {
        const token = state.getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default apiClient;
