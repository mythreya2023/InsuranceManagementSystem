import React, { useState, useEffect } from "react";
import { FaPlus, FaSearch, FaEdit, FaTrash, FaToggleOn, FaToggleOff, FaUser } from "react-icons/fa";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

function AdminAgents() {
  const {user} = useAuth();
  const [agents, setAgents] = useState([]);
  const [filteredAgents, setFilteredAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingAgent, setEditingAgent] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadAgents();
  }, [user]);

  const loadAgents = async () => {
    try {
      setLoading(true);

       let url = 'http://localhost:8080/users/role/agent';
        if (searchTerm.trim() !== "") {
          url += `?q=${searchTerm.trim()}`;
            
        }
        if (statusFilter !== "All") {
            if(searchTerm.trim() === "") url += `?status=${statusFilter.toUpperCase()}`;
            else url += `&status=${statusFilter}`;
        }
        
      const [statsRes, agentsRes] = await Promise.all([
        axios.get('http://localhost:8080/dashboard/adminStats',{headers:{ "Authorization": `Bearer ${user.token}` }}),
        axios.get(url ,{headers:{ "Authorization": `Bearer ${user.token}` }})
      ]);
      
      const statsData = statsRes.data;
      const agentsData = agentsRes.data.content;
      console.log('Fetched agents:', agentsData);
      console.log('Fetched stats:', statsData);

      setStats(statsData);
      setAgents(agentsData); 
      setFilteredAgents(agentsData);
      setError(null);
    } catch (error) {
      console.error('Error loading agents:', error);
      // setError('Failed to load agents');
      setAgents([]);
      setFilteredAgents([]);
    } finally {
      setLoading(false);
    }
  };

  // Call loadAgents manually when search/filter changes
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    // Optionally debounce this call
    loadAgents();
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    loadAgents();
  };

  const handleAddAgent = () => {
    setEditingAgent(null);
    setShowForm(true);
  };

  const handleEditAgent = (agent) => {
    setEditingAgent(agent);
    setShowForm(true);
  };

  const handleToggleStatus = async (agent) => {
    const newStatus = agent.status ? false : true;
    const action = !newStatus ? 'deactivate' : 'activate';
    
    if (window.confirm(`Are you sure you want to ${action} this agent?`)) {
      try {
        await axios.patch(`http://localhost:8080/users/edit/${agent.id}`, {
          status: newStatus
        },{headers:{ "Authorization": `Bearer ${user.token}` }});
        await loadAgents();
      } catch (error) {
        console.error('Error updating agent status:', error);
        alert('Failed to update agent status. Please try again.');
      }
    }
  };

  const handleDeleteAgent = async (agentId) => {
    if (window.confirm('Are you sure you want to permanently delete this agent?')) {
      try {
        const agent = agents.find(a => a.agent_id === agentId);
        if (agent && agent.id) {
          await axios.delete(`http://localhost:5000/agent/${agent.id}`);
        } else {
          throw new Error('Agent not found');
        }
        await loadAgents();
      } catch (error) {
        console.error('Error deleting agent:', error);
        alert('Failed to delete agent. Please try again.');
      }
    }
  };

  const handleFormSave = async (agentData) => {
    try {
      if (editingAgent) {
        console.log('Updating agent:', editingAgent.id, agentData);
        const response = await axios.patch(`http://localhost:8080/users/edit/${editingAgent.id}`, agentData, {headers:{ "Authorization": `Bearer ${user.token}` }});
        console.log('Update response:', response.data);
        alert("Agent details updated successfully");
      } else {
        const newAgent = {
          ...agentData,
          role: 'AGENT',
          status: true,
          password: "password123"
        }
        await axios.post(`http://localhost:8080/auth/signup`, newAgent);
      }
      setShowForm(false);
      setEditingAgent(null);
      await loadAgents();
    } catch (error) {
      console.error('Error saving agent:', error);
      alert('Failed to save agent. Please try again.');
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingAgent(null);
  };


  return (
    <div>
      {/* Header */}
      <div className="greeting-box">
        <div className="greeting-title">Agent Management</div>
        <div className="greeting-subtitle">Manage all insurance agents and their performance</div>
      </div>

      {/* Statistics Cards */}
      <div className="card-title" style={{fontSize:"28px", fontWeight:"400", marginBottom:"10px"}}>Overview</div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.totalAgents}</div>
          <div className="stat-label">Total Agents</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.activeAgents}</div>
          <div className="stat-label">Active Agents</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.totalCustomers}</div>
          <div className="stat-label">Active Customers</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.avgAgentRating}⭐</div>
          <div className="stat-label">Average Rating</div>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="content-card">
        <div className="card-header">
          <div className="card-title">Agent Directory</div>
          <button className="btn btn-primary" onClick={handleAddAgent}>
            <FaPlus style={{marginRight: '8px'}} />
            Add Agent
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
                placeholder="Search agents by name, email, or contact..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="form-input"
                style={{ paddingLeft: '40px' }}
              />
            </div>
            <select
              value={statusFilter}
              onChange={handleStatusFilterChange}
              className="form-select"
              style={{ width: '150px' }}
            >
              <option value="All">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>

          {/* Agents Table */}
          <AgentsTable 
            agents={filteredAgents}
            loading={loading}
            error={error}
            onEdit={handleEditAgent}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDeleteAgent}
          />
        </div>
      </div>

      {/* Agent Form Modal */}
      {showForm && (
        <AgentFormModal
          agent={editingAgent}
          onSave={handleFormSave}
          onCancel={handleFormCancel}
        />
      )}
    </div>
  );
}

function AgentsTable({ agents=[], loading, error, onEdit, onToggleStatus, onDelete }) {
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading agents...</p>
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

  if (agents.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
        <FaUser style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }} />
        <h3>No agents found</h3>
        <p>No agents match your search criteria.</p>
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
            <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Agent</th>
            <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Email</th>
            <th style={{ padding: '12px', textAlign: 'left', color: '#666', fontWeight: '600' }}>Contact</th>
            <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Customers</th>
            <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Rating</th>
            <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Status</th>
            <th style={{ padding: '12px', textAlign: 'center', color: '#666', fontWeight: '600' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {agents.map((agent, index) => (
            <AgentRow 
              key={agent.id || index} 
              agent={agent}
              onEdit={onEdit}
              onToggleStatus={onToggleStatus}
              onDelete={onDelete}
              />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AgentRow({ agent, onEdit, onToggleStatus, onDelete }) {
  const {user} = useAuth();
  const [customerCount, setCustomerCount] = useState(agent.customerCount || 0);
  const [avgRating, setAvgRating] = useState(agent.rating || 0);
  useEffect(() => {
    getAgentStats(agent.id);
  }, []);
  const getAgentStats = async(agentId) => {
    const response = await axios.get(`http://localhost:8080/dashboard/agentStats/${agentId}`,{headers:{ "Authorization": `Bearer ${user.token}` }});
    const { totalCustomers, avgAgentRating } = response.data;
    setCustomerCount(totalCustomers);
    setAvgRating(avgAgentRating);
  }
  return(
    <tr style={{ borderBottom: '1px solid #dee2e6' }}>
      <td style={{ padding: '12px' }}>
        <div>
          <div style={{ fontWeight: '600', color: '#333' }}>{agent.name}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>ID: {agent.id}</div>
        </div>
      </td>
      <td style={{ padding: '12px', color: '#666' }}>{agent.email}</td>
      <td style={{ padding: '12px', color: '#666' }}>{agent.phoneNumber}</td>
      <td style={{ padding: '12px', textAlign: 'center', fontWeight: '600', color: 'var(--primary-color)' }}>
        {customerCount}
      </td>
      <td style={{ padding: '12px', textAlign: 'center', fontWeight: '600' }}>
        {avgRating}⭐
      </td>
      <td style={{ padding: '12px', textAlign: 'center' }}>
        <span style={{
          padding: '4px 8px',
          borderRadius: '12px',
          fontSize: '12px',
          fontWeight: '600',
          backgroundColor: agent.status ? '#d4edda' : '#f8d7da',
          color: agent.status ? '#155724' : '#721c24'
        }}>
          {agent.status ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td style={{ padding: '12px', textAlign: 'center' }}>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
          <button 
            onClick={() => onEdit(agent)}
            style={{ 
              padding: '6px 8px', 
              border: 'none', 
              borderRadius: '4px', 
              background: 'var(--primary-color)', 
              color: 'white',
              cursor: 'pointer',
              fontSize: '12px'
            }}
            title="Edit Agent"
          >
            <FaEdit />
          </button>
          <button 
            onClick={() => onToggleStatus(agent)}
            style={{ 
              padding: '6px 8px', 
              border: 'none', 
              borderRadius: '4px', 
              background: agent.status ? '#ffc107' : '#28a745', 
              color: 'white',
              cursor: 'pointer',
              fontSize: '12px'
            }}
            title={agent.status ? 'Deactivate Agent' : 'Activate Agent'}
          >
            {agent.status ? <FaToggleOff /> : <FaToggleOn />}
          </button>
          {/* <button 
            onClick={() => onDelete(agent.agent_id)}
            style={{ 
              padding: '6px 8px', 
              border: 'none', 
              borderRadius: '4px', 
              background: '#dc3545', 
              color: 'white',
              cursor: 'pointer',
              fontSize: '12px'
            }}
            title="Delete Agent"
          >
            <FaTrash />
          </button> */}
        </div>
      </td>
    </tr>
  );
}
function AgentFormModal({ agent, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: agent?.name || '',
    email: agent?.email || '',
    phoneNumber: agent?.phoneNumber || '',
    address: agent?.address || ''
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
          {agent ? 'Edit Agent' : 'Add New Agent'}
        </h3>
        
        <form onSubmit={handleSubmit}>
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

          <div style={{ marginBottom: '24px' }}>
            <label className="form-label">Contact Info</label>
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
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              className="form-input"
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={onCancel} className="btn btn-outline">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {agent ? 'Update' : 'Create'} Agent
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminAgents; 