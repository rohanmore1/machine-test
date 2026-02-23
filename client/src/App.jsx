import React from 'react'
import { Routes, Route, Link, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import './styles.css';

function App(){
  return (
    <div>
      <nav className="navbar">
        <div className="nav-left">
          <Link to="/">Home</Link>
        </div>
        <div className="nav-right">
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<Protected><Dashboard/></Protected>} />
        
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Register/>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

function Protected({ children }){
  const token = localStorage.getItem('token');
  if(!token) return <Navigate to="/login" replace />;
  return children;
}



export default App
