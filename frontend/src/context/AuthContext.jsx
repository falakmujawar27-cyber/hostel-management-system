
import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({children}){
    const [user, setUser] = useState(() => {
        const stored = localStorage.getItem('hms_user');
        return stored ? JSON.parse(stored) : null;
    });

    const [loading, setLoading] = useState(true);

    const refreshUser = async () => {
        const res = await api.get('/auth/me');
        setUser(res.data.user);
        localStorage.setItem('hms_user', JSON.stringify(res.data.user));
        return res.data.user;
    };

    useEffect(() => {
        const token = localStorage.getItem('hms_token');
        if(!token){
            setLoading(false);
            return;
        }
        refreshUser()
            .catch(() => {
                localStorage.removeItem('hms_token');
                localStorage.removeItem('hms_user');
                setUser(null);
            })
            .finally(() => setLoading(false));
    }, []);

    const login = async (email, password) => {
        const res = await api.post('/auth/login', {email, password});
        localStorage.setItem('hms_token', res.data.token);
        localStorage.setItem('hms_user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        return res.data.user;
    };

    const register = async(payload) => {
        const res = await api.post('/auth/register', payload);
        localStorage.setItem('hms_token', res.data.token);
        localStorage.setItem('hms_user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        return res.data.user;
    };

    const logout = () => {
        localStorage.removeItem('hms_token');
        localStorage.removeItem('hms_user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{user, loading, login, register, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
