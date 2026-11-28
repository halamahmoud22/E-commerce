import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => localStorage.getItem('token') || null);
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem('user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });
    const [isLoading, setIsLoading] = useState(true);

    // Verify token on mount or token change
    useEffect(() => {
        async function verifyUser() {
            if (!token) {
                setIsLoading(false);
                return;
            }

            try {
                const userData = await api.get('/user');
                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));
            } catch (err) {
                console.warn('Session expired or invalid token:', err.message);
                logoutLocally();
            } finally {
                setIsLoading(false);
            }
        }

        verifyUser();

        // Listen for 401 events from api/client
        function handleUnauthorized() {
            logoutLocally();
        }

        window.addEventListener('auth:unauthorized', handleUnauthorized);
        return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
    }, [token]);

    function login(authData) {
        localStorage.setItem('token', authData.token);
        if (authData.user) {
            localStorage.setItem('user', JSON.stringify(authData.user));
        }
        setToken(authData.token);
        setUser(authData.user);
    }

    async function logout() {
        try {
            if (token) {
                await api.post('/logout').catch(() => {});
            }
        } finally {
            logoutLocally();
        }
    }

    function logoutLocally() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    }

    function updateUser(updatedUserData) {
        const merged = { ...user, ...updatedUserData };
        setUser(merged);
        localStorage.setItem('user', JSON.stringify(merged));
    }

    const isAdmin = Boolean(
        user && (user.role === 'admin' || user.role === 'super_admin')
    );

    const isSuperAdmin = Boolean(
        user && user.role === 'super_admin'
    );

    const value = {
        token,
        user,
        isLoading,
        isAdmin,
        isSuperAdmin,
        login,
        logout,
        updateUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
