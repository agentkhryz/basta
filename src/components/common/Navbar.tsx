import React from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { LayoutDashboard, User, LogOut } from 'lucide-react';

interface NavbarProps {
  onOpenCart: () => void;
  onNavigate: (view: string) => void;
  currentView: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentView }) => {
  const { user, logout } = useDatabase();

  const handleLogout = async () => {
    await logout();
    onNavigate('login');
  };

  return (
    <nav className="glass-panel" style={{
      position: 'fixed',
      top: '16px',
      left: '50%',
      transform: 'translateX(-50%)',
      width: 'calc(100% - 32px)',
      maxWidth: '1200px',
      height: '64px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      zIndex: 100,
      borderRadius: 'var(--radius-md)'
    }}>
      {/* Brand Logo */}
      <div 
        onClick={() => user?.role === 'admin' ? onNavigate('admin-dashboard') : onNavigate('login')} 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px', 
          cursor: 'pointer' 
        }}
      >
        <span style={{
          fontFamily: 'var(--font-heading)',
          fontWeight: 700,
          fontSize: '1.5rem',
          letterSpacing: '0.05em',
          color: 'var(--accent-gold)'
        }}>
          basta
        </span>
        <span style={{
          fontSize: '0.65rem',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          background: 'rgba(255,255,255,0.06)',
          padding: '2px 6px',
          borderRadius: '4px',
          color: 'var(--text-secondary)'
        }}>
          furniture admin
        </span>
      </div>

      {/* Navigation Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        {user && user.role === 'admin' && (
          <button 
            onClick={() => onNavigate('admin-dashboard')}
            className={`btn-text ${currentView === 'admin-dashboard' || currentView === 'admin-item-management' ? 'active' : ''}`}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px',
              color: (currentView === 'admin-dashboard' || currentView === 'admin-item-management') ? 'var(--accent-gold)' : 'var(--text-secondary)'
            }}
          >
            <LayoutDashboard size={18} />
            <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Admin Console</span>
          </button>
        )}
      </div>

      {/* User Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div 
              onClick={() => onNavigate('admin-profile')}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--glass-border)'
              }}
            >
              <img 
                src={user.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'} 
                alt={user.username}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  objectFit: 'cover'
                }}
              />
              <span style={{ 
                fontSize: '0.85rem', 
                fontWeight: 500,
                color: 'var(--text-primary)',
                maxWidth: '90px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {user.username}
              </span>
            </div>
            
            <button 
              onClick={handleLogout} 
              className="btn-glass"
              title="Logout"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <LogOut size={18} />
            </button>
          </div>
        ) : (
          <button 
            onClick={() => onNavigate('login')}
            className="btn btn-primary"
            style={{
              padding: '8px 16px',
              fontSize: '0.8rem'
            }}
          >
            <User size={16} />
            Admin Login
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
