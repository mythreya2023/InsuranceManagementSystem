import React, { useState, useEffect } from "react";
import { FaBell, FaCheck, FaTrash, FaFilter, FaExclamationCircle, FaInfoCircle, FaCheckCircle } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

function AgentNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      loadNotifications();
    }
  }, [user]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:8080/notifications/fetch/agents/${user.userId}?tof=to`,{headers: { Authorization: `Bearer ${user.token}` }});
      
      const notifications = response.data.content;
      console.log(notifications)
      setNotifications(notifications);
      setFilteredNotifications(notifications);
      setError(null);
    } catch (error) {
      console.error('Error loading notifications:', error);
      setError('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };


  const markAsRead = async (notificationId) => {
    try {
      const updatedNotifications = notifications.map(notif =>
        notif.id === notificationId ? { ...notif, seen: true } : notif
      );
      setFilteredNotifications(updatedNotifications);
      
      // In a real app, you would update this on the server
      await axios.put(`http://localhost:8080/notifications/seen/${notificationId}`, {},{headers: { Authorization: `Bearer ${user.token}` }});
      
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      //  const updatedNotifications = notifications.map(notif =>
      //   notif.id === notificationId ? { ...notif, seen: true } : notif
      // );
      // setFilteredNotifications(updatedNotifications);
      
  //     await axios.put(`http://localhost:8080/notifications/seen/${notificationId}`, {},{headers: { Authorization: `Bearer ${user.token}` }});
      
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const deleteNotification = async (notificationId) => {
    if (!window.confirm('Are you sure you want to delete this notification?')) {
      return;
    }

    try {
      const updatedNotifications = notifications.filter(notif => notif.id !== notificationId);
      setFilteredNotifications(updatedNotifications);
      
      // In a real app, you would delete from the server
      await axios.delete(`http://localhost:8080/notifications/${notificationId}`,{headers: { Authorization: `Bearer ${user.token}` }});
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'claim': return <FaCheckCircle style={{ color: '#28a745' }} />;
      case 'reminder': return <FaBell style={{ color: '#ffc107' }} />;
      case 'payment': return <FaExclamationCircle style={{ color: '#fd7e14' }} />;
      case 'security': return <FaExclamationCircle style={{ color: '#dc3545' }} />;
      case 'system': return <FaInfoCircle style={{ color: '#17a2b8' }} />;
      default: return <FaBell style={{ color: '#6c757d' }} />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'claim': return { bg: '#d4edda', color: '#155724' };
      case 'reminder': return { bg: '#fff3cd', color: '#856404' };
      case 'payment': return { bg: '#ffe8d6', color: '#8a4a2a' };
      case 'security': return { bg: '#f8d7da', color: '#721c24' };
      case 'system': return { bg: '#d1ecf1', color: '#0c5460' };
      default: return { bg: '#f8f9fa', color: '#666' };
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  // Calculate statistics
  const stats = {
    totalNotifications: notifications.length,
    unreadNotifications: notifications.filter(n => !n.seen).length,
    importantNotifications: notifications.filter(n => n.type === 'security' || n.type === 'payment').length,
    claimUpdates: notifications.filter(n => n.type === 'claim').length
  };

  return (
    <div>
      {/* Header */}
      <div className="greeting-box">
        <div className="greeting-title">My Notifications</div>
        <div className="greeting-subtitle">Stay updated with your insurance activities and important alerts</div>
      </div>


      {/* Notifications Content */}
      <div className="content-card">
        <div className="card-header">
          <div className="card-title">Notification Center</div>
          {/* {stats.unreadNotifications > 0 && (
            <button onClick={markAllAsRead} className="btn btn-outline">
              <FaCheck style={{ marginRight: '8px' }} />
              Mark All Read
            </button>
          )} */}
        </div>
        <div className="card-content">
          {/* Filters */}
          <div style={{ marginBottom: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            {/* <div>
              <label style={{ fontSize: '14px', fontWeight: '600', marginRight: '8px' }}>Type:</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="form-select"
                style={{ width: '150px' }}
              >
                <option value="All">All Types</option>
                <option value="claim">Claim Updates</option>
                <option value="reminder">Reminders</option>
                <option value="payment">Payments</option>
                <option value="security">Security</option>
                <option value="system">System</option>
              </select>
            </div> */}
            {/* <div>
              <label style={{ fontSize: '14px', fontWeight: '600', marginRight: '8px' }}>Status:</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="form-select"
                style={{ width: '120px' }}
              >
                <option value="All">All</option>
                <option value="Unread">Unread</option>
                <option value="Read">Read</option>
              </select>
            </div> */}
          </div>

          {/* Notifications List */}
          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading notifications...</p>
            </div>
          ) : error ? (
            <div className="error-container">
              <h3>Error</h3>
              <p>{error}</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
              <FaBell style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }} />
              <h3>No notifications found</h3>
              <p>You're all caught up! No notifications match your current filters.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {filteredNotifications.map((notification) => (
                <NotificationCard
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={markAsRead}
                  onDelete={deleteNotification}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function NotificationCard({ notification, onMarkAsRead, onDelete }) {
  const typeStyle = {
    claim: { bg: '#d4edda', color: '#155724' },
    reminder: { bg: '#fff3cd', color: '#856404' },
    payment: { bg: '#ffe8d6', color: '#8a4a2a' },
    security: { bg: '#f8d7da', color: '#721c24' },
    system: { bg: '#d1ecf1', color: '#0c5460' }
  }[notification.type] || { bg: '#f8f9fa', color: '#666' };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'claim': return <FaCheckCircle style={{ color: '#28a745' }} />;
      case 'reminder': return <FaBell style={{ color: '#ffc107' }} />;
      case 'payment': return <FaExclamationCircle style={{ color: '#fd7e14' }} />;
      case 'security': return <FaExclamationCircle style={{ color: '#dc3545' }} />;
      case 'system': return <FaInfoCircle style={{ color: '#17a2b8' }} />;
      default: return <FaBell style={{ color: '#6c757d' }} />;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div style={{
      border: '1px solid #dee2e6',
      borderRadius: '8px',
      padding: '16px',
      backgroundColor: notification.seen ? '#f8f9fa' : 'white',
      borderLeft: notification.seen ? '4px solid #dee2e6' : '4px solid var(--primary-color)',
      transition: 'all 0.2s ease'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1 }}>
          <div style={{ marginTop: '2px' }}>
            {getTypeIcon(notification.type)}
          </div>
          
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <h4 style={{ 
                margin: 0, 
                fontSize: '16px', 
                fontWeight: notification.seen ? '500' : '600',
                color: notification.seen ? '#666' : '#333'
              }}>
                {notification.notifyFromName}
              </h4>
              <span style={{
                padding: '2px 6px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: '600',
                backgroundColor: typeStyle.bg,
                color: typeStyle.color,
                textTransform: 'capitalize'
              }}>
                {notification.type == null ? "INFO" : notification.type}
              </span>
              {!notification.seen && (
                <div style={{
                  width: '8px',
                  height: '8px',
                  backgroundColor: 'var(--primary-color)',
                  borderRadius: '50%'
                }} />
              )}
            </div>
            
            <p style={{ 
              margin: '0 0 8px 0', 
              color: notification.seen ? '#666' : '#333',
              lineHeight: '1.5'
            }}>
              {notification.message}
            </p>
            
            <div style={{ fontSize: '12px', color: '#999' }}>
              {formatDate(notification.timeStamp)}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginLeft: '12px' }}>
          {!notification.seen && (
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
              padding: '6px 8px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: '#dc3545',
              color: 'white',
              cursor: 'pointer',
              fontSize: '12px'
            }}
            title="Delete notification"
          >
            <FaTrash />
          </button>
        </div>
      </div>
    </div>
  );
}

export default AgentNotifications; 