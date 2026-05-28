import React, { useState } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { Eye, EyeOff, LogIn } from 'lucide-react';

interface LoginProps {
  onNavigate: (view: string) => void;
  onShowNotification: (message: string, type: 'success' | 'error') => void;
}

export const Login: React.FC<LoginProps> = ({ onNavigate, onShowNotification }) => {
  const { login } = useDatabase();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const validateForm = () => {
    if (!email || !password) {
      setErrorMsg('Please fill in all fields.');
      return false;
    }
    // Simple email regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMsg('Please enter a valid email address.');
      return false;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setErrorMsg(null);
    
    try {
      const { success, error } = await login(email, password, 'admin');
      if (success) {
        onShowNotification('Admin logged in successfully!', 'success');
        onNavigate('admin-dashboard');
      } else {
        setErrorMsg(error);
        onShowNotification(error || 'Authentication failed', 'error');
      }
    } catch (err: any) {
      setErrorMsg('An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container" style={{
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      position: 'relative'
    }}>
      <div 
        className="glass-panel anim-slide-up"
        style={{
          width: '100%',
          maxWidth: '450px',
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px'
        }}
      >
        {/* Title */}
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '2.2rem', color: 'var(--accent-gold)', marginBottom: '8px' }}>
            basta admin
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Enter administrative credentials to continue.
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div style={{
            background: 'rgba(245, 108, 108, 0.1)',
            border: '1px solid rgba(245, 108, 108, 0.3)',
            borderRadius: 'var(--radius-sm)',
            padding: '12px 16px',
            color: 'var(--danger)',
            fontSize: '0.85rem'
          }}>
            {errorMsg}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="input-group">
            <label className="input-label">Admin Email Address</label>
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="e.g. admin@basta.com"
              required
            />
          </div>

          <div className="input-group" style={{ position: 'relative' }}>
            <label className="input-label">Password</label>
            <input 
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              placeholder="••••••••"
              required
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '16px',
                bottom: '12px',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                background: 'none',
                border: 'none'
              }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button 
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={{ width: '100%', marginTop: '12px', height: '48px' }}
          >
            {submitting ? 'Authenticating...' : (
              <>
                <LogIn size={18} />
                Access Console
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Need to register a new Admin?{' '}
          <button 
            onClick={() => onNavigate('signup')}
            style={{
              color: 'var(--accent-gold)',
              fontWeight: 600,
              textDecoration: 'underline',
              cursor: 'pointer',
              background: 'none',
              border: 'none',
              padding: 0
            }}
          >
            Register Admin Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
