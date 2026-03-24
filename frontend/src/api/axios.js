import axios from "axios";

// Получаем базовый URL для API
export const API_URL = "http://localhost:3000/api";

const api = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
        "accept": "application/json",
    }
});

// Добавляем токен к каждому запросу
api.interceptors.request.use(
    (config) => {
        const accessToken = localStorage.getItem('accessToken');
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Обрабатываем ошибки 401 и обновляем токен
api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        // Превентивный сценарий для login/register (не пытаемся обновить токен при ошибке логина)
        if (error.response?.status === 401 && originalRequest.url !== '/auth/login' && !originalRequest._retry) {
            originalRequest._retry = true;

            const refreshToken = localStorage.getItem('refreshToken');
            if (!refreshToken) {
                // Если нет рефреш-токена, сразу выкидываем ошибку (юзеру придется логиниться)
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                return Promise.reject(error);
            }

            try {
                // Пытаемся получить новую пару токенов, отправляя рефреш-токен в хидерах
                const response = await axios.post(`${API_URL}/auth/refresh`, {}, {
                    headers: {
                        'x-refresh-token': refreshToken
                    }
                });

                const newAccessToken = response.data.accessToken;
                const newRefreshToken = response.data.refreshToken;

                // Сохраняем новые токены
                localStorage.setItem('accessToken', newAccessToken);
                localStorage.setItem('refreshToken', newRefreshToken);

                // Повторяем изначальный запрос с новым токеном
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return api(originalRequest);

            } catch (refreshError) {
                // Если рефреш-токен протух или невалиден, очищаем сторадж
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                // В реальном приложении здесь обычно еще вызывают logout или редиректят на /login
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;
