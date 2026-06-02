import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

// Configure axios globally
axios.defaults.baseURL = 'http://localhost:8083/auth';
axios.defaults.withCredentials = true;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const response = await axios.get('/profile');
      setUser(response.data);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      await axios.post('/login', { email, password });
      await checkAuth();
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data || 'Login failed',
        status: error.response?.status
      };
    }
  };

  const signup = async (email, password) => {
    try {
      const response = await axios.post('/signup', { email, password });
      return { success: true, message: response.data };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data || 'Signup failed'
      };
    }
  };

  const verifyOtp = async (otp) => {
    try {
      const response = await axios.post('/varifyEmail', { otp });
      return { success: true, message: response.data };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data || 'Verification failed'
      };
    }
  };

  const logout = async () => {
    try {
      await axios.post('/logout');
      setUser(null);
      navigate('/login');
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, verifyOtp, logout, checkAuth }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
