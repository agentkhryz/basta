import React, { useEffect } from 'react';
import { useDatabase } from '../../context/DatabaseContext';
import { Shield, Box, Activity, Clock } from 'lucide-react';

interface DashboardProps {
  onNavigate: (view: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { user, products, logs, refreshLogs, refreshProducts } = useDatabase();

  useEffect(() => {
    refreshLogs();
    refreshProducts(true);
  }, []);

  if (!user || user.role !== 'admin') {
    return (
      <div className="page-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Access denied. Administrators only.</p>
      </div>
    );
  }

  // Calculate metrics
  const totalItemsCount = products.length;
  const activeItemsCount = products.filter(p => !p.is_deleted).length;
  const hiddenItemsCount = products.filter(p => p.is_deleted).length;
  const actionsCount = logs.length;

  return (
    <div className="page-container anim-fade-in" style={{ paddingBottom: '80px' }}>
      <div className="content-width">
        
        {/* Header Console */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '40px',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-gold)', marginBottom: '4px' }}>
              <Shield size={16} />
              <span style={{ fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Admin Operations
              </span>
            </div>
            <h1 style={{ fontSize: '2.5rem', fontFamily: 'var(--font-heading)' }}>
              Management Console
            </h1>
          </div>

          <button 
            onClick={() => onNavigate('admin-item-management')}
            className="btn btn-primary"
          >
            Manage Product Catalog
          </button>
        </div>

        {/* Dashboard Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '24px',
          marginBottom: '40px'
        }}>
          {/* Card 1: Total items */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--accent-gold-light)',
              color: 'var(--accent-gold)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Box size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Total Catalog
              </span>
              <h2 style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                {totalItemsCount}
              </h2>
            </div>
          </div>

          {/* Card 2: Active items */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(103, 194, 58, 0.15)',
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Box size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Active Display
              </span>
              <h2 style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                {activeItemsCount}
              </h2>
            </div>
          </div>

          {/* Card 3: Hidden items */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(245, 108, 108, 0.15)',
              color: 'var(--danger)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Box size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Archived/Hidden
              </span>
              <h2 style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                {hiddenItemsCount}
              </h2>
            </div>
          </div>

          {/* Card 4: Total Actions */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(230, 162, 60, 0.15)',
              color: 'var(--warning)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Activity size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Audit Actions
              </span>
              <h2 style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                {actionsCount}
              </h2>
            </div>
          </div>
        </div>

        {/* Audit Log Panel */}
        <div className="glass-panel" style={{ padding: '32px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '24px',
            borderBottom: '1px solid var(--glass-border)',
            paddingBottom: '16px'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={18} className="text-gold" />
              Administrative Activity Logs
            </h3>
            <button 
              onClick={refreshLogs}
              className="btn-text"
              style={{ fontSize: '0.8rem' }}
            >
              Refresh Logs
            </button>
          </div>

          {/* Logs List */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            maxHeight: '400px',
            overflowY: 'auto',
            paddingRight: '6px'
          }}>
            {logs.length > 0 ? (
              logs.map((log) => (
                <div 
                  key={log.id}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255,255,255,0.01)',
                    border: '1px solid var(--glass-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      background: 'var(--accent-gold-light)', 
                      color: 'var(--accent-gold)', 
                      padding: '2px 8px', 
                      borderRadius: '4px',
                      fontWeight: 600
                    }}>
                      {log.action}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {log.created_at ? new Date(log.created_at).toLocaleString() : 'Just now'}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
                    {log.details}
                  </p>

                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Triggered by Admin: <strong>{log.admin_username}</strong>
                  </span>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '40px 0' }}>
                No administrative actions logged yet.
              </p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
