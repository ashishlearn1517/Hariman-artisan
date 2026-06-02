import { apiClient } from './apiClient';

function normalize(values) {
    return Object.fromEntries(
        Object.entries(values).map(([key, value]) => [key, typeof value === 'boolean' ? (value ? 1 : 0) : value]),
    );
}

export async function fetchDepartments(params = {}) {
    const response = await apiClient.get('/administration/departments', { params });
    return response.data;
}

export async function saveDepartment(values, id = null) {
    const response = await apiClient.post(id ? `/administration/departments/${id}` : '/administration/departments', {
        ...normalize(values),
        _method: id ? 'PUT' : undefined,
    });
    return response.data;
}

export async function toggleDepartment(id) {
    const response = await apiClient.post(`/administration/departments/${id}/toggle`);
    return response.data;
}

export async function fetchDesignations(params = {}) {
    const response = await apiClient.get('/administration/designations', { params });
    return response.data;
}

export async function saveDesignation(values, id = null) {
    const response = await apiClient.post(id ? `/administration/designations/${id}` : '/administration/designations', {
        ...normalize(values),
        _method: id ? 'PUT' : undefined,
    });
    return response.data;
}

export async function toggleDesignation(id) {
    const response = await apiClient.post(`/administration/designations/${id}/toggle`);
    return response.data;
}
