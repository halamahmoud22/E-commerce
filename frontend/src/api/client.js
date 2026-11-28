import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

/**
 * Axios instance configuration
 */
export const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
    },
});

/**
 * Request Interceptor:
 * Automatically injects the Sanctum Bearer token from localStorage into every outgoing request.
 */
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

/**
 * Response Interceptor:
 * 1. Unwraps response.data directly so all existing page components get the data payload directly.
 * 2. Catches 401 Unauthenticated errors to clean up tokens and notify the auth system.
 * 3. Extracts validation errors from Laravel nicely into a clean Error message.
 */
axiosInstance.interceptors.response.use(
    (response) => {
        return response.data;
    },
    (error) => {
        const status = error.response?.status;
        const data = error.response?.data;

        // Auto-logout on 401 Unauthenticated
        if (status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.dispatchEvent(new CustomEvent('auth:unauthorized'));
        }

        // Format clean error message from Laravel's response
        let errorMessage = data?.message || error.message || 'حدث خطأ في الاتصال بالخادم';
        if (data?.errors) {
            const firstErrorField = Object.keys(data.errors)[0];
            if (firstErrorField && data.errors[firstErrorField][0]) {
                errorMessage = data.errors[firstErrorField][0];
            }
        }

        const customError = new Error(errorMessage);
        customError.status = status;
        customError.data = data;
        customError.originalError = error;

        return Promise.reject(customError);
    }
);

/**
 * Standard API wrapper matching Axios conventions and preserving full compatibility with our components
 */
export const api = {
    get: (endpoint, params = {}) => {
        return axiosInstance.get(endpoint, { params });
    },

    post: (endpoint, data = {}, config = {}) => {
        return axiosInstance.post(endpoint, data, config);
    },

    put: (endpoint, data = {}, config = {}) => {
        return axiosInstance.put(endpoint, data, config);
    },

    patch: (endpoint, data = {}, config = {}) => {
        return axiosInstance.patch(endpoint, data, config);
    },

    delete: (endpoint, config = {}) => {
        return axiosInstance.delete(endpoint, config);
    },
};

export default api;
