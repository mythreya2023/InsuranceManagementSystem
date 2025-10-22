import React, { useState, useEffect } from "react";
import { FaBell, FaPlus, FaEdit, FaTrash, FaCheck, FaSearch, FaPaperPlane, FaUsers, FaUser } from "react-icons/fa";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingNotification, setEditingNotification] = useState(null);
  const [error, setError] = useState(null);
  const {user} = useAuth();
  useEffect(() => {
    loadNotifications();
  }, [user]);

  // useEffect(() => {
  //   // filterNotifications();
  // }, [notifications, searchTerm, typeFilter]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:8080/notifications/fetch/admin/${user.userId}?tof=from`,{headers:{ "Authorization": `Bearer ${user.token}` }});
      const notifys = response.data.content;
      console.log('Loaded notifications:', notifys);
      setNotifications(notifys);
      setFilteredNotifications(notifys);
      setError(null);
    } catch (error) {
      console.error('Error loading notifications:', error);
      setError('Failed to load notifications');
      setNotifications([]);
      setFilteredNotifications([]);
    } finally {
      setLoading(false);
    }
  };



  const handleCreateNotification = () => {
    console.log('Opening create notification modal...');
    setEditingNotification(null);
    setShowCreateModal(true);
    console.log('Modal state set to true');
  };

  const handleEditNotification = (notification) => {
    
    setEditingNotification(notification);
    setShowCreateModal(true);
  };

  const handleDeleteNotification = async (notificationId) => {
    if (!window.confirm('Are you sure you want to delete this notification?')) {
      return;
    }

    try {
      console.log('Deleting notification:', notificationId);
      
      // Delete from server
      await axios.delete(`http://localhost:8080/notifications/${notificationId}`,{headers:{ "Authorization": `Bearer ${user.token}` }});
      console.log('Notification deleted from server');
      
      // Update local state
      const updatedNotifications = filteredNotifications.filter(n => n.id !== notificationId);
      setFilteredNotifications(updatedNotifications);
      
      alert('Notification deleted successfully');

    } catch (error) {
      console.error('Error deleting notification:', error);
      if (error.response) {
        alert(`Failed to delete notification: ${error.response.status}`);
      } else {
        alert(`Failed to delete notification: ${error.message}`);
      }
    }
  };

  const handleSaveNotification = async (notificationData) => {
    try {
      console.log( notificationData);
      
      if (editingNotification) {
        // Update existing notification
        const updatedNotificationData = {
          ...notificationData,
          timeStamp: new Date().toISOString()
        };
        
        await axios.patch(`http://localhost:8080/notifications/edit/${editingNotification.id}`, updatedNotificationData, {headers:{ "Authorization": `Bearer ${user.token}` }});
        
        const updatedNotifications = notifications.map(n =>
          n.id === editingNotification.id ? { ...n, ...updatedNotificationData } : n
        );
        setFilteredNotifications(updatedNotifications);
        console.log('Notification updated successfully');
      } else {
        // Create new notification
        const newNotification = {...notificationData, 
          notifyFrom: user.userId,
        };
        
        console.log(newNotification);
        const response = await axios.post('http://localhost:8080/notifications/create', newNotification, {headers:{ "Authorization": `Bearer ${user.token}` }});
        console.log('✅ Notification created successfully:', response.data);
        
        // Add to local state
        setFilteredNotifications(prev => [newNotification, ...prev]);
        
      }
      
      setShowCreateModal(false);
      setEditingNotification(null);
      
      // Reload notifications to get fresh data
      await loadNotifications();
      
    } catch (error) {
      console.error('❌ Error saving notification:', error);
      if (error.response) {
        console.error('Server response:', error.response.data);
        alert(`❌ Failed to save notification: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
      } else {
        alert(`❌ Failed to save notification: ${error.message}`);
      }
    }
  };
  
  const markAsRead = async (notificationId) => {
    try {
      const updatedNotifications = notifications.map(notif =>
        notif.id === notificationId ? { ...notif, seen: true } : notif
      );
      setNotifications(updatedNotifications);
      
      // In a real app, you would update this on the server
      await axios.put(`http://localhost:8080/notifications/seen/${notificationId}`, {},{headers: { Authorization: `Bearer ${user.token}` }});
      
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'system': return <FaBell style={{ color: '#17a2b8' }} />;
      case 'policy_update': return <FaEdit style={{ color: '#28a745' }} />;
      case 'payment_reminder': return <FaUsers style={{ color: '#ffc107' }} />;
      case 'security': return <FaBell style={{ color: '#dc3545' }} />;
      default: return <FaBell style={{ color: '#6c757d' }} />;
    }
  };

  const getAudienceIcon = (audience) => {
    switch (audience) {
      case 'all': return <FaUsers style={{ color: '#28a745' }} />;
      case 'agents': return <FaUser style={{ color: '#007bff' }} />;
      case 'customers': return <FaUser style={{ color: '#6f42c1' }} />;
      default: return <FaUser style={{ color: '#6c757d' }} />;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div>
      {/* Header */}
      <div className="greeting-box">
        <div className="greeting-title">Notification Management</div>
        <div className="greeting-subtitle">Create and manage notifications</div>
      </div>


      {/* Notifications Content */}
      <div className="content-card">
        <div className="card-header">
          <div className="card-title">Notification Center</div>
          <button onClick={handleCreateNotification} className="btn btn-primary">
            <FaPlus style={{ marginRight: '8px' }} />
            Create Notification
          </button>
        </div>
        <div className="card-content">
          {/* Search and Filter */}
          <div style={{ marginBottom: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            {/* <div style={{ flex: 1, position: 'relative' }}>
              <FaSearch style={{ 
                position: 'absolute', 
                left: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)', 
                color: '#666' 
              }} />
              <input
                type="text"
                placeholder="Search notifications by title, message, or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '40px' }}
              />
            </div> */}
            {/* <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="form-select"
              style={{ width: '180px' }}
            >
              <option value="All">All Types</option>
              <option value="system">System</option>
              <option value="policy_update">Policy Updates</option>
              <option value="payment_reminder">Payment Reminders</option>
              <option value="security">Security</option>
            </select> */}
          </div>

          {/* Notifications List */}
          <NotificationsList
            notifications={filteredNotifications}
            loading={loading}
            error={error}
            onEdit={handleEditNotification}
            onDelete={handleDeleteNotification}
            onMarkAsRead={markAsRead}
          />
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <NotificationModal
          notification={editingNotification}
          onSave={handleSaveNotification}
          onCancel={() => {
            setShowCreateModal(false);
            setEditingNotification(null);
          }}
        />
      )}
    </div>
  );
}

function NotificationsList({ notifications, loading, error, onEdit, onDelete, onMarkAsRead }) {
  const {user} = useAuth();
  const getTypeIcon = (type) => {
    switch (type) {
      case 'info': return <FaBell style={{ color: '#17a2b8' }} />;
      case 'policy': return <FaEdit style={{ color: '#28a745' }} />;
      case 'payment': return <FaUsers style={{ color: '#ffc107' }} />;
      case 'claim': return <FaBell style={{ color: '#dc3545' }} />;
      default: return <FaBell style={{ color: '#6c757d' }} />;
    }
  };

  const getAudienceIcon = (audience) => {
    switch (audience) {
      case 'all': return <FaUsers style={{ color: '#28a745' }} />;
      case 'agents': return <FaUser style={{ color: '#007bff' }} />;
      case 'customers': return <FaUser style={{ color: '#6f42c1' }} />;
      default: return <FaUser style={{ color: '#6c757d' }} />;
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading notifications...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h3>Error</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
        <FaBell style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }} />
        <h3>No notifications found</h3>
        <p>No notifications match your search criteria.</p>
      </div>
    );
  }

  

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      {notifications.map((notification) => (
        <div
          key={notification.id}
          style={{
            border: '1px solid #dee2e6',
            borderRadius: '8px',
            padding: '20px',
            backgroundColor: 'white',
            borderLeft: '4px solid var(--primary-color)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                {getTypeIcon(notification.type)}
                <h4 style={{ margin: 0, fontSize: '18px', color: '#333' }}>
                  {notification.notifyFromName}
                </h4>
                <span style={{
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontSize: '11px',
                  fontWeight: '600',
                  backgroundColor: '#e9ecef',
                  color: '#495057',
                  textTransform: 'capitalize'
                }}>
                  {notification.type}
                </span>
              </div>

              <p style={{ margin: '0 0 12px 0', color: '#666', lineHeight: '1.5' }}>
                {notification.message}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '14px', color: '#999' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {getAudienceIcon(notification.notifyTo)}
                  <span>Target: {notification.notifyTo === 'all' ? 'All Users' : notification.notifyTo}</span>
                </div>
                <div>
                  Created: {new Date(notification.timeStamp).toLocaleDateString()}
                </div>
                <div>
                  By: {notification.notifyFrom}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginLeft: '16px' }}>
              {notification.notifyFrom === user.userId && (<button
                onClick={() => onEdit(notification)}
                style={{
                  padding: '8px 12px',
                  border: 'none',
                  borderRadius: '4px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                <FaEdit />
              </button>)}
              {!notification.seen && user.userId!=notification.notifyFrom && (
                <button
                  onClick={() => onMarkAsRead(notification.id)}
                  style={{
                    padding: '6px 8px',
                    border: 'none',
                    borderRadius: '4px',
                    backgroundColor: 'var(--primary-color)',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                  title="Mark as read"
                >
                  <FaCheck />
                </button>
              )}
              <button
                onClick={() => onDelete(notification.id)}
                style={{
                  padding: '8px 12px',
                  border: 'none',
                  borderRadius: '4px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                <FaTrash />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function NotificationModal({ notification, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    message: notification?.message || '',
    type: notification?.type || 'INFO',
    seen: false,
    timeStamp: notification?.timeStamp || "",
    notifyTo: notification?.notifyTo || 'ALL'
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

   if (!formData.message?.trim()) newErrors.message = 'Message is required';
    if (!formData.type) newErrors.type = 'Type is required';
    if (!formData.notifyTo) newErrors.notifyTo = 'Target audience is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      setSaving(true);
      
      const notificationData = {
        ...formData,
        notifyTo: formData.notifyTo === 'all' ? 'ALL' : 
                formData.notifyTo === 'agents' ? 'AGENTS' : 'CUSTOMERS'
      };
      
      await onSave(notificationData);
    } catch (error) {
      console.error('Error saving notification:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '24px',
        width: '600px',
        maxWidth: '90vw'
      }}>
        <h3 style={{ marginBottom: '20px' }}>
          {notification ? 'Edit Notification' : 'Create New Notification'}
        </h3>

        <form onSubmit={handleSubmit}>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label className="form-label">Notification Type *</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                className="form-select"
                required
              >
                <option value="INFO">Info</option>
                <option value="POLICY">Policy Update</option>
                <option value="PAYMENT">Payment</option>
                <option value="CLAIM">Claim</option>
              </select>
              {errors.type && <div className="form-error">{errors.type}</div>}
            </div>
            <div>
              <label className="form-label">Target Audience *</label>
              <select
                name="notifyTo"
                value={formData.notifyTo}
                onChange={handleInputChange}
                className="form-select"
                required
              >
                <option value="all">All Users</option>
                <option value="agents">Agents Only</option>
                <option value="customers">Customers Only</option>
              </select>
              {errors.notifyTo && <div className="form-error">{errors.notifyTo}</div>}
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label className="form-label">Message *</label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleInputChange}
              className="form-input"
              rows="4"
              placeholder="Enter your notification message..."
              required
            />
            {errors.message && <div className="form-error">{errors.message}</div>}
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={onCancel} className="btn btn-outline">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" >
              {saving ? 'Saving...' : (
                <>
                  <FaPaperPlane style={{ marginRight: '8px' }} />
                  {notification ? 'Update' : 'Send'} Notification
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminNotifications; 