import React, { useState, useEffect } from 'react';
import { DatabaseProvider, useDatabase } from './context/DatabaseContext';
import Navbar from './components/common/Navbar';
import AdminProfile from './views/admin/AdminProfile';
import Dashboard from './views/admin/Dashboard';
import ItemManagement from './views/admin/ItemManagement';
import Login from './views/auth/Login';
import SignUp from './views/auth/SignUp';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error';
}

const AppContent: React.FC = () => {
  const { user, loading } = useDatabase();
  const [currentView, setCurrentView] = useState<string>('admin-dashboard');
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Toast notification helper
  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Route guard helper
  const navigateTo = (view: string) => {
    // Guard admin pages
    if ((view.startsWith('admin') || view === 'admin-dashboard' || view === 'admin-item-management') && (!user || user.role !== 'admin')) {
      showNotification('Unauthorized access. Admin privileges required.', 'error');
      setCurrentView('login');
      return;
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Check login status on load
  useEffect(() => {
    if (!loading) {
      if (!user) {
        setCurrentView('login');
      } else if (user.role !== 'admin') {
        showNotification('Unauthorized. Administrators only.', 'error');
        setCurrentView('login');
      } else if (currentView === 'login' || currentView === 'signup') {
        setCurrentView('admin-dashboard');
      }
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div style={{
        width: '100vw',
        height: '100vh',
        backgroundColor: 'var(--bg-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '16px'
      }}>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          border: '2px solid rgba(255,255,255,0.05)',
          borderTop: '2px solid var(--accent-gold)',
          animation: 'spin 1s linear infinite'
        }} />
        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
          Loading basta systems...
        </span>
      </div>
    );
  }

  const renderView = () => {
    if (currentView === 'login') {
      return <Login onNavigate={navigateTo} onShowNotification={showNotification} />;
    }
    
    if (currentView === 'signup') {
      return <SignUp onNavigate={navigateTo} onShowNotification={showNotification} />;
    }
    
    if (currentView === 'admin-profile') {
      return <AdminProfile onShowNotification={showNotification} />;
    }
    
    if (currentView === 'admin-dashboard') {
      return <Dashboard onNavigate={navigateTo} />;
    }
    
    if (currentView === 'admin-item-management') {
      return <ItemManagement onNavigate={navigateTo} onShowNotification={showNotification} />;
    }

    return <Dashboard onNavigate={navigateTo} />;
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Floating Header Navigation */}
      <Navbar 
        onOpenCart={() => {}} 
        onNavigate={navigateTo} 
        currentView={currentView}
      />

      {/* Dynamic Main Body Content */}
      <main style={{ flexGrow: 1, padding: '100px 0 40px 0' }}>
        {renderView()}
      </main>

      {/* Floating Toast Notification Stack */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div 
            key={toast.id}
            className={`toast glass-panel ${toast.type}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '16px 20px',
              minWidth: '280px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
              borderTopRightRadius: 'var(--radius-sm)',
              borderBottomRightRadius: 'var(--radius-sm)'
            }}
          >
            {toast.type === 'success' ? (
              <CheckCircle size={18} style={{ color: 'var(--success)' }} />
            ) : (
              <AlertCircle size={18} style={{ color: 'var(--danger)' }} />
            )}
            <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)' }}>
              {toast.message}
            </span>
          </div>
        ))}
      </div>

    </div>
  );
};

export const App: React.FC = () => {
  return (
    <DatabaseProvider>
      <AppContent />
    </DatabaseProvider>
  );
};

export default App;
