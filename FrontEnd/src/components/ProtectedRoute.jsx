import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaShieldAlt, FaExclamationTriangle } from 'react-icons/fa';

// Main Protected Route component
export const ProtectedRoute = ({ children, requiredRole = null, fallback = '/login' }) => {
    const { user, isAuthenticated, hasRole, loading } = useAuth();
    const location = useLocation();

    // Show loading while checking authentication
    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Verifying access...</p>
            </div>
        );
    }

    // Redirect to login if not authenticated
    if (!isAuthenticated()) {
        return <Navigate to={fallback} state={{ from: location }} replace />;
    }

    // Check role-based access if role is specified
    if (requiredRole && !hasRole(requiredRole)) {
        return <UnauthorizedAccess userRole={user?.role} requiredRole={requiredRole} />;
    }

    // Render the protected component
    return children;
};

// Admin Route Guard
export const AdminRoute = ({ children }) => {
    return (
        <ProtectedRoute requiredRole="ADMIN">
            {children}
        </ProtectedRoute>
    );
};

// Agent Route Guard  
export const AgentRoute = ({ children }) => {
    return (
        <ProtectedRoute requiredRole="AGENT">
            {children}
        </ProtectedRoute>
    );
};

// Customer Route Guard
export const CustomerRoute = ({ children }) => {
    return (
        <ProtectedRoute requiredRole="CUSTOMER">
            {children}
        </ProtectedRoute>
    );
};



// Unauthorized Access Component
const UnauthorizedAccess = ({ userRole, requiredRole, allowedRoles }) => {
    const { logout } = useAuth();

    const handleGoBack = () => {
        // Redirect to appropriate dashboard based on user role
        const roleDashboards = {
            'ADMIN': '/admin/dashboard',
            'AGENT': '/agent/dashboard', 
            'CUSTOMER': '/customer/dashboard'
        };

        const dashboardPath = roleDashboards[userRole] || '/login';
        window.location.href = dashboardPath;
    };

    const handleLogout = () => {
        logout();
        window.location.href = '/login';
    };

    return (
        <div className="unauthorized-container">
            <div className="unauthorized-icon">
                <FaShieldAlt />
            </div>
            <h1 className="unauthorized-title">Access Denied</h1>
            <p className="unauthorized-message">
                {requiredRole ? (
                    <>
                        This page requires <strong>{requiredRole}</strong> access. 
                        Your current role is <strong>{userRole}</strong>.
                    </>
                ) : allowedRoles ? (
                    <>
                        This page requires one of these roles: <strong>{allowedRoles.join(', ')}</strong>. 
                        Your current role is <strong>{userRole}</strong>.
                    </>
                ) : (
                    'You do not have permission to access this page.'
                )}
            </p>
            
            <div style={{display: 'flex', gap: '15px', marginTop: '30px'}}>
                <button onClick={handleGoBack} className="btn btn-primary">
                    Go to My Dashboard
                </button>
                <button onClick={handleLogout} className="btn btn-outline">
                    Login as Different User
                </button>
            </div>

            <div style={{
                marginTop: '30px',
                padding: '15px',
                background: '#fff3cd',
                borderRadius: '8px',
                fontSize: '14px',
                color: '#856404'
            }}>
                <FaExclamationTriangle style={{marginRight: '8px'}} />
                <strong>Need access?</strong> Contact your system administrator or login with appropriate credentials.
            </div>
        </div>
    );
};

// Public Route (only for non-authenticated users)
export const PublicRoute = ({ children }) => {
    const { isAuthenticated, user } = useAuth();

    if (isAuthenticated()) {
        // Redirect authenticated users to their dashboard
        const roleDashboards = {
            'ADMIN': '/admin/dashboard',
            'AGENT': '/agent/dashboard',
            'CUSTOMER': '/customer/dashboard'
        };

        const dashboardPath = roleDashboards[user?.role] || '/dashboard';
        return <Navigate to={dashboardPath} replace />;
    }

    return children;
};

// Route wrapper that applies theme based on user role
export const ThemedRoute = ({ children }) => {
    const { getThemeClass } = useAuth();
    
    return (
        <div className={getThemeClass()}>
            {children}
        </div>
    );
}; 