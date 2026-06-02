import { useState } from 'react';

export function useApiForm(initialValues) {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState('');
    const [processing, setProcessing] = useState(false);

    function updateField(event) {
        const { name, value } = event.target;
        setValues((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({ ...current, [name]: undefined }));
    }

    function captureError(error, fallbackMessage = 'Something went wrong. Please try again.') {
        const response = error.response;
        const responseErrors = response?.data?.errors || {};
        const firstFieldError = Object.values(responseErrors).flat().find(Boolean);

        setStatus(firstFieldError || response?.data?.message || fallbackMessage);
        setErrors(responseErrors);
    }

    return {
        captureError,
        errors,
        processing,
        setErrors,
        setProcessing,
        setStatus,
        setValues,
        status,
        updateField,
        values,
    };
}
