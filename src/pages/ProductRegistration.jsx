import React, { useState, useEffect } from 'react'
import { api } from './services/api'

const ProductRegistration = () => {
  const [products, setProducts] = useState([])
  const [formData, setFormData] = useState({
    product_name: '',
    product_id: '',
    support_emails: '',
    description: '',
    company_name: '',
    version: '1.0.0'
  })
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.get('/products')
      setProducts(response.data)
    } catch (error) {
      console.error('Error fetching products:', error)
      setError('Failed to fetch products. Please check if the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    
    try {
      setLoading(true)
      
      // Convert comma-separated emails to array
      const productData = {
        ...formData,
        support_emails: formData.support_emails
          .split(',')
          .map(email => email.trim())
          .filter(email => email) // Remove empty strings
      }

      if (editingId) {
        await api.put(`/products/${editingId}`, productData)
        setEditingId(null)
      } else {
        await api.post('/products', productData)
      }

      // Reset form
      setFormData({
        product_name: '',
        product_id: '',
        support_emails: '',
        description: '',
        company_name: '',
        version: '1.0.0'
      })
      
      await fetchProducts()
    } catch (error) {
      console.error('Error saving product:', error)
      setError(error.response?.data?.detail || 'Failed to save product')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (product) => {
    setFormData({
      product_name: product.product_name,
      product_id: product.product_id,
      support_emails: product.support_emails.join(', '),
      description: product.description || '',
      company_name: product.company_name || '',
      version: product.version || '1.0.0'
    })
    setEditingId(product.id)
    setError(null)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        setLoading(true)
        setError(null)
        await api.delete(`/products/${id}`)
        await fetchProducts()
      } catch (error) {
        console.error('Error deleting product:', error)
        setError(error.response?.data?.detail || 'Cannot delete product: It may be mapped to an LLM')
      } finally {
        setLoading(false)
      }
    }
  }

  const handleCancel = () => {
    setEditingId(null)
    setFormData({
      product_name: '',
      product_id: '',
      support_emails: '',
      description: '',
      company_name: '',
      version: '1.0.0'
    })
    setError(null)
  }

  return (
    <div className="product-registration">
      <h2>Product Registration</h2>
      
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
      
      <form onSubmit={handleSubmit} className="product-form">
        <div className="form-row">
          <div className="form-group">
            <label>Product Name *</label>
            <input
              type="text"
              value={formData.product_name}
              onChange={(e) => setFormData({...formData, product_name: e.target.value})}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label>Product ID *</label>
            <input
              type="text"
              value={formData.product_id}
              onChange={(e) => setFormData({...formData, product_id: e.target.value})}
              required
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Support Emails (comma separated) *</label>
          <input
            type="text"
            value={formData.support_emails}
            onChange={(e) => setFormData({...formData, support_emails: e.target.value})}
            placeholder="support@company.com, help@company.com"
            required
            disabled={loading}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Company Name</label>
            <input
              type="text"
              value={formData.company_name}
              onChange={(e) => setFormData({...formData, company_name: e.target.value})}
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label>Version</label>
            <input
              type="text"
              value={formData.version}
              onChange={(e) => setFormData({...formData, version: e.target.value})}
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            rows="3"
            disabled={loading}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Saving...' : editingId ? 'Update Product' : 'Register Product'}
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

      <div className="products-list">
        <h3>Registered Products</h3>
        {loading && products.length === 0 ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products registered yet. Create your first product above.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Product ID</th>
                  <th>Support Emails</th>
                  <th>Company</th>
                  <th>Version</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.product_name}</td>
                    <td>{product.product_id}</td>
                    <td>{product.support_emails.join(', ')}</td>
                    <td>{product.company_name || '-'}</td>
                    <td>{product.version}</td>
                    <td>
                      <button 
                        onClick={() => handleEdit(product)} 
                        className="edit-btn"
                        disabled={loading}
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(product.id)} 
                        className="delete-btn"
                        disabled={loading}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductRegistration