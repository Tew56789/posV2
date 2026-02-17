import React from 'react';
import { Navigate } from 'react-router-dom';
import { clearSession, getStoredToken, getStoredUser } from '../utils/auth';

const ProtectedRoute = ({ children, requiredRole = null }) => {
  const token = getStoredToken();
  const user = getStoredUser();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole) {
    if (!user) {
      clearSession();
      return <Navigate to="/login" replace />;
    }

    if (user.role !== requiredRole) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
