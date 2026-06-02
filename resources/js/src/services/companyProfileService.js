import { apiClient } from './apiClient';

export async function fetchCompanyProfile() {
    const response = await apiClient.get('/administration/company-profile');

    return response.data.profile;
}

export async function saveCompanyProfile(values, existingProfileId = null) {
    const formData = new FormData();

    Object.entries(values).forEach(([key, value]) => {
        if (value === null || value === undefined) {
            return;
        }

        if (value instanceof File) {
            formData.append(key, value);
            return;
        }

        formData.append(key, typeof value === 'boolean' ? (value ? '1' : '0') : value);
    });

    if (existingProfileId) {
        formData.append('_method', 'PUT');
    }

    const url = existingProfileId
        ? `/administration/company-profile/${existingProfileId}`
        : '/administration/company-profile';

    const response = await apiClient.post(url, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data;
}
