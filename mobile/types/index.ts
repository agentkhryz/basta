export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: 'Chairs' | 'Sofas' | 'Tables' | 'Beds' | 'Decor' | 'Storage';
  colors: string[];
  is_deleted: boolean;
  created_at?: string;
}

export interface Profile {
  id: string;
  username: string;
  avatar_url?: string;
  address?: string;
  mobile?: string;
  role: 'user' | 'admin';
  created_at?: string;
}

export interface ActivityLog {
  id: string;
  admin_id?: string;
  admin_username: string;
  action: string;
  details?: string;
  created_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
}
