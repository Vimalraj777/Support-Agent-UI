import React, { useState } from 'react'
import { api } from './services/api'

const Login = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      if (isLogin) {
        // Login
        const formDataEncoded = new URLSearchParams()
        formDataEncoded.append('username', formData.email || formData.username)
        formDataEncoded.append('password', formData.password)

        const response = await api.post('/auth/login', formDataEncoded, {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        })

        // Store token
        localStorage.setItem('token', response.data.access_token)
        
        // Call success callback
        if (onLoginSuccess) {
          onLoginSuccess()
        }
      } else {
        // Register
        await api.post('/auth/register', {
          email: formData.email,
          username: formData.username,
          password: formData.password
        })

        // After successful registration, log in automatically
        const formDataEncoded = new URLSearchParams()
        formDataEncoded.append('username', formData.email)
        formDataEncoded.append('password', formData.password)

        const response = await api.post('/auth/login', formDataEncoded, {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        })

        localStorage.setItem('token', response.data.access_token)
        
        if (onLoginSuccess) {
          onLoginSuccess()
        }
      }
    } catch (error) {
      console.error('Authentication error:', error)
      setError(error.response?.data?.detail || 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleMode = () => {
    setIsLogin(!isLogin)
    setError(null)
    setFormData({
      email: '',
      username: '',
      password: ''
    })
  }

  return (
    <div className="login-container" style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      backgroundColor: '#f5f5f5'
    }}>
      <div className="login-box" style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        width: '100%',
        maxWidth: '400px'
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>
          {isLogin ? 'Login' : 'Register'}
        </h2>

        {error && (
          <div style={{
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

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              Email *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              disabled={loading}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>

          {!isLogin && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
                Username *
              </label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required={!isLogin}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              />
            </div>
          )}

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              Password *
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              disabled={loading}
              minLength={8}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
            {!isLogin && (
              <small style={{ color: '#666', fontSize: '12px' }}>
                Minimum 8 characters
              </small>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#2196f3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading ? 'Please wait...' : isLogin ? 'Login' : 'Register'}
          </button>
        </form>

        <div style={{
          marginTop: '20px',
          textAlign: 'center',
          fontSize: '14px'
        }}>
          <span style={{ color: '#666' }}>
            {isLogin ? "Don't have an account?" : "Already have an account?"}
          </span>
          {' '}
          <button
            onClick={handleToggleMode}
            disabled={loading}
            style={{
              background: 'none',
              border: 'none',
              color: '#2196f3',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontSize: '14px'
            }}
          >
            {isLogin ? 'Register' : 'Login'}
          </button>
        </div>

        {isLogin && (
          <div style={{
            marginTop: '30px',
            padding: '15px',
            backgroundColor: '#e3f2fd',
            borderRadius: '4px',
            fontSize: '13px'
          }}>
            <strong>Default Admin:</strong><br />
            Email: admin@example.com<br />
            Password: admin123
          </div>
        )}
      </div>
    </div>
  )
}

export default Login