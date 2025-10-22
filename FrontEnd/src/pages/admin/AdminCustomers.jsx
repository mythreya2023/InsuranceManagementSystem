import React, { useState, useEffect } from "react";
import { FaPlus, FaSearch, FaEdit, FaTrash, FaUser } from "react-icons/fa";
import axios from "axios";
import { useAuth } from '../../context/AuthContext';

function AdminCustomers() {
  const {user} = useAuth();
  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState({});
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadCustomers();
  }, [user, searchTerm]);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      
      let url = 'http://localhost:8080/users/role/customer';
      if(searchTerm.trim() !== ''){
        url += `?q=${encodeURIComponent(searchTerm.trim())}`;
      }

      const [statsRes, customersRes] = await Promise.all([
        axios.get('http://localhost:8080/dashboard/adminStats',{headers: {'Authorization': `Bearer ${user.token}`}}),
        axios.get(url,{headers: {'Authorization': `Bearer ${user.token}`}})
      ]);
      const customers = customersRes.data;
      console.log(customers);
      console.log(statsRes.data);
      setCustomers(customers);
      
      setFilteredCustomers(customersRes.data.content);
      setStats(statsRes.data)
      setError(null);
    } catch (error) {
      console.error('Error loading customers:', error);
      setError('Failed to load customers');
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomer = () => {
    setEditingCustomer(null);
    setShowForm(true);
  };

  const handleEditCustomer = (customer) => {
    setEditingCustomer(customer);
    setShowForm(true);
  };

  const handleDeleteCustomer = async (customerId) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        // Find the customer to get the correct id for JSON Server
        
        await axios.delete(`http://localhost:8080/users/${customerId}`, {headers:{ "Authorization": `Bearer ${user.token}` }});
        
        await loadCustomers();
      } catch (error) {
        console.error('Error deleting customer:', error);
        alert('Failed to delete customer. Please try again.');
      }
    }
  };

  const handleFormSave = async (customerData) => {
    try {
      if (editingCustomer) {
        // Update existing customer - use customer_id as the route param but include id in data
        const id = editingCustomer.id; // JSON Server ID
        
        console.log(id, customerData);
        const response = await axios.patch(`http://localhost:8080/users/edit/${id}`,
          {...customerData}
        ,{headers:{ "Authorization": `Bearer ${user.token}` }});
        console.log(response.data);

      } else {
        // Add new customer - generate both id and customer_id
        
        // customerData.photo= "";
        // customerData.role= "CUSTOMER";
         const newAgent = {
          ...customerData,
          role: 'CUSTOMER',
          status: true,
          password: "password123"
        }
        const response = await axios.post(`http://localhost:8080/auth/signup`, newAgent);
        console.log(response.data);

      }
      setShowForm(false);
      setEditingCustomer(null);
      await loadCustomers();
    } catch (error) {
      console.error('Error saving customer:', error);
      alert('Failed to save customer. Please try again.');
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingCustomer(null);
  };


  return (
    <div>
      {/* Header */}
      <div className="greeting-box">
        <div className="greeting-title">Customer Management</div>
        <div className="greeting-subtitle">Manage all customer accounts and information</div>
      </div>

      {/* Statistics Cards */}
      <div className="card-title" style={{fontSize:"28px", fontWeight:"400", marginBottom:"10px"}}>Overview</div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.totalCustomers}</div>
          <div className="stat-label">Total Customers</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.activeCustomers}</div>
          <div className="stat-label">Active Customers</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.totalPolicies}</div>
          <div className="stat-label">Total Policies Sold</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">₹{stats.averagePremium}</div>
          <div className="stat-label">Total Premiums</div>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="content-card">
        <div className="card-header">
          <div className="card-title">Customer Directory</div>
          <button className="btn btn-primary" onClick={handleAddCustomer}>
            <FaPlus style={{marginRight: '8px'}} />
            Add Customer
          </button>
        </div>
        <div className="card-content">
          {/* Search */}
          <div style={{ marginBottom: '20px', position: 'relative' }}>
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

          {/* Customers Table */}
          <CustomersTable 
            customers={filteredCustomers}
            loading={loading}
            error={error}
            onEdit={handleEditCustomer}
            onDelete={handleDeleteCustomer}
          />
        </div>
      </div>

      {/* Customer Form Modal */}
      {showForm && (
        <CustomerFormModal
          customer={editingCustomer}
          onSave={handleFormSave}
          onCancel={handleFormCancel}
        />
      )}
    </div>
  );
}

function CustomersTable({ customers, loading, error, onEdit, onDelete }) {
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
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
            <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Customer</th>
            <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Email</th>
            <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Phone</th>
            <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Address</th>
            <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer, index) => (
            <tr key={customer.customer_id || index} style={{ borderBottom: '1px solid #dee2e6' }}>
              <td style={{ padding: '12px' }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#333' }}>{customer.name}</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>ID: {customer.id}</div>
                </div>
              </td>
              <td style={{ padding: '12px', color: '#666' }}>{customer.email}</td>
              <td style={{ padding: '12px', color: '#666' }}>{customer.phoneNumber}</td>
              <td style={{ padding: '12px', color: '#666', maxWidth: '200px' }}>
                <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {customer.address}
                </div>
              </td>
              <td style={{ padding: '12px', textAlign: 'center' }}>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                  <button 
                    onClick={() => onEdit(customer)}
                    style={{ 
                      padding: '6px 8px', 
                      border: 'none', 
                      borderRadius: '4px', 
                      background: 'var(--primary-color)', 
                      color: 'white',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    <FaEdit />
                  </button>
                  {/* <button 
                    onClick={() => onDelete(customer.id)}
                    style={{ 
                      padding: '6px 8px', 
                      border: 'none', 
                      borderRadius: '4px', 
                      background: '#dc3545', 
                      color: 'white',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    <FaTrash />
                  </button> */}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CustomerFormModal({ customer, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: customer?.name || '',
    email: customer?.email || '',
    phoneNumber: customer?.phoneNumber || '',
    address: customer?.address || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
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
          {customer ? 'Edit Customer' : 'Add New Customer'}
        </h3>
        
        <form>
          <div style={{ marginBottom: '16px' }}>
            <label className="form-label">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="form-input"
              required
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label className="form-label">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="form-input"
              required
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label className="form-label">Phone</label>
            <input
              type="tel"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
              className="form-input"
              maxLength="10"
              pattern="[0-9]{10}"
              title="Please enter a 10-digit phone number"
              required
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label className="form-label">Address</label>
            <textarea
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              className="form-input"
              rows="3"
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={onCancel} className="btn btn-outline">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" onClick={handleSubmit}>
              {customer ? 'Update' : 'Create'} Customer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminCustomers; 