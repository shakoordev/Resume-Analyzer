import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const uploadResume = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    // Axios default is application/json — that breaks multipart. Never set multipart
    // without boundary; omit Content-Type so the browser adds multipart + boundary.
    const response = await apiClient.post('/resumes/upload', formData, {
        transformRequest: [(data, headers) => {
            if (data instanceof FormData) {
                delete headers['Content-Type'];
            }
            return data;
        }],
    });
    return response.data;
};

export const getJobMatches = async (resumeId) => {
    const response = await apiClient.get(`/jobs/matches/${resumeId}`);
    return response.data;
};

export const getResumeAnalysis = async (resumeId) => {
    const response = await apiClient.get(`/resumes/${resumeId}`);
    return response.data;
};

export const login = async (username, password) => {
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);
    const response = await apiClient.post('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    return response.data;
};

export const signup = async (username, email, password) => {
    const response = await apiClient.post('/auth/signup', { username, email, password });
    return response.data;
};

export const getUserMe = async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
};
