// frontend/src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [admin, setAdmin] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('adminToken'));
    const [loading, setLoading] = useState(true);

    // Normalize API base: ensure no trailing `/api` or slash to avoid duplicate paths
    const rawBase = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    const API_BASE_URL = rawBase.replace(/\/?api\/?$/i, '').replace(/\/$/, '');

    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            loadAdmin();
        } else {
            setLoading(false);
        }
    }, [token]);

    const loadAdmin = async () => {
        try {
            // ✅ Có /api ở đây
            const response = await axios.get(`${API_BASE_URL}/api/auth/me`);
            setAdmin(response.data.data);
        } catch (error) {
            logout();
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            // ✅ Có /api ở đây
            const response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
                email,
                password
            });

            const { token: newToken, admin: adminData } = response.data.data;

            localStorage.setItem('adminToken', newToken);
            setToken(newToken);
            setAdmin(adminData);
            axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed'
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('adminToken');
        setToken(null);
        setAdmin(null);
        delete axios.defaults.headers.common['Authorization'];
    };

    const value = {
        admin,
        token,
        loading,
        login,
        logout,
        isAuthenticated: !!token && !!admin
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};