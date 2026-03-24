import api from './axios';

export const usersService = {
    getAll: async () => {
        const response = await api.get('/users');
        return response.data;
    },
    update: async (id, userData) => {
        const response = await api.put(`/users/${id}`, userData);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/users/${id}`);
        return response.data;
    }
};
