import { apiClient } from './apiClient';

function appendFormValue(formData, key, value) {
    if (value === null || value === undefined) return;
    if (value instanceof File) {
        formData.append(key, value);
        return;
    }
    formData.append(key, typeof value === 'boolean' ? (value ? '1' : '0') : value);
}

export async function fetchUsers(params = {}) {
    const response = await apiClient.get('/administration/users', { params });
    return response.data;
}

export async function saveUser(values, id = null) {
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => appendFormValue(formData, key, value));
    if (id) formData.append('_method', 'PUT');

    const response = await apiClient.post(id ? `/administration/users/${id}` : '/administration/users', formData);
    return response.data;
}

export async function toggleUser(id) {
    const response = await apiClient.post(`/administration/users/${id}/toggle`);
    return response.data;
}

export async function fetchRoles() {
    const response = await apiClient.get('/administration/roles');
    return response.data.roles;
}

export async function saveRole(values, id = null) {
    const response = await apiClient.post(id ? `/administration/roles/${id}` : '/administration/roles', {
        ...values,
        _method: id ? 'PUT' : undefined,
        is_active: values.is_active ? 1 : 0,
    });
    return response.data;
}

export async function fetchPermissions() {
    const response = await apiClient.get('/administration/permissions');
    return response.data.permissions;
}
