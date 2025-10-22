import React, { useState, useEffect } from "react";
import { FaFileAlt, FaSearch, FaEye, FaPlus, FaEdit, FaUser, FaCalendarAlt } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

function AgentPolicies() {
  const { user } = useAuth();
  const [policies, setPolicies] = useState([]);
  const [stat, setStat] = useState({});
  const [filteredPolicies, setFilteredPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, [user, searchTerm, statusFilter, typeFilter]);

  // useEffect(() => {
  //   filterPolicies();
  // }, [policies, searchTerm, statusFilter, typeFilter]);

  const loadData = async () => {
    try {
      setLoading(true);

      let url = `http://localhost:8080/policies/fetch`;

      if (searchTerm.trim() !== "") {
          url += `?q=${searchTerm.trim()}`;
      }
      if (statusFilter !== "All") {
          if(searchTerm.trim() !== "") url += `&`;
          else url+="?";
          url += `status=${statusFilter.toUpperCase()}`;
      }
      if (typeFilter !== "All") {
          if(searchTerm.trim() !== "" || statusFilter !== "All") url += `&`;
          else url += `?`;
          url += `type=${typeFilter.toUpperCase()}`;
      }
      

      const [statsRes, policiesRes] = await Promise.all([
          axios.get(`http://localhost:8080/dashboard/agentStats/${user.userId}`, {
              headers: { Authorization: `Bearer ${user.token}` }
          }),
          axios.get(url,{
              headers: { Authorization: `Bearer ${user.token}` }
          }),
      ]);
      
      // For demo purposes, assign policies to the agent
      // In a real system, policies would be associated with the agent through customers or direct assignment
      const agentPolicies = policiesRes.data.content;
      const stats = statsRes.data;

      console.log(agentPolicies);
      console.log(stats);
      setStat(stats);
      setPolicies(agentPolicies);
      setFilteredPolicies(agentPolicies);
      setError(null);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load policy data');
    } finally {
      setLoading(false);
    }
  };

  const handleViewPolicy = (policy) => {
    // Get customer info for this policy

    setSelectedPolicy({
      ...policy
    });
    setShowModal(true);
  };
  
  const handleMapPolicy = () => {
    setShowMapModal(true);
  };

  const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;
  
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  // Calculate statistics
  const stats = {
    totalPolicies: stat.totalPolicies,
    activePolicies: stat.activePolicies,
    avgCoverage: stat.averageCoverage,
    avgPremiums: stat.averagePremium
  };

  return (
    <div>
      {/* Header */}
      <div className="greeting-box">
        <div className="greeting-title">All Policies</div>
        <div className="greeting-subtitle">Manage policies and assign to new customers</div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.totalPolicies}</div>
          <div className="stat-label">Total Policies</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.activePolicies}</div>
          <div className="stat-label">Active Policies</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">₹{stats.avgPremiums}</div>
          <div className="stat-label">Avg Premium</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">₹{stats.avgCoverage}</div>
          <div className="stat-label">Avg Coverage</div>
        </div>
      </div>

      {/* Policies Content */}
      <div className="content-card">
        <div className="card-header">
          <div className="card-title">Policy Portfolio</div>
        </div>
        <div className="card-content">
          {/* Search and Filter */}
          <div style={{ marginBottom: '20px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
              <FaSearch style={{ 
                position: 'absolute', 
                left: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)', 
                color: '#666' 
              }} />
              <input
                type="text"
                placeholder="Search by policy name, ID, or customer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '40px' }}
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="form-select"
              style={{ width: '140px' }}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="form-select"
              style={{ width: '160px' }}
            >
              <option value="All">All Types</option>
              <option value="Health">Health</option>
              <option value="Life">Life</option>
              <option value="Auto">Auto</option>
              <option value="Travel">Travel</option>
            </select>
          </div>

          {/* Policies Grid */}
          <PoliciesGrid 
            policies={filteredPolicies}
            loading={loading}
            error={error}
            onViewPolicy={handleViewPolicy}
          />
        </div>
      </div>

      {/* Policy Details Modal */}
      {showModal && selectedPolicy && (
        <PolicyDetailsModal
          policy={selectedPolicy}
          onMap={()=>setShowMapModal(true)}
          onClose={() => {
            setShowModal(false);
            setSelectedPolicy(null);
          }}
        />
      )}
      {/* Policy Map Modal */}
      {showMapModal && selectedPolicy && (
        <PolicyMapModal 
          policy={selectedPolicy}
          onClose={() => {
            setShowMapModal(false);
            setSelectedPolicy(null);
          }}
        />
      )}
    </div>
  );
}

function PoliciesGrid({ policies, loading, error, onViewPolicy }) {
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading policies...</p>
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

  if (policies.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
        <FaFileAlt style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }} />
        <h3>No policies found</h3>
        <p>No policies match your search criteria.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '20px' }}>
      {policies.map((policy) => (
        <PolicyCard
          key={policy.id}
          policy={policy}
          onView={onViewPolicy}
        />
      ))}
    </div>
  );
}

function PolicyCard({ policy, onView }) {
  const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;
  
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return { bg: '#d4edda', color: '#155724' };
      case 'inactive': return { bg: '#f8d7da', color: '#721c24' };
      case 'expired': return { bg: '#fff3cd', color: '#856404' };
      default: return { bg: '#f8f9fa', color: '#666' };
    }
  };

  const statusStyle = getStatusColor(policy.status);

  return (
    <div style={{
      border: '1px solid #dee2e6',
      borderRadius: '8px',
      padding: '20px',
      backgroundColor: 'white',
      borderLeft: '4px solid var(--primary-color)',
      transition: 'box-shadow 0.2s ease'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#333' }}>{policy.policyName}</h4>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
            Policy ID: {policy.id}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            Type: {policy.type || 'Health Insurance'}
          </div>
        </div>
        <span style={{
          padding: '4px 8px',
          borderRadius: '12px',
          fontSize: '12px',
          fontWeight: '600',
          backgroundColor: statusStyle.bg,
          color: statusStyle.color,
          textTransform: 'capitalize'
        }}>
          {policy.status}
        </span>
      </div>


      {/* Policy Details */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Coverage Amount</div>
          <div style={{ fontSize: '16px', fontWeight: '600', color: 'var(--primary-color)' }}>
            {formatCurrency(policy.coverageAmount)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Annual Premium</div>
          <div style={{ fontSize: '16px', fontWeight: '600', color: '#666' }}>
            {formatCurrency(policy.premiumAmount)}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Policy Term</div>
          <div style={{ fontSize: '14px', color: '#333' }}>
            {(policy.validityPeriod || 1)*12} months
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Last Updated</div>
          <div style={{ fontSize: '14px', color: '#333' }}>
            <FaCalendarAlt style={{ marginRight: '4px', fontSize: '12px' }} />
            {formatDate(policy.updatedDate)}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <button
          onClick={() => onView(policy)}
          className="btn btn-outline"
          style={{ fontSize: '14px' }}
        >
          <FaEye style={{ marginRight: '8px' }} />
          View Details
        </button>
      </div>
    </div>
  );
}

function PolicyDetailsModal({ policy, onMap, onClose }) {
  const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;
  
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return { bg: '#d4edda', color: '#155724' };
      case 'inactive': return { bg: '#f8d7da', color: '#721c24' };
      case 'expired': return { bg: '#fff3cd', color: '#856404' };
      default: return { bg: '#f8f9fa', color: '#666' };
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
        width: '700px',
        maxWidth: '90vw',
        maxHeight: '90vh',
        overflow: 'auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3>Policy Details - {policy.policyName}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>
            ×
          </button>
        </div>

        <div style={{ display: 'grid', gap: '24px' }}>
          {/* Policy Information */}
          <div>
            <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
              Policy Information
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div>
                <strong>Policy ID:</strong><br />
                {policy.id}
              </div>
              <div>
                <strong>Policy Type:</strong><br />
                {policy.type}
              </div>
              <div>
                <strong>Status:</strong><br />
                <span style={{
                  ...getStatusColor(policy.status),
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontWeight: '600',
                  textTransform: 'capitalize'
                }}>
                  {policy.status}
                </span>
              </div>
              <div>
                <strong>Policy Term:</strong><br />
                {policy.validityPeriod} Years
              </div>
            </div>
          </div>

          {/* Financial Details */}
          <div>
            <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
              Financial Details
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div>
                <strong>Coverage Amount:</strong><br />
                <span style={{ fontSize: '18px', color: 'var(--primary-color)', fontWeight: '600' }}>
                  {formatCurrency(policy.coverageAmount)}
                </span>
              </div>
              <div>
                <strong>Annual Premium:</strong><br />
                <span style={{ fontSize: '18px', color: '#333', fontWeight: '600' }}>
                  {formatCurrency(policy.premiumAmount)}
                </span>
              </div>
              <div>
                <strong>Monthly Premium:</strong><br />
                <span style={{ fontSize: '16px', color: '#666' }}>
                  {formatCurrency((policy.premiumAmount || 0) / 12)}
                </span>
              </div>
            </div>
          </div>


          {/* Important Dates */}
          <div>
            <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
              Important Dates
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div>
                <strong>Policy Last Update:</strong><br />
                {formatDate(policy.updatedDate) || 'Not specified'}
              </div>
            </div>
          </div>

          {/* Action Buttons  */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #dee2e6' }}>
              
            <button className="btn btn-primary" onClick={onMap}>
              <FaPlus style={{ marginRight: '8px' }} />
              Assign Policy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PolicyMapModal({ policy, onClose }) {
  
  const { user } = useAuth();
  const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;
  const [customerId, setCustomerId] = useState('');

  // Predefined policy details
  const predefinedPolicy = {
    name: policy.policyName,
    id: policy.id,
    premium: formatCurrency(policy.premiumAmount),
    coverage: formatCurrency(policy.coverageAmount)
  };

  const addDaysToToday = (year) => {
    const date = new Date();
    date.setDate(date.getDate() + (Number(year) * 365));
    return date.toISOString();
  }
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {

      const policyAssign = {
        agentId: user.userId,
        customerId: customerId,
        policyId: policy.id,
        agentRating: 0.0,
        amountPaid: policy.premiumAmount,
        lastPaid: new Date().toISOString(),
        policyFromDate: new Date().toISOString(),
        policyToDate: addDaysToToday(policy.validityPeriod),
        paymentPeriodType: "YEARLY"
      }

      // PUT request to update the customer
      const response = await axios.post(`http://localhost:8080/policyassign/assign`, policyAssign, {
        headers: { Authorization: `Bearer ${user.token}` }
      });

      console.log('Policy assigned successfully:', response.data);
      alert("Policy assigned successfully");
      onClose();
    } catch (error) {
      console.error('Error assigning policy:', error);
      alert('Failed to assign policy.');
    }
  };

  
  
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return { bg: '#d4edda', color: '#155724' };
      case 'inactive': return { bg: '#f8d7da', color: '#721c24' };
      case 'expired': return { bg: '#fff3cd', color: '#856404' };
      default: return { bg: '#f8f9fa', color: '#666' };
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
        width: '700px',
        maxWidth: '90vw',
        maxHeight: '90vh',
        overflow: 'auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3>Policy Details - {policy.policy_name}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>
            ×
          </button>
        </div>

        <div style={{ display: 'grid', gap: '24px' }}>
          {/* Policy Information */}
          <div>
            <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
              Policy Information
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div>
                <strong>Policy ID:</strong><br />
                {policy.id}
              </div>
              <div>
                <strong>Policy Type:</strong><br />
                {policy.type || 'Health Insurance'}
              </div>
              <div>
                <strong>Status:</strong><br />
                <span style={{
                  ...getStatusColor(policy.status),
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontWeight: '600',
                  textTransform: 'capitalize'
                }}>
                  {policy.status}
                </span>
              </div>
              <div>
                <strong>Policy Term:</strong><br />
                {policy.validityPeriod} Years
              </div>
            </div>
          </div>

          {/* Financial Details */}
          <div>
            <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
              Financial Details
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div>
                <strong>Coverage Amount:</strong><br />
                <span style={{ fontSize: '18px', color: 'var(--primary-color)', fontWeight: '600' }}>
                  {formatCurrency(policy.coverageAmount)}
                </span>
              </div>
              <div>
                <strong>Annual Premium:</strong><br />
                <span style={{ fontSize: '18px', color: '#333', fontWeight: '600' }}>
                  {formatCurrency(policy.premiumAmount)}
                </span>
              </div>
              <div>
                <strong>Monthly Premium:</strong><br />
                <span style={{ fontSize: '16px', color: '#666' }}>
                  {formatCurrency((policy.premiumAmount || 0) / 12)}
                </span>
              </div>
            </div>
          </div>

          {/* Input Form */}
          <div>
            <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
              Assign to Customer
            </h4>
            <form onSubmit={handleSubmit}>
            
              <div style={{ marginBottom: '16px' }}>
                <label className="form-label">Customer Id</label>
                <input
                  type="text"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  placeholder="Enter Customer ID"
                  className="form-input"
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" >
                  Assign Policy
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AgentPolicies; 