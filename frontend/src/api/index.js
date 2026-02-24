import axios from "axios";

const apiClient = axios.create({
    baseURL: "http://localhost:3000/api",
    headers: {
        "Content-Type": "application/json",
        "accept": "application/json",
    }
});

export const api = {
    getCatalogs: async () => {
        let response = await apiClient.get("/catalogs");
        return response.data;
    },

    getCatalogById: async (id) => {
        let response = await apiClient.get(`/catalogs/${id}`);
        return response.data;
    },

    createCatalog: async (catalog) => {
        let response = await apiClient.post("/catalogs", catalog);
        return response.data;
    },

    updateCatalog: async (id, catalog) => {
        let response = await apiClient.patch(`/catalogs/${id}`, catalog);
        return response.data;
    },

    deleteCatalog: async (id) => {
        let response = await apiClient.delete(`/catalogs/${id}`);
        return response.data;
    }
}
