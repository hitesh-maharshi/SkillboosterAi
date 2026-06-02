import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Trash2, 
  Edit3, 
  UserCheck, 
  UserX, 
  Shield, 
  Search, 
  Loader2, 
  X, 
  Check, 
  AlertTriangle 
} from 'lucide-react';
import './AdminPortal.css';

const AdminPortal = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    email: '',
    role: '',
    enabled: true,
    password: ''
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/admin/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (user) => {
    setSelectedUser(user);
    setEditFormData({
      email: user.email,
      role: user.role,
      enabled: user.enabled,
      password: '' // Keep empty unless updating
    });
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (user) => {
    setSelectedUser(user);
    setIsDeleteModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    
    try {
      const payload = {
        email: editFormData.email,
        role: editFormData.role,
        enabled: editFormData.enabled
      };
      if (editFormData.password.trim() !== '') {
        payload.password = editFormData.password;
      }
      
      const response = await axios.put(`/admin/users/${selectedUser.id}`, payload);
      
      // Update local state
      setUsers(users.map(u => u.id === selectedUser.id ? response.data : u));
      setIsEditModalOpen(false);
      setSelectedUser(null);
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Failed to update user. Make sure you have admin rights.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedUser) return;
    
    try {
      await axios.delete(`/admin/users/${selectedUser.id}`);
      setUsers(users.filter(u => u.id !== selectedUser.id));
      setIsDeleteModalOpen(false);
      setSelectedUser(null);
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user. Make sure you have admin rights.');
    }
  };

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="admin-portal-container">
      <div className="admin-header">
        <div className="title-section">
          <Users className="header-icon" size={32} />
          <div>
            <h1>Admin Control Panel</h1>
            <p>Manage system users, adjust roles, and verify accounts.</p>
          </div>
        </div>
        
        <div className="search-bar-wrapper">
          <input 
            type="text" 
            placeholder="Search users by email or role..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search size={18} className="search-icon" />
        </div>
      </div>

      <div className="users-table-card glass-panel">
        {loading ? (
          <div className="table-loader">
            <Loader2 className="animate-spin" size={40} />
            <p>Loading accounts database...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="no-users-state">
            <Users size={48} opacity={0.5} />
            <p>No user accounts found matching your query.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user, idx) => (
                  <motion.tr 
                    key={user.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                  >
                    <td><span className="user-id">#{user.id}</span></td>
                    <td className="user-email">{user.email}</td>
                    <td>
                      <span className={`role-badge ${user.role === 'ROLE_ADMIN' ? 'admin' : 'user'}`}>
                        <Shield size={14} />
                        {user.role.replace('ROLE_', '')}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${user.enabled ? 'active' : 'inactive'}`}>
                        {user.enabled ? (
                          <><UserCheck size={14} /> Active</>
                        ) : (
                          <><UserX size={14} /> Disabled</>
                        )}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="actions-cell">
                        <button className="action-btn edit" onClick={() => handleEditClick(user)} title="Edit User">
                          <Edit3 size={16} />
                        </button>
                        <button className="action-btn delete" onClick={() => handleDeleteClick(user)} title="Delete User">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* EDIT USER MODAL */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="modal-backdrop" onClick={() => setIsEditModalOpen(false)}>
            <motion.div 
              className="modal-content glass-panel"
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2>Edit Account Details</h2>
                <button type="button" className="close-btn" onClick={() => setIsEditModalOpen(false)}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="modal-form">
                <div className="form-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    value={editFormData.email} 
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>System Role</label>
                  <select 
                    value={editFormData.role}
                    onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                  >
                    <option value="ROLE_USER">USER</option>
                    <option value="ROLE_ADMIN">ADMIN</option>
                  </select>
                </div>

                <div className="form-group checkbox-group">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox" 
                      checked={editFormData.enabled}
                      onChange={(e) => setEditFormData({ ...editFormData, enabled: e.target.checked })}
                    />
                    <span>Account Enabled (allows user log in)</span>
                  </label>
                </div>

                <div className="form-group">
                  <label>Update Password (leave blank to keep current)</label>
                  <input 
                    type="password" 
                    placeholder="Enter new password..."
                    value={editFormData.password}
                    onChange={(e) => setEditFormData({ ...editFormData, password: e.target.value })}
                  />
                </div>

                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setIsEditModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary"><Check size={18} /> Save Changes</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CONFIRM DELETE MODAL */}
      <AnimatePresence>
        {isDeleteModalOpen && (
          <div className="modal-backdrop" onClick={() => setIsDeleteModalOpen(false)}>
            <motion.div 
              className="modal-content glass-panel delete-modal"
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="alert-icon-wrapper">
                <AlertTriangle size={40} color="var(--error)" />
              </div>
              
              <h2>Delete User Account</h2>
              <p>Are you sure you want to permanently delete <strong>{selectedUser?.email}</strong>? This action is irreversible and will delete all user data.</p>
              
              <div className="modal-actions center">
                <button type="button" className="btn btn-secondary" onClick={() => setIsDeleteModalOpen(false)}>Cancel</button>
                <button type="button" className="btn btn-delete" onClick={handleDeleteConfirm}><Trash2 size={16} /> Delete Account</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminPortal;
