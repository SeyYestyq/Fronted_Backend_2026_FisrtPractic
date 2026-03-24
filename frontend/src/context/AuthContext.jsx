import { createContext, useState, useEffect, useContext } from 'react';
import { authService } from '../api/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('accessToken');
            if (token) {
                try {
                    const userData = await authService.getMe();
                    setUser(userData);
                } catch (error) {
                    console.error('Failed to fetch user:', error);
                    // Axios interceptor should handle removing tokens if they are invalid
                    if (!localStorage.getItem('accessToken')) {
                        setUser(null);
                    }
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        };

        checkAuth();
    }, []);

    const login = async (email, password) => {
        setLoading(true);
        try {
            const data = await authService.login(email, password);
            localStorage.setItem('accessToken', data.accessToken);
            localStorage.setItem('refreshToken', data.refreshToken);

            // Запрашиваем информацию о пользователе после логина
            const userData = await authService.getMe();
            setUser(userData);
            return { success: true };
        } catch (error) {
            console.error('Login error', error);
            return {
                success: false,
                message: error.response?.data?.error || 'Произошла ошибка при входе'
            };
        } finally {
            setLoading(false);
        }
    };

    const register = async (userData) => {
        setLoading(true);
        try {
            await authService.register(userData);
            // Сразу логиним после успешной регистрации
            return await login(userData.email, userData.password);
        } catch (error) {
            console.error('Register error', error);
            return {
                success: false,
                message: error.response?.data?.error || 'Произошла ошибка при регистрации'
            };
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setUser(null);
    };

    const value = {
        user,
        isAuth: !!user,
        loading,
        login,
        register,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
