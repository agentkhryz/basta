import { supabase } from './supabaseClient';
import type { Product, Profile, ActivityLog } from '../types';

// Native SHA-256 helper for client-side password hashing in Local Mock Mode
async function hashPassword(password: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Admin Secret Key for registering new admins in mock/supabase mode
export const ADMIN_SECRET_KEY = 'BASTA_ADMIN_2026';

// Seed Products Data
const INITIAL_PRODUCTS: Omit<Product, 'id' | 'is_deleted'>[] = [
  {
    name: 'Modern Bouclé Accent Chair',
    price: 349.99,
    description: 'Plush bouclé upholstery meets a modern sculptural silhouette. This accent chair offers both comfort and a striking design statement for any contemporary living room.',
    image_url: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=600&q=80',
    category: 'Chairs',
    colors: ['#F5F5F0', '#D2B48C', '#708090'] // Cream, Tan, Slate
  },
  {
    name: 'Velvet Minimalist Sofa',
    price: 1299.99,
    description: 'Upholstered in rich premium velvet, this low-profile sofa features deep seating, clean structural lines, and tapered wooden legs. Perfect for relaxing in high style.',
    image_url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80',
    category: 'Sofas',
    colors: ['#2E4F4F', '#0F2C59', '#4A3F35'] // Forest Green, Navy, Charcoal
  },
  {
    name: 'Solid Oak Dining Table',
    price: 899.99,
    description: 'Crafted from sustainable European white oak, this dining table showcases natural grain patterns and a robust joinery system designed to host family dinners for generations.',
    image_url: 'https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=600&q=80',
    category: 'Tables',
    colors: ['#D4A373', '#A98467', '#4A3728'] // Natural, Walnut, Dark Oak
  },
  {
    name: 'Walnut Canopy Bed Frame',
    price: 1499.99,
    description: 'A striking structural frame crafted from solid American walnut. The clean geometric canopy design adds architectural height while maintaining an open, airy feel.',
    image_url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=600&q=80',
    category: 'Beds',
    colors: ['#5C4033', '#2F1B12'] // Classic Walnut, Espresso
  },
  {
    name: 'Mid-Century Credenza Sideboard',
    price: 749.99,
    description: 'Elegant storage solution featuring sliding tambour doors, adjustable shelving, and hand-turned legs. Built from warm cherry veneer with brass hardware accents.',
    image_url: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=600&q=80',
    category: 'Storage',
    colors: ['#B87333', '#3D2314'] // Warm Cherry, Dark Walnut
  },
  {
    name: 'Abstract Stoneware Vase Set',
    price: 129.99,
    description: 'Hand-thrown stoneware ceramic vases with a heavily textured travertine finish. Beautiful as standalone structural objects or styled with dried botanicals.',
    image_url: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=600&q=80',
    category: 'Decor',
    colors: ['#EAD8C0', '#E1C7A5'] // Sand, Alabaster
  }
];

class DatabaseService {
  private isSupabaseEnabled(): boolean {
    return supabase !== null;
  }

  // ===================================================================
  // LOCAL MOCK STORAGE HELPERS
  // ===================================================================
  private getLocalProfiles(): any[] {
    const data = localStorage.getItem('basta_profiles');
    return data ? JSON.parse(data) : [];
  }

  private setLocalProfiles(profiles: any[]) {
    localStorage.setItem('basta_profiles', JSON.stringify(profiles));
  }

  private getLocalProducts(): Product[] {
    const data = localStorage.getItem('basta_products');
    if (!data) {
      // Seed products if not exists
      const seeded: Product[] = INITIAL_PRODUCTS.map((p, idx) => ({
        ...p,
        id: `prod_${idx + 1}`,
        is_deleted: false,
        created_at: new Date().toISOString()
      }));
      localStorage.setItem('basta_products', JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(data);
  }

  private setLocalProducts(products: Product[]) {
    localStorage.setItem('basta_products', JSON.stringify(products));
  }

  private getLocalLogs(): ActivityLog[] {
    const data = localStorage.getItem('basta_logs');
    return data ? JSON.parse(data) : [];
  }

  private setLocalLogs(logs: ActivityLog[]) {
    localStorage.setItem('basta_logs', JSON.stringify(logs));
  }

  private getLocalSession(): { profile: Profile; userId: string } | null {
    const data = localStorage.getItem('basta_session');
    return data ? JSON.parse(data) : null;
  }

  private setLocalSession(session: { profile: Profile; userId: string } | null) {
    if (session) {
      localStorage.setItem('basta_session', JSON.stringify(session));
    } else {
      localStorage.removeItem('basta_session');
    }
  }

  // ===================================================================
  // AUTHENTICATION OPERATIONS
  // ===================================================================
  async signUp(email: string, password: string, username: string, role: 'user' | 'admin', adminKey?: string): Promise<{ data: any; error: string | null }> {
    // 1. Validation checks
    if (role === 'admin' && adminKey !== ADMIN_SECRET_KEY) {
      return { data: null, error: 'Invalid admin registration key!' };
    }

    if (this.isSupabaseEnabled()) {
      try {
        const { data, error } = await supabase!.auth.signUp({
          email,
          password,
          options: {
            data: {
              username,
              role
            }
          }
        });
        if (error) throw error;
        
        // Wait a short moment for the PostgreSQL handle_new_user trigger to execute
        await new Promise(r => setTimeout(r, 800));

        return { data, error: null };
      } catch (err: any) {
        return { data: null, error: err.message || 'Error creating Supabase user' };
      }
    } else {
      // Local DB mode
      const profiles = this.getLocalProfiles();
      const existing = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        return { data: null, error: 'User with this email already exists!' };
      }
      
      const existingUsername = profiles.find(p => p.username.toLowerCase() === username.toLowerCase());
      if (existingUsername) {
        return { data: null, error: 'Username is already taken!' };
      }

      const id = `user_${Math.random().toString(36).substr(2, 9)}`;
      const hashedPassword = await hashPassword(password);
      
      const newProfile = {
        id,
        email,
        password: hashedPassword,
        username,
        avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
        role,
        address: '',
        mobile: '',
        created_at: new Date().toISOString()
      };

      profiles.push(newProfile);
      this.setLocalProfiles(profiles);
      return { data: { user: { id, email } }, error: null };
    }
  }

  async signIn(email: string, password: string, requiredRole?: 'user' | 'admin'): Promise<{ profile: Profile | null; error: string | null }> {
    if (this.isSupabaseEnabled()) {
      try {
        const { data, error } = await supabase!.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (!data.user) throw new Error('User not found');

        // Fetch User Profile Role
        const { data: profile, error: profErr } = await supabase!
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        if (profErr) {
          throw new Error('Could not find user profile in DB. Make sure schema.sql has run on your Supabase dashboard.');
        }

        if (requiredRole && profile.role !== requiredRole) {
          await supabase!.auth.signOut();
          return { profile: null, error: `Unauthorized. This area is restricted to ${requiredRole}s.` };
        }

        return { profile, error: null };
      } catch (err: any) {
        return { profile: null, error: err.message || 'Authentication failed' };
      }
    } else {
      // Local DB mode
      const profiles = this.getLocalProfiles();
      const user = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
      if (!user) {
        return { profile: null, error: 'Invalid email or password.' };
      }

      const inputHash = await hashPassword(password);
      if (user.password !== inputHash) {
        return { profile: null, error: 'Invalid email or password.' };
      }

      if (requiredRole && user.role !== requiredRole) {
        return { profile: null, error: `Unauthorized. This area is restricted to ${requiredRole}s.` };
      }

      const activeProfile: Profile = {
        id: user.id,
        username: user.username,
        avatar_url: user.avatar_url,
        address: user.address,
        mobile: user.mobile,
        role: user.role,
        created_at: user.created_at
      };

      this.setLocalSession({ profile: activeProfile, userId: user.id });
      return { profile: activeProfile, error: null };
    }
  }

  async getCurrentUser(): Promise<Profile | null> {
    if (this.isSupabaseEnabled()) {
      try {
        const { data: { user } } = await supabase!.auth.getUser();
        if (!user) return null;

        const { data: profile } = await supabase!
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        return profile;
      } catch {
        return null;
      }
    } else {
      const session = this.getLocalSession();
      return session ? session.profile : null;
    }
  }

  async signOut(): Promise<void> {
    if (this.isSupabaseEnabled()) {
      await supabase!.auth.signOut();
    } else {
      this.setLocalSession(null);
    }
  }

  // ===================================================================
  // PROFILE OPERATIONS
  // ===================================================================
  async updateProfile(userId: string, updates: Partial<Omit<Profile, 'id' | 'role' | 'created_at'>>): Promise<{ profile: Profile | null; error: string | null }> {
    if (this.isSupabaseEnabled()) {
      try {
        const { data, error } = await supabase!
          .from('profiles')
          .update(updates)
          .eq('id', userId)
          .select()
          .single();

        if (error) throw error;
        return { profile: data, error: null };
      } catch (err: any) {
        return { profile: null, error: err.message || 'Error updating profile' };
      }
    } else {
      const profiles = this.getLocalProfiles();
      const idx = profiles.findIndex(p => p.id === userId);
      if (idx === -1) return { profile: null, error: 'Profile not found' };

      // Ensure username is not edited if the user is admin
      if (profiles[idx].role === 'admin' && updates.username !== undefined && updates.username !== profiles[idx].username) {
        return { profile: null, error: "Administrators cannot edit their username." };
      }

      profiles[idx] = { ...profiles[idx], ...updates };
      this.setLocalProfiles(profiles);

      const updatedProfile: Profile = {
        id: profiles[idx].id,
        username: profiles[idx].username,
        avatar_url: profiles[idx].avatar_url,
        address: profiles[idx].address,
        mobile: profiles[idx].mobile,
        role: profiles[idx].role,
        created_at: profiles[idx].created_at
      };

      // Sync active session if this is the logged-in user
      const session = this.getLocalSession();
      if (session && session.userId === userId) {
        this.setLocalSession({ profile: updatedProfile, userId });
      }

      return { profile: updatedProfile, error: null };
    }
  }

  // ===================================================================
  // PRODUCT CRUD OPERATIONS (REAL-TIME UPDATES VIA CLIENT RELOADS)
  // ===================================================================
  async getProducts(includeHidden = false): Promise<{ products: Product[]; error: string | null }> {
    if (this.isSupabaseEnabled()) {
      try {
        let query = supabase!.from('products').select('*');
        if (!includeHidden) {
          query = query.eq('is_deleted', false);
        }
        
        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        
        // Auto-seed in Supabase if empty (helps developer/user visualize storefront instantly)
        if ((!data || data.length === 0) && !includeHidden) {
          console.log('Supabase products table is empty. Auto-seeding...');
          const seeded: Product[] = [];
          for (const item of INITIAL_PRODUCTS) {
            const { data: inserted, error: insertErr } = await supabase!
              .from('products')
              .insert(item)
              .select()
              .single();
            if (!insertErr && inserted) seeded.push(inserted);
          }
          return { products: seeded, error: null };
        }

        return { products: data || [], error: null };
      } catch (err: any) {
        // Fallback to local storage if tables do not exist (e.g. error code 42P01 in pg)
        if (err.code === '42P01') {
          console.warn('Products table not created in Supabase yet. Using local storage instead.');
          return { products: this.getLocalProducts().filter(p => includeHidden || !p.is_deleted), error: null };
        }
        return { products: [], error: err.message || 'Error fetching products' };
      }
    } else {
      let prods = this.getLocalProducts();
      if (!includeHidden) {
        prods = prods.filter(p => !p.is_deleted);
      }
      return { products: prods, error: null };
    }
  }

  async createProduct(adminProfile: Profile, product: Omit<Product, 'id' | 'is_deleted'>): Promise<{ product: Product | null; error: string | null }> {
    if (this.isSupabaseEnabled()) {
      try {
        const { data, error } = await supabase!
          .from('products')
          .insert({ ...product, is_deleted: false })
          .select()
          .single();

        if (error) throw error;

        // Log admin activity
        await this.addActivityLog(adminProfile, 'CREATE_PRODUCT', `Added new furniture item: "${product.name}" for $${product.price}`);

        return { product: data, error: null };
      } catch (err: any) {
        return { product: null, error: err.message || 'Error creating product' };
      }
    } else {
      const products = this.getLocalProducts();
      const newProduct: Product = {
        ...product,
        id: `prod_${Math.random().toString(36).substr(2, 9)}`,
        is_deleted: false,
        created_at: new Date().toISOString()
      };
      products.unshift(newProduct);
      this.setLocalProducts(products);

      // Log admin activity
      await this.addActivityLog(adminProfile, 'CREATE_PRODUCT', `Added new furniture item: "${product.name}" for $${product.price}`);

      return { product: newProduct, error: null };
    }
  }

  async updateProduct(adminProfile: Profile, productId: string, updates: Partial<Omit<Product, 'id'>>): Promise<{ product: Product | null; error: string | null }> {
    if (this.isSupabaseEnabled()) {
      try {
        const { data, error } = await supabase!
          .from('products')
          .update(updates)
          .eq('id', productId)
          .select()
          .single();

        if (error) throw error;

        // Log admin activity
        await this.addActivityLog(adminProfile, 'UPDATE_PRODUCT', `Updated furniture item "${data.name}" (ID: ${productId})`);

        return { product: data, error: null };
      } catch (err: any) {
        return { product: null, error: err.message || 'Error updating product' };
      }
    } else {
      const products = this.getLocalProducts();
      const idx = products.findIndex(p => p.id === productId);
      if (idx === -1) return { product: null, error: 'Product not found' };

      products[idx] = { ...products[idx], ...updates };
      this.setLocalProducts(products);

      // Log admin activity
      await this.addActivityLog(adminProfile, 'UPDATE_PRODUCT', `Updated furniture item "${products[idx].name}" (ID: ${productId})`);

      return { product: products[idx], error: null };
    }
  }

  async deleteProduct(adminProfile: Profile, productId: string): Promise<{ success: boolean; error: string | null }> {
    // Requirements: "Deleted items should no longer appear in the user application, but the data must remain stored in the database."
    // This is a soft-delete (setting is_deleted = true)
    if (this.isSupabaseEnabled()) {
      try {
        // Fetch item first to get name for activity logging
        const { data: item } = await supabase!.from('products').select('name').eq('id', productId).single();
        const itemName = item ? item.name : 'Unknown';

        const { error } = await supabase!
          .from('products')
          .update({ is_deleted: true })
          .eq('id', productId);

        if (error) throw error;

        // Log admin activity
        await this.addActivityLog(adminProfile, 'DELETE_PRODUCT', `Hid/Soft-deleted furniture item "${itemName}" (ID: ${productId}) from customer storefront`);

        return { success: true, error: null };
      } catch (err: any) {
        return { success: false, error: err.message || 'Error deleting product' };
      }
    } else {
      const products = this.getLocalProducts();
      const idx = products.findIndex(p => p.id === productId);
      if (idx === -1) return { success: false, error: 'Product not found' };

      const itemName = products[idx].name;
      products[idx].is_deleted = true;
      this.setLocalProducts(products);

      // Log admin activity
      await this.addActivityLog(adminProfile, 'DELETE_PRODUCT', `Hid/Soft-deleted furniture item "${itemName}" (ID: ${productId}) from customer storefront`);

      return { success: true, error: null };
    }
  }

  // ===================================================================
  // ACTIVITY LOGS OPERATIONS
  // ===================================================================
  async getActivityLogs(): Promise<{ logs: ActivityLog[]; error: string | null }> {
    if (this.isSupabaseEnabled()) {
      try {
        const { data, error } = await supabase!
          .from('activity_logs')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        return { logs: data || [], error: null };
      } catch (err: any) {
        if (err.code === '42P01') {
          console.warn('Activity logs table not created in Supabase. Falling back to local logs.');
          return { logs: this.getLocalLogs(), error: null };
        }
        return { logs: [], error: err.message || 'Error fetching logs' };
      }
    } else {
      return { logs: this.getLocalLogs(), error: null };
    }
  }

  async addActivityLog(adminProfile: Profile, action: string, details: string): Promise<void> {
    if (this.isSupabaseEnabled()) {
      try {
        await supabase!.from('activity_logs').insert({
          admin_id: adminProfile.id,
          admin_username: adminProfile.username,
          action,
          details
        });
      } catch (err) {
        console.error('Failed to insert Supabase activity log:', err);
      }
    } else {
      const logs = this.getLocalLogs();
      const newLog: ActivityLog = {
        id: `log_${Math.random().toString(36).substr(2, 9)}`,
        admin_id: adminProfile.id,
        admin_username: adminProfile.username,
        action,
        details,
        created_at: new Date().toISOString()
      };
      logs.unshift(newLog);
      // Cap at 100 logs in local storage to prevent exhaustion
      if (logs.length > 100) logs.pop();
      this.setLocalLogs(logs);
    }
  }
}

export const databaseService = new DatabaseService();
export default databaseService;
