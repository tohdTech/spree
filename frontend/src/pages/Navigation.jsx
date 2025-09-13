import React from 'react';
import { useLocation } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import UserNavigation from '../components/UserNavigation';

const Navigation = () => {
  const { isAdmin, loading } = useUser();
  const location = useLocation();
  
  // Hide navigation on login, signup, and admin pages
  const hiddenPaths = ['/login', '/signup', '/admin'];
  if (hiddenPaths.some(path => location.pathname.startsWith(path)) || loading) {
    return null;
  }

  // Only show UserNavigation for non-admin pages
  return !isAdmin && <UserNavigation />;
};

export default Navigation;
