import React, { useState, useEffect, useRef } from "react";
import { FaEye, FaSearch, FaCalendarAlt, FaFileAlt, FaPlus } from "react-icons/fa";
import { RiMoneyRupeeCircleLine } from "react-icons/ri";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

function CustomerPolicies() {
    const { user } = useAuth();
    const [policies, setPolicies] = useState([]);
    const [stats, setStats] = useState({});
    const [filteredPolicies, setFilteredPolicies] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    // const [statusFilter, setStatusFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [selectedPolicy, setSelectedPolicy] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [renewNowModal, setRenewNowModal] = useState(false);
    const [showBuyPolicyModal, setShowBuyPolicyModal] = useState(false);
    const [error, setError] = useState(null);


    useEffect(() => {
        if (user) {
            loadPolicies();
        }
    }, [user, searchTerm]);

    // useEffect(() => {
    //     filterPolicies();
    // }, [policies, searchTerm, statusFilter]);

    const handleViewPolicy = (policy) => {
        // Get customer info for this policy
        
        setSelectedPolicy({
        ...policy
        });
        setShowModal(true);
    };

    const handlePayRenew = (policy) => {
        // Get customer info for this policy
        
        setSelectedPolicy({
        ...policy
        });
        setRenewNowModal(true);
    };

    const loadPolicies = async () => {
        
        try {
            setLoading(true);
            setError(null);

            
            // Fetch all policies and filter for current customer
            // const response = await axios.get(`http://localhost:8080/policyassign/detailedPolicies/${user.userId}`,{
            //     headers: { Authorization: `Bearer ${user.token}` }
            // });

             let url = `http://localhost:8080/policyassign/detailedPolicies/${user.userId}`;
            if (searchTerm.trim() !== "") {
                url = `http://localhost:8080/policyassign/detailedPolicies/search/${user.userId}?q=${searchTerm.trim()}`;
            }
            
            // if (statusFilter !== "All") {
            //     url += `&status=${statusFilter.toUpperCase()}`;
            // }
            
            const [statsRes, policyRes] = await Promise.all([
                axios.get(`http://localhost:8080/dashboard/customerStats/${user.userId}`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                }),
                axios.get(url,{
                    headers: { Authorization: `Bearer ${user.token}` }
                }),
            ]);
            
            const policies = policyRes.data.content;
           console.log('Fetched policies:', policies);
           console.log('Fetched stats:', statsRes.data);
            setPolicies(policies);
            setStats(statsRes.data);
            setFilteredPolicies(policies);
           
        } catch (err) {
            console.error('Error loading policies:', err);
            setError('Failed to load your policies. Please try again.');
            
        } finally {
            setLoading(false);
        }
    };

    const handleBackFromPayment = ()=>{
        setRenewNowModal(false);
    }
    const handlePaymentSubmit = async (paymentData) => {
        try {
            // Simulate payment processing

            const assignId = selectedPolicy.assignId;
            const paymentAmount = selectedPolicy.policy.premiumAmount;

            const response = await axios.post(`http://localhost:8080/policyassign/pay/${assignId}`, paymentAmount, {
                headers: { 
                    'Content-Type': 'text/plain', 
                    Authorization: `Bearer ${user.token}` 
                }
            });
            // In a real app, you would save this to the database
            alert(response.data);
            setRenewNowModal(false);
        } catch (err) {
            console.error('Error processing payment:', err);
            alert(err.response.data.message); 
            setRenewNowModal(false);
        }
    };

    const formatCurrency = (amount) => {
        return `₹${(amount || 0).toLocaleString()}`;
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'active': return { bg: '#d4edda', color: '#155724' };
            case 'inactive': return { bg: '#f8d7da', color: '#721c24' };
            case 'expired': return { bg: '#fff3cd', color: '#856404' };
            default: return { bg: '#f8f9fa', color: '#666' };
        }
    };

    // Calculate policy statistics
    const policyStats = {
        totalPolicies: stats.totalPolicies || 0,
        activePolicies: stats.activePolicies || 0,
        totalCoverage: stats.totalCoverage || 0,
        totalPremiums: stats.annualPremiums || 0
    };

    // Show loading if user is not available yet
    if (!user) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading user information...</p>
            </div>
        );
    }

    
    try {
        return (
            <div>
                {/* Header */}
                <div className="greeting-box">
                    <div className="greeting-title">My Insurance Policies</div>
                    <div className="greeting-subtitle">Manage and view all your insurance policies</div>
                </div>

            {/* Statistics Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-number">{policyStats.activePolicies}</div>
                    <div className="stat-label">Total Policies</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{policyStats.activePolicies}</div>
                    <div className="stat-label">Active Policies</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{formatCurrency(policyStats.totalCoverage)}</div>
                    <div className="stat-label">Total Coverage</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{formatCurrency(policyStats.totalPremiums)}</div>
                    <div className="stat-label">Annual Premiums</div>
                </div>
            </div>

            {/* Policies Content */}
            <div className="content-card">
                <div className="card-header">
                    <div className="card-title">Policy Portfolio</div>
                    <button 
                        onClick={() => {setShowBuyPolicyModal(true); setRenewNowModal(false);}}
                        className="btn btn-primary"
                        style={{ fontSize: '14px', padding: '8px 16px' }}
                    >
                        <FaPlus style={{ marginRight: '8px' }} />
                        Buy New Policy
                    </button>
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
                                placeholder="Search policies by name, or type..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="form-input"
                                style={{ paddingLeft: '40px' }}
                            />
                        </div>
                        {/* <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="form-select"
                            style={{ width: '150px' }}
                        >
                            <option value="All">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                            <option value="Expired">Expired</option>
                        </select> */}
                    </div>

                    {/* Policies Display */}
                    {loading ? (
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                            <p>Loading your policies...</p>
                        </div>
                    ) : error ? (
                        <div className="error-container">
                            <h3>Error</h3>
                            <p>{error}</p>
                        </div>
                    ) : filteredPolicies.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                            <FaFileAlt style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }} />
                            <h3>No policies found</h3>
                            <p>You don't have any policies yet or none match your search criteria.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '20px' }}>
                            {filteredPolicies.map((policyAssign, index) => (
                                <PolicyCard key={policyAssign.id || index} policyAssign={policyAssign} onView={()=>handleViewPolicy(policyAssign)} onPay={()=>handlePayRenew(policyAssign)} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
            {/* Policy Details Modal */}
            {showModal && selectedPolicy && (
                <PolicyDetailsModal
                policyAssign={selectedPolicy}
                onClose={() => {
                    setShowModal(false);
                    setSelectedPolicy(null);
                }}
                />
            )}

            {/* Buy New Policy Modal */}
            {showBuyPolicyModal && (
                <BuyPolicyModal
                    onClose={() => setShowBuyPolicyModal(false)}
                    user={user}
                />
            )}

            {/* Payment Step */}
            {renewNowModal && (
                
            <div className="modal-overlay">
                <div className="modal-content buy-policy-modal">
                    <div className="modal-header">
                        <h3>Renew Policy</h3>
                        <button onClick={handleBackFromPayment} className="modal-close">×</button>
                    </div>

                    <div className="modal-body">
                        <PaymentForm 
                            policy={selectedPolicy.policy}
                            agent={{name: selectedPolicy.agentName}}
                            onBack={handleBackFromPayment}
                            onSubmit={handlePaymentSubmit}
                            isRenewal={true}
                        />
                    </div>
                </div>
            </div>
            )}
        </div>
        );
    } catch (error) {
        console.error('Error rendering CustomerPolicies:', error);
        return (
            <div className="error-container">
                <h3>Something went wrong</h3>
                <p>Please refresh the page and try again.</p>
                <p>Error: {error.message}</p>
            </div>
        );
    }
}

function PolicyCard({ policyAssign, onView, onPay }) {
    const policy = policyAssign.policy;
    const statusStyle = {
        active: { bg: '#d4edda', color: '#155724' },
        inactive: { bg: '#f8d7da', color: '#721c24' },
        expired: { bg: '#fff3cd', color: '#856404' }
    }[policy.status?.toLowerCase()] || { bg: '#f8f9fa', color: '#666' };

    const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString();
    };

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
                        {policy.policyName}
                    </h4>
                    <div style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>
                        Policy ID: {policy.id}
                    </div>
                    <div style={{ fontSize: '14px', color: '#666' }}>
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

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                <div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Coverage Amount</div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: 'var(--primary-color)' }}>
                        {formatCurrency(policy.coverageAmount)}
                    </div>
                </div>
                <div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Premium (Annual)</div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#666' }}>
                        {formatCurrency(policy.premiumAmount)}
                    </div>
                </div>
                <div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Policy Term</div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#666' }}>
                        {(policy.validityPeriod || 1)*12} months
                    </div>
                </div>
                <div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Start Date</div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#666' }}>
                        <FaCalendarAlt style={{ marginRight: '4px', fontSize: '12px' }} />
                        {formatDate(policyAssign.policyFromDate) || 'No Data'}
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" style={{ fontSize: '14px' }} onClick={onPay}>
                    <RiMoneyRupeeCircleLine  style={{ marginRight: '8px' }} />
                    Renew
                </button>
                <button className="btn btn-outline" style={{ fontSize: '14px' }} onClick={onView}>
                    <FaEye style={{ marginRight: '8px' }} />
                    View Details
                </button>
            </div>
        </div>
    );

}
function PolicyDetailsModal({ policyAssign, onClose }) {
    const policy = policyAssign.policy;
    
  const { user } = useAuth();
  const [selectedRating, setSelectedRating] = useState([]);
  const [ratingGiven, setRatingGiven] = useState(policyAssign.agentRating);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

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

  const handleRatingChange = (agentId, assignId, rating) => {
    setSelectedRating([rating,agentId, assignId]);
  };

  const getNextPaymentDate = (lastPaidISO, frequency)=> {
  const freq = (frequency || '').toLowerCase();
  const last = new Date(lastPaidISO);
  if (isNaN(last.getTime())) return null;
  let next = new Date(last);
  switch (freq) {
    case 'yearly': case 'annual': next.setFullYear(next.getFullYear() + 1); break;
    case 'halfyearly': case 'semiannual': next.setMonth(next.getMonth() + 6); break;
    case 'quarterly': next.setMonth(next.getMonth() + 3); break;
    case 'monthly': next.setMonth(next.getMonth() + 1); break;
    case 'weekly': next.setDate(next.getDate() + 7); break;
    case 'daily': next.setDate(next.getDate() + 1); break;
    default: next.setMonth(next.getMonth() + 1);
  }
  return next.toISOString().split('T')[0];
}


  const handleSubmitRating = () => {
    if (selectedRating[0] > 0) {
      // Here you would typically send the rating to your backend
      // For now, we'll just show a success message
        const [rating,agentId, assignId] = selectedRating;
        const url = `http://localhost:8080/policyassign/rate/${assignId}/${agentId}?rating=${rating}`;
        axios.post(url,{},{
            headers: { Authorization: `Bearer ${user.token}` }
        }).then(response => {
            if(response.data!=null){
                alert('Rating submitted successfully!');
                
                policyAssign.agentRating = rating;
                setRatingGiven(rating);
                setRatingSubmitted(true);
                
            // Reset form after 3 seconds
                setTimeout(() => {
                    setRatingSubmitted(false);
                    setSelectedRating([]);
                    setRatingComment('');
                }, 3000);
            }
            
        }).catch(error => {
            console.error('Error submitting rating:', error);
            alert('Failed to submit rating. Please try again.');
        });
        
        
        
    }
  };

  const handleClearRating = () => {
    setSelectedRating([]);
    setRatingComment('');
    setRatingSubmitted(false);
  };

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
      <div>
        <div ref={contentRef} style={{ display: 'grid', gap: '24px' }}>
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
                <strong>Total Amount Paid:</strong><br />
                <span style={{ fontSize: '18px', color: 'var(--primary-color)', fontWeight: '600' }}>
                  {formatCurrency(policyAssign.amountPaid)}
                </span>
              </div>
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
                <strong>Policy Start Date:</strong><br />
                {formatDate(policyAssign.policyFromDate) || 'Not specified'}
              </div>
              <div>
                <strong>Policy End Date:</strong><br />
                {formatDate(policyAssign.policyToDate) || 'Not specified'}
              </div>
              <div>
                <strong>Policy Last Update:</strong><br />
                {formatDate(policy.updatedDate) || 'Not specified'}
              </div>
              <div>
                <strong>Last Paid:</strong><br />
                {formatDate(policyAssign.lastPaid) || 'Not specified'}
              </div>
              <div>
                <strong>Next Premium Due:</strong><br />
                <span style={{ color: '#ffc107', fontWeight: '600' }}>
                  {getNextPaymentDate(policyAssign.lastPaid) || 'Not specified'}
                </span>
              </div>
            </div>
          </div>
          </div>
          {/* Agent Rating Section */}
          <div>
            <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
              Rate Your Agent
            </h4>
            <div className="rating-container">
              <div className="agent-info-card">
                <div className="agent-avatar">
                  👤
                </div>
                <div className="agent-details">
                  <h5>Agent: {policyAssign.agentName}</h5>
                  <p>Agent ID: {policyAssign.agentId}</p>
                </div>
              </div>
               {parseInt(ratingGiven) > 0 && (
                    <div style={{ marginBottom: '8px', color: '#28a745', fontWeight: '500' }}>
                        You have rated this agent: {policyAssign.agentRating} star{parseInt(policyAssign.agentRating) > 1 ? 's' : ''}
                    </div>
                )}
                
            {parseInt(ratingGiven) === 0 && (<>
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px', 
                  fontWeight: '500', 
                  color: '#333' 
                }}>
                  How would you rate your agent's service?
                </label>
               
                    <div className="star-rating">
                        {[1, 2, 3, 4, 5].map((star) => (
                            
                            <button
                            key={star}
                            onClick={() => handleRatingChange(policyAssign.agentId, policyAssign.assignId,star)}
                            className={`star-button ${selectedRating[0] >= star ? 'active' : ''}`}
                            >
                             {selectedRating[0] >= star ? '⭐' : '☆'}
                            </button>
                        ))}
                    </div>
                    <div className="rating-feedback">
                    {selectedRating[0] > 0 && (
                        <span style={{ 
                        color: '#28a745', 
                        fontWeight: '500' 
                        }}>
                        You rated: {selectedRating[0]} star{selectedRating[0] > 1 ? 's' : ''}
                        </span>
                    )}
                    </div>
                </div>
                </>
                )}
                

            {parseInt(ratingGiven) === 0 && (<>
              <div className="rating-actions">
                <button
                  onClick={handleSubmitRating}
                  disabled={selectedRating === 0}
                  className="btn-submit-rating"
                >
                  Submit Rating
                </button>
                <button
                  onClick={handleClearRating}
                  className="btn-clear-rating"
                >
                  Clear
                </button>
              </div>
              {ratingSubmitted && (
                <div className="rating-success">
                  ✅ Thank you for your feedback! Your rating has been submitted.
                </div>
              )}

            </>)}
            </div>

          </div>

          
        </div>
        {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #dee2e6' }}>
           
            <button className="btn btn-primary" onClick={handleDownloadPdf} style={{ fontSize: '14px' }}>
                Download Policy
            </button>
          </div>
      </div>
    </div>
      );
}

// // Buy New Policy Modal Component
function BuyPolicyModal({ onClose, user }) {
    const [availablePolicies, setAvailablePolicies] = useState([]);
    const [agents, setAgents] = useState([]);
    const [selectedPolicy, setSelectedPolicy] = useState(null);
    const [selectedAgent, setSelectedAgent] = useState(null);
    const [currentStep, setCurrentStep] = useState('policy-selection'); // policy-selection, agent-selection, payment
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadAvailablePolicies();
    }, []);

    const loadAvailablePolicies = async () => {
        try {
            setLoading(true);
            setError(null);
            
            const [policiesRes, agentsRes] = await Promise.all([
                axios.get('http://localhost:8080/policies/fetch?status=active',{
                    headers: { Authorization: `Bearer ${user.token}` }
                }),
                axios.get('http://localhost:8080/users/role/agent?status=true',{headers: { Authorization: `Bearer ${user.token}` }})
            ]);

            // Filter out policies the customer already has
            const policies = policiesRes.data.content;
            const agents = agentsRes.data.content;

            setAvailablePolicies(policies);
            setAgents(agents);
            
            console.log('Available policies:', policies);
            console.log('Available agents:', agents);

            // Auto-assign random agent if available
            if (agents.filter(agent => agent.status === 'Active').length > 0) {
                const randomAgent = agents.filter(agent => agent.status === 'Active')[
                    Math.floor(Math.random() * agents.filter(agent => agent.status === 'Active').length)
                ];
                setSelectedAgent(randomAgent);
            }
        } catch (err) {
            console.error('Error loading policies:', err);
            if (err.code === 'ECONNREFUSED' || err.message.includes('Network Error')) {
                setError('Cannot connect to server. Please ensure the API server is running on port 5000.');
            } else {
                setError('Failed to load available policies. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handlePolicySelect = (policy) => {
        setSelectedPolicy(policy);
        setCurrentStep('agent-selection');
    };

    const handleAgentSelect = (agent) => {
        setSelectedAgent(agent);
        setCurrentStep('payment');
    };

    const handleBackToPolicySelection = () => {
        setSelectedPolicy(null);
        setCurrentStep('policy-selection');
    };

    const handleBackToAgentSelection = () => {
        setCurrentStep('agent-selection');
    };

    const handlePaymentSubmit = async (paymentData) => {
        try {
            // Simulate payment processing

            const policyAssign = {
                agentId: selectedAgent.id,
                customerId: user.userId,
                policyId: selectedPolicy.id,
                agentRating: 0,
                amountPaid: paymentData.amount,
                lastPaid: "",
                policyFromDate: "",
                policyToDate: "",
                paymentPeriodType: "YEARLY"
            }

            const response = await axios.post('http://localhost:8080/policyassign/assign', policyAssign,{
                headers: { Authorization: `Bearer ${user.token}` }
            });
            // In a real app, you would save this to the database
            console.log('New policy created:', response.data);
            alert("Policy purchased successfully!");
            // Show success and close modal
            // alert('Policy purchased successfully! You will receive a confirmation email shortly.');
            onClose();
        } catch (err) {
            console.error('Error processing payment:', err);
            alert(err.response.data.message); 
            onClose();
        }
    };

    const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;

    if (!user || !user.userId) {
        return (
            <div className="modal-overlay">
                <div className="modal-content">
                    <div className="error-container">
                        <h3>Error</h3>
                        <p>User information not available. Please try logging in again.</p>
                        <button onClick={onClose} className="btn btn-primary">Close</button>
                    </div>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="modal-overlay">
                <div className="modal-content">
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                        <p>Loading available policies...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="modal-overlay">
                <div className="modal-content">
                    <div className="error-container">
                        <h3>Error</h3>
                        <p>{error}</p>
                        <button onClick={onClose} className="btn btn-primary">Close</button>
                    </div>
                </div>
            </div>
        );
    }

   
    return (
        <div className="modal-overlay">
            <div className="modal-content buy-policy-modal">
                <div className="modal-header">
                    <h3>Buy New Policy</h3>
                    <button onClick={onClose} className="modal-close">×</button>
                </div>

                <div className="modal-body">
                    {/* Step Indicator */}
                    <div className="step-indicator">
                        <div className={`step ${currentStep === 'policy-selection' ? 'active' : ''}`}>
                            <span className="step-number">1</span>
                            <span className="step-label">Select Policy</span>
                        </div>
                        <div className={`step ${currentStep === 'agent-selection' ? 'active' : ''}`}>
                            <span className="step-number">2</span>
                            <span className="step-label">Choose Agent</span>
                        </div>
                        <div className={`step ${currentStep === 'payment' ? 'active' : ''}`}>
                            <span className="step-number">3</span>
                            <span className="step-label">Payment</span>
                        </div>
                    </div>

                    {/* Policy Selection Step */}
                    {currentStep === 'policy-selection' && (
                        <div className="step-content">
                            <h4>Available Policies</h4>
                            <p>Choose a policy that best fits your needs:</p>
                            
                            <div className="policies-grid">
                                {availablePolicies.map((policy) => (
                                    <div key={policy.id} className="policy-card" onClick={() => handlePolicySelect(policy)}>
                                        <div className="policy-header">
                                            <h5>{policy.policyName}</h5>
                                            <span className="policy-type">{policy.type || 'Insurance'}</span>
                                        </div>
                                        <div className="policy-details">
                                            <div className="detail-item">
                                                <span className="label">Coverage:</span>
                                                <span className="value">{formatCurrency(policy.coverageAmount)}</span>
                                            </div>
                                            <div className="detail-item">
                                                <span className="label">Annual Premium:</span>
                                                <span className="value">{formatCurrency(policy.premiumAmount)}</span>
                                            </div>
                                            <div className="detail-item">
                                                <span className="label">Term:</span>
                                                <span className="value">{policy.validityPeriod} Years</span>
                                            </div>
                                        </div>
                                        <div className="policy-actions">
                                            <button className="btn btn-primary">Select Policy</button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {availablePolicies.length === 0 && (
                                <div className="no-policies">
                                    <p>No additional policies available for purchase at this time.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Agent Selection Step */}
                    {currentStep === 'agent-selection' && (
                        <div className="step-content">
                            <h4>Choose Your Agent</h4>
                            <p>We've assigned you an agent, but you can choose a different one if you prefer:</p>
                            
                            <div className="agents-grid">
                                {agents.map((agent) => (
                                    <div 
                                        key={agent.id} 
                                        className={`agent-card ${selectedAgent?.id === agent.id ? 'selected' : ''}`}
                                        onClick={() => handleAgentSelect(agent)}
                                    >
                                        <div className="agent-avatar">
                                            {agent.name.charAt(0).toUpperCase()}
                                        </div>
                                        <AgentCard agent={agent} user={user} />
                                        {selectedAgent?.agent_id === agent.agent_id && (
                                            <div className="selected-indicator">✓</div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="step-actions">
                                <button onClick={handleBackToPolicySelection} className="btn btn-outline">
                                    ← Back to Policy Selection
                                </button>
                                <button 
                                    onClick={() => setCurrentStep('payment')} 
                                    className="btn btn-primary"
                                    disabled={!selectedAgent}
                                >
                                    Continue to Payment →
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Payment Step */}
                    {currentStep === 'payment' && (
                        <PaymentForm 
                            policy={selectedPolicy}
                            agent={selectedAgent}
                            onBack={handleBackToAgentSelection}
                            onSubmit={handlePaymentSubmit}
                            isRenewal={true}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

function AgentCard({ agent, user }) {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        async function fetchStats() {
            try {
                const response = await axios.get(
                    `http://localhost:8080/dashboard/agentStats/${agent.id}`,
                    { headers: { Authorization: `Bearer ${user.token}` } }
                );
                setStats(response.data);
            } catch (err) {
                setStats(null);
            }
        }
        fetchStats();
    }, [agent.id, user.token]);

    return (
        <div className="agent-info">
            <h5>{agent.name}</h5>
            <p>ID: {agent.id}</p>
            <p>Rating: {stats?.avgAgentRating || "No data"}</p>
            <p>Customers: {stats?.totalCustomers || "No data"}</p>
            <p>Active Customers: {stats?.activeCustomers || "No data"}</p>
        </div>
    );
}
// Payment Form Component
function PaymentForm({ policy, agent, onBack, onSubmit, isRenewal }) {
    const [paymentData, setPaymentData] = useState({
        cardNumber: '',
        cardHolder: '',
        expiryDate: '',
        cvv: '',
        email: '',
        amount: policy.premiumAmount
    });
    const [loading, setLoading] = useState(false);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setPaymentData(prev => ({ ...prev, [name]: value }));
    };

    const validateExpiryDate = (expiryDate)=> {
        if (!expiryDate || expiryDate.length !== 5) {
            alert('Please enter a valid expiry date in MM/YY format');
            return false;
        }

        const [month, year] = expiryDate.split('/');
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear() % 100;
        const currentMonth = currentDate.getMonth() + 1;

        const expMonth = parseInt(month);
        const expYear = parseInt(year);

        if (expMonth < 1 || expMonth > 12) {
            alert('Please enter a valid month (01-12)');
            return false;
        }

        if (expYear < currentYear || (expYear === currentYear && expMonth <= currentMonth)) {
            alert('The card is expired! Use another one.');
            return false;
        }

        return true;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
          
        if (!validateExpiryDate(paymentData.expiryDate)) {
            return;
        }
    
        setLoading(true);
        await onSubmit(paymentData);
        setLoading(false);
    };

    const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;

    return (
        <div className="step-content">
            <h4>Payment Information</h4>
            <p>Complete your purchase by providing payment details:</p>

            <div className="payment-summary">
                <h5>Order Summary</h5>
                <div className="summary-item">
                    <span>Policy:</span>
                    <span>{policy.policyName}</span>
                </div>
                <div className="summary-item">
                    <span>Agent:</span>
                    <span>{agent.name}</span>
                </div>
                <div className="summary-item">
                    <span>Annual Premium:</span>
                    <span>{formatCurrency(policy.premiumAmount)}</span>
                </div>
                <div className="summary-item total">
                    <span>Total Amount:</span>
                    <span>{formatCurrency(policy.premiumAmount)}</span>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="payment-form">
                <div className="form-row">
                    <div className="form-group">
                        <label>Card Number</label>
                        <input
                            type="number"
                            name="cardNumber"
                            value={paymentData.cardNumber}
                            onChange={handleInputChange}
                            placeholder="1234 5678 9012 3456"
                            minLength="13"
                            maxLength="19"
                            required
                        />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Card Holder Name</label>
                        <input
                            type="text"
                            name="cardHolder"
                            value={paymentData.cardHolder}
                            onChange={handleInputChange}
                            placeholder="John Doe"
                            required
                        />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Expiry Date</label>
                        <input
                            type="text"
                            name="expiryDate"
                            value={paymentData.expiryDate}
                            onChange={handleInputChange}
                            placeholder="MM/YY"
                            maxLength="5"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>CVV</label>
                        <input
                            type="text"
                            name="cvv"
                            value={paymentData.cvv}
                            onChange={handleInputChange}
                            placeholder="123"
                            maxLength="3"
                            required
                        />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Email for Receipt</label>
                        <input
                            type="email"
                            name="email"
                            value={paymentData.email}
                            onChange={handleInputChange}
                            placeholder="john@example.com"
                            required
                        />
                    </div>
                </div>

                <div className="step-actions">
                    <button type="button" onClick={onBack} className="btn btn-outline">
                        ← Back to {isRenewal ? 'Policies' : 'Agent Selection'}
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Processing Payment...' : 'Complete Purchase'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default CustomerPolicies; 