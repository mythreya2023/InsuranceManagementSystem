import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaLock, FaUserShield } from 'react-icons/fa';
import img from "../assets/logo-img.png";

const Login = () => {
    const { login, loading, error } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [formErrors, setFormErrors] = useState({});

    // Demo credentials for testing
    const demoCredentials = {
        ADMIN: { email: 'mythreya@cts.com', password: 'password123' },
        AGENT: { email: 'rakshith@cts.com', password: 'password123' },
        CUSTOMER: { email: 'gegarin@cts.com', password: 'password123' }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        
        // Clear field error when user starts typing
        if (formErrors[name]) {
            setFormErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleRoleChange = (e) => {
        const selectedRole = e.target.value;
        const demo = demoCredentials[selectedRole];
        
        setFormData({
            email: demo.email,
            password: demo.password
        });
        setFormErrors({});
    };

    const validateForm = () => {
        const errors = {};
        
        if (!formData.email) {
            errors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            errors.email = 'Please enter a valid email';
        }
        
        if (!formData.password) {
            errors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            errors.password = 'Password must be at least 6 characters';
        }
        
        
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        try {
            await login(formData.email, formData.password);
        } catch (err) {
            // Error is handled by AuthContext
            console.error('Login failed:', err.message);
        }
    };

    const handleDemoLogin = (role) => {
        const demo = demoCredentials[role];
        setFormData({
            email: demo.email,
            password: demo.password
        });
        setFormErrors({});
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-logo">
                    <img src={img} alt="logo" style={{width:"30px",height:"30px"}}/> PoliZen
                </div>
                <div className="auth-subtitle">
                    Integrated Insurance Management System
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    {/* Role Selection */}
                    <div className="form-group">
                        <label className="form-label" 
                            style={{display:"none"}}>
                            <FaUserShield style={{marginRight: '8px'}} />
                            Login
                        </label>
                        {/* <select
                            name="role"
                            value={formData.role}
                            onChange={handleRoleChange}
                            className="form-select"
                            style={{display:"none"}}
                        >
                            <option value="CUSTOMER">Customer Portal</option>
                            <option value="AGENT">Agent Portal</option>
                            <option value="ADMIN">Admin Portal</option>
                        </select>
                        {formErrors.role && <div className="form-error">{formErrors.role}</div>} */}
                    </div>

                    {/* Email Input */}
                    <div className="form-group">
                        <label className="form-label">
                            <FaUser style={{marginRight: '8px'}} />
                            Email Address
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="Enter your email"
                            className="form-input"
                            autoComplete="username"
                        />
                        {formErrors.email && <div className="form-error">{formErrors.email}</div>}
                    </div>

                    {/* Password Input */}
                    <div className="form-group">
                        <label className="form-label">
                            <FaLock style={{marginRight: '8px'}} />
                            Password
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            placeholder="Enter your password"
                            className="form-input"
                            autoComplete="current-password"
                        />
                        {formErrors.password && <div className="form-error">{formErrors.password}</div>}
                    </div>

                    {/* Error Display */}
                    {error && (
                        <div className="error-container">
                            {error}
                        </div>
                    )}

                    {/* Login Button */}
                    <button 
                        type="submit" 
                        className="btn-login"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <div className="loading-spinner" style={{width: '16px', height: '16px', marginRight: '8px'}}></div>
                                Signing In...
                            </>
                        ) : (
                            <>
                                Sign In
                            </>
                        )}
                    </button>
                </form>

                {/* Demo Credentials */}
                <div className="demo-credentials">
                    <h4>🧪 Demo Credentials</h4>
                    <div style={{display: 'grid', gap: '8px'}}>
                        <div style={{cursor: 'pointer', padding: '5px', borderRadius: '4px', border: '1px solid #ddd'}} 
                             onClick={() => handleDemoLogin('ADMIN')}>
                            <strong>👨‍💼 Admin:</strong> {demoCredentials.ADMIN.email}
                        </div>
                        <div style={{cursor: 'pointer', padding: '5px', borderRadius: '4px', border: '1px solid #ddd'}} 
                             onClick={() => handleDemoLogin('AGENT')}>
                            <strong>👤 Agent:</strong> {demoCredentials.AGENT.email}
                        </div>
                        <div style={{cursor: 'pointer', padding: '5px', borderRadius: '4px', border: '1px solid #ddd'}} 
                             onClick={() => handleDemoLogin('CUSTOMER')}>
                            <strong>👥 Customer:</strong> {demoCredentials.CUSTOMER.email}
                        </div>
                    </div>
                    <p style={{marginTop: '10px', fontSize: '11px', opacity: 0.7}}>
                        Click any credential set above to auto-fill the form
                    </p>
                </div>

                {/* Signup Link */}
                <div className="auth-footer">
                    <p>New customer? 
                        <button 
                            onClick={() => window.location.href = '/signup'} 
                            className="link-button"
                        >
                            Create Account
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login; 