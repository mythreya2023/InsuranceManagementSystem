import React, { useState, useEffect } from "react";
import { FaEye, FaSearch, FaCheck, FaTimes, FaClock, FaFilter, FaFileAlt, FaUser } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

function AgentClaims() {
  const { user } = useAuth();
  const [claims, setClaims] = useState([]);
  const [filteredClaims, setFilteredClaims] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, [user, searchTerm, statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);

        let url = `http://localhost:8080/claims/role/agent?pid=${user.userId}`;
        if (searchTerm.trim() !== "") {
            if (!isNaN(parseInt(searchTerm))) {
                url = `http://localhost:8080/claims/${user.userId}?id=${parseInt(searchTerm)}&coa=agent`;
            } else {
                url += `&q=${searchTerm.trim()}`;
            }
        }
        
        if (statusFilter !== "All") {
            url += `&status=${statusFilter.toUpperCase()}`;
        }

        const [statsRes, claimsRes] = await Promise.all([
            axios.get(`http://localhost:8080/dashboard/agentStats/${user.userId}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            }),
            axios.get(url,{
                headers: { Authorization: `Bearer ${user.token}` }
            }),
        ]);

        let claims = claimsRes.data.content;
        if(searchTerm!="" && !isNaN(parseInt(searchTerm))) claims = claimsRes.data;

        console.log(statsRes.data);
        console.log('Claims Response:', claims);
        setStats(statsRes.data);
        setClaims(claims);
        setFilteredClaims(claims);
        setError(null);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load claims data');
      if(error.response && error.response.data) {
        setError(error.response.data);
        if(error.response.data.includes("claims not found")) {
            setClaims([]);
            setFilteredClaims([]);
            setError(null);
        }
      }
    } finally {
      setLoading(false);
    }
  };



  const handleViewClaim = (claim) => {
    // Get customer and policy info for this claim
    
    setSelectedClaim({
      ...claim,
    });
    setShowModal(true);
  };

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

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved': return <FaCheck style={{ color: '#28a745' }} />;
      case 'rejected': return <FaTimes style={{ color: '#dc3545' }} />;
      case 'pending': return <FaClock style={{ color: '#ffc107' }} />;
      default: return <FaClock style={{ color: '#6c757d' }} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved': return { bg: '#d4edda', color: '#155724' };
      case 'rejected': return { bg: '#f8d7da', color: '#721c24' };
      case 'pending': return { bg: '#fff3cd', color: '#856404' };
      default: return { bg: '#f8f9fa', color: '#666' };
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="greeting-box">
        <div className="greeting-title">Claims Management</div>
        <div className="greeting-subtitle">Review and process claims for your customers</div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.totalClaims}</div>
          <div className="stat-label">Total Claims</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.pendingClaims}</div>
          <div className="stat-label">Pending Review</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.approvedClaims}</div>
          <div className="stat-label">Approved Claims</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{formatCurrency(stats.totalApprovedClaimValue)}</div>
          <div className="stat-label">Approved Amount</div>
        </div>
      </div>

      {/* Claims Content */}
      <div className="content-card">
        <div className="card-header">
          <div className="card-title">Claims Portfolio</div>
        </div>
        <div className="card-content">
          {/* Search and Filter */}
          <div style={{ marginBottom: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <FaSearch style={{ 
                position: 'absolute', 
                left: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)', 
                color: '#666' 
              }} />
              <input
                type="text"
                placeholder="Search by claim ID, customer, policy, or reason..."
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
              style={{ width: '150px' }}
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {/* Claims Grid */}
          <ClaimsGrid 
            claims={filteredClaims}
            loading={loading}
            error={error}
            onViewClaim={handleViewClaim}
          />
        </div>
      </div>

      {/* Claim Details Modal */}
      {showModal && selectedClaim && (
        <ClaimDetailsModal
          claim={selectedClaim}
          onClose={() => {
            setShowModal(false);
            setSelectedClaim(null);
          }}
        />
      )}
    </div>
  );
}

function ClaimsGrid({ claims, loading, error, onViewClaim }) {
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading claims...</p>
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

  if (claims.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
        <FaFileAlt style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }} />
        <h3>No claims found</h3>
        <p>No claims match your search criteria.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      {claims.map((claim) => (
        <ClaimCard
          key={claim.id}
          claim={claim}
          customer={claim.customer}
          policy={claim.policy}
          onView={onViewClaim}
        />
      ))}
    </div>
  );
}

function ClaimCard({ claim, customer, policy, onView }) {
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

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved': return <FaCheck style={{ color: '#28a745' }} />;
      case 'rejected': return <FaTimes style={{ color: '#dc3545' }} />;
      case 'pending': return <FaClock style={{ color: '#ffc107' }} />;
      default: return <FaClock style={{ color: '#6c757d' }} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved': return { bg: '#d4edda', color: '#155724' };
      case 'rejected': return { bg: '#f8d7da', color: '#721c24' };
      case 'pending': return { bg: '#fff3cd', color: '#856404' };
      default: return { bg: '#f8f9fa', color: '#666' };
    }
  };

  const statusStyle = getStatusColor(claim.status);

  return (
    <div style={{
      border: '1px solid #dee2e6',
      borderRadius: '8px',
      padding: '20px',
      backgroundColor: 'white',
      borderLeft: claim.status === 'pending' ? '4px solid #ffc107' : 
                  claim.status === 'approved' ? '4px solid #28a745' : 
                  '4px solid #dc3545',
      transition: 'box-shadow 0.2s ease'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#333' }}>
            Claim #{claim.id}
          </h4>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
            Filed: {formatDate(claim.dateFilled)}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            Policy Name: {policy.policyName}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            Policy Id: {policy.id}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {getStatusIcon(claim.status)}
          <span style={{
            padding: '4px 8px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: '600',
            backgroundColor: statusStyle.bg,
            color: statusStyle.color,
            textTransform: 'capitalize'
          }}>
            {claim.status}
          </span>
        </div>
      </div>

      {/* Customer Info */}
      {customer && (
        <div style={{ 
          padding: '12px', 
          backgroundColor: '#f8f9fa', 
          borderRadius: '4px', 
          marginBottom: '16px' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <FaUser style={{ color: '#666', fontSize: '12px' }} />
            <span style={{ fontSize: '14px', fontWeight: '600', color: '#333' }}>{customer.name}</span>
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>
            Customer ID: {customer.id} | Email: {customer.email}
          </div>
        </div>
      )}

      {/* Claim Details */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '16px' }}>
        <div>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Claim Amount</div>
          <div style={{ fontSize: '16px', fontWeight: '600', color: 'var(--primary-color)' }}>
            {formatCurrency(claim.claimAmount)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Reason</div>
          <div style={{ fontSize: '14px', color: '#333' }}>
            {claim.claimReason}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Submitted Date</div>
          <div style={{ fontSize: '14px', color: '#333' }}>
            {formatDate(claim.dateFilled)}
          </div>
        </div>
        {claim.dateStatusChanged && (
          <div>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Review Date</div>
            <div style={{ fontSize: '14px', color: '#333' }}>
              {formatDate(claim.dateStatusChanged)}
            </div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <button
          onClick={() => onView(claim)}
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

function ClaimDetailsModal({ claim, onClose }) {
  const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

   const parseSupportingDocs = (supportingDocs, baseUrl) => {
      return (supportingDocs || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
        .map(name => ({
          name,
          url: baseUrl + encodeURIComponent(name),
          isImage: /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(name),
          isPdf: /\.pdf$/i.test(name)
        }));
    }
    const fileLinks = parseSupportingDocs(claim.supportingDocs, 'http://localhost:8080/supportingDocs/');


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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3>Claim Details - {claim.id}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}>
            ×
          </button>
        </div>

        <div style={{ display: 'grid', gap: '24px' }}>
          {/* Basic Claim Information */}
          <div>
            <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
              Claim Information
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div>
                <strong>Claim ID:</strong><br />
                {claim.id}
              </div>
              <div>
                <strong>Claim Amount:</strong><br />
                <span style={{ color: 'var(--primary-color)', fontSize: '18px', fontWeight: '600' }}>
                  {formatCurrency(claim.claimAmount)}
                </span>
              </div>
              <div>
                <strong>Current Status:</strong><br />
                <span style={{ 
                  textTransform: 'capitalize',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  backgroundColor: claim.status === 'approved' ? '#d4edda' : 
                                   claim.status === 'rejected' ? '#f8d7da' : '#fff3cd',
                  color: claim.status === 'approved' ? '#155724' : 
                         claim.status === 'rejected' ? '#721c24' : '#856404'
                }}>
                  {claim.status}
                </span>
              </div>
            </div>
          </div>

          {/* Customer & Policy Information */}
          <div>
            <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
              Customer & Policy Details
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              {claim.customer && (
                <div>
                  <strong>Customer:</strong><br />
                  {claim.customer.name}<br />
                  <span style={{ color: '#666', fontSize: '14px' }}>
                    ID: {claim.customer.id}<br />
                    Email: {claim.customer.email}<br />
                    Phone: {claim.customer.phoneNumber}
                  </span>
                </div>
              )}
              {claim.policy && (
                <div>
                  <strong>Policy:</strong><br />
                  {claim.policy.policyName}<br />
                  <span style={{ color: '#666', fontSize: '14px' }}>
                    ID: {claim.policy.id}<br />
                    Coverage: {formatCurrency(claim.policy.coverageAmount)}<br />
                    Type: {claim.policy.type}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Claim Details */}
          <div>
            <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
              Incident Details
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
              <div>
                <strong>Claim Reason:</strong><br />
                {claim.claimReason}
              </div>
              <div>
                <strong>Submitted Date:</strong><br />
                {formatDate(claim.dateFilled)}
              </div>
              {claim.review_date && (
                <div>
                  <strong>Review Date:</strong><br />
                  {formatDate(claim.dateStatusChanged)}
                </div>
              )}
            </div>
          </div>

          
          {claim.supportingDocs!=null && (
              <div style={{ marginTop: '16px' }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                      Uploaded Documents ({fileLinks.length})
                  </div>
                  {fileLinks.map((doc, index) => (
                    <div key={index}>
                    <a href={doc.url} target="_blank" rel="noreferrer">
                      <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '8px 12px',
                          backgroundColor: 'white',
                          border: '1px solid #dee2e6',
                          borderRadius: '4px',
                          marginBottom: '8px',
                          textDecoration: 'none',
                      }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <FaFileAlt style={{ color: '#666' }} />
                              <span style={{ fontSize: '14px' }}>{doc.name}</span>
                          </div>
                      </div>
                      </a>
                      </div>
                  ))}
              </div>
          )}
        
        </div>
      </div>
    </div>
  );
  
}

export default AgentClaims; 