export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending_verification' | 'approved' | 'rejected';
export type PaymentMethod = 'bkash' | 'nagad' | 'cod';
export type DeliveryZone = 'sherpur_sadar' | 'outside_sherpur';

export interface OrderItem {
  id: string;
  productId: string;
  title: string;
  price: number;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  image?: string;
}

export interface Order {
  id: string;
  orderNumber?: string;
  createdAt: any; // Timestamp or ISO string / number
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerIp?: string;
  customerIpCountry?: string;
  deliveryZone: DeliveryZone; // 'sherpur_sadar' | 'outside_sherpur'
  deliveryAddress: string;
  thana?: string;
  district: string;
  specialNotes?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discountAmount?: number;
  couponCode?: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentSenderPhone?: string;
  transactionId?: string; // TrxID
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  statusHistory?: {
    status: string;
    timestamp: any;
    note?: string;
    updatedBy?: string;
  }[];
  adminNotes?: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number; // for discount comparison
  costPrice?: number; // for profit tracking
  category: string;
  images: string[];
  sizes: string[]; // ['S', 'M', 'L', 'XL', 'XXL']
  colors: string[];
  inStock: boolean;
  stockCount: number;
  sku?: string;
  isFlashSale?: boolean;
  flashSaleDiscountPercent?: number;
  featured?: boolean;
  specifications?: { key: string; value: string }[];
  createdAt?: any;
  updatedAt?: any;
}

export interface SiteSettings {
  id?: string;
  storeName: string;
  tagline: string;
  bkashNumber: string;
  bkashType: 'personal' | 'merchant';
  nagadNumber: string;
  nagadType: 'personal' | 'merchant';
  whatsappNumber: string;
  supportEmail: string;
  supportPhone: string;
  deliveryFeeSadar: number; // Inside Sherpur Sadar
  deliveryFeeOutside: number; // Outside Sherpur
  announcementText: string;
  isAnnouncementActive: boolean;
  isStoreOpen: boolean;
  facebookUrl?: string;
  instagramUrl?: string;
  physicalStoreAddress?: string;
  minimumOrderAmount?: number;
  freeDeliveryThreshold?: number;
}

export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  targetUrl?: string;
  type: 'hero_slider' | 'promo_card' | 'category_banner';
  category?: string;
  isActive: boolean;
  orderIndex: number;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'fixed' | 'percentage';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
  expiryDate?: string;
  usageLimit?: number;
  usedCount: number;
  isActive: boolean;
  createdAt?: any;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  phoneNumber?: string;
  role: 'admin' | 'customer' | 'moderator';
  photoURL?: string;
  createdAt?: any;
  lastLogin?: any;
  totalOrders?: number;
  totalSpent?: number;
  address?: string;
  city?: string;
  isBanned?: boolean;
}

export interface ActivityLog {
  id: string;
  adminEmail: string;
  action: string;
  targetType: 'order' | 'product' | 'settings' | 'coupon' | 'banner' | 'user';
  targetId: string;
  details: string;
  timestamp: any;
}

export type ActiveTab = 
  | 'dashboard'
  | 'orders'
  | 'products'
  | 'settings'
  | 'banners'
  | 'coupons'
  | 'users'
  | 'logs';

export type Language = 'en' | 'bn';
