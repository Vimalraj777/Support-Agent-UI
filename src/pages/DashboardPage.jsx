import React, { useState, useEffect } from 'react'
import { api } from './services/api'

const DashboardPage = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeLLMs: 0,
    mappedProducts: 0,
    inactiveLLMs: 0,
    totalMappings: 0
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchDashboardData()
    
    // Refresh data every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const statsRes = await api.get('/dashboard/stats')
      
      setStats({
        totalProducts: statsRes.data.total_products || 0,
        activeLLMs: statsRes.data.active_llms || 0,
        mappedProducts: statsRes.data.mapped_products || 0,
        inactiveLLMs: statsRes.data.inactive_llms || 0,
        totalMappings: statsRes.data.total_mappings || 0
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      setError('Failed to fetch dashboard data. Please check if the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy':
      case 'running':
      case 'active':
        return '#4caf50'
      case 'warning':
        return '#ff9800'
      case 'error':
      case 'inactive':
        return '#f44336'
      default:
        return '#9e9e9e'
    }
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Dashboard</h2>
        <button 
          onClick={fetchDashboardData} 
          className="refresh-btn"
          disabled={loading}
          style={{
            padding: '8px 16px',
            backgroundColor: '#2196f3',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1
          }}
        >
          {loading ? 'Refreshing...' : '🔄 Refresh'}
        </button>
      </div>
      
      {error && (
        <div className="error-message" style={{
          padding: '10px',
          marginBottom: '20px',
          backgroundColor: '#fee',
          color: '#c33',
          borderRadius: '4px',
          border: '1px solid #fcc'
        }}>
          {error}
        </div>
      )}
      
      <div className="stats-grid">
        <div className="stat-card" style={{ borderLeft: '4px solid #2196f3' }}>
          <div className="stat-icon">📦</div>
          <div className="stat-info">
            <h3>Total Products</h3>
            <p className="stat-number">{stats.totalProducts}</p>
            <small className="stat-description">Registered products</small>
          </div>
        </div>
        
        <div className="stat-card" style={{ borderLeft: '4px solid #4caf50' }}>
          <div className="stat-icon">🤖</div>
          <div className="stat-info">
            <h3>Active LLMs</h3>
            <p className="stat-number">{stats.activeLLMs}</p>
            <small className="stat-description">Ready to use</small>
          </div>
        </div>
        
        <div className="stat-card" style={{ borderLeft: '4px solid #ff9800' }}>
          <div className="stat-icon">🔗</div>
          <div className="stat-info">
            <h3>Mapped Products</h3>
            <p className="stat-number">{stats.mappedProducts}</p>
            <small className="stat-description">Products with LLM assigned</small>
          </div>
        </div>
        
        <div className="stat-card" style={{ borderLeft: '4px solid #9e9e9e' }}>
          <div className="stat-icon">⏸️</div>
          <div className="stat-info">
            <h3>Inactive LLMs</h3>
            <p className="stat-number">{stats.inactiveLLMs}</p>
            <small className="stat-description">Disabled configurations</small>
          </div>
        </div>
      </div>

      <div className="dashboard-sections">
        <div className="section">
          <h3>System Overview</h3>
          <div className="overview-cards">
            <div className="overview-card">
              <div className="overview-icon">📊</div>
              <div className="overview-content">
                <h4>Total Mappings</h4>
                <p className="overview-value">{stats.totalMappings}</p>
                <small>Product-LLM connections</small>
              </div>
            </div>
            
            <div className="overview-card">
              <div className="overview-icon">⚠️</div>
              <div className="overview-content">
                <h4>Unmapped Products</h4>
                <p className="overview-value">{stats.totalProducts - stats.mappedProducts}</p>
                <small>Products without LLM</small>
              </div>
            </div>
            
            <div className="overview-card">
              <div className="overview-icon">✅</div>
              <div className="overview-content">
                <h4>Configuration Status</h4>
                <p className="overview-value">
                  {stats.totalProducts > 0 && stats.activeLLMs > 0 && stats.mappedProducts > 0
                    ? '✓ Ready'
                    : '⚠ Setup Required'}
                </p>
                <small>
                  {stats.totalProducts === 0 && 'Add products first'}
                  {stats.totalProducts > 0 && stats.activeLLMs === 0 && 'Configure LLMs'}
                  {stats.totalProducts > 0 && stats.activeLLMs > 0 && stats.mappedProducts === 0 && 'Create mappings'}
                  {stats.totalProducts > 0 && stats.activeLLMs > 0 && stats.mappedProducts > 0 && 'System operational'}
                </small>
              </div>
            </div>
          </div>
        </div>

        <div className="section">
          <h3>System Status</h3>
          <div className="status-list">
            <div className="status-item">
              <span 
                className="status-indicator" 
                style={{ backgroundColor: getStatusColor('active') }}
              ></span>
              <span className="status-name">Backend API</span>
              <span className="status-text" style={{ color: getStatusColor('active') }}>
                {error ? 'Disconnected' : 'Connected'}
              </span>
            </div>
            
            <div className="status-item">
              <span 
                className="status-indicator" 
                style={{ backgroundColor: getStatusColor(stats.activeLLMs > 0 ? 'running' : 'inactive') }}
              ></span>
              <span className="status-name">LLM Service</span>
              <span className="status-text" style={{ 
                color: getStatusColor(stats.activeLLMs > 0 ? 'running' : 'inactive') 
              }}>
                {stats.activeLLMs > 0 ? 'Active' : 'No active LLMs'}
              </span>
            </div>
            
            <div className="status-item">
              <span 
                className="status-indicator" 
                style={{ backgroundColor: getStatusColor('healthy') }}
              ></span>
              <span className="status-name">Database</span>
              <span className="status-text" style={{ color: getStatusColor('healthy') }}>
                Operational
              </span>
            </div>
          </div>
        </div>

        <div className="section">
          <h3>Quick Actions</h3>
          <div className="quick-actions">
            <button 
              className="action-btn"
              onClick={() => window.location.href = '#/products'}
              style={{
                padding: '12px 24px',
                backgroundColor: '#2196f3',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              📦 Register Product
            </button>
            
            <button 
              className="action-btn"
              onClick={() => window.location.href = '#/llm-configs'}
              style={{
                padding: '12px 24px',
                backgroundColor: '#4caf50',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              🤖 Configure LLM
            </button>
            
            <button 
              className="action-btn"
              onClick={() => window.location.href = '#/mappings'}
              style={{
                padding: '12px 24px',
                backgroundColor: '#ff9800',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              🔗 Create Mapping
            </button>
          </div>
        </div>
      </div>

      {stats.totalProducts === 0 && (
        <div className="getting-started" style={{
          marginTop: '30px',
          padding: '20px',
          backgroundColor: '#e3f2fd',
          borderRadius: '8px',
          border: '1px solid #2196f3'
        }}>
          <h3 style={{ marginTop: 0, color: '#1976d2' }}>🚀 Getting Started</h3>
          <ol style={{ marginBottom: 0, paddingLeft: '20px' }}>
            <li><strong>Register a Product:</strong> Add your first product with support email addresses</li>
            <li><strong>Configure an LLM:</strong> Set up an AI model (Gemini, GPT, Claude) with API credentials</li>
            <li><strong>Create a Mapping:</strong> Connect your product to an LLM to enable automated support</li>
            <li><strong>Monitor & Manage:</strong> Track performance and adjust configurations as needed</li>
          </ol>
        </div>
      )}
    </div>
  )
}

export default DashboardPage