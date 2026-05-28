import React, { useState } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { Shield, Lock, Save, RefreshCw } from 'lucide-react';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80'
];

interface AdminProfileProps {
  onShowNotification: (message: string, type: 'success' | 'error') => void;
}

export const AdminProfile: React.FC<AdminProfileProps> = ({ onShowNotification }) => {
  const { user, editProfile } = useDatabase();
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [submitting, setSubmitting] = useState(false);
  const [showCustomAvatarInput, setShowCustomAvatarInput] = useState(false);

  if (!user || user.role !== 'admin') {
    return (
      <div className="page-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Access denied. Administrators only.</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setSubmitting(true);
    try {
      // Admin cannot edit username, so we only send avatar_url updates
      const { success, error } = await editProfile({
        avatar_url: avatarUrl
      });

      if (success) {
        onShowNotification('Admin profile image updated successfully!', 'success');
      } else {
        onShowNotification(error || 'Failed to update profile', 'error');
      }
    } catch {
      onShowNotification('An unexpected error occurred.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container anim-fade-in">
      <div className="content-width" style={{ maxWidth: '600px', padding: '40px 24px' }}>
        <div className="glass-panel" style={{ padding: '40px', borderTop: '4px solid var(--accent-gold)' }}>
          
          {/* Badge */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'var(--accent-gold-light)',
              color: 'var(--accent-gold)',
              padding: '6px 16px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.8rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              <Shield size={14} />
              System Administrator
            </div>
          </div>

          <h2 style={{ 
            fontFamily: 'var(--font-heading)', 
            fontSize: '2rem', 
            color: 'var(--text-primary)', 
            marginBottom: '32px',
            textAlign: 'center'
          }}>
            Admin Profile Settings
          </h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Avatar Section */}
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              gap: '16px',
              marginBottom: '12px' 
            }}>
              <img 
                src={avatarUrl || 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80'} 
                alt="Admin Avatar Preview" 
                style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid var(--accent-gold)',
                  boxShadow: '0 0 25px rgba(197, 168, 128, 0.3)'
                }}
              />

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                {AVATAR_PRESETS.map((preset, idx) => (
                  <img
                    key={idx}
                    src={preset}
                    alt={`Preset ${idx + 1}`}
                    onClick={() => setAvatarUrl(preset)}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      cursor: 'pointer',
                      border: avatarUrl === preset ? '2px solid var(--accent-gold)' : '2px solid transparent',
                      opacity: avatarUrl === preset ? 1 : 0.7,
                      transition: 'all 0.2s'
                    }}
                  />
                ))}
              </div>

              <button 
                type="button"
                className="btn-text"
                onClick={() => setShowCustomAvatarInput(!showCustomAvatarInput)}
                style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <RefreshCw size={14} />
                {showCustomAvatarInput ? 'Hide Custom URL Input' : 'Use Custom Avatar URL'}
              </button>

              {showCustomAvatarInput && (
                <div className="input-group" style={{ width: '100%' }}>
                  <label className="input-label">Avatar Image URL</label>
                  <input 
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="input-field"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              )}
            </div>

            <hr style={{ border: 'none', borderBottom: '1px solid var(--glass-border)' }} />

            {/* Username Field (LOCKED FOR ADMINS) */}
            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="input-label">Username</label>
                <span style={{ 
                  fontSize: '0.75rem', 
                  color: 'var(--accent-rose)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '4px',
                  fontWeight: 500 
                }}>
                  <Lock size={12} />
                  Non-Editable Field
                </span>
              </div>
              
              <div style={{ position: 'relative' }}>
                <input 
                  type="text"
                  value={user.username}
                  className="input-field"
                  disabled
                  style={{ 
                    paddingLeft: '40px',
                    cursor: 'not-allowed',
                    opacity: 0.6,
                    borderStyle: 'dashed'
                  }}
                />
                <Lock size={18} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            {/* Role Display */}
            <div className="input-group">
              <label className="input-label">Security Role</label>
              <input 
                type="text"
                value="Admin (Full Access)"
                className="input-field"
                disabled
                style={{ 
                  cursor: 'not-allowed',
                  opacity: 0.6,
                  borderStyle: 'dashed'
                }}
              />
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={submitting}
              style={{ width: '100%', height: '48px', marginTop: '12px' }}
            >
              <Save size={18} />
              {submitting ? 'Updating Image...' : 'Save Avatar'}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
