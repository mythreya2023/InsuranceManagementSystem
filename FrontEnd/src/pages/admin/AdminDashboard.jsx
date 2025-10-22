import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
    const { user, getUserProfile } = useAuth();
    const [stats, setStats] = useState({
        totalCustomers: 0,
        totalAgents: 0,
        totalPolicies: 0,
        totalClaims: 0,
        pendingClaims: 0,
        avgPremium: 0,
        totalClaimValue: 0
    });
    
    const [filteredAgents, setFilteredAgents] = useState([]);
    const [openClaims, setOpenClaims] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        const token = user.token;
        try {
            
            const [statsRes, claimsRes, agentsRes] = await Promise.all([
                axios.get(`http://localhost:8080/dashboard/adminStats`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get(`http://localhost:8080/dashboard/admin/recentClaims`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get(`http://localhost:8080/dashboard/admin/agents`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
            ]);
            const stats = statsRes.data;
            const claims = claimsRes.data.content;
            const agents = agentsRes.data.content;

            console.log('Fetched stats:', stats);
            console.log('Fetched claims:', claims);
            console.log('Fetched agents:', agents);
            setStats({
                totalCustomers: stats.totalCustomers,
                totalAgents: stats.totalAgents,
                totalPolicies: stats.totalPolicies,
                totalClaims: stats.totalClaims,
                pendingClaims: stats.pendingClaims,
                avgPremium: stats.averagePremium,
                totalClaimValue: stats.totalClaimValue
            });
            // agents = agents.filter(agent => agent.status.toLowerCase() === "active");
            setFilteredAgents(agents);

            setOpenClaims(claims);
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
                    Welcome back, {profile?.name || user?.email || 'Admin'}! 👨‍💼
                </div>
                <div className="greeting-subtitle">
                    Here's your overview for today - {currentTime}
                </div>
                <div className="role-badge">
                    Administrator
                </div>
            </div>

            {/* Statistics Grid */}
            <div className="card-title" style={{fontSize:"28px", fontWeight:"400", marginBottom:"10px"}}>Overview</div>
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-number">{stats.totalCustomers}</div>
                    <div className="stat-label">Total Customers</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{stats.totalAgents}</div>
                    <div className="stat-label">Total Agents</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{stats.totalPolicies}</div>
                    <div className="stat-label">Total Policies</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{stats.totalPolicies}</div>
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
                    <div className="stat-number">₹{stats.avgPremium}</div>
                    <div className="stat-label">Avg Premium</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">₹{stats.totalClaimValue}</div>
                    <div className="stat-label">Total Claim Value</div>
                </div>
            </div>

            {/* Short data */}
            <div style={{display:"flex", gap:"20px"}}>
                <div className="content-card" style={{width:"50%"}}>
                    <div className="card-header">
                        <div className="card-title">Agents</div>
                        
                        <Link to="/admin/agents" style={{color: 'var(--primary-color)', textDecoration: 'none', fontSize: '14px'}}>
                            View All →
                        </Link>
                    </div>
                    <div className="card-content">
                        <AgentsDisplay agents={filteredAgents} />
                    </div>
                </div>
                <div className="content-card" style={{width:"50%"}}>
                    <div className="card-header">
                        <div className="card-title">Recent Claims</div>
                        
                        <Link to="/admin/claims" style={{color: 'var(--primary-color)', textDecoration: 'none', fontSize: '14px'}}>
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

function AgentsDisplay({agents}){
    if (!Array.isArray(agents)) {
        return <div>No agents data available.</div>;
    }

    return(
        <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Agent</th>
                <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Customers</th>
                <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Rating</th>
            </tr>
            </thead>
            <tbody>
            {agents.map((agent, index) => (
                <tr key={agent.id || index} style={{ borderBottom: '1px solid #dee2e6' }}>
                    <td style={{ padding: '12px' }}>
                        <div>
                        <div style={{ fontWeight: '600', color: '#333' }}>{agent.name}</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>ID: {agent.id}</div>
                        </div>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: 'var(--primary-color)' }}>
                        {agent.totalCustomers}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center', fontWeight: '600' }}>
                        {agent.avgRating}⭐
                    </td>
                </tr>
            ))}
            </tbody>
        </table>
        </div>
    )
}
function ClaimsDisplay({claims}){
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
export default AdminDashboard; 