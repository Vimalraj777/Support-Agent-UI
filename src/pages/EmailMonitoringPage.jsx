// EmailMonitoringPage.jsx
import React, { useState, useEffect } from 'react';
import { api } from './services/api';

const EmailMonitoringPage = () => {
  const [mappings, setMappings] = useState([]);
  const [selectedMapping, setSelectedMapping] = useState('');
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    fetchMappingsWithEmail();
  }, []);

  useEffect(() => {
    if (selectedMapping) {
      fetchEmails();
      fetchStats();
    }
  }, [selectedMapping]);

  useEffect(() => {
    let interval;
    if (autoRefresh && selectedMapping) {
      interval = setInterval(() => {
        fetchEmails(false);
      }, 30000);
    }
    return () => clearInterval(interval);
  }, [autoRefresh, selectedMapping]);

  const fetchMappingsWithEmail = async () => {
    try {
      setError('');
      const response = await api.get('/email-monitoring/mappings');
      setMappings(response.data);
    } catch (error) {
      setError('Error fetching mappings: ' + (error.response?.data?.detail || error.message));
      console.error('Error:', error);
    }
  };

  const fetchEmails = async (showLoading = true) => {
    if (!selectedMapping) return;
    
    if (showLoading) setLoading(true);
    setError('');
    
    try {
      const response = await api.get(`/email-monitoring/emails/${selectedMapping}?include_processed=true&limit=50`);
      setEmails(response.data);
    } catch (error) {
      setError('Error fetching emails: ' + (error.response?.data?.detail || error.message));
      console.error('Error:', error);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const fetchStats = async () => {
    if (!selectedMapping) return;
    
    try {
      const response = await api.get(`/email-monitoring/emails/${selectedMapping}`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchNewEmails = async () => {
    if (!selectedMapping) return;
    
    setLoading(true);
    setError('');
    
    try {
      await api.post('/email-monitoring/fetch', {
        mapping_id: parseInt(selectedMapping),
        limit: 10
      });
      await fetchEmails(false);
      await fetchStats();
    } catch (error) {
      setError('Error fetching new emails: ' + (error.response?.data?.detail || error.message));
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const categorizeEmails = async () => {
    if (!selectedMapping) return;
    
    setLoading(true);
    setError('');
    
    try {
      await api.post('/email-monitoring/categorize', {
        mapping_id: parseInt(selectedMapping)
      });
      await fetchEmails(false);
      await fetchStats();
    } catch (error) {
      setError('Error categorizing emails: ' + (error.response?.data?.detail || error.message));
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityClass = (priority) => {
    switch(priority?.toLowerCase()) {
      case 'urgent': return 'status-badge priority-urgent';
      case 'high': return 'status-badge priority-high';
      case 'medium': return 'status-badge priority-medium';
      case 'low': return 'status-badge priority-low';
      default: return 'status-badge';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="main-content">
      <div className="dashboard-header">
        <h2>Email Monitoring Dashboard</h2>
        <div className="auto-refresh-toggle">
          <label className="checkbox-group">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            <span>Auto-refresh (30s)</span>
          </label>
        </div>
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      {/* Mapping Selection */}
      <div className="product-form">
        <h3>Select Product-LLM Mapping</h3>
        <div className="form-row">
          <div className="form-group">
            <label>Mapping with Email Configuration</label>
            <select
              value={selectedMapping}
              onChange={(e) => setSelectedMapping(e.target.value)}
              disabled={loading}
            >
              <option value="">Choose a mapping...</option>
              {mappings.map(mapping => (
                <option key={mapping.id} value={mapping.id}>
                  {mapping.display_name}
                </option>
              ))}
            </select>
            {mappings.length === 0 && (
              <small className="info-text">No mappings with email configuration found</small>
            )}
          </div>
        </div>

        {selectedMapping && (
          <div className="form-actions">
            <button
              onClick={fetchNewEmails}
              disabled={loading}
              className="submit-btn"
            >
              Fetch New Emails
            </button>
            <button
              onClick={categorizeEmails}
              disabled={loading}
              className="toggle-btn"
            >
              Categorize Pending
            </button>
            <button
              onClick={() => fetchEmails()}
              disabled={loading}
              className="cancel-btn"
            >
              Refresh List
            </button>
          </div>
        )}
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📧</div>
            <div className="stat-info">
              <h3>Total Emails</h3>
              <p className="stat-number">{stats.total_emails}</p>
              <small className="stat-description">All time</small>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <h3>Processed</h3>
              <p className="stat-number">{stats.processed_emails}</p>
              <small className="stat-description">Categorized</small>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-info">
              <h3>Pending</h3>
              <p className="stat-number">{stats.pending_emails}</p>
              <small className="stat-description">Awaiting categorization</small>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📬</div>
            <div className="stat-info">
              <h3>Email Account</h3>
              <p className="stat-number" style={{ fontSize: '16px' }}>{stats.email_address}</p>
              <small className="stat-description">{stats.product_name}</small>
            </div>
          </div>
        </div>
      )}

      {/* Category Breakdown */}
      {stats?.category_breakdown?.length > 0 && (
        <div className="section">
          <h3>Category Breakdown</h3>
          <div className="cards-container">
            {stats.category_breakdown.map((cat, idx) => (
              <div key={idx} className="llm-card">
                <div className="card-header">
                  <h4>{cat.category}</h4>
                  <span className="status-badge active">{cat.count} emails</span>
                </div>
                <div className="card-content">
                  <p>Average Confidence: {(cat.avg_confidence * 100).toFixed(1)}%</p>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ 
                        width: `${cat.avg_confidence * 100}%`,
                        backgroundColor: '#4caf50',
                        height: '4px',
                        borderRadius: '2px'
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Email List */}
      <div className="section">
        <h3>Monitored Emails</h3>
        {loading ? (
          <div className="loading">Loading emails...</div>
        ) : (
          <div className="table-container">
            {emails.length === 0 ? (
              <div className="no-mappings">
                <p>No emails found for this mapping.</p>
                <p>Click "Fetch New Emails" to start monitoring.</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Subject</th>
                    <th>Sender</th>
                    <th>Received</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {emails.map(email => (
                    <tr key={email.id}>
                      <td>
                        <span className={`status-badge ${email.is_processed ? 'active' : 'inactive'}`}>
                          {email.is_processed ? 'Processed' : 'Pending'}
                        </span>
                      </td>
                      <td style={{ maxWidth: '300px' }}>
                        <strong>{email.subject}</strong>
                      </td>
                      <td>{email.sender}</td>
                      <td>{formatDate(email.received_date)}</td>
                      <td>
                        {email.categorization ? (
                          <span className="status-badge active">
                            {email.categorization.category_name}
                            {email.categorization.subcategory && ` / ${email.categorization.subcategory}`}
                          </span>
                        ) : (
                          <span className="status-badge inactive">Not categorized</span>
                        )}
                      </td>
                      <td>
                        {email.categorization && (
                          <span className={getPriorityClass(email.categorization.priority)}>
                            {email.categorization.priority?.toUpperCase()}
                          </span>
                        )}
                      </td>
                      <td>
                        <details>
                          <summary className="edit-btn" style={{ display: 'inline-block' }}>View</summary>
                          <div className="modal-content" style={{ 
                            position: 'fixed', 
                            top: '50%', 
                            left: '50%', 
                            transform: 'translate(-50%, -50%)',
                            backgroundColor: 'white',
                            padding: '20px',
                            borderRadius: '8px',
                            maxWidth: '80%',
                            maxHeight: '80%',
                            overflow: 'auto',
                            zIndex: 1000
                          }}>
                            <h4>{email.subject}</h4>
                            <p><strong>From:</strong> {email.sender}</p>
                            <p><strong>Received:</strong> {formatDate(email.received_date)}</p>
                            {email.categorization && (
                              <>
                                <p><strong>Category:</strong> {email.categorization.category_name}</p>
                                <p><strong>Priority:</strong> {email.categorization.priority}</p>
                                <p><strong>Confidence:</strong> {(email.categorization.confidence * 100).toFixed(1)}%</p>
                                <p><strong>Summary:</strong> {email.categorization.summary}</p>
                                {email.categorization.tags?.length > 0 && (
                                  <p><strong>Tags:</strong> {email.categorization.tags.join(', ')}</p>
                                )}
                              </>
                            )}
                            <p><strong>Content:</strong></p>
                            <pre style={{ 
                              whiteSpace: 'pre-wrap', 
                              backgroundColor: '#f5f5f5', 
                              padding: '10px',
                              borderRadius: '4px',
                              maxHeight: '300px',
                              overflow: 'auto'
                            }}>
                              {email.body}
                            </pre>
                            <button 
                              onClick={(e) => e.target.closest('details').open = false}
                              className="cancel-btn"
                              style={{ marginTop: '10px' }}
                            >
                              Close
                            </button>
                          </div>
                        </details>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Add priority styles dynamically */}
      <style jsx>{`
        .priority-urgent {
          background-color: #f44336;
          color: white;
        }
        .priority-high {
          background-color: #ff9800;
          color: white;
        }
        .priority-medium {
          background-color: #2196f3;
          color: white;
        }
        .priority-low {
          background-color: #4caf50;
          color: white;
        }
        .info-text {
          color: #666;
          font-size: 12px;
          margin-top: 5px;
          display: block;
        }
        .progress-bar {
          background-color: #f0f0f0;
          border-radius: 2px;
          margin-top: 8px;
        }
        details summary {
          cursor: pointer;
          list-style: none;
        }
        details summary::-webkit-details-marker {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default EmailMonitoringPage;