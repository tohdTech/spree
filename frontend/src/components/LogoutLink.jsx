import React from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../endpoints/auth';

const LogoutLink = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      // Clear tokens from localStorage
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      navigate('/login'); // Redirect to login page
    } catch (error) {
      console.error('Logout failed:', error);
      // Still clear tokens and redirect on error
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      navigate('/login');
    }
  };

  return (
    <button
      onClick={handleLogout}
      className="text-red-500 hover:underline focus:outline-none"
    >
      Logout
    </button>
  );
};

export default LogoutLink;
