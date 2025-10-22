import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom';

const AgentDashboard = () => {
    const { user, getUserProfile } = useAuth();
    const [stats, setStats] = useState({
        myCustomers: 0,
        myPolicies: 0,
        myClaims: 0,
        pendingClaims: 0
    });
    const [filteredCustomers, setFilteredCustomers] = useState([]);
    const [openClaims, setOpenClaims] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, [user]);

    const fetchDashboardData = async () => {
        const token = user?.token;
        try {
            const [statsRes, claimsRes, customerRes] = await Promise.all([
                axios.get(`http://localhost:8080/dashboard/agentStats/${user.userId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get(`http://localhost:8080/dashboard/agent/${user.userId}/recentClaims`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get(`http://localhost:8080/dashboard/agent/${user.userId}/customers`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
            ]);
            const stats = statsRes.data;
            const claims = claimsRes.data.content;
            const customers = customerRes.data.content;
            console.log('customers Response:', customerRes.data.content);
            setFilteredCustomers(customers);
            setOpenClaims(claims);
            console.log('claims Response:', claimsRes.data.content);
            
            setStats({
                myCustomers: stats.activeCustomers || "No Data", // In real app, filter by agent
                myPolicies: stats.activePolicies || "No Data",
                myClaims: stats.totalClaims || "No Data",
                pendingClaims : stats.pendingClaims || "No Data"
            });
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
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
                    Welcome back, {profile?.name || user?.email || 'Agent'}! 👤
                </div>
                <div className="greeting-subtitle">
                    Here's your performance overview for today - {currentTime}
                </div>
                <div className="role-badge">
                    Insurance Agent
                </div>
            </div>

            {/* Statistics Grid */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-number">{stats.myCustomers}</div>
                    <div className="stat-label">My Customers</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{stats.myPolicies}</div>
                    <div className="stat-label">Active Policies</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{stats.myClaims}</div>
                    <div className="stat-label">Total Claims</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{stats.pendingClaims}</div>
                    <div className="stat-label">Pending Claims</div>
                </div>
            </div>

            {/* Short data */}
            <div style={{display:"flex", gap:"20px"}}>
                <div className="content-card" style={{width:"50%"}}>
                    <div className="card-header">
                        <div className="card-title">Customers</div>
                        
                        <Link to="/agent/customers" style={{color: 'var(--primary-color)', textDecoration: 'none', fontSize: '14px'}}>
                            View All →
                        </Link>
                    </div>
                    <div className="card-content">
                        <CustomerDisplay customers={filteredCustomers} />
                    </div>
                </div>
                <div className="content-card" style={{width:"50%"}}>
                    <div className="card-header">
                        <div className="card-title">Recent Claims</div>
                        
                        <Link to="/agent/claims" style={{color: 'var(--primary-color)', textDecoration: 'none', fontSize: '14px'}}>
                            View All →
                        </Link>
                    </div>
                    <div className="card-content">
                        <ClaimsDisplay claims={openClaims} />
                    </div>
                </div>
            </div>

            
        </div>
    );
};

function CustomerDisplay({customers}){
    console.log(customers);
    if (!Array.isArray(customers)) {
        return <div>No Customer data available.</div>;
    }

    return(
        <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Customer</th>
                <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Policies</th>
                <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Premium</th>
                <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Coverage</th>
            </tr>
            </thead>
            <tbody>
            {customers.map((customer, index) => (
                <tr key={customer.id || index} style={{ borderBottom: '1px solid #dee2e6' }}>
                <td style={{ padding: '12px' }}>
                    <div>
                    <div style={{ fontWeight: '600', color: '#333' }}>{customer.name}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>ID: {customer.id}</div>
                    </div>
                </td>
                <td style={{ padding: '12px', textAlign: 'center', fontWeight: '600' }}>
                    {customer.totalPolicies}
                </td>
                <td style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: 'var(--primary-color)' }}>
                    {customer.totalPremium}
                </td>
                <td style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: 'var(--primary-color)' }}>
                    {customer.totalCoverage}
                </td>
                </tr>
            ))}
            </tbody>
        </table>
        </div>
    )
}
function ClaimsDisplay({claims}){
    console.log(claims)
    const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;
    const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
    };

    if (!Array.isArray(claims)) {
        return <div>No claims data available.</div>;
    }

     return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
            <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Claim</th>
            <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Customer</th>
            <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Policy</th>
            <th style={{ padding: '12px', textAlign: 'right', color: '#666', fontWeight: '600' }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {claims.map((claim, index) => {
            return (
              <tr key={claim.id || index} style={{ borderBottom: '1px solid #dee2e6' }}>
                <td style={{ padding: '12px' }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#333' }}>{claim.id}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {formatDate(claim.dateFilled)}
                    </div>
                  </div>
                </td>
                <td style={{ padding: '12px', color: '#666' }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#333' }}>{claim.name}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {claim.customerId}
                    </div>
                  </div>
                </td>
                <td style={{ padding: '12px', color: '#666' }}>
                  <div>
                    <div style={{ fontWeight: '600', color: '#333' }}>{claim.policyName}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {claim.policyId}
                    </div>
                  </div>
                </td>
                <td style={{ padding: '12px', textAlign: 'right', fontWeight: '600', color: 'var(--primary-color)' }}>
                  {formatCurrency(claim.claimAmount)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
export default AgentDashboard; 