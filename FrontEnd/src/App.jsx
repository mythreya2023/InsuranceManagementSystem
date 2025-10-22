import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { 
    ProtectedRoute, 
    AdminRoute, 
    AgentRoute, 
    CustomerRoute, 
    PublicRoute,
    ThemedRoute 
} from './components/ProtectedRoute';
import Login from './components/Login';
import Navigation from './components/Navigation';
import LandingPagePart from './components/LandingPage';
import CustomerSignup from './components/CustomerSignup';

// Dashboard components
import AdminDashboard from './pages/admin/AdminDashboard';
import AgentDashboard from './pages/agent/AgentDashboard';
import CustomerDashboard from './pages/customer/CustomerDashboard';

// Admin pages
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminAgents from './pages/admin/AdminAgents';
import AdminPolicies from './pages/admin/AdminPolicies';
import AdminClaims from './pages/admin/AdminClaims';
import AdminNotifications from './pages/admin/AdminNotifications';
import AdminProfile from './pages/admin/AdminProfile';

// Agent pages
import AgentCustomers from './pages/agent/AgentCustomers';
import AgentPolicies from './pages/agent/AgentPolicies';
import AgentClaims from './pages/agent/AgentClaims';
import AgentNotifications from './pages/agent/AgentNotifications';
import AgentProfile from './pages/agent/AgentProfile';

// Customer pages  
import CustomerPolicies from './pages/customer/CustomerPolicies';
import CustomerClaims from './pages/customer/CustomerClaims';
import CustomerFileNewClaim from './pages/customer/CustomerFileNewClaim';
import CustomerNotifications from './pages/customer/CustomerNotifications';
import CustomerProfile from './pages/customer/CustomerProfile';

function App() {
    return (
        <Router>
            <AuthProvider>
                <div className="App">
                    <Routes>
                        {/* Public Routes */}
                        <Route 
                            path="/login" 
                            element={
                                <PublicRoute>
                                    <Login />
                                </PublicRoute>
                            } 
                        />
                        <Route 
                            path="/signup" 
                            element={
                                <PublicRoute>
                                    <CustomerSignup />
                                </PublicRoute>
                            } 
                        />

                        {/* Admin Routes */}
                        <Route 
                            path="/admin/*" 
                            element={
                                <AdminRoute>
                                    <ThemedRoute>
                                        <Navigation />
                                        <div className="main-content-area">
                                            <Routes>
                                                <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
                                                <Route path="/dashboard" element={<AdminDashboard />} />
                                                <Route path="/customers" element={<AdminCustomers />} />
                                                <Route path="/agents" element={<AdminAgents />} />
                                                <Route path="/policies" element={<AdminPolicies />} />
                                                <Route path="/claims" element={<AdminClaims />} />
                                                <Route path="/notifications" element={<AdminNotifications />} />
                                                <Route path="/profile" element={<AdminProfile />} />
                                                <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                                            </Routes>
                                        </div>
                                    </ThemedRoute>
                                </AdminRoute>
                            } 
                        />

                        {/* Agent Routes */}
                        <Route 
                            path="/agent/*" 
                            element={
                                <AgentRoute>
                                    <ThemedRoute>
                                        <Navigation />
                                        <div className="main-content-area">
                                            <Routes>
                                                <Route path="/" element={<Navigate to="/agent/dashboard" replace />} />
                                                <Route path="/dashboard" element={<AgentDashboard />} />
                                                <Route path="/customers" element={<AgentCustomers />} />
                                                <Route path="/policies" element={<AgentPolicies />} />
                                                <Route path="/claims" element={<AgentClaims />} />
                                                <Route path="/notifications" element={<AgentNotifications />} />
                                                <Route path="/profile" element={<AgentProfile />} />
                                                <Route path="*" element={<Navigate to="/agent/dashboard" replace />} />
                                            </Routes>
                                        </div>
                                    </ThemedRoute>
                                </AgentRoute>
                            } 
                        />

                        {/* Customer Routes */}
                        <Route 
                            path="/customer/*" 
                            element={
                                <CustomerRoute>
                                    <ThemedRoute>
                                        <Navigation />
                                        <div className="main-content-area">
                                            <Routes>
                                                <Route path="/" element={<Navigate to="/customer/dashboard" replace />} />
                                                <Route path="/dashboard" element={<CustomerDashboard />} />
                                                <Route path="/policies" element={<CustomerPolicies />} />
                                                <Route path="/claims" element={<CustomerClaims />} />
                                                <Route path="/claims/new" element={<CustomerFileNewClaim />} />
                                                <Route path="/notifications" element={<CustomerNotifications />} />
                                                <Route path="/profile" element={<CustomerProfile />} />
                                                <Route path="*" element={<Navigate to="/customer/dashboard" replace />} />
                                            </Routes>
                                        </div>
                                    </ThemedRoute>
                                </CustomerRoute>
                            } 
                        />

                        {/* Generic Protected Dashboard Route */}
                        <Route 
                            path="/dashboard" 
                            element={
                                <ProtectedRoute>
                                    <RoleDashboardRedirect />
                                </ProtectedRoute>
                            } 
                        />

                        {/* Landing Page Route */}
                        <Route 
                            path="/" 
                            element={<LandingPagePart />} 
                        />
                        
                        {/* Catch all unknown routes */}
                        <Route 
                            path="*" 
                            element={<Navigate to="/" replace />} 
                        />
                    </Routes>
                </div>
            </AuthProvider>
        </Router>
    );
}

// Component to redirect users to their role-specific dashboard
const RoleDashboardRedirect = () => {
    const { user } = useAuth();
    
    const roleDashboards = {
        'ADMIN': '/admin/dashboard',
        'AGENT': '/agent/dashboard',
        'CUSTOMER': '/customer/dashboard'
    };

    const dashboardPath = roleDashboards[user?.role] || '/login';
    
    return <Navigate to={dashboardPath} replace />;
};

export default App;
