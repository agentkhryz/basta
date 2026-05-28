import React, { useState } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { DatabaseProvider, useDatabase } from './context/DatabaseContext';
import Splash from './views/Splash';
import Onboarding from './views/Onboarding';
import Header from './components/common/Header';
import Home from './views/user/Home';
import ProductDetail from './views/user/ProductDetail';
import RoomVisualizer from './views/user/RoomVisualizer';
import UserProfile from './views/user/UserProfile';
import Login from './views/auth/Login';
import SignUp from './views/auth/SignUp';
import CartScreen from './views/user/CartScreen';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error';
}

const AppContent: React.FC = () => {
  const { user, loading, showSplash, showOnboarding } = useDatabase();
  const [currentView, setCurrentView] = useState<string>('home');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const navigateTo = (view: string) => {
    if (view === 'user-profile' && !user) {
      setCurrentView('login');
      return;
    }
    setCurrentView(view);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#C5A880" />
        <Text style={styles.loadingText}>Loading basta systems...</Text>
      </View>
    );
  }

  if (showSplash) {
    return <Splash />;
  }

  if (showOnboarding) {
    return <Onboarding />;
  }

  const renderView = () => {
    if (currentView === 'home') {
      return <Home onNavigate={navigateTo} onShowNotification={showNotification} />;
    }
    
    if (currentView.startsWith('product-')) {
      const productId = currentView.replace('product-', '');
      return (
        <ProductDetail 
          productId={productId} 
          onNavigate={navigateTo} 
          onOpenCart={() => setIsCartOpen(true)}
          onShowNotification={showNotification}
        />
      );
    }
    
    if (currentView === 'visualizer') {
      return <RoomVisualizer onShowNotification={showNotification} />;
    }
    
    if (currentView === 'login') {
      return <Login onNavigate={navigateTo} onShowNotification={showNotification} />;
    }
    
    if (currentView === 'signup') {
      return <SignUp onNavigate={navigateTo} onShowNotification={showNotification} />;
    }
    
    if (currentView === 'user-profile') {
      return <UserProfile onNavigate={navigateTo} onShowNotification={showNotification} />;
    }

    return <Home onNavigate={navigateTo} onShowNotification={showNotification} />;
  };

  const showHeader = currentView !== 'login' && currentView !== 'signup';

  return (
    <SafeAreaView style={styles.mainContainer} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />
      
      {showHeader && (
        <Header 
          onNavigate={navigateTo} 
          onOpenCart={() => setIsCartOpen(true)} 
          currentView={currentView}
        />
      )}

      <View style={styles.viewContent}>
        {renderView()}
      </View>

      {/* Cart Screen Overlay */}
      {isCartOpen && (
        <CartScreen 
          onClose={() => setIsCartOpen(false)}
          onNavigate={navigateTo}
          onShowNotification={showNotification}
        />
      )}

      {/* Toast Notification Stack */}
      <View style={styles.toastContainer} pointerEvents="none">
        {toasts.map((toast) => (
          <View 
            key={toast.id}
            style={[
              styles.toast, 
              toast.type === 'error' ? styles.toastError : styles.toastSuccess
            ]}
          >
            <Text style={styles.toastText}>{toast.message}</Text>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <DatabaseProvider>
        <AppContent />
      </DatabaseProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 13,
    color: '#A0A0A0',
    letterSpacing: 1,
  },
  mainContainer: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  viewContent: {
    flex: 1,
  },
  toastContainer: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
    gap: 8,
    zIndex: 9999,
  },
  toast: {
    backgroundColor: 'rgba(21, 20, 20, 0.95)',
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  toastSuccess: {
    borderColor: 'rgba(103, 194, 58, 0.3)',
  },
  toastError: {
    borderColor: 'rgba(245, 108, 108, 0.3)',
  },
  toastText: {
    color: '#F5F5F0',
    fontSize: 13,
    fontWeight: '500',
  },
});
