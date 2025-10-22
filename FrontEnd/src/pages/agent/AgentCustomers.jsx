import React, { useState, useEffect } from "react";
import { FaUser, FaSearch, FaEye, FaPhone, FaEnvelope, FaMapMarkerAlt, FaFileAlt, FaPlus } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

function AgentCustomers() {
  const { user } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [stat, setStat] = useState({});
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, [user, searchTerm]);


  const loadData = async () => {
    try {
      setLoading(true);
      let url = `http://localhost:8080/policyassign/customers/${user.userId}`;
      if(searchTerm.trim() !== ''){
        url += `?q=${encodeURIComponent(searchTerm.trim())}`;
      }
      const [customersRes, stats] = await Promise.all([
        axios.get(url,{headers: { Authorization: `Bearer ${user.token}` }}),
        axios.get(`http://localhost:8080/dashboard/agentStats/${user.userId}`, {headers: { Authorization: `Bearer ${user.token}` }})
      ]);

      const agentCustomers = customersRes.data.content;

      setStat(stats.data)
      setCustomers(agentCustomers);
      setFilteredCustomers(agentCustomers);
      setError(null);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load customer data');
    } finally {
      setLoading(false);
    }
  };

  const filterCustomers = () => {
    let filtered = customers;

    if (searchTerm) {
      filtered = filtered.filter(customer =>
        customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.contact?.includes(searchTerm)
      );
    }

    if (statusFilter !== 'All') {
      filtered = filtered.filter(customer => customer.status === statusFilter.toLowerCase());
    }

    // Sort by last contact (most recent first)
    filtered.sort((a, b) => new Date(b.last_contact) - new Date(a.last_contact));

    setFilteredCustomers(filtered);
  };

  const handleViewCustomer = async (customer) => {
    // Get customer's policies and claims

    
    const [policiesRes, claimsRes] = await Promise.all([
      axios.get(`http://localhost:8080/policyassign/policies/${customer.id}`,{headers: { Authorization: `Bearer ${user.token}` }}),
      axios.get(`http://localhost:8080/claims/role/cusotmer?pid=${customer.id}`, {headers: { Authorization: `Bearer ${user.token}` }})
    ]);
    
    const policies = policiesRes.data.content;
    const claims = claimsRes.data.content;

    console.log(policies);
    console.log(claims);

    setSelectedCustomer({
      ...customer,
      policies: policies,
      claims: claims
    });
    setShowModal(true);
  };


  return (
    <div>
      {/* Header */}
      <div className="greeting-box">
        <div className="greeting-title">My Customers</div>
        <div className="greeting-subtitle">Manage and track your assigned customers</div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stat.totalCustomers}</div>
          <div className="stat-label">Total Customers</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stat.activeCustomers}</div>
          <div className="stat-label">Active Customers</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">₹ {stat.totalPremium}</div>
          <div className="stat-label">Total Premiums</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">₹{stat.totalCoverage}</div>
          <div className="stat-label">Total Coverage</div>
        </div>
      </div>

      {/* Customers Content */}
      <div className="content-card">
        <div className="card-header">
          <div className="card-title">Customer Directory</div>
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
                placeholder="Search customers by name, email, or phone..."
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
            </select> */}
          </div>

          {/* Customers Grid */}
          <CustomersGrid 
            customers={filteredCustomers}
            loading={loading}
            error={error}
            onViewCustomer={handleViewCustomer}
          />
        </div>
      </div>

      {/* Customer Details Modal */}
      {showModal && selectedCustomer && (
        <CustomerDetailsModal
          customer={selectedCustomer}
          onClose={() => {
            setShowModal(false);
            setSelectedCustomer(null);
          }}
        />
      )}
    </div>
  );
}

function CustomersGrid({ customers, loading, error, onViewCustomer }) {
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading customers...</p>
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

  if (customers.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
        <FaUser style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }} />
        <h3>No customers found</h3>
        <p>No customers match your search criteria.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
      {customers.map((customer) => (
        <CustomerCard
          key={customer.id}
          customer={customer}
          onView={onViewCustomer}
        />
      ))}
    </div>
  );
}

function CustomerCard({ customer, onView }) {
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

  return (
    <div style={{
      border: '1px solid #dee2e6',
      borderRadius: '8px',
      padding: '20px',
      backgroundColor: 'white',
      borderLeft: customer.status ? '4px solid #28a745' : '4px solid #6c757d',
      transition: 'box-shadow 0.2s ease'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '50px',
            height: '50px',
            backgroundColor: 'var(--primary-color)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '20px'
          }}>
            <FaUser />
          </div>
          <div>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '18px' }}>{customer.name}</h4>
            <div style={{ fontSize: '12px', color: '#666' }}>ID: {customer.id}</div>
          </div>
        </div>
        {/* <span style={{
          padding: '4px 8px',
          borderRadius: '12px',
          fontSize: '12px',
          fontWeight: '600',
          backgroundColor: customer.status ? '#d4edda' : '#f8f9fa',
          color: customer.status ? '#155724' : '#6c757d',
          textTransform: 'capitalize'
        }}>
          {customer.status}
        </span> */}
      </div>

      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <FaEnvelope style={{ color: '#666', fontSize: '14px' }} />
          <span style={{ fontSize: '14px', color: '#666' }}>{customer.email}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <FaPhone style={{ color: '#666', fontSize: '14px' }} />
          <span style={{ fontSize: '14px', color: '#666' }}>{customer.phoneNumber}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
          <FaMapMarkerAlt style={{ color: '#666', fontSize: '14px', marginTop: '2px' }} />
          <span style={{ fontSize: '14px', color: '#666', lineHeight: '1.4' }}>
            {customer.address?.length > 50 ? customer.address.substring(0, 50) + '...' : customer.address}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <button
          onClick={() => onView(customer)}
          className="btn btn-primary"
          style={{ fontSize: '14px' }}
        >
          <FaEye style={{ marginRight: '8px' }} />
          View Details
        </button>
      </div>
    </div>
  );
}

function CustomerDetailsModal({ customer, onClose }) {
  const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;
  
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = (status) => {
    switch ((status || '').toString().toLowerCase()) {
      case 'approved': return { bg: '#d4edda', color: '#155724' };
      case 'rejected': return { bg: '#f8d7da', color: '#721c24' };
      case 'pending': return { bg: '#fff3cd', color: '#856404' };
      case 'active': return { bg: '#d4edda', color: '#155724' };
      case 'inactive': return { bg: '#f8d7da', color: '#721c24' };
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
        width: '800px',
        maxWidth: '90vw',
        maxHeight: '90vh',
        overflow: 'auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3>Customer Details - {customer.name}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>
            ×
          </button>
        </div>

        {/* Customer Information */}
        <div style={{ display: 'grid', gap: '24px' }}>
          <div>
            <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
              Personal Information
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
              <div>
                <strong>Customer ID:</strong><br />
                {customer.id}
              </div>
              <div>
                <strong>Name:</strong><br />
                {customer.name}
              </div>
              <div>
                <strong>Email:</strong><br />
                {customer.email}
              </div>
              <div>
                <strong>Phone:</strong><br />
                {customer.phoneNumber}
              </div>
              {/* <div>
                <strong>Status:</strong><br />
                <span style={{
                  ...getStatusColor(customer.status),
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontWeight: '600',
                  textTransform: 'capitalize'
                }}>
                  {customer.status}
                </span>
              </div> */}
            </div>
            <div style={{ marginTop: '16px' }}>
              <strong>Address:</strong><br />
              {customer.address}
            </div>
          </div>

          {/* Policies Section */}
          <div>
            <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
              Policies ({customer.policies?.length || 0})
            </h4>
            {customer.policies && customer.policies.length > 0 ? (
              <div style={{ display: 'grid', gap: '12px' }}>
                {customer.policies.map((policy, index) => (
                  <div key={index} style={{
                    padding: '12px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '4px',
                    border: '1px solid #dee2e6'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontWeight: '600', marginBottom: '4px' }}>{policy.policyName}</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>Policy ID: {policy.id}</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>Coverage: {formatCurrency(policy.coverageAmount)}</div>
                      </div>
                      <span style={{
                        ...getStatusColor(policy.status),
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: '600',
                        textTransform: 'capitalize'
                      }}>
                        {policy.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#666' }}>No policies found for this customer.</p>
            )}
          </div>

          {/* Claims Section */}
          <div>
            <h4 style={{ marginBottom: '16px', color: '#333', borderBottom: '2px solid #dee2e6', paddingBottom: '8px' }}>
              Claims ({customer.claims?.length || 0})
            </h4>
            {customer.claims && customer.claims.length > 0 ? (
              <div style={{ display: 'grid', gap: '12px' }}>
                {customer.claims.map((claim, index) => (
                  <div key={index} style={{
                    padding: '12px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '4px',
                    border: '1px solid #dee2e6'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontWeight: '600', marginBottom: '4px' }}>Claim #{claim.id}</div>
                        <div style={{ fontSize: '12px', color: '#666', marginBottom: '2px' }}>
                          Reason: {claim.claimReason}
                        </div>
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          Amount: {formatCurrency(claim.claimAmount)}
                        </div>
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          Filed: {formatDate(claim.dateFilled)}
                        </div>
                      </div>
                      <span style={{
                        ...getStatusColor(claim.status),
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: '600',
                        textTransform: 'capitalize'
                      }}>
                        {claim.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#666' }}>No claims found for this customer.</p>
            )}
          </div>

          {/* Action Buttons */}
          {/* <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #dee2e6' }}>
            <button className="btn btn-outline">
              <FaPhone style={{ marginRight: '8px' }} />
              Call Customer
            </button>
            <button className="btn btn-outline">
              <FaEnvelope style={{ marginRight: '8px' }} />
              Send Email
            </button>
            <button className="btn btn-primary">
              <FaFileAlt style={{ marginRight: '8px' }} />
              Create Policy
            </button>
          </div> */}
        </div>
      </div>
    </div>
  );
}

export default AgentCustomers; 