import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthService } from '../services/auth';

interface User {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
    twoFactorEnabled?: boolean;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (userData: any) => void;
    logout: () => void;
    updateUser: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    // Restore session from HTTP-only cookie on mount
    useEffect(() => {
        const checkAuth = async () => {
            try {
                // Initialize CSRF Token
                await AuthService.fetchCsrfToken();
                // Call refresh endpoint to get initial Access Token
                const data = await AuthService.refreshSession();
                setUser(data.user);
            } catch (error) {
                // Not authenticated or session expired
                setUser(null);
            } finally {
                setLoading(false);
            }
        };
        checkAuth();
    }, []);

    const login = (userData: any) => {
        setUser(userData);
    };

    const logout = () => {
        AuthService.logout();
        setUser(null);
    };

    const updateUser = (data: Partial<User>) => {
        if (user) {
            const updatedUser = { ...user, ...data };
            setUser(updatedUser);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
