import React, { useState, useEffect } from "react";
import { FaUpload, FaTrash, FaFileAlt } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function CustomerFileNewClaim() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [policies, setPolicies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        policy_id: '',
        agent_id: '',
        claim_reason: '',
        claim_amount: '',
        description: '',
        docNames:"",
        documents: []
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        loadPolicies();
    }, [user]);

    const loadPolicies = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`http://localhost:8080/policyassign/detailedPolicies/${user.userId}`,{
                headers: { Authorization: `Bearer ${user.token}` }
            });
            
            console.log(mapToTbObjectScan(response?.data?.content));

            
            setPolicies(mapToTbObjectScan(response?.data?.content));
            
        } catch (error) {
            console.error('Error loading policies:', error);
        } finally {
            setLoading(false);
        }
    };

    const mapToTbObjectScan = (apiList) => {
        return apiList.map(item => ({
                id: item.policy.id,
                agentId: item.agentId,
                policyName: item.policy.policyName,
                coverageAmount: item.policy.coverageAmount,
                premiumAmount: item.policy.premiumAmount,
                validityPeriod: item.policy.validityPeriod,
                benefits: item.policy.benefits,
                createdDate: item.policy.createdDate,
                updatedDate: item.policy.updatedDate,
                type: item.policy.type,
                status: item.policy.status
        }));
    }

   const handleInputChange = (e) => {
        const { name, value } = e.target;

        // If selecting a policy, auto-fill agent_id
        if (name === "policy_id") {
            const selectedPolicy = policies.find(p => String(p.id) === String(value));
            setFormData(prev => ({
                ...prev,
                policy_id: value,
                agent_id: selectedPolicy ? selectedPolicy.agentId : ''
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }

        // Clear field error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleFileUpload = (e) => {
        const files = Array.from(e.target.files);
        const newDocuments = files.map(file => ({
            name: file.name,
            size: file.size,
            type: file.type,
            file: file
        }));

        const allDocuments = [...formData.documents, ...newDocuments];
        const docNames = allDocuments.map(doc => doc.name).join(',');

        setFormData(prev => ({
            ...prev,
            documents: allDocuments,
            docNames: docNames
        }));
    };

    const removeDocument = (index) => {
        const updatedDocuments = formData.documents.filter((_, i) => i !== index);
        const docNames = updatedDocuments.map(doc => doc.name).join(',');

        setFormData(prev => ({
            ...prev,
            documents: updatedDocuments,
            docNames: docNames
        }));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.policy_id) newErrors.policy_id = 'Please select a policy';
        if (!formData.claim_reason.trim()) newErrors.claim_reason = 'Please provide a claim reason';
        if (!formData.claim_amount || formData.claim_amount <= 0) newErrors.claim_amount = 'Please enter a valid claim amount';
       
        

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async(e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        try {
            setSubmitting(true);
            
            
            const formDataPayload = new FormData();
            formDataPayload.append('customerId', user.userId);
            formDataPayload.append('policyId', formData.policy_id);
            formDataPayload.append('agentId', formData.agent_id);
            formDataPayload.append('claimAmount', parseInt(formData.claim_amount));
            formDataPayload.append('claimReason', formData.claim_reason);
            formDataPayload.append('dateFilled', new Date().toISOString().split('T')[0]);
            formDataPayload.append('status', 'PENDING');
            formData.documents.forEach(f => formDataPayload.append('files', f.file));

            const response = await axios.post(
                'http://localhost:8080/claims/create',
                formDataPayload,
                {
                    headers: {
                    Authorization: `Bearer ${user.token}`,
                    'Content-Type': 'multipart/form-data'
                    }
                }
            );

            alert(response.data);

            navigate('/customer/claims');
        } catch (error) {
            console.error('Error submitting claim:', error);
            if(error.response.data.message.includes("maximum upload size")){
                alert("File size exceeds the maximum limit of 10MB. Please upload a smaller file.");
            }else{
                alert(error.response.data.message);
            }
        } finally {
            setSubmitting(false);
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading your policies...</p>
            </div>
        );
    }

    if (policies.length === 0) {
        return (
            <div className="content-card">
                <div className="card-header">
                    <div className="card-title">File New Claim</div>
                </div>
                <div className="card-content">
                    <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                        <FaFileAlt style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }} />
                        <h3>No Active Policies</h3>
                        <p>You don't have any active policies to file a claim against.</p>
                        <p>Please contact your agent or visit the policies page for more information.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div className="greeting-box">
                <div className="greeting-title">File New Insurance Claim</div>
                <div className="greeting-subtitle">Submit a claim against your active insurance policies</div>
            </div>

            {/* Claim Form */}
            <div className="content-card">
                <div className="card-header">
                    <div className="card-title">Claim Details</div>
                </div>
                <div className="card-content">
                    <form onSubmit={handleSubmit}>
                        {/* Policy Selection */}
                        <div style={{ marginBottom: '20px' }}>
                            <label className="form-label">Select Policy *</label>
                            <select
                                name="policy_id"
                                value={formData.policy_id}
                                onChange={handleInputChange}
                                className="form-select"
                                required
                            >
                                <option value="">Choose a policy...</option>
                                {policies.map(policy => (
                                    <option key={policy.id} value={policy.id}>
                                        {policy.policyName} ({policy.id}) - Coverage: ₹{policy.coverageAmount?.toLocaleString()}
                                    </option>
                                ))}
                            </select>
                            {errors.id && <div className="form-error">{errors.id}</div>}
                        </div>

                        {/* Claim Reason and Amount */}
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '20px' }}>
                            <div>
                                <label className="form-label">Claim Reason *</label>
                                <input
                                    type="text"
                                    name="claim_reason"
                                    value={formData.claim_reason}
                                    onChange={handleInputChange}
                                    placeholder="e.g., Medical Treatment, Accident, etc."
                                    className="form-input"
                                    required
                                />
                                {errors.claim_reason && <div className="form-error">{errors.claim_reason}</div>}
                            </div>
                            <div>
                                <label className="form-label">Claim Amount (₹) *</label>
                                <input
                                    type="number"
                                    name="claim_amount"
                                    value={formData.claim_amount}
                                    onChange={handleInputChange}
                                    placeholder="0"
                                    className="form-input"
                                    required
                                    min="1"
                                />
                                {errors.claim_amount && <div className="form-error">{errors.claim_amount}</div>}
                            </div>
                        </div>

                        {/* Incident Date */}
                        {/* <div style={{ marginBottom: '20px' }}>
                            <label className="form-label">Incident Date *</label>
                            <input
                                type="date"
                                name="incident_date"
                                value={formData.incident_date}
                                onChange={handleInputChange}
                                className="form-input"
                                required
                                max={new Date().toISOString().split('T')[0]}
                            />
                            {errors.incident_date && <div className="form-error">{errors.incident_date}</div>}
                        </div> */}

                        {/* Description */}
                        {/* <div style={{ marginBottom: '20px' }}>
                            <label className="form-label">Detailed Description *</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                placeholder="Please provide a detailed description of the incident and why you're filing this claim..."
                                className="form-input"
                                rows="4"
                                required
                            />
                            {errors.description && <div className="form-error">{errors.description}</div>}
                            <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                                Provide as much detail as possible to help process your claim faster.
                            </div>
                        </div> */}

                        {/* Document Upload */}
                        <div style={{ marginBottom: '30px' }}>
                            <label className="form-label">Supporting Documents</label>
                            <div style={{ 
                                border: '2px dashed #dee2e6', 
                                borderRadius: '8px', 
                                padding: '20px', 
                                textAlign: 'center',
                                backgroundColor: '#f8f9fa'
                            }}>
                                <input
                                    type="file"
                                    multiple
                                    onChange={handleFileUpload}
                                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                    style={{ display: 'none' }}
                                    id="file-upload"
                                />
                                <label htmlFor="file-upload" style={{ cursor: 'pointer' }}>
                                    <FaUpload style={{ fontSize: '24px', color: '#666', marginBottom: '8px' }} />
                                    <div style={{ fontSize: '14px', color: '#666' }}>
                                        Click to upload documents or drag and drop
                                    </div>
                                    <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                                        PDF, JPG, PNG, DOC, DOCX (Max 10MB each)
                                    </div>
                                </label>
                            </div>

                            {/* Uploaded Documents */}
                            {formData.documents.length > 0 && (
                                <div style={{ marginTop: '16px' }}>
                                    <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                                        Uploaded Documents ({formData.documents.length})
                                    </div>
                                    {formData.documents.map((doc, index) => (
                                        <div key={index} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '8px 12px',
                                            backgroundColor: 'white',
                                            border: '1px solid #dee2e6',
                                            borderRadius: '4px',
                                            marginBottom: '8px'
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <FaFileAlt style={{ color: '#666' }} />
                                                <span style={{ fontSize: '14px' }}>{doc.name}</span>
                                                <span style={{ fontSize: '12px', color: '#999' }}>
                                                    ({formatFileSize(doc.size)})
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeDocument(index)}
                                                style={{
                                                    background: 'none',
                                                    border: 'none',
                                                    color: '#dc3545',
                                                    cursor: 'pointer',
                                                    padding: '4px'
                                                }}
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Submit Buttons */}
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button 
                                type="button" 
                                onClick={() => navigate('/customer/claims')}
                                className="btn btn-outline"
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                className="btn btn-primary"
                                disabled={submitting}
                            >
                                {submitting ? 'Submitting Claim...' : 'Submit Claim'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Information Box */}
            <div className="content-card">
                <div className="card-header">
                    <div className="card-title">📋 Important Information</div>
                </div>
                <div className="card-content">
                    <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: '1.6' }}>
                        <li>Ensure all information provided is accurate and complete</li>
                        <li>Upload supporting documents like medical bills, receipts, or incident reports</li>
                        <li>Claims typically take 5-10 business days to process</li>
                        <li>You will receive email notifications about claim status updates</li>
                        <li>For urgent matters, contact your assigned agent directly</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}

export default CustomerFileNewClaim; 