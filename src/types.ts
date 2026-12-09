export interface MenuItem {
  id: string;
  name: string;
  description: string;
  priceBhd: number;
  unit: string;
  imageUrl: string;
  category: string;
  available: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactSettings {
  businessName: string;
  tagline: string;
  phoneNumber: string;
  whatsappNumber: string;
  email: string;
  address: string;
  openingHours: string;
  menuSeeded: boolean;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: 'customer';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: 'new' | 'read';
  createdAt?: unknown;
}

export interface OrderCartItem {
  item: MenuItem;
  quantity: number;
}
