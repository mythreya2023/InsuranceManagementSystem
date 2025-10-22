import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// Create the AuthContext
const AuthContext = createContext();

// Custom hook to use the AuthContext
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

// AuthProvider component
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Check for existing session on app load
     useEffect(() => {
        const savedUser = localStorage.getItem('ims_user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    // Login function
    const login = async (email, password) => {
        try {
            setLoading(true);
            setError(null);

            // Fetch users from the API
            const response = await axios.post('http://localhost:8080/auth/login', {
                email,
                password
            });
            const user = response.data;

            console.log('Login successful:', user);
            setUser(user);
            localStorage.setItem('ims_user', JSON.stringify(user));
            return user;
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    // Logout function
    const logout = () => {
        setUser(null);
        setError(null);
        localStorage.removeItem('ims_user');
    };

    // Check if user has specific role
    const hasRole = (requiredRole) => {
        return user && user.role === requiredRole.toUpperCase();
    };

    // Check if user is authenticated
    const isAuthenticated = () => {
        return user !== null;
    };

    // Get user role
    const getUserRole = () => {
        return user?.role || null;
    };

    // Get user profile
    const getUserProfile = () => {
        const profile = {
            name: user?.name || '',
            email: user?.email || ''
        }
        return profile;
    };

    // Check if current route is allowed for user's role
    const isRouteAllowed = (route, userRole) => {
        const roleRoutes = {
            ADMIN: ['/admin', '/dashboard', '/users', '/policies', '/agents', '/customers', '/claims', '/reports', '/settings'],
            AGENT: ['/agent', '/dashboard', '/customers', '/policies', '/claims', '/profile'],
            CUSTOMER: ['/customer', '/dashboard', '/policies', '/claims', '/profile', '/notifications']
        };

        const allowedRoutes = roleRoutes[userRole] || [];
        return allowedRoutes.some(allowedRoute => route.startsWith(allowedRoute));
    };

    // Get theme class based on user role
    const getThemeClass = () => {
        switch (user?.role) {
            case 'ADMIN':
                return 'theme-admin';
            case 'AGENT':
                return 'theme-agent';
            case 'CUSTOMER':
                return 'theme-customer';
            default:
                return '';
        }
    };

    // Context value
    const value = {
        user,
        loading,
        error,
        login,
        logout,
        hasRole,
        isAuthenticated,
        getUserRole,
        getUserProfile,
        isRouteAllowed,
        getThemeClass,
        setError
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};