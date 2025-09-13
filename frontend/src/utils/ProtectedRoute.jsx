import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const { user, loading } = useUser();
  const accessToken = localStorage.getItem('access_token');

  // Show loading state while checking user status
  if (loading) {
    return <div className="h-screen flex items-center justify-center">Loading...</div>;
  }

  // If no token or no user, redirect to login
  if (!accessToken || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // If everything is fine, render the protected content
  return children;
};

export default ProtectedRoute;
