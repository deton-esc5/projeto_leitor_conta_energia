import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
});

export const invoiceService = {
    upload: async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post('/faturas/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    confirm: async (data: any) => {
        const response = await api.post('/faturas/confirmar', data);
        return response.data;
    },

    getStats: async () => {
        const response = await api.get('/dashboard/stats');
        return response.data;
    },
};

export default api;
