import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Product, Profile, ActivityLog, CartItem } from '../types';
import databaseService from '../services/databaseService';

interface DatabaseContextType {
  user: Profile | null;
  loading: boolean;
  products: Product[];
  logs: ActivityLog[];
  cart: CartItem[];
  showSplash: boolean;
  showOnboarding: boolean;
  dismissSplash: () => void;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
  refreshProducts: (includeHidden?: boolean) => Promise<void>;
  refreshLogs: () => Promise<void>;
  login: (email: string, password: string, role?: 'user' | 'admin') => Promise<{ success: boolean; error: string | null }>;
  register: (email: string, password: string, username: string, role: 'user' | 'admin', adminKey?: string) => Promise<{ success: boolean; error: string | null }>;
  logout: () => Promise<void>;
  editProfile: (updates: Partial<Omit<Profile, 'id' | 'role' | 'created_at'>>) => Promise<{ success: boolean; error: string | null }>;
  addProduct: (product: Omit<Product, 'id' | 'is_deleted'>) => Promise<{ success: boolean; error: string | null }>;
  editProduct: (productId: string, updates: Partial<Omit<Product, 'id'>>) => Promise<{ success: boolean; error: string | null }>;
  hideProduct: (productId: string) => Promise<{ success: boolean; error: string | null }>;
  addToCart: (product: Product, color?: string, quantity?: number) => Promise<void>;
  removeFromCart: (productId: string, color?: string) => Promise<void>;
  updateCartQuantity: (productId: string, quantity: number, color?: string) => Promise<void>;
  clearCart: () => Promise<void>;
  checkout: () => Promise<{ success: boolean; message: string }>;
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined);

export const DatabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Splash & Onboarding states
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);

  // Initialize Auth session and Products list
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Fetch current active user session
        const currentUser = await databaseService.getCurrentUser();
        setUser(currentUser);

        // Fetch products
        const { products: loadedProds } = await databaseService.getProducts(currentUser?.role === 'admin');
        setProducts(loadedProds);

        // If admin, fetch activity logs
        if (currentUser?.role === 'admin') {
          const { logs: loadedLogs } = await databaseService.getActivityLogs();
          setLogs(loadedLogs);
        }

        // Onboarding Check
        const onboardingCompleted = await AsyncStorage.getItem('basta_onboarding_completed') === 'true';
        if (!onboardingCompleted) {
          setShowOnboarding(true);
        }
      } catch (err) {
        console.error('Initialization error:', err);
      } finally {
        setLoading(false);
      }
    };

    initializeApp();
  }, []);

  // Sync cart with AsyncStorage based on logged-in state
  useEffect(() => {
    const loadCart = async () => {
      const cartKey = user ? `basta_cart_${user.id}` : 'basta_cart_anonymous';
      const storedCart = await AsyncStorage.getItem(cartKey);
      setCart(storedCart ? JSON.parse(storedCart) : []);
    };
    loadCart();
  }, [user]);

  const saveCartToStorage = async (updatedCart: CartItem[]) => {
    const cartKey = user ? `basta_cart_${user.id}` : 'basta_cart_anonymous';
    await AsyncStorage.setItem(cartKey, JSON.stringify(updatedCart));
    setCart(updatedCart);
  };

  // Splash Screen control
  const dismissSplash = () => {
    setShowSplash(false);
  };

  // Onboarding control
  const completeOnboarding = async () => {
    await AsyncStorage.setItem('basta_onboarding_completed', 'true');
    setShowOnboarding(false);
  };

  const resetOnboarding = async () => {
    await AsyncStorage.removeItem('basta_onboarding_completed');
    setShowOnboarding(true);
  };

  // Product helper
  const refreshProducts = async (includeHidden = false) => {
    const { products: loaded } = await databaseService.getProducts(includeHidden);
    setProducts(loaded);
  };

  // Logs helper
  const refreshLogs = async () => {
    if (user?.role === 'admin') {
      const { logs: loaded } = await databaseService.getActivityLogs();
      setLogs(loaded);
    }
  };

  // Authentication Handlers
  const login = async (email: string, password: string, role?: 'user' | 'admin') => {
    setLoading(true);
    const { profile, error } = await databaseService.signIn(email, password, role);
    setLoading(false);

    if (error) {
      return { success: false, error };
    }

    setUser(profile);
    const { products: loaded } = await databaseService.getProducts(profile?.role === 'admin');
    setProducts(loaded);

    if (profile?.role === 'admin') {
      const { logs: loadedLogs } = await databaseService.getActivityLogs();
      setLogs(loadedLogs);
    }

    return { success: true, error: null };
  };

  const register = async (email: string, password: string, username: string, role: 'user' | 'admin', adminKey?: string) => {
    setLoading(true);
    const { error } = await databaseService.signUp(email, password, username, role, adminKey);
    setLoading(false);

    if (error) {
      return { success: false, error };
    }

    return login(email, password, role);
  };

  const logout = async () => {
    await databaseService.signOut();
    setUser(null);
    const { products: loaded } = await databaseService.getProducts(false);
    setProducts(loaded);
    setLogs([]);
  };

  const editProfile = async (updates: Partial<Omit<Profile, 'id' | 'role' | 'created_at'>>) => {
    if (!user) return { success: false, error: 'User is not logged in.' };
    
    const { profile, error } = await databaseService.updateProfile(user.id, updates);
    if (error) {
      return { success: false, error };
    }
    setUser(profile);
    return { success: true, error: null };
  };

  // Product CRUD wrappers
  const addProduct = async (product: Omit<Product, 'id' | 'is_deleted'>) => {
    if (!user || user.role !== 'admin') return { success: false, error: 'Unauthorized.' };
    
    const { error } = await databaseService.createProduct(user, product);
    if (error) return { success: false, error };

    await refreshProducts(true);
    await refreshLogs();
    return { success: true, error: null };
  };

  const editProduct = async (productId: string, updates: Partial<Omit<Product, 'id'>>) => {
    if (!user || user.role !== 'admin') return { success: false, error: 'Unauthorized.' };

    const { error } = await databaseService.updateProduct(user, productId, updates);
    if (error) return { success: false, error };

    await refreshProducts(true);
    await refreshLogs();
    return { success: true, error: null };
  };

  const hideProduct = async (productId: string) => {
    if (!user || user.role !== 'admin') return { success: false, error: 'Unauthorized.' };

    const { error } = await databaseService.deleteProduct(user, productId);
    if (error) return { success: false, error };

    await refreshProducts(true);
    await refreshLogs();
    return { success: true, error: null };
  };

  // Cart operations
  const addToCart = async (product: Product, color?: string, quantity = 1) => {
    const updatedCart = [...cart];
    const matchIdx = updatedCart.findIndex(item => 
      item.product.id === product.id && item.selectedColor === color
    );

    if (matchIdx > -1) {
      updatedCart[matchIdx].quantity += quantity;
    } else {
      updatedCart.push({ product, quantity, selectedColor: color });
    }
    
    await saveCartToStorage(updatedCart);
  };

  const removeFromCart = async (productId: string, color?: string) => {
    const updatedCart = cart.filter(item => 
      !(item.product.id === productId && item.selectedColor === color)
    );
    await saveCartToStorage(updatedCart);
  };

  const updateCartQuantity = async (productId: string, quantity: number, color?: string) => {
    if (quantity <= 0) {
      await removeFromCart(productId, color);
      return;
    }
    const updatedCart = cart.map(item => {
      if (item.product.id === productId && item.selectedColor === color) {
        return { ...item, quantity };
      }
      return item;
    });
    await saveCartToStorage(updatedCart);
  };

  const clearCart = async () => {
    await saveCartToStorage([]);
  };

  const checkout = async () => {
    if (cart.length === 0) {
      return { success: false, message: 'Cart is empty!' };
    }
    
    await new Promise(r => setTimeout(r, 1200));
    await clearCart();
    
    return { 
      success: true, 
      message: 'Purchase completed successfully! Thank you for ordering from basta.' 
    };
  };

  return (
    <DatabaseContext.Provider value={{
      user,
      loading,
      products,
      logs,
      cart,
      showSplash,
      showOnboarding,
      dismissSplash,
      completeOnboarding,
      resetOnboarding,
      refreshProducts,
      refreshLogs,
      login,
      register,
      logout,
      editProfile,
      addProduct,
      editProduct,
      hideProduct,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      checkout
    }}>
      {children}
    </DatabaseContext.Provider>
  );
};

export const useDatabase = () => {
  const context = useContext(DatabaseContext);
  if (context === undefined) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return context;
};
