import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaPhone, FaLock, FaMapMarkerAlt } from 'react-icons/fa';
import axios from 'axios';
import img from "../assets/logo-img.png";

const CustomerSignup = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        address: ''
    });
    const [formErrors, setFormErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        
        // Clear field error when user starts typing
        if (formErrors[name]) {
            setFormErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const errors = {};
        
        if (!formData.name.trim()) {
            errors.name = 'Full name is required';
        } else if (formData.name.trim().length < 2) {
            errors.name = 'Name must be at least 2 characters';
        }
        
        if (!formData.email) {
            errors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            errors.email = 'Please enter a valid email';
        }
        
        if (!formData.phone) {
            errors.phone = 'Phone number is required';
        } else if (!/^\d{10}$/.test(formData.phone)) {
            errors.phone = 'Please enter a valid 10-digit phone number';
        }
        
        if (!formData.password) {
            errors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            errors.password = 'Password must be at least 6 characters';
        }
        
        if (!formData.confirmPassword) {
            errors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
            errors.confirmPassword = 'Passwords do not match';
        }
        
        if (!formData.address.trim()) {
            errors.address = 'Address is required';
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
            setLoading(true);
            setError(null);

            // Send signup data to backend
            const response = await axios.post('http://localhost:8080/auth/signup', {
                name: formData.name.trim(),
                email: formData.email.toLowerCase(),
                phone: formData.phone,
                address: formData.address.trim(),
                password: formData.password,
            });

            const user = response.data;
            localStorage.setItem('ims_user', JSON.stringify(user));

            // Show success message
            alert('Account created successfully! You can now login with your email and password.');
            
            // Redirect to login page
            // navigate('/login');

            // Redirect to login page
            navigate('/dashboard');
            
        } catch (err) {
            console.error('Signup error:', err);
            setError(err.response?.data?.message || 'Failed to create account. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card signup-card">
                <div className="auth-logo">
                    <img src={img} alt="logo" style={{width:"30px",height:"30px"}}/> PoliZen
                </div>
                <div className="auth-subtitle">
                    Create Your Customer Account
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    {/* Full Name */}
                    <div className="form-group">
                        <label className="form-label">
                            <FaUser style={{marginRight: '8px'}} />
                            Full Name
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="Enter your full name"
                            className="form-input"
                        />
                        {formErrors.name && <div className="form-error">{formErrors.name}</div>}
                    </div>

                    {/* Email */}
                    <div className="form-group">
                        <label className="form-label">
                            <FaEnvelope style={{marginRight: '8px'}} />
                            Email Address
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="Enter your email"
                            className="form-input"
                        />
                        {formErrors.email && <div className="form-error">{formErrors.email}</div>}
                    </div>

                    {/* Phone */}
                    <div className="form-group">
                        <label className="form-label">
                            <FaPhone style={{marginRight: '8px'}} />
                            Phone Number
                        </label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            placeholder="Enter 10-digit phone number"
                            className="form-input"
                            maxLength="10"
                        />
                        {formErrors.phone && <div className="form-error">{formErrors.phone}</div>}
                    </div>

                    {/* Address */}
                    <div className="form-group">
                        <label className="form-label">
                            <FaMapMarkerAlt style={{marginRight: '8px'}} />
                            Address
                        </label>
                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleInputChange}
                            placeholder="Enter your complete address"
                            className="form-input"
                            rows="3"
                            style={{ resize: 'vertical' }}
                        />
                        {formErrors.address && <div className="form-error">{formErrors.address}</div>}
                    </div>



                    {/* Password */}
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
                            placeholder="Create a password (min 6 characters)"
                            className="form-input"
                        />
                        {formErrors.password && <div className="form-error">{formErrors.password}</div>}
                    </div>

                    {/* Confirm Password */}
                    <div className="form-group">
                        <label className="form-label">
                            <FaLock style={{marginRight: '8px'}} />
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleInputChange}
                            placeholder="Confirm your password"
                            className="form-input"
                        />
                        {formErrors.confirmPassword && <div className="form-error">{formErrors.confirmPassword}</div>}
                    </div>

                    {/* Error Display */}
                    {error && (
                        <div className="error-container">
                            {error}
                        </div>
                    )}

                    {/* Signup Button */}
                    <button 
                        type="submit" 
                        className="btn-login"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <div className="loading-spinner" style={{width: '16px', height: '16px', marginRight: '8px'}}></div>
                                Creating Account...
                            </>
                        ) : (
                            'Create Account'
                        )}
                    </button>
                </form>

                {/* Login Link */}
                <div className="auth-footer">
                    <p>Already have an account? 
                        <button 
                            onClick={() => navigate('/login')} 
                            className="link-button"
                        >
                            Sign In
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default CustomerSignup; 