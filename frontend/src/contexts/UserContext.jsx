import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentUser, checkAdminStatus } from '../endpoints/auth';

const UserContext = createContext();

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const [userData, adminStatus] = await Promise.all([
          getCurrentUser(),
          checkAdminStatus()
        ]);
        setUser(userData);
        setIsAdmin(userData.is_staff || adminStatus);
      } catch (error) {
        console.error('Error fetching user data:', error);
        setUser(null);
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    };

    if (localStorage.getItem('access_token')) {
      fetchUserData();
    } else {
      setLoading(false);
    }
  }, []);

  const value = {
    user,
    setUser,
    isAdmin,
    setIsAdmin,
    loading
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
