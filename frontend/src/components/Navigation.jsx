import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/Navigation.css';

const Navigation = () => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-brand">
          Passport Management System
        </Link>

        <div className="nav-menu">
          <Link 
            to="/" 
            className={`nav-link ${isActive('/')}`}
          >
            Home
          </Link>
          <Link 
            to="/applications" 
            className={`nav-link ${isActive('/applications')}`}
          >
            All Applications
          </Link>
          <Link 
            to="/apply" 
            className={`nav-link nav-link-primary ${isActive('/apply')}`}
          >
            + New Application
          </Link>
          <Link 
            to="/admin/login" 
            className={`nav-link nav-link-admin ${isActive('/admin/login')}`}
          >
            Admin
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
