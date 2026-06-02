import { apiClient } from './apiClient';

export async function fetchProductMaster(master, params = {}) {
    const response = await apiClient.get(`/product-management/masters/${master}`, { params });
    return response.data;
}

export async function saveProductMaster(master, values, id = null) {
    const response = await apiClient.post(id ? `/product-management/masters/${master}/${id}` : `/product-management/masters/${master}`, {
        ...values,
        _method: id ? 'PUT' : undefined,
        is_active: values.is_active ? 1 : 0,
        is_default: values.is_default ? 1 : 0,
    });
    return response.data;
}

export async function toggleProductMaster(master, id) {
    const response = await apiClient.post(`/product-management/masters/${master}/${id}/toggle`);
    return response.data;
}

export async function fetchProducts(params = {}) {
    const response = await apiClient.get('/product-management/products', { params });
    return response.data;
}

export async function fetchProduct(id) {
    const response = await apiClient.get(`/product-management/products/${id}`);
    return response.data.product;
}

export async function saveProduct(values, id = null) {
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
        if (value === null || value === undefined) return;
        if (Array.isArray(value)) {
            value.forEach((item, index) => {
                if (item instanceof File) formData.append(`${key}[]`, item);
                else if (typeof item === 'object') Object.entries(item).forEach(([childKey, childValue]) => formData.append(`${key}[${index}][${childKey}]`, childValue ?? ''));
                else formData.append(`${key}[]`, item);
            });
            return;
        }
        formData.append(key, typeof value === 'boolean' ? (value ? '1' : '0') : value);
    });
    if (id) formData.append('_method', 'PUT');
    const response = await apiClient.post(id ? `/product-management/products/${id}` : '/product-management/products', formData);
    return response.data;
}

export async function toggleProduct(id) {
    const response = await apiClient.post(`/product-management/products/${id}/toggle`);
    return response.data;
}

export async function deleteProduct(id) {
    const response = await apiClient.delete(`/product-management/products/${id}`);
    return response.data;
}

export async function deleteProductImage(productId, imageId) {
    const response = await apiClient.delete(`/product-management/products/${productId}/images/${imageId}`);
    return response.data;
}

export async function deleteProductDocument(productId, documentId) {
    const response = await apiClient.delete(`/product-management/products/${productId}/documents/${documentId}`);
    return response.data;
}

export async function deleteProductVideo(productId, videoId) {
    const response = await apiClient.delete(`/product-management/products/${productId}/videos/${videoId}`);
    return response.data;
}
