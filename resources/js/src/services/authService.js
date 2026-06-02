import { apiClient, ensureCsrfCookie } from './apiClient';

export async function getCurrentUser() {
    const response = await apiClient.get('/auth/user');
    return response.data.user;
}

export async function login(payload) {
    await ensureCsrfCookie();
    const response = await apiClient.post('/auth/login', payload);
    return response.data.user;
}

export async function register(payload) {
    await ensureCsrfCookie();
    const response = await apiClient.post('/auth/register', payload);
    return response.data.user;
}

export async function forgotPassword(payload) {
    await ensureCsrfCookie();
    const response = await apiClient.post('/auth/forgot-password', payload);
    return response.data.message;
}

export async function logout() {
    await ensureCsrfCookie();
    await apiClient.post('/auth/logout');
}
