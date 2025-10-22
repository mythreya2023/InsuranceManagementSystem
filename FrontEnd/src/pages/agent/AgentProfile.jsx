import React, { useState, useEffect } from "react";
import { FaUser, FaEdit, FaSave, FaTimes, FaLock, FaUserShield, FaPhone, FaEnvelope, FaMapMarkerAlt, FaUserTie } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

function AgentProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [editedProfile, setEditedProfile] = useState({});
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordChange, setPasswordChange] = useState({
    // currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      console.log(user);
      const [stats, response] = await Promise.all([
        axios.get(`http://localhost:8080/dashboard/agentStats/${user.userId}`, {headers: { Authorization: `Bearer ${user.token}` }}),
        axios.get(`http://localhost:8080/users/${user.userId}`, {headers: { Authorization: `Bearer ${user.token}` }})
      ]);
      const AgentProfile = response.data;
      setStats(stats.data);
      setProfile(AgentProfile);
      setEditedProfile(AgentProfile);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditToggle = () => {
    if (editMode) {
      // Cancel edit
      setEditedProfile(profile);
      setErrors({});
    }
    setEditMode(!editMode);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedProfile(prev => ({ ...prev, [name]: value }));
    
    // Clear field error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordChange(prev => ({ ...prev, [name]: value }));
  };

  const validateProfile = () => {
    const newErrors = {};

    if (!editedProfile.name?.trim()) newErrors.name = 'Name is required';
    if (!editedProfile.email?.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(editedProfile.email)) newErrors.email = 'Please enter a valid email';
    if (isNaN(parseInt(editedProfile.phoneNumber))) newErrors.phoneNumber = 'Phone number is required';
    else if (!/^\d{10}$/.test(String(editedProfile.phoneNumber || '').replace(/\D/g, ''))) {
      newErrors.phoneNumber = 'Please enter a valid 10-digit phone number';
    }
    if (!editedProfile.address?.trim()) newErrors.address = 'Address is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePasswordChange = () => {
    const newErrors = {};

    // if (!passwordChange.currentPassword) newErrors.currentPassword = 'Current password is required';
    if (!passwordChange.newPassword) newErrors.newPassword = 'New password is required';
    else if (passwordChange.newPassword.length < 6) newErrors.newPassword = 'Password must be at least 6 characters';
    if (passwordChange.newPassword !== passwordChange.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveProfile = async () => {
    if (!validateProfile()) return;

    try {
      setSaving(true);
      
      const updatedProfile = {
        ...editedProfile
      };
      delete updatedProfile.id; // Remove id if present
      console.log(updatedProfile);
      // In a real app, you would update the profile on the server
      const [profile] = await Promise.promiseAll(
        axios.patch(`http://localhost:8080/users/edit/${user.userId}`, updatedProfile, {headers: { Authorization: `Bearer ${user.token}` }})
      );
      profile.data!=null && setProfile(profile.data);
      setEditMode(false);
      console.log('Profile updated:', profile.data);
      alert('Profile updated successfully!');

    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!validatePasswordChange()) return;

    try {
      setSaving(true);
      
      // In a real app, you would verify current password and update it
      // This is just a demo

      await axios.post(`http://localhost:8080/users/pwd/${user.userId}/${passwordChange.newPassword}`,{}, {headers: { Authorization: `Bearer ${user.token}` }});

      alert('Password changed successfully!');
      setPasswordChange({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordChange(false);
    } catch (error) {
      console.error('Error changing password:', error);
      alert('Failed to change password. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="greeting-box">
        <div className="greeting-title">My Profile</div>
        <div className="greeting-subtitle">Manage your personal information and account settings</div>
      </div>

      <div style={{ display: 'grid', gap: '24px' }}>
      {/* Performance Overview */}
        <div className="content-card">
          <div className="card-header">
            <div className="card-title">
              <FaUserTie style={{ marginRight: '8px', color: '#007bff' }} />
              Performance Overview
            </div>
          </div>
          <div className="card-content">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--primary-color)' }}>{stats.activeCustomers}</div>
                <div style={{ fontSize: '14px', color: '#666' }}>Active Customers</div>
              </div>
              <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#28a745' }}>{stats.pendingClaims}</div>
                <div style={{ fontSize: '14px', color: '#666' }}>Pending Claims</div>
              </div>
              <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#17a2b8' }}>₹{(stats.averagePremium)*5/100}</div>
                <div style={{ fontSize: '14px', color: '#666' }}>Monthly Commission</div>
              </div>
              <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#ffc107' }}>{stats.avgAgentRating}⭐</div>
                <div style={{ fontSize: '14px', color: '#666' }}>Customer Rating</div>
              </div>
            </div>
          </div>
        </div>
        {/* Profile Information Card */}
        <div className="content-card">
          <div className="card-header">
            <div className="card-title">Personal Information</div>
            <button 
              onClick={handleEditToggle} 
              className={editMode ? "btn btn-outline" : "btn btn-primary"}
              disabled={saving}
            >
              {editMode ? (
                <>
                  <FaTimes style={{ marginRight: '8px' }} />
                  Cancel
                </>
              ) : (
                <>
                  <FaEdit style={{ marginRight: '8px' }} />
                  Edit Profile
                </>
              )}
            </button>
          </div>
          <div className="card-content">
            <div style={{ display: 'grid', gap: '24px' }}>
              {/* Profile Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', paddingBottom: '20px', borderBottom: '1px solid #dee2e6' }}>
                <div style={{ 
                  width: '80px', 
                  height: '80px', 
                  backgroundColor: 'var(--primary-color)', 
                  borderRadius: '50%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '32px'
                }}>
                  <FaUser />
                </div>
                <div>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '24px' }}>
                    {editMode ? (
                      <input
                        type="text"
                        name="name"
                        value={editedProfile.name}
                        onChange={handleInputChange}
                        className="form-input"
                        style={{ fontSize: '18px', fontWeight: '600' }}
                      />
                    ) : (
                      profile.name
                    )}
                  </h3>
                  {errors.name && <div className="form-error">{errors.name}</div>}
                  <div style={{ color: '#666', fontSize: '14px' }}>
                    Agent ID: {profile.id}
                  </div>
                  {/*<div style={{ color: '#666', fontSize: '14px' }}>
                    Member since: {formatDate(profile.created_at)}
                  </div> */}
                </div>
              </div>

              {/* Contact Information */}
              <div>
                <h4 style={{ marginBottom: '16px', color: '#333' }}>Contact Information</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                  <div>
                    <label className="form-label">
                      <FaEnvelope style={{ marginRight: '8px' }} />
                      Email Address
                    </label>
                    {editMode ? (
                      <input
                        type="email"
                        name="email"
                        value={editedProfile.email}
                        onChange={handleInputChange}
                        className="form-input"
                      />
                    ) : (
                      <div style={{ padding: '12px', backgroundColor: '#f8f9fa', borderRadius: '4px', border: '1px solid #dee2e6' }}>
                        {profile.email}
                      </div>
                    )}
                    {errors.email && <div className="form-error">{errors.email}</div>}
                  </div>

                  <div>
                    <label className="form-label">
                      <FaPhone style={{ marginRight: '8px' }} />
                      Phone Number
                    </label>
                    {editMode ? (
                      <input
                        type="tel"
                        name="phoneNumber"
                        value={editedProfile.phoneNumber}
                        onChange={handleInputChange}
                        className="form-input"
                      />
                    ) : (
                      <div style={{ padding: '12px', backgroundColor: '#f8f9fa', borderRadius: '4px', border: '1px solid #dee2e6' }}>
                        {profile.phoneNumber}
                      </div>
                    )}
                    {errors.phoneNumber && <div className="form-error">{errors.phoneNumber}</div>}
                  </div>
                </div>

                <div style={{ marginTop: '20px' }}>
                  <label className="form-label">
                    <FaMapMarkerAlt style={{ marginRight: '8px' }} />
                    Address
                  </label>
                  {editMode ? (
                    <textarea
                      name="address"
                      value={editedProfile.address}
                      onChange={handleInputChange}
                      className="form-input"
                      rows="3"
                    />
                  ) : (
                    <div style={{ padding: '12px', backgroundColor: '#f8f9fa', borderRadius: '4px', border: '1px solid #dee2e6' }}>
                      {profile.address}
                    </div>
                  )}
                  {errors.address && <div className="form-error">{errors.address}</div>}
                </div>
              </div>

              {editMode && (
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '20px', borderTop: '1px solid #dee2e6' }}>
                  <button 
                    onClick={handleSaveProfile} 
                    className="btn btn-primary"
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : (
                      <>
                        <FaSave style={{ marginRight: '8px' }} />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Security Settings Card */}
        <div className="content-card">
          <div className="card-header">
            <div className="card-title">
              <FaUserShield style={{ marginRight: '8px' }} />
              Security Settings
            </div>
          </div>
          <div className="card-content">
            <div style={{ display: 'grid', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h5 style={{ margin: '0 0 4px 0' }}>Password</h5>
                  {/* <div style={{ color: '#666', fontSize: '14px' }}>
                    Last updated: {formatDate(profile.updated_at)}
                  </div> */}
                </div>
                <button 
                  onClick={() => setShowPasswordChange(!showPasswordChange)}
                  className="btn btn-outline"
                >
                  <FaLock style={{ marginRight: '8px' }} />
                  Change Password
                </button>
              </div>

              {showPasswordChange && (
                <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px', border: '1px solid #dee2e6' }}>
                  <h5 style={{ margin: '0 0 16px 0' }}>Change Password</h5>
                  <div style={{ display: 'grid', gap: '16px' }}>
                    {/*<div>
                      <label className="form-label">Current Password</label>
                      <input
                        type="password"
                        name="currentPassword"
                        value={passwordChange.currentPassword}
                        onChange={handlePasswordChange}
                        className="form-input"
                        placeholder="Enter your current password"
                      />
                      {errors.currentPassword && <div className="form-error">{errors.currentPassword}</div>}
                    </div> */}
                    <div>
                      <label className="form-label">New Password</label>
                      <input
                        type="password"
                        name="newPassword"
                        value={passwordChange.newPassword}
                        onChange={handlePasswordChange}
                        className="form-input"
                        placeholder="Enter your new password"
                      />
                      {errors.newPassword && <div className="form-error">{errors.newPassword}</div>}
                    </div>
                    <div>
                      <label className="form-label">Confirm New Password</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={passwordChange.confirmPassword}
                        onChange={handlePasswordChange}
                        className="form-input"
                        placeholder="Confirm your new password"
                      />
                      {errors.confirmPassword && <div className="form-error">{errors.confirmPassword}</div>}
                    </div>
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                      <button 
                        onClick={() => setShowPasswordChange(false)}
                        className="btn btn-outline"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={handleChangePassword}
                        className="btn btn-primary"
                        disabled={saving}
                      >
                        {saving ? 'Updating...' : 'Update Password'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div style={{ padding: '16px', backgroundColor: '#d1ecf1', borderRadius: '8px', color: '#0c5460' }}>
                <h6 style={{ margin: '0 0 8px 0' }}>Security Tips</h6>
                <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '14px' }}>
                  <li>Use a strong password with at least 8 characters</li>
                  <li>Include uppercase, lowercase, numbers, and special characters</li>
                  <li>Don't share your password with anyone</li>
                  <li>Change your password regularly</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Account Information Card */}
        <div className="content-card">
          <div className="card-header">
            <div className="card-title">Account Information</div>
          </div>
          <div className="card-content">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
              <div>
                <h6 style={{ margin: '0 0 8px 0', color: '#666' }}>Account Status</h6>
                <div style={{ 
                  padding: '8px 12px', 
                  backgroundColor: '#d4edda', 
                  color: '#155724', 
                  borderRadius: '4px',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>
                  Active
                </div>
              </div>
              <div>
                <h6 style={{ margin: '0 0 8px 0', color: '#666' }}>Account Type</h6>
                <div style={{ fontSize: '14px' }}>Insurance Agent</div>
              </div>
              <div>
                {/* <h6 style={{ margin: '0 0 8px 0', color: '#666' }}>Registration Date</h6>
                <div style={{ fontSize: '14px' }}>{formatDate(profile.created_at)}</div> */}
              </div>
              <div>
                {/* <h6 style={{ margin: '0 0 8px 0', color: '#666' }}>Last Updated</h6>
                <div style={{ fontSize: '14px' }}>{formatDate(profile.updated_at)}</div> */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AgentProfile; 