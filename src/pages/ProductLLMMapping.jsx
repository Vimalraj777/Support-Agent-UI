import React, { useState, useEffect } from 'react'
import { api } from './services/api'

const ProductLLMMapping = () => {
  const [products, setProducts] = useState([])
  const [llms, setLlms] = useState([])
  const [mappings, setMappings] = useState([])
  const [selectedProduct, setSelectedProduct] = useState('')
  const [selectedLLM, setSelectedLLM] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const [productsRes, llmsRes, mappingsRes] = await Promise.all([
        api.get('/products'),
        api.get('/llm-configs?active_only=true'),
        api.get('/product-llm-mappings')
      ])
      
      setProducts(productsRes.data)
      setLlms(llmsRes.data.filter(llm => llm.is_active))
      setMappings(mappingsRes.data)
    } catch (error) {
      console.error('Error fetching data:', error)
      setError('Failed to fetch data. Please check if the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleMap = async () => {
    if (!selectedProduct || !selectedLLM) {
      setError('Please select both product and LLM')
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      await api.post('/product-llm-mappings', {
        product_id: parseInt(selectedProduct),
        llm_config_id: parseInt(selectedLLM)
      })
      
      setSelectedProduct('')
      setSelectedLLM('')
      await fetchData()
    } catch (error) {
      console.error('Error creating mapping:', error)
      setError(error.response?.data?.detail || 'Failed to create mapping')
    } finally {
      setLoading(false)
    }
  }

  const handleUnmap = async (mappingId) => {
    if (window.confirm('Are you sure you want to remove this mapping?')) {
      try {
        setLoading(true)
        setError(null)
        await api.delete(`/product-llm-mappings/${mappingId}`)
        await fetchData()
      } catch (error) {
        console.error('Error removing mapping:', error)
        setError(error.response?.data?.detail || 'Failed to remove mapping')
      } finally {
        setLoading(false)
      }
    }
  }

  const getProductName = (productId) => {
    const product = products.find(p => p.id === productId)
    return product ? product.product_name : 'Unknown'
  }

  const getProductId = (productId) => {
    const product = products.find(p => p.id === productId)
    return product ? product.product_id : 'Unknown'
  }

  const getLLMName = (llmId) => {
    const llm = llms.find(l => l.id === llmId)
    if (!llm) {
      // Check all LLMs (including inactive ones) for display
      return 'Unknown'
    }
    return llm.llm_name
  }

  const getLLMType = (llmId) => {
    const llm = llms.find(l => l.id === llmId)
    if (!llm) {
      return 'Unknown'
    }
    return llm.llm_type
  }

  // Get products that are not yet mapped
  const unmappedProducts = products.filter(
    product => !mappings.find(mapping => mapping.product_id === product.id)
  )

  return (
    <div className="product-llm-mapping">
      <h2>Product - LLM Mapping</h2>
      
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
      
      <div className="mapping-form">
        <div className="form-group">
          <label>Select Product</label>
          <select 
            value={selectedProduct} 
            onChange={(e) => {
              setSelectedProduct(e.target.value)
              setError(null)
            }}
            disabled={loading}
          >
            <option value="">-- Select Product --</option>
            {unmappedProducts.map((product) => (
              <option key={product.id} value={product.id}>
                {product.product_name} ({product.product_id})
              </option>
            ))}
          </select>
          {unmappedProducts.length === 0 && products.length > 0 && (
            <small style={{ color: '#666' }}>
              All products are already mapped. Remove a mapping to create a new one.
            </small>
          )}
          {products.length === 0 && (
            <small style={{ color: '#666' }}>
              No products available. Please create a product first.
            </small>
          )}
        </div>

        <div className="form-group">
          <label>Select Active LLM</label>
          <select 
            value={selectedLLM} 
            onChange={(e) => {
              setSelectedLLM(e.target.value)
              setError(null)
            }}
            disabled={loading}
          >
            <option value="">-- Select LLM --</option>
            {llms.map((llm) => (
              <option key={llm.id} value={llm.id}>
                {llm.llm_name} ({llm.llm_type})
              </option>
            ))}
          </select>
          {llms.length === 0 && (
            <small style={{ color: '#666' }}>
              No active LLMs available. Please create and activate an LLM configuration first.
            </small>
          )}
        </div>

        <button 
          onClick={handleMap} 
          disabled={loading || !selectedProduct || !selectedLLM || unmappedProducts.length === 0 || llms.length === 0}
          className="map-btn"
        >
          {loading ? 'Mapping...' : 'Map Product to LLM'}
        </button>
      </div>

      <div className="mappings-list">
        <h3>Current Mappings</h3>
        {loading && mappings.length === 0 ? (
          <p>Loading mappings...</p>
        ) : mappings.length === 0 ? (
          <div className="no-mappings">
            <p>No mappings found. Create your first mapping above.</p>
            {products.length === 0 && (
              <p style={{ marginTop: '10px', color: '#666' }}>
                <strong>Step 1:</strong> Create a product in the Product Registration page
              </p>
            )}
            {llms.length === 0 && (
              <p style={{ marginTop: '10px', color: '#666' }}>
                <strong>Step 2:</strong> Configure an LLM in the LLM Configuration page
              </p>
            )}
            {products.length > 0 && llms.length > 0 && (
              <p style={{ marginTop: '10px', color: '#666' }}>
                <strong>Step 3:</strong> Map them together using the form above
              </p>
            )}
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Product ID</th>
                  <th>LLM Name</th>
                  <th>LLM Type</th>
                  <th>Mapped On</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mappings.map((mapping) => (
                  <tr key={mapping.id}>
                    <td>{getProductName(mapping.product_id)}</td>
                    <td>{getProductId(mapping.product_id)}</td>
                    <td>{getLLMName(mapping.llm_config_id)}</td>
                    <td>{getLLMType(mapping.llm_config_id)}</td>
                    <td>{new Date(mapping.created_at).toLocaleDateString()}</td>
                    <td>
                      <button 
                        onClick={() => handleUnmap(mapping.id)}
                        className="unmap-btn"
                        disabled={loading}
                      >
                        Unmap
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="info-section">
        <h4>Important Notes:</h4>
        <ul>
          <li>Only active LLMs are available for mapping</li>
          <li>A product can only be mapped to one LLM at a time</li>
          <li>You cannot delete a product or LLM that is currently mapped</li>
          <li>To delete a mapped entity, first remove the mapping</li>
          <li>Mappings determine which AI model will handle support emails for each product</li>
        </ul>
      </div>
    </div>
  )
}

export default ProductLLMMapping