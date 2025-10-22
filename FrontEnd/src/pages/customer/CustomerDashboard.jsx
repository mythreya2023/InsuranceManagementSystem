import React, { useState, useEffect, act } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';


const CustomerDashboard = () => {
    const { user, getUserProfile } = useAuth();
    const [stats, setStats] = useState({
        activePolicies: 0,
        totalClaims: 0,
        pendingClaims: 0,
        approvedClaims: 0,
        totalPremiums: 0
    });
    const [recentActivities, setRecentActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, [user]);

    const fetchDashboardData = async () => {
        const token = user?.token;
        try {
            const [statsRes, activitiesRes] = await Promise.all([
                axios.get(`http://localhost:8080/dashboard/customerStats/${user.userId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get(`http://localhost:8080/dashboard/customer/${user.userId}/recentClaims`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
            ]);
            const stats = statsRes.data;
            const activities = activitiesRes.data.content;
            console.log('Stats Response:', statsRes.data);
            console.log('Activities Response:', activitiesRes.data.content);
            setStats({
                activePolicies: stats.activePolicies || 0,
                totalClaims: stats.totalClaims || 0,
                pendingClaims: stats.pendingClaims || 0,
                approvedClaims: stats.approvedClaims || 0,
                totalPremiums: stats.annualPremiums || 0
            });
            setRecentActivities(activities);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status.toLowerCase()) {
            case 'pending':
                return {color: '#b0b010'};
            case 'approved':
                return {color: 'green'};
            case 'rejected':
                return {color: 'red'};
            default:
                return {color: 'var(--primary-color)'};
        }
    };
    const profile = getUserProfile();
    const currentTime = new Date().toLocaleTimeString();

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            {/* Greeting Section */}
            <div className="greeting-box">
                <div className="greeting-title">
                    Welcome back, {profile?.name || user?.email || 'Customer'}! 👥
                </div>
                <div className="greeting-subtitle">
                    Here's your insurance overview for today - {currentTime}
                </div>
                <div className="role-badge">
                    Customer
                </div>
            </div>

            {/* Statistics Grid */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-number">{stats.activePolicies}</div>
                    <div className="stat-label">Active Policies</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{stats.totalClaims}</div>
                    <div className="stat-label">Total Claims</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{stats.pendingClaims}</div>
                    <div className="stat-label">Pending Claims</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">₹{stats.totalPremiums}</div>
                    <div className="stat-label">Annual Premiums</div>
                </div>
            </div>

            

            {/* Recent Activities */}
            <div className="content-card">
                <div className="card-header">
                    <div className="card-title">Recent Activities</div>
                    <Link to="/customer/notifications" style={{color: 'var(--primary-color)', textDecoration: 'none', fontSize: '14px'}}>
                        View All →
                    </Link>
                </div>
                <div className="card-content">
                    {recentActivities.length === 0 ? (
                        <div style={{padding: '20px', textAlign: 'center', color: '#666'}}>
                            No recent activities
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '10px' }}>
                            {recentActivities.map((activity, idx) => (
                                <div
                                    key={idx}
                                    style={{
                                        padding: '15px',
                                        background: '#f8f9fa',
                                        borderRadius: '8px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between'
                                    }}
                                >
                                    <div>
                                        <div style={{fontSize: '14px', color: '#534545', marginBottom: '4px'}}>
                                            {`Claim with id #${activity.id} for `}<b>{activity.policyName}</b>{` Policy #${activity.policyId} is `}<b style={getStatusColor(activity.status)}>{activity.status}</b>
                                        </div>
                                        <div style={{fontSize: '12px', color: '#999'}}>
                                            {new Date(activity.date).toLocaleString()}
                                        </div>
                                    </div>
                                    <Link 
                                        to={activity.link} 
                                        style={{color: 'var(--primary-color)', textDecoration: 'none', fontSize: '12px'}}
                                    >
                                        View →
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Insurance Status Summary */}
            <div className="content-card">
                <div className="card-header">
                    <div className="card-title">Your Insurance Overview</div>
                </div>
                <div className="card-content">
                    <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px'}}>
                        <div style={{textAlign: 'center', padding: '15px', background: '#f8f9fa', borderRadius: '8px'}}>
                            <div style={{fontSize: '24px', fontWeight: 'bold', color: 'var(--primary-color)', marginBottom: '5px'}}>
                                {stats.activePolicies > 0 ? 'Protected' : 'Unprotected'}
                            </div>
                            <div style={{fontSize: '12px', color: '#666'}}>Coverage Status</div>
                        </div>
                        <div style={{textAlign: 'center', padding: '15px', background: '#f8f9fa', borderRadius: '8px'}}>
                            <div style={{fontSize: '24px', fontWeight: 'bold', color: 'var(--primary-color)', marginBottom: '5px'}}>
                                ₹{stats.activePolicies > 0 ? Math.round(stats.totalPremiums / stats.activePolicies).toLocaleString() : 0}
                            </div>
                            <div style={{fontSize: '12px', color: '#666'}}>Avg Premium per Policy</div>
                        </div>
                        <div style={{textAlign: 'center', padding: '15px', background: '#f8f9fa', borderRadius: '8px'}}>
                            <div style={{fontSize: '24px', fontWeight: 'bold', color: 'var(--primary-color)', marginBottom: '5px'}}>
                                {stats.totalClaims > 0 ? Math.round((stats.approvedClaims / stats.totalClaims) * 100) : 0}%
                            </div>
                            <div style={{fontSize: '12px', color: '#666'}}>Claims Approved</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerDashboard; 