import React, { useState } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { User, Phone, MapPin, Save, RefreshCw } from 'lucide-react';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80'
];

interface UserProfileProps {
  onShowNotification: (message: string, type: 'success' | 'error') => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ onShowNotification }) => {
  const { user, editProfile } = useDatabase();
  const [username, setUsername] = useState(user?.username || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [address, setAddress] = useState(user?.address || '');
  const [submitting, setSubmitting] = useState(false);
  const [showCustomAvatarInput, setShowCustomAvatarInput] = useState(false);

  if (!user) {
    return (
      <div className="page-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Please log in to view your profile.</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      onShowNotification('Username cannot be empty!', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const { success, error } = await editProfile({
        username,
        avatar_url: avatarUrl,
        mobile,
        address
      });

      if (success) {
        onShowNotification('Profile updated successfully!', 'success');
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
        <div className="glass-panel" style={{ padding: '40px' }}>
          
          <h2 style={{ 
            fontFamily: 'var(--font-heading)', 
            fontSize: '2rem', 
            color: 'var(--accent-gold)', 
            marginBottom: '32px',
            textAlign: 'center'
          }}>
            Account Settings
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
                src={avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'} 
                alt="Avatar Preview" 
                style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid var(--accent-gold)',
                  boxShadow: '0 0 20px rgba(197, 168, 128, 0.2)'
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

            {/* Username field (Editable for Users) */}
            <div className="input-group">
              <label className="input-label">Username</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: '40px' }}
                  placeholder="Your username"
                  required
                />
                <User size={18} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            {/* Mobile number field (Editable for Users) */}
            <div className="input-group">
              <label className="input-label">Mobile Number</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: '40px' }}
                  placeholder="+63 912 345 6789"
                />
                <Phone size={18} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            {/* Address field (Editable for Users) */}
            <div className="input-group">
              <label className="input-label">Delivery Address</label>
              <div style={{ position: 'relative' }}>
                <textarea 
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: '40px', minHeight: '90px', resize: 'vertical' }}
                  placeholder="Room No, Building Name, Street Name, City, Country"
                />
                <MapPin size={18} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={submitting}
              style={{ width: '100%', height: '48px', marginTop: '12px' }}
            >
              <Save size={18} />
              {submitting ? 'Saving Changes...' : 'Save Settings'}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
