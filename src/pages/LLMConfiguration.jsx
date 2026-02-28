import React, { useState, useEffect } from 'react'
import { api } from './services/api'

const LLMConfiguration = () => {
  const [llms, setLlms] = useState([])
  const [formData, setFormData] = useState({
    llm_name: '',
    llm_type: 'gemini-2.5-flash',
    api_key: '',
    base_url: '',
    is_active: true,
    max_tokens: 4096,
    temperature: 0.7
  })
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchLLMs()
  }, [])

  const fetchLLMs = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.get('/llm-configs')
      setLlms(response.data)
    } catch (error) {
      console.error('Error fetching LLMs:', error)
      setError('Failed to fetch LLM configurations. Please check if the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    
    try {
      setLoading(true)

      if (editingId) {
        await api.put(`/llm-configs/${editingId}`, formData)
        setEditingId(null)
      } else {
        await api.post('/llm-configs', formData)
      }

      // Reset form
      setFormData({
        llm_name: '',
        llm_type: 'gemini-2.5-flash',
        api_key: '',
        base_url: '',
        is_active: true,
        max_tokens: 4096,
        temperature: 0.7
      })
      
      await fetchLLMs()
    } catch (error) {
      console.error('Error saving LLM config:', error)
      setError(error.response?.data?.detail || 'Failed to save LLM configuration')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (llm) => {
    setFormData({
      llm_name: llm.llm_name,
      llm_type: llm.llm_type,
      api_key: llm.api_key || '', // API key might not be in response
      base_url: llm.base_url || '',
      is_active: llm.is_active,
      max_tokens: llm.max_tokens,
      temperature: llm.temperature
    })
    setEditingId(llm.id)
    setError(null)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this LLM configuration?')) {
      try {
        setLoading(true)
        setError(null)
        await api.delete(`/llm-configs/${id}`)
        await fetchLLMs()
      } catch (error) {
        console.error('Error deleting LLM config:', error)
        setError(error.response?.data?.detail || 'Cannot delete LLM: It may be mapped to a product')
      } finally {
        setLoading(false)
      }
    }
  }

  const toggleActive = async (llm) => {
    try {
      setLoading(true)
      setError(null)
      await api.patch(`/llm-configs/${llm.id}/toggle`)
      await fetchLLMs()
    } catch (error) {
      console.error('Error updating LLM status:', error)
      setError('Failed to update LLM status')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setEditingId(null)
    setFormData({
      llm_name: '',
      llm_type: 'gemini-2.5-flash',
      api_key: '',
      base_url: '',
      is_active: true,
      max_tokens: 4096,
      temperature: 0.7
    })
    setError(null)
  }

  return (
    <div className="llm-configuration">
      <h2>LLM Configuration</h2>
      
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
      
      <form onSubmit={handleSubmit} className="llm-form">
        <div className="form-row">
          <div className="form-group">
            <label>LLM Name *</label>
            <input
              type="text"
              value={formData.llm_name}
              onChange={(e) => setFormData({...formData, llm_name: e.target.value})}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label>LLM Type *</label>
            <select
              value={formData.llm_type}
              onChange={(e) => setFormData({...formData, llm_type: e.target.value})}
              disabled={loading}
            >
              <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
              <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
              <option value="gpt-4">GPT-4</option>
              <option value="gpt-4-turbo">GPT-4 Turbo</option>
              <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
              <option value="claude-3-opus">Claude 3 Opus</option>
              <option value="claude-3-sonnet">Claude 3 Sonnet</option>
              <option value="claude-3-haiku">Claude 3 Haiku</option>
              <option value="llama-3">Llama 3</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>API Key *</label>
          <input
            type="password"
            value={formData.api_key}
            onChange={(e) => setFormData({...formData, api_key: e.target.value})}
            required
            disabled={loading}
            placeholder={editingId ? "Leave blank to keep existing key" : "Enter API key"}
          />
          {editingId && (
            <small style={{ color: '#666' }}>Leave blank to keep the existing API key</small>
          )}
        </div>

        <div className="form-group">
          <label>Base URL</label>
          <input
            type="text"
            value={formData.base_url}
            onChange={(e) => setFormData({...formData, base_url: e.target.value})}
            placeholder="https://api.openai.com/v1 (optional)"
            disabled={loading}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Max Tokens</label>
            <input
              type="number"
              value={formData.max_tokens}
              onChange={(e) => setFormData({...formData, max_tokens: parseInt(e.target.value)})}
              min="1"
              max="128000"
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label>Temperature</label>
            <input
              type="number"
              step="0.1"
              value={formData.temperature}
              onChange={(e) => setFormData({...formData, temperature: parseFloat(e.target.value)})}
              min="0"
              max="2"
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-group checkbox-group">
          <label>
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
              disabled={loading}
            />
            Active
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Saving...' : editingId ? 'Update LLM Config' : 'Add LLM Config'}
          </button>
          {editingId && (
            <button 
              type="button" 
              onClick={handleCancel} 
              className="cancel-btn"
              disabled={loading}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="llms-list">
        <h3>Configured LLMs</h3>
        {loading && llms.length === 0 ? (
          <p>Loading LLM configurations...</p>
        ) : llms.length === 0 ? (
          <p>No LLM configurations yet. Add your first configuration above.</p>
        ) : (
          <div className="cards-container">
            {llms.map((llm) => (
              <div key={llm.id} className={`llm-card ${llm.is_active ? 'active' : 'inactive'}`}>
                <div className="card-header">
                  <h4>{llm.llm_name}</h4>
                  <span className={`status-badge ${llm.is_active ? 'active' : 'inactive'}`}>
                    {llm.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="card-content">
                  <p><strong>Type:</strong> {llm.llm_type}</p>
                  <p><strong>Max Tokens:</strong> {llm.max_tokens}</p>
                  <p><strong>Temperature:</strong> {llm.temperature}</p>
                  <p><strong>Base URL:</strong> {llm.base_url || 'Default'}</p>
                </div>
                <div className="card-actions">
                  <button 
                    onClick={() => handleEdit(llm)} 
                    className="edit-btn"
                    disabled={loading}
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => toggleActive(llm)} 
                    className="toggle-btn"
                    disabled={loading}
                  >
                    {llm.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button 
                    onClick={() => handleDelete(llm.id)} 
                    className="delete-btn"
                    disabled={loading}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default LLMConfiguration