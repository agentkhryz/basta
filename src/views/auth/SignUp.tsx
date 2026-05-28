import React, { useState, useEffect } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { Eye, EyeOff, UserPlus, ArrowLeft, Check, X } from 'lucide-react';

interface SignUpProps {
  onNavigate: (view: string) => void;
  onShowNotification: (message: string, type: 'success' | 'error') => void;
}

export const SignUp: React.FC<SignUpProps> = ({ onNavigate, onShowNotification }) => {
  const { register } = useDatabase();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [adminKey, setAdminKey] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Password Requirements State
  const [pwdMetrics, setPwdMetrics] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    special: false
  });

  useEffect(() => {
    setPwdMetrics({
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password)
    });
  }, [password]);

  const isPasswordValid = () => {
    return pwdMetrics.length && pwdMetrics.upper && pwdMetrics.lower && pwdMetrics.number && pwdMetrics.special;
  };

  const validateForm = () => {
    if (!username || !email || !password || !confirmPassword || !adminKey) {
      setErrorMsg('Please fill in all fields.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMsg('Please enter a valid email address.');
      return false;
    }
    if (!isPasswordValid()) {
      setErrorMsg('Password does not satisfy security strength requirements.');
      return false;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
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
      const { success, error } = await register(
        email, 
        password, 
        username, 
        'admin', 
        adminKey
      );

      if (success) {
        onShowNotification(`Admin account created successfully! Welcome, ${username}.`, 'success');
        onNavigate('admin-dashboard');
      } else {
        setErrorMsg(error);
        onShowNotification(error || 'Registration failed', 'error');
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
      position: 'relative',
      padding: '100px 24px 40px 24px'
    }}>
      {/* Back button */}
      <button 
        onClick={() => onNavigate('login')}
        className="btn-glass"
        style={{
          position: 'absolute',
          top: '32px',
          left: '32px',
          padding: '8px 16px',
          fontSize: '0.85rem'
        }}
      >
        <ArrowLeft size={16} />
        Back to Login
      </button>

      <div 
        className="glass-panel anim-slide-up"
        style={{
          width: '100%',
          maxWidth: '500px',
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}
      >
        {/* Title */}
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '2rem', color: 'var(--accent-gold)', marginBottom: '8px' }}>
            Register Admin
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Set up an administrative staff profile.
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

        {/* Registration Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
          
          <div className="input-group">
            <label className="input-label">Username</label>
            <input 
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input-field"
              placeholder="e.g. admin_jane"
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label">Email Address</label>
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="e.g. jane@basta.com"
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

          {/* Real-time Password Strength Feedback */}
          {password.length > 0 && (
            <div style={{
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '12px',
              marginBottom: '16px',
              fontSize: '0.8rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}>
              <span style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '2px' }}>
                Password Security Checklist:
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: pwdMetrics.length ? 'var(--success)' : 'var(--text-muted)' }}>
                {pwdMetrics.length ? <Check size={14} /> : <X size={14} />}
                At least 8 characters long
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: pwdMetrics.upper ? 'var(--success)' : 'var(--text-muted)' }}>
                {pwdMetrics.upper ? <Check size={14} /> : <X size={14} />}
                At least one uppercase letter (A-Z)
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: pwdMetrics.lower ? 'var(--success)' : 'var(--text-muted)' }}>
                {pwdMetrics.lower ? <Check size={14} /> : <X size={14} />}
                At least one lowercase letter (a-z)
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: pwdMetrics.number ? 'var(--success)' : 'var(--text-muted)' }}>
                {pwdMetrics.number ? <Check size={14} /> : <X size={14} />}
                At least one number (0-9)
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: pwdMetrics.special ? 'var(--success)' : 'var(--text-muted)' }}>
                {pwdMetrics.special ? <Check size={14} /> : <X size={14} />}
                At least one special character (@, #, $, etc.)
              </div>
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Confirm Password</label>
            <input 
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input-field"
              placeholder="••••••••"
              required
            />
          </div>

          {/* Admin Secret Key Field */}
          <div className="input-group" style={{ marginTop: '4px' }}>
            <label className="input-label" style={{ color: 'var(--accent-gold)' }}>Admin Authorization Key</label>
            <input 
              type="password"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              className="input-field"
              placeholder="Enter admin secret passcode"
              style={{ borderColor: 'var(--accent-gold)' }}
              required
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Providing the correct server passcode is required for administrative authorization.
            </span>
          </div>

          <button 
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={{ width: '100%', marginTop: '16px', height: '48px' }}
          >
            {submitting ? 'Creating Profile...' : (
              <>
                <UserPlus size={18} />
                Register Admin
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <button 
            onClick={() => onNavigate('login')}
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
            Login Here
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
