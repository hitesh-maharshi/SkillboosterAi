import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, KeyRound } from 'lucide-react';

const VerifyOtp = () => {
  const [otp, setOtp] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { verifyOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || 'your email';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error('OTP must be 6 digits');
      return;
    }
    
    setIsSubmitting(true);
    
    const res = await verifyOtp(otp);
    
    if (res.success) {
      toast.success('Email verified successfully! You can now log in.');
      navigate('/login');
    } else {
      toast.error(res.message);
    }
    setIsSubmitting(false);
  };

  return (
    <div className="auth-container">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-card"
      >
        <h1 className="auth-title">Verify Email</h1>
        <p className="auth-subtitle">We sent a 6-digit code to {email}</p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Verification Code</label>
            <div className="input-icon-wrapper">
              <KeyRound className="input-icon" size={20} />
              <input 
                type="text" 
                className="form-input" 
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
                maxLength="6"
                style={{ textAlign: 'center', letterSpacing: '0.5rem', fontSize: '1.5rem', paddingLeft: '3rem' }}
              />
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary" disabled={isSubmitting || otp.length < 6}>
            {isSubmitting ? <span className="loader"></span> : (
              <>
                <ShieldCheck size={20} />
                <span>Verify Account</span>
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default VerifyOtp;
