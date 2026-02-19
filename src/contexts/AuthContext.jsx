import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem('cbam_user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });
    const [loading, setLoading] = useState(true);

    // On mount: validate stored token
    useEffect(() => {
        const token = localStorage.getItem('cbam_token');
        if (token) {
            authAPI.me()
                .then((res) => {
                    setUser(res.data);
                    localStorage.setItem('cbam_user', JSON.stringify(res.data));
                })
                .catch(() => {
                    localStorage.removeItem('cbam_token');
                    localStorage.removeItem('cbam_user');
                    setUser(null);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = useCallback(async (email, password) => {
        const res = await authAPI.login({ email, password });
        const { access_token } = res.data;
        localStorage.setItem('cbam_token', access_token);

        const meRes = await authAPI.me();
        setUser(meRes.data);
        localStorage.setItem('cbam_user', JSON.stringify(meRes.data));
        return meRes.data;
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('cbam_token');
        localStorage.removeItem('cbam_user');
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
