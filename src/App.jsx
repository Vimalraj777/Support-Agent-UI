import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import DashboardPage from './pages/DashboardPage'
import ProductRegistration from './pages/ProductRegistration'
import LLMConfiguration from './pages/LLMConfiguration'
import ProductLLMMapping from './pages/ProductLLMMapping'
import './App.css'
import EmailMonitoringPage from './pages/EmailMonitoringPage'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token')
    setIsAuthenticated(!!token)
    setLoading(false)
  }, [])

  const handleLoginSuccess = () => {
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setIsAuthenticated(false)
  }

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh'
      }}>
        <p>Loading...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />
  }

  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <div className="nav-brand">
            <h1>🤖 Support Agent</h1>
          </div>
          <ul className="nav-menu">
            <li>
              <Link to="/">Dashboard</Link>
            </li>
            <li>
              <Link to="/products">Products</Link>
            </li>
            <li>
              <Link to="/llm-configs">LLM Configs</Link>
            </li>
            <li>
              <Link to="/mappings">Mappings</Link>
            </li>
            <li>
              <Link to="/email-monitoring">Email Monitoring</Link>
            </li>
          </ul>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/products" element={<ProductRegistration />} />
            <Route path="/llm-configs" element={<LLMConfiguration />} />
            <Route path="/mappings" element={<ProductLLMMapping />} />
            <Route path="/email-monitoring" element={<EmailMonitoringPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App