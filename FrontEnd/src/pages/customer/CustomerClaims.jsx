import React, { useState, useEffect, useRef } from "react";
import { FaEye, FaSearch, FaPlus, FaFileAlt, FaClock, FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

function CustomerClaims() {
    const { user } = useAuth();
    const [claims, setClaims] = useState([]);
    const [stats, setStats] = useState({});
    const [filteredClaims, setFilteredClaims] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedPolicy, setSelectedPolicy] = useState(null);
    const [selectedClaim, setSelectedClaim] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (user) {
            loadClaims();
        }
    }, [user, searchTerm, statusFilter]);

    const loadClaims = async () => {
        try {
            setLoading(true);
            setError(null);

            let url = `http://localhost:8080/claims/role/customer?pid=${user.userId}`;
            if (searchTerm.trim() !== "") {
                if (!isNaN(parseInt(searchTerm))) {
                    url = `http://localhost:8080/claims/${user.userId}?id=${parseInt(searchTerm)}&coa=customer`;
                } else {
                    url += `&q=${searchTerm.trim()}`;
                }
            }
            
            if (statusFilter !== "All") {
                url += `&status=${statusFilter.toUpperCase()}`;
            }

            const [statsRes, claimsRes] = await Promise.all([
                axios.get(`http://localhost:8080/dashboard/customerStats/${user.userId}`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                }),
                axios.get(url,{
                    headers: { Authorization: `Bearer ${user.token}` }
                }),
            ]);

            let customerClaims = claimsRes.data.content;
            if(searchTerm!="" && !isNaN(parseInt(searchTerm))) customerClaims = claimsRes.data;

            console.log(statsRes.data);
            console.log('Claims Response:', customerClaims);
            setStats(statsRes.data);
            setClaims(customerClaims);
            setFilteredClaims(customerClaims);
        } catch (err) {
            console.error(err);
            // setError(err.response?.data || "Failed to load claims. Please try again.");
            setFilteredClaims([])
        } finally {
            setLoading(false);
        }
    };

    const handleViewClaim = (claim) => {
        setSelectedClaim(claim);
        setShowModal(true);
        console.log(selectedPolicy);
    };

    const formatCurrency = (amount) => {
        return `₹${(amount || 0).toLocaleString()}`;
    };

    const getStatusIcon = (status) => {
        switch (status?.toLowerCase()) {
            case 'approved': return <FaCheckCircle style={{ color: '#28a745' }} />;
            case 'rejected': return <FaTimesCircle style={{ color: '#dc3545' }} />;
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

    // Calculate claim statistics
    const claimStats = {
        totalClaims: stats.totalClaims || 0,
        approvedClaims: stats.approvedClaims || 0,
        pendingClaims: stats.pendingClaims || 0,
        totalClaimAmount: stats.totalClaimValue || 0
    };

    return (
        <div>
            {/* Header */}
            <div className="greeting-box">
                <div className="greeting-title">My Insurance Claims</div>
                <div className="greeting-subtitle">Track and manage all your insurance claims</div>
            </div>

            {/* Statistics Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-number">{claimStats.totalClaims}</div>
                    <div className="stat-label">Total Claims</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{claimStats.approvedClaims}</div>
                    <div className="stat-label">Approved Claims</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{claimStats.pendingClaims}</div>
                    <div className="stat-label">Pending Claims</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{formatCurrency(claimStats.totalClaimAmount)}</div>
                    <div className="stat-label">Total Claim Amount</div>
                </div>
            </div>

            {/* Claims Content */}
            <div className="content-card">
                <div className="card-header">
                    <div className="card-title">Claims History</div>
                    <Link to="/customer/claims/new" className="btn btn-primary">
                        <FaPlus style={{marginRight: '8px'}} />
                        File New Claim
                    </Link>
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
                                placeholder="Search claims by ID, policy, reason..."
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

                    {/* Claims Display */}
                    {loading ? (
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                            <p>Loading your claims...</p>
                        </div>
                    ) : error ? (
                        <div className="error-container">
                            <h3>Error</h3>
                            <p>{error}</p>
                        </div>
                    ) : filteredClaims.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                            <FaFileAlt style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }} />
                            <h3>No claims found</h3>
                            <p>You haven't filed any claims yet or none match your search criteria.</p>
                            <Link to="/customer/claims/new" className="btn btn-primary" style={{ marginTop: '16px' }}>
                                <FaPlus style={{marginRight: '8px'}} />
                                File A New Claim
                            </Link>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '20px' }}>
                            {filteredClaims.map((claim, index) => (
                                <ClaimCard key={claim.id || index} claim={claim} onView={()=>handleViewClaim(claim)}/>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            
            {/* Policy Details Modal */}
            {showModal && (
                <ClaimsDetailsModal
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

function ClaimCard({ claim, onView }) {
    const statusStyle = getStatusColor(claim.status);
    
    
    const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString();
    };

    function getStatusColor(status) {
        switch (status?.toLowerCase()) {
            case 'approved': return { bg: '#d4edda', color: '#155724' };
            case 'rejected': return { bg: '#f8d7da', color: '#721c24' };
            case 'pending': return { bg: '#fff3cd', color: '#856404' };
            default: return { bg: '#f8f9fa', color: '#666' };
        }
    }

    function getStatusIcon(status) {
        switch (status?.toLowerCase()) {
            case 'approved': return <FaCheckCircle style={{ color: '#28a745' }} />;
            case 'rejected': return <FaTimesCircle style={{ color: '#dc3545' }} />;
            case 'pending': return <FaClock style={{ color: '#ffc107' }} />;
            default: return <FaClock style={{ color: '#6c757d' }} />;
        }
    }

    return (
        <div style={{
            border: '1px solid #dee2e6',
            borderRadius: '8px',
            padding: '20px',
            backgroundColor: 'white',
            transition: 'box-shadow 0.2s ease'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                    <h4 style={{ margin: '0 0 8px 0', color: '#333', fontSize: '18px' }}>
                        Claim #{claim.id}
                    </h4>
                    <div style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>
                        Policy Name: {claim.policy.policyName}
                    </div>
                    <div style={{ fontSize: '14px', color: '#666' }}>
                        Reason: {claim.claimReason}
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

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                <div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Claim Amount</div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: 'var(--primary-color)' }}>
                        {formatCurrency(claim.claimAmount)}
                    </div>
                </div>
                <div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Submitted Date</div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#666' }}>
                        {formatDate(claim.dateFilled)}
                    </div>
                </div>
                {claim.approved_date && (
                    <div>
                        <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Approved Date</div>
                        <div style={{ fontSize: '16px', fontWeight: '600', color: '#28a745' }}>
                            {formatDate(claim.dateStatusChanged)}
                        </div>
                    </div>
                )}
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" style={{ fontSize: '14px' }} onClick={onView}>
                    <FaEye style={{ marginRight: '8px' }} />
                    View Details
                </button>
            </div>
        </div>
    );
}
function ClaimsDetailsModal({ claim, onClose }) {
  const policy = claim.policy
  const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;
  
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const getPolicyStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return { bg: '#d4edda', color: '#155724' };
      case 'inactive': return { bg: '#f8d7da', color: '#721c24' };
      case 'expired': return { bg: '#fff3cd', color: '#856404' };
      default: return { bg: '#f8f9fa', color: '#666' };
    }
  };
  
    function getClaimStatusColor(status) {
        switch (status?.toLowerCase()) {
            case 'approved': return { bg: '#d4edda', color: '#155724' };
            case 'rejected': return { bg: '#f8d7da', color: '#721c24' };
            case 'pending': return { bg: '#fff3cd', color: '#856404' };
            default: return { bg: '#f8f9fa', color: '#666' };
        }
    }
  const statusStyle = getClaimStatusColor(claim.status);
  const statusPStyle = getPolicyStatusColor(claim.status);
   const contentRef = useRef();

    const handleDownloadPdf = async () => {
        const element = contentRef.current;
        const canvas = await html2canvas(element);
        const imgData = canvas.toDataURL('image/png');

        const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height],
        });

        pdf.addImage(imgData, 'PNG', 0, 0);
        pdf.save('download.pdf');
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3>Claim Details</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>
            ×
          </button>
        </div>

        <div ref={contentRef} style={{ display: 'grid', gap: '24px' }}>
          {/* Claim Information */}
            <div>
               <div>
                    <h4 style={{ margin: '0 0 8px 0', color: '#333', fontSize: '18px' }}>
                        Claim #{claim.id}
                    </h4>
                    <div style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>
                        Policy ID: {claim.policy.id}
                    </div>
                    <div style={{ fontSize: '14px', color: '#666' }}>
                        Reason: {claim.claimReason}
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    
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

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                <div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Claim Amount</div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: 'var(--primary-color)' }}>
                        {formatCurrency(claim.claimAmount)}
                    </div>
                </div>
                <div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Submitted Date</div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#666' }}>
                        {formatDate(claim.dateFilled)}
                    </div>
                </div>
                {claim.approved_date && (
                    <div>
                        <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Approved Date</div>
                        <div style={{ fontSize: '16px', fontWeight: '600', color: '#28a745' }}>
                            {formatDate(claim.dateStatusChanged)}
                        </div>
                    </div>
                )}
            </div>
             {claim.reason && (
            <div>
              <strong>Description:</strong><br />
              <div style={{ 
                padding: '12px', 
                backgroundColor: '#f8f9fa', 
                borderRadius: '4px', 
                marginTop: '8px',
                lineHeight: '1.5'
              }}>
                {claim.reason}
              </div>
            </div>
          )}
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
                  background:statusPStyle.bg,
                  color:statusPStyle.color,
                  padding: '4px 8px',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontWeight: '600',
                  textTransform: 'capitalize'
                }}>
                  {policy.status}
                </span>
              </div>
              <div>
                <strong>Policy Term:</strong><br />
                {policy.validityPeriod || 1} Year(s)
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

          {/* Agent Information */}
          {claim.agent && (
            <div>
              <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
                Agent Information
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                <div>
                  <strong>Agent Name:</strong><br />
                  {claim.agent.name}
                </div>
                <div>
                  <strong>Agent ID:</strong><br />
                  {claim.agent.id}
                </div>
                <div>
                  <strong>Email:</strong><br />
                  {claim.agent.email}
                </div>
                <div>
                  <strong>Phone:</strong><br />
                  {claim.agent.phoneNumber}
                </div>
              </div>
            </div>
          )}

          {/* Important Dates
          <div>
            <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
              Important Dates
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div>
                <strong>Policy Start Date:</strong><br />
                {formatDate(policy.start_date) || 'Not specified'}
              </div>
              <div>
                <strong>Policy End Date:</strong><br />
                {formatDate(policy.end_date) || 'Not specified'}
              </div>
              <div>
                <strong>Next Premium Due:</strong><br />
                <span style={{ color: '#ffc107', fontWeight: '600' }}>
                  {formatDate(policy.next_premium_date) || 'Not specified'}
                </span>
              </div>
              <div>
                <strong>Last Updated:</strong><br />
                {formatDate(policy.last_updated)}
              </div>
            </div>
          </div> */}

          
        </div>
        {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #dee2e6' }}>
            <button className="btn btn-primary" onClick={handleDownloadPdf} style={{ fontSize: '14px' }}>
                Download Claim
            </button>
          </div>
      </div>
    </div>
  );
}
export default CustomerClaims; 