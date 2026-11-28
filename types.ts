export type Department = 'men' | 'women';
export type Category = 'sunglasses' | 'watches' | 'purses';
export type ToneKey = 'emerald' | 'burgundy' | 'obsidian' | 'navy' | 'gold';

export interface Product {
  id: number;
  name: string;
  department: Department;
  category: Category;
  price: number;
  oldPrice: number;
  stock: number;
  rating: number;
  reviews: number;
  color: string;
  accent: string;
  tone: ToneKey;
  material: string;
  dimensions: string;
  origin: string;
  finishes: string[];
  imageData: string;
  desc: string;
}

export interface HeroSettings {
  title: string;
  subtitle: string;
  validity: string;
  buttonText: string;
  buttonColor: string;
  showButton: 'yes' | 'no';
  couponCode: string;
  discountPct: number;
  mediaData: string;
  mediaType: '' | 'image' | 'video';
}

export interface Review {
  author: string;
  rating: number;
  date: string;
  comment: string;
  verified?: boolean;
}

export interface CartItem {
  id: number;
  qty: number;
  finish?: string;
}

export type OrderStatus = 'Confirmed' | 'Inspecting' | 'Dispatched' | 'Delivered';

export interface OrderItemSnapshot {
  id: number;
  name: string;
  qty: number;
  price: number;
  finish?: string;
  department: Department;
}

export interface Order {
  id: string;
  customer: string;
  email: string;
  phone: string;
  address: string;
  payMethod: string;
  deliveryTier: string;
  deliveryFee: number;
  itemsSummary: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  discount: number;
  couponCode: string;
  total: number;
  status: OrderStatus;
  time: string;
}

export interface ActivityLog {
  message: string;
  time: string;
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc' | 'newest';

export interface FilterState {
  department: 'all' | Department;
  category: 'all' | Category;
  search: string;
  minPrice: string;
  maxPrice: string;
  tone: 'all' | ToneKey;
  minRating: number;
  inStockOnly: boolean;
  sortBy: SortOption;
}
