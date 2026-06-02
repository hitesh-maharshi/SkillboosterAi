import React from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    toast.info('Logged out successfully');
  };

  return (
    <div className="dashboard-container">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="dashboard-header"
      >
        <h1 className="dashboard-title">Dashboard</h1>
        <button onClick={handleLogout} className="btn-logout">
          Logout
        </button>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="user-profile-card"
      >
        <div className="avatar">
          {user?.email?.charAt(0).toUpperCase() || 'U'}
        </div>
        <div className="user-info">
          <h3>Welcome back!</h3>
          <p>{user?.email}</p>
          <span className="status-badge">
            {user?.role === 'ROLE_ADMIN' ? 'Administrator' : 'Verified User'}
          </span>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
