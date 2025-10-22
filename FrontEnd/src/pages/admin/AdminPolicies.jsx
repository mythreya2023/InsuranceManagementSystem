import React, { useState, useEffect } from "react";
import { FaPlus, FaSearch, FaEdit, FaTrash, FaArchive, FaFileAlt } from "react-icons/fa";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

function AdminPolicies() {
  const { user } = useAuth();;
  const [policies, setPolicies] = useState([]);
  const [stats, setStats] = useState({});
  const [filteredPolicies, setFilteredPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadPolicies();
  }, [user, searchTerm, statusFilter, typeFilter]);

  const loadPolicies = async () => {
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

      if(searchTerm.trim() !== "" && !isNaN(parseInt(searchTerm.trim()))){
        url = `http://localhost:8080/policies/${parseInt(searchTerm.trim())}`;
      }

      const [statsRes, policiesRes] = await Promise.all([
          axios.get(`http://localhost:8080/dashboard/adminStats`, {
              headers: { Authorization: `Bearer ${user.token}` }
          }),
          axios.get(url,{
              headers: { Authorization: `Bearer ${user.token}` }
          }),
      ]);

      // Add missing fields if needed
      let policies;
      if(searchTerm.trim() !== "" && !isNaN(parseInt(searchTerm.trim()))){
        policies = policiesRes.data ? [policiesRes.data] : [];
      }else{
      policies = policiesRes.data.content;
      }
      const stats = statsRes.data;
      setStats(stats);
      setPolicies(policies);
      setFilteredPolicies(policies);
      setError(null);
    } catch (error) {
      console.error('Error loading policies:', error);
      // setError('Failed to load policies');
      setPolicies([]);
      setFilteredPolicies([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPolicy = () => {
    setEditingPolicy(null);
    setShowForm(true);
  };

  const handleEditPolicy = (policy) => {
    setEditingPolicy(policy);
    setShowForm(true);
  };

  const handleToggleStatus = async (policy) => {
    const newStatus = policy.status.toUpperCase() === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const action = newStatus.toLowerCase() === 'inactive' ? 'archive' : 'activate';
    console.log(policy.id)
    if (window.confirm(`Are you sure you want to ${action} this policy?`)) {
      try {
        await axios.patch(`http://localhost:8080/policies/edit/${policy.id}`, {
          status: newStatus
        },{headers: { Authorization: `Bearer ${user.token}` }});
        await loadPolicies();
      } catch (error) {
        console.error('Error updating policy status:', error);
        alert('Failed to update policy status');
      }
    }
  };

  // const handleDeletePolicy = async (policyId) => {
  //   if (window.confirm('Are you sure you want to delete this policy?')) {
  //     try {
  //       const policy = policies.find(p => p.policy_id === policyId);
  //       if (policy && policy.id) {
  //         await axios.delete(`http://localhost:5000/policies/${policy.id}`);
  //       } else {
  //         throw new Error('Policy not found');
  //       }
  //       await loadPolicies();
  //     } catch (error) {
  //       console.error('Error deleting policy:', error);
  //       alert('Failed to delete policy. Please try again.');
  //     }
  //   }
  // };

  const handleFormSave = async (policyData) => {
    try {
      if (editingPolicy) {
        console.log(editingPolicy.id)
        console.log(policyData)
        const response = await axios.patch(`http://localhost:8080/policies/edit/${editingPolicy.id}`,policyData, {
          headers: { Authorization: `Bearer ${user.token}` }
        });

        console.log('Update response:', response.data);

      } else {
        
        const newPolicy =  {
          ...policyData,
          status: 'ACTIVE',
          createdDate: new Date().toISOString(),
          updatedDate: new Date().toISOString()
        }
        const response = await axios.post(`http://localhost:8080/policies/create`, newPolicy,{headers: { Authorization: `Bearer ${user.token}` }});

        console.log('Create response:', response.data);
        alert('Policy created successfully!');

      } 
      setShowForm(false);
      setEditingPolicy(null);
      await loadPolicies();
    } catch (error) {
      console.error('Error saving policy:', error);
      alert('Failed to save policy. Please try again.');
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingPolicy(null);
  };


  return (
    <div>
      {/* Header */}
      <div className="greeting-box">
        <div className="greeting-title">Policy Management</div>
        <div className="greeting-subtitle">Manage all insurance policies and coverage plans</div>
      </div>

      {/* Statistics Cards */}
      <div className="card-title" style={{fontSize:"28px", fontWeight:"400", marginBottom:"10px"}}>Overview</div>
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
          <div className="stat-number">₹{stats.averagePremium}</div>
          <div className="stat-label">Avg Premium</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">₹{stats.averageCoverage}</div>
          <div className="stat-label">Avg Coverage</div>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="content-card">
        <div className="card-header">
          <div className="card-title">Policy Directory</div>
          <button className="btn btn-primary" onClick={handleAddPolicy}>
            <FaPlus style={{marginRight: '8px'}} />
            Add Policy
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
                placeholder="Search policies by name, ID, or coverage..."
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
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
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

          {/* Policies Table */}
          <PoliciesTable 
            policies={filteredPolicies}
            loading={loading}
            error={error}
            onEdit={handleEditPolicy}
            onToggleStatus={handleToggleStatus}
          />
        </div>
      </div>

      {/* Policy Form Modal */}
      {showForm && (
        <PolicyFormModal
          policy={editingPolicy}
          onSave={handleFormSave}
          onCancel={handleFormCancel}
        />
      )}
    </div>
  );
}

function PoliciesTable({ policies, loading, error, onEdit, onToggleStatus }) {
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
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
            <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Policy</th>
            <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Type</th>
            <th style={{ padding: '12px', textAlign: 'right', color: '#666', fontWeight: '600' }}>Coverage</th>
            <th style={{ padding: '12px', textAlign: 'right', color: '#666', fontWeight: '600' }}>Premium</th>
            <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Validity</th>
            <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Status</th>
            <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {policies.map((policy, index) => (
            <tr key={policy.id || index} style={{ borderBottom: '1px solid #dee2e6' }}>
              <td style={{ padding: '12px' }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#333' }}>{policy.policyName}</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>ID: {policy.id}</div>
                </div>
              </td>
              <td style={{ padding: '12px', color: '#666' }}>{policy.type}</td>
              <td style={{ padding: '12px', textAlign: 'right', fontWeight: '600', color: 'var(--primary-color)' }}>
                ₹{(policy.coverageAmount || 0).toLocaleString()}
              </td>
              <td style={{ padding: '12px', textAlign: 'right', fontWeight: '600' }}>
                ₹{(policy.premiumAmount || 0).toLocaleString()}
              </td>
              <td style={{ padding: '12px', textAlign: 'center', color: '#666' }}>
                {policy.validityPeriod} Years
              </td>
              <td style={{ padding: '12px', textAlign: 'center' }}>
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600',
                  backgroundColor: policy.status === 'ACTIVE' ? '#d4edda' : '#f8d7da',
                  color: policy.status === 'ACTIVE' ? '#155724' : '#721c24',
                  textTransform: 'capitalize'
                }}>
                  {policy.status}
                </span>
              </td>
              <td style={{ padding: '12px', textAlign: 'center' }}>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                  <button 
                    onClick={() => onEdit(policy)}
                    style={{ 
                      padding: '6px 8px', 
                      border: 'none', 
                      borderRadius: '4px', 
                      background: 'var(--primary-color)', 
                      color: 'white',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                    title="Edit Policy"
                  >
                    <FaEdit />
                  </button>
                  <button 
                    onClick={() => onToggleStatus(policy)}
                    style={{ 
                      padding: '6px 8px', 
                      border: 'none', 
                      borderRadius: '4px', 
                      background: policy.status === 'ACTIVE' ? '#ffc107' : '#28a745', 
                      color: 'white',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                    title={policy.status === 'ACTIVE' ? 'Archive Policy' : 'Activate Policy'}
                  >
                    <FaArchive />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PolicyFormModal({ policy, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    policyName: policy?.policyName || '',
    coverageAmount: policy?.coverageAmount || '',
    premiumAmount: policy?.premiumAmount || '',
    benefits: policy?.benefits || '',
    type: policy?.type || 'HEALTH',
    validityPeriod: policy?.validityPeriod || ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      type: formData.type.toUpperCase(),
      coverageAmount: parseInt(formData.coverageAmount) || 0,
      premiumAmount: parseInt(formData.premiumAmount) || 0,
      validityPeriod: parseInt(formData.validityPeriod) || 0
    });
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
        width: '500px',
        maxWidth: '90vw'
      }}>
        <h3 style={{ marginBottom: '20px' }}>
          {policy ? 'Edit Policy' : 'Add New Policy'}
        </h3>
        
        <div>
          <div style={{ marginBottom: '16px' }}>
            <label className="form-label">Policy Name</label>
            <input
              type="text"
              value={formData.policyName}
              onChange={(e) => setFormData({...formData, policyName: e.target.value})}
              className="form-input"
              required
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label className="form-label">Policy Type</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({...formData, type: e.target.value})}
              className="form-select"
              required
            >
              <option value="Health">Health</option>
              <option value="Life">Life</option>
              <option value="Auto">Auto</option>
              <option value="Travel">Travel</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label className="form-label">Coverage Amount (₹)</label>
              <input
                type="number"
                value={formData.coverageAmount}
                onChange={(e) => setFormData({...formData, coverageAmount: e.target.value})}
                className="form-input"
                required
                min="0"
              />
            </div>
            <div>
              <label className="form-label">Premium Amount (₹)</label>
              <input
                type="number"
                value={formData.premiumAmount}
                onChange={(e) => setFormData({...formData, premiumAmount: e.target.value})}
                className="form-input"
                min="0"
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label className="form-label">Benefits</label>
            <input
              type="text"
              value={formData.benefits}
              onChange={(e) => setFormData({...formData, benefits: e.target.value})}
              className="form-input"
              required
              min="1"
              max="1000"
            />
          </div>

          
          <div style={{ marginBottom: '24px' }}>
            <label className="form-label">Validity (Years)</label>
            <input
              type="number"
              value={formData.validityPeriod}
              onChange={(e) => setFormData({...formData, validityPeriod: e.target.value})}
              className="form-input"
              required
              min="1"
              maxLength="2"
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={onCancel} className="btn btn-outline">
              Cancel
            </button>
            <button type="submit" onClick={handleSubmit} className="btn btn-primary">
              {policy ? 'Update' : 'Create'} Policy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminPolicies; 