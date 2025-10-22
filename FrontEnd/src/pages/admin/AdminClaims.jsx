import React, { useState, useEffect } from "react";
import { FaEye, FaSearch, FaFileAlt, FaCheck, FaTimes, FaClock, FaFilter } from "react-icons/fa";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

function AdminClaims() {
  const { user } = useAuth();
  const [claims, setClaims] = useState([]);
  const [filteredClaims, setFilteredClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadClaims();
  }, [user, searchTerm, statusFilter]);

  // useEffect(() => {
  //   filterClaims();
  // }, [claims, searchTerm, statusFilter]);

  const loadClaims = async () => {
    try {
      setLoading(true);

        let url = `http://localhost:8080/claims/role/admin`;
        if (searchTerm.trim() !== "") {
            if (!isNaN(parseInt(searchTerm))) {
                url = `http://localhost:8080/claims/${user.userId}?id=${parseInt(searchTerm)}&coa=admin`;
            } else {
                url += `?q=${searchTerm.trim()}`;
            }
        }
        
        if (statusFilter !== "All") {
            if(searchTerm.trim() === "") url += `?status=${statusFilter.toUpperCase()}`;
            else url += `&status=${statusFilter.toUpperCase()}`;
        }

        const [statsRes, claimsRes] = await Promise.all([
            axios.get(`http://localhost:8080/dashboard/adminStats`, {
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



  const handleStatusUpdate = async (claimId, newStatus) => {
    if (!window.confirm(`Are you sure you want to ${newStatus} this claim?`)) {
      return;
    }

    try {
      const rb = newStatus.toUpperCase()+","+user.userId;
      const response = await axios.put(`http://localhost:8080/claims/statusUpdate/${claimId}`,rb,
      {headers: {
        'Content-Type': 'text/plain',
        Authorization: `Bearer ${user.token}`
      }})
      alert(response.data);
      await loadClaims();
    } catch (error) {
      console.error('Error updating claim status:', error);
      alert('Failed to update claim status');
    }
  };

  const viewClaimDetails = (claim) => {
    setSelectedClaim(claim);
    setShowModal(true);
  };

  const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;
  
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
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
        <div className="greeting-subtitle">Review and manage all insurance claims</div>
      </div>

      {/* Statistics Cards */}
      <div className="card-title" style={{fontSize:"28px", fontWeight:"400", marginBottom:"10px"}}>Overview</div>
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
          <div className="stat-number">{formatCurrency(stats.totalClaimValue)}</div>
          <div className="stat-label">Total Claim Value</div>
        </div>
      </div>

      {/* Claims Content */}
      <div className="content-card">
        <div className="card-header">
          <div className="card-title">Claims Directory</div>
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
              <option value="pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {/* Claims Table */}
          <ClaimsTable 
            claims={filteredClaims}
            loading={loading}
            error={error}
            onStatusUpdate={handleStatusUpdate}
            onViewDetails={viewClaimDetails}
          />
        </div>
      </div>

      {/* Claim Details Modal */}
      {showModal && selectedClaim && (
        <ClaimDetailsModal
          claim={selectedClaim}
          onClose={() => setShowModal(false)}
          onStatusUpdate={handleStatusUpdate}
        />
      )}
    </div>
  );
}

function ClaimsTable({ claims, loading, error, onStatusUpdate, onViewDetails }) {
  const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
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
        <FaFilter style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }} />
        <h3>No claims found</h3>
        <p>No claims match your search criteria.</p>
      </div>
    );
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
            <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Reason</th>
            <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Status</th>
            <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Date</th>
            <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {claims.map((claim, index) => {
            const statusStyle = getStatusColor(claim.status);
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
                <td style={{ padding: '12px' }}>
                  <div>
                    <div style={{ color: '#333' }}>{claim.customer.name}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{claim.customer.email}</div>
                  </div>
                </td>
                <td style={{ padding: '12px' }}>
                  <div>
                    <div style={{ color: '#333' }}>{claim.policy.policyName}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{claim.policy.id}</div>
                  </div>
                </td>
                <td style={{ padding: '12px', textAlign: 'right', fontWeight: '600', color: 'var(--primary-color)' }}>
                  {formatCurrency(claim.claimAmount)}
                </td>
                <td style={{ padding: '12px', color: '#666' }}>{claim.claimReason}</td>
                <td style={{ padding: '12px', textAlign: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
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
                </td>
                <td style={{ padding: '12px', textAlign: 'center', fontSize: '12px', color: '#666' }}>
                  {formatDate(claim.dateFilled)}
                </td>
                <td style={{ padding: '12px', textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                    <button 
                      onClick={() => onViewDetails(claim)}
                      style={{ 
                        padding: '4px 8px', 
                        border: 'none', 
                        borderRadius: '4px', 
                        background: '#6c757d', 
                        color: 'white',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                      title="View Details"
                    >
                      <FaEye />
                    </button>
                    {claim.status.toLowerCase() === 'pending' && (
                      <>
                        <button 
                          onClick={() => onStatusUpdate(claim.id, 'approved')}
                          style={{ 
                            padding: '4px 8px', 
                            border: 'none', 
                            borderRadius: '4px', 
                            background: '#28a745', 
                            color: 'white',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                          title="Approve Claim"
                        >
                          <FaCheck />
                        </button>
                        <button 
                          onClick={() => onStatusUpdate(claim.id, 'rejected')}
                          style={{ 
                            padding: '4px 8px', 
                            border: 'none', 
                            borderRadius: '4px', 
                            background: '#dc3545', 
                            color: 'white',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                          title="Reject Claim"
                        >
                          <FaTimes />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ClaimDetailsModal({ claim, onClose, onStatusUpdate }) {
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
        width: '600px',
        maxWidth: '90vw',
        maxHeight: '80vh',
        overflow: 'auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3>Claim Details - {claim.id}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}>
            ×
          </button>
        </div>

        <div style={{ display: 'grid', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <strong>Customer:</strong><br />
              {claim.customer.name}<br />
              <span style={{ color: '#666', fontSize: '14px' }}>{claim.customer.email}</span>
            </div>
            <div>
              <strong>Policy:</strong><br />
              {claim.policy.policyName}<br />
              <span style={{ color: '#666', fontSize: '14px' }}>{claim.policy.id}</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <strong>Claim Amount:</strong><br />
              <span style={{ color: 'var(--primary-color)', fontSize: '18px', fontWeight: '600' }}>
                {formatCurrency(claim.claimAmount)}
              </span>
            </div>
            <div>
              <strong>Claim Reason:</strong><br />
              {claim.claimReason}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
            <div>
              <strong>Submitted Date:</strong><br />
              {formatDate(claim.dateFilled)}
            </div>
            <div>
              <strong>Current Status:</strong><br />
              <span style={{ 
                textTransform: 'capitalize',
                padding: '4px 8px',
                borderRadius: '4px',
                backgroundColor: claim.status === 'APPROVED' ? '#d4edda' : 
                                 claim.status === 'REJECTED' ? '#f8d7da' : '#fff3cd',
                color: claim.status === 'APPROVED' ? '#155724' : 
                       claim.status === 'REJECTED' ? '#721c24' : '#856404'
              }}>
                {claim.status}
              </span>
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

          {claim.status === "PENDING" && (
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => {
                  onStatusUpdate(claim.id, 'approved');
                  onClose();
                }}
                className="btn btn-primary"
                style={{ backgroundColor: '#28a745' }}
              >
                <FaCheck style={{ marginRight: '8px' }} />
                Approve Claim
              </button>
              <button 
                onClick={() => {
                  onStatusUpdate(claim.id, 'rejected');
                  onClose();
                }}
                className="btn btn-primary"
                style={{ backgroundColor: '#dc3545' }}
              >
                <FaTimes style={{ marginRight: '8px' }} />
                Reject Claim
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminClaims; 