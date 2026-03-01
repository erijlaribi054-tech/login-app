import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';

export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const location = useLocation();
  const user = authService.getCurrentUser();
  const isAuthenticated = authService.isAuthenticated();

  // Not authenticated - redirect to login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Get user role - backend returns: ADMIN, CHEF, EMPLOYE
  const userRole = (user.role || '').toString().toUpperCase();

  // Check if route has role requirements
  if (allowedRoles.length > 0) {
    // Convert allowed roles to uppercase for comparison
    const upperAllowedRoles = allowedRoles.map(r => r.toUpperCase());
    const hasPermission = upperAllowedRoles.includes(userRole);
    
    if (!hasPermission) {
      // Redirect to appropriate dashboard based on role
      switch (userRole) {
        case 'ADMIN':
          return <Navigate to="/admin/dashboard" replace />;
        case 'CHEF':
          return <Navigate to="/chef/dashboard" replace />;
        case 'EMPLOYE':
        default:
          return <Navigate to="/employe/dashboard" replace />;
      }
    }
  }

  return children;
};

export default ProtectedRoute;
