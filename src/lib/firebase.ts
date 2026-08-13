import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  limit, 
  serverTimestamp,
  addDoc,
  where
} from 'firebase/firestore';
import { Order, Product, SiteSettings, Banner, Coupon, UserProfile, ActivityLog, OrderStatus, PaymentStatus } from '../types';

// The exact Firebase project credentials provided
export const firebaseConfig = {
  apiKey: "AIzaSyC7v3lQ5Jrk64_8dz64RmDb6QZGAZ3mKvk",
  authDomain: "trendifysherpurstore.firebaseapp.com",
  projectId: "trendifysherpurstore",
  storageBucket: "trendifysherpurstore.firebasestorage.app",
  messagingSenderId: "153123689461",
  appId: "1:153123689461:web:cab55834be953b6f0c46bc",
  measurementId: "G-8B6GBDL0T6"
};

// Initialize Firebase safely
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Default Site Settings
export const defaultSiteSettings: SiteSettings = {
  storeName: "Trendify Sherpur",
  tagline: "শেরপুরের বিশ্বস্ত অনলাইন ফ্যাশন ও লাইফস্টাইল শপ",
  bkashNumber: "01750889922",
  bkashType: "merchant",
  nagadNumber: "01850778811",
  nagadType: "personal",
  whatsappNumber: "+8801750889922",
  supportEmail: "support@trendifysherpur.com",
  supportPhone: "01750889922",
  deliveryFeeSadar: 60,
  deliveryFeeOutside: 120,
  announcementText: "⚡ শেরপুর জেলা জুড়ে দ্রুততম হোম ডেলিভারি! ১০০ টাকার ডিসকাউন্টের জন্য ব্যবহার করুন কোড: SHERPUR100 ⚡",
  isAnnouncementActive: true,
  isStoreOpen: true,
  facebookUrl: "https://facebook.com/trendifysherpur",
  physicalStoreAddress: "রঘুনাথ বাজার, শেরপুর সদর, শেরপুর ২১৯০",
  minimumOrderAmount: 300,
  freeDeliveryThreshold: 2000
};

// Seed Data for quick testing or initial database population
export const sampleProducts: Omit<Product, 'id'>[] = [
  {
    title: "Premium Embroidered Cotton Panjabi - Midnight Navy",
    description: "Handcrafted premium combed cotton Panjabi featuring elegant embroidery along the collar and placket. Perfect for festive occasions and Friday wear.",
    price: 1850,
    originalPrice: 2450,
    costPrice: 1100,
    category: "Men's Ethnic",
    images: [
      "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?w=800&q=80",
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80"
    ],
    sizes: ["M", "L", "XL", "XXL"],
    colors: ["Navy Blue", "Black", "Maroon"],
    inStock: true,
    stockCount: 24,
    sku: "TS-PAN-001",
    isFlashSale: true,
    flashSaleDiscountPercent: 25,
    featured: true,
    specifications: [
      { key: "Fabric", value: "100% Combed Cotton" },
      { key: "Fit", value: "Regular Fit" },
      { key: "Care", value: "Gentle Machine Wash" }
    ]
  },
  {
    title: "Luxury Digital Print Georgette Three-Piece Suit",
    description: "Stunning digital printed luxury georgette kameez with embroidered organza dupatta and dyed santoon bottom.",
    price: 2650,
    originalPrice: 3200,
    costPrice: 1750,
    category: "Women's Wear",
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=80"
    ],
    sizes: ["Free Size", "Stitched M", "Stitched L"],
    colors: ["Emerald Green", "Royal Ruby", "Rose Gold"],
    inStock: true,
    stockCount: 15,
    sku: "TS-WOM-088",
    isFlashSale: false,
    featured: true,
    specifications: [
      { key: "Kameez", value: "Pure Georgette with inner" },
      { key: "Dupatta", value: "Organza with scallop border" }
    ]
  },
  {
    title: "Vintage Denim Casual Jacket with Sherpa Lining",
    description: "Rugged washed blue denim jacket with warm inner sherpa fleece lining, copper button details and side pockets.",
    price: 2150,
    originalPrice: 2800,
    costPrice: 1400,
    category: "Winter Wear",
    images: [
      "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&q=80"
    ],
    sizes: ["M", "L", "XL"],
    colors: ["Classic Denim Blue", "Washed Charcoal"],
    inStock: true,
    stockCount: 7,
    sku: "TS-JKT-102",
    isFlashSale: true,
    flashSaleDiscountPercent: 23,
    featured: true
  },
  {
    title: "Authentic Pure Leather Bifold Wallet - Tan Brown",
    description: "Top-grain genuine cowhide leather wallet with RFID blocking layer, 8 card slots, and dual currency compartments.",
    price: 850,
    originalPrice: 1100,
    costPrice: 420,
    category: "Accessories",
    images: [
      "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&q=80"
    ],
    sizes: ["Standard"],
    colors: ["Tan Brown", "Deep Black"],
    inStock: true,
    stockCount: 38,
    sku: "TS-ACC-033",
    isFlashSale: false,
    featured: false
  },
  {
    title: "Oversized Heavyweight Cotton Graphic Tee - 'Sherpur Urban'",
    description: "240 GSM pre-shrunk premium drop-shoulder t-shirt with high-density screen print.",
    price: 650,
    originalPrice: 850,
    costPrice: 320,
    category: "T-Shirts",
    images: [
      "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&q=80"
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Off White", "Vintage Black", "Sage Green"],
    inStock: true,
    stockCount: 42,
    sku: "TS-TEE-045",
    isFlashSale: true,
    flashSaleDiscountPercent: 23,
    featured: true
  },
  {
    title: "Traditional Handloom Tangail Cotton Saree",
    description: "Exquisite hand-woven soft cotton saree from traditional weavers with golden zari border.",
    price: 1950,
    originalPrice: 2500,
    costPrice: 1250,
    category: "Women's Wear",
    images: [
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&q=80"
    ],
    sizes: ["Standard 12 Haat"],
    colors: ["Mustard Yellow", "Crimson Red", "Teal"],
    inStock: true,
    stockCount: 3, // Low stock indicator
    sku: "TS-SAR-019",
    isFlashSale: false,
    featured: true
  }
];

export const sampleOrders: Omit<Order, 'id'>[] = [
  {
    orderNumber: "TS-88421",
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    customerName: "Tanvir Ahmed",
    customerPhone: "01712345678",
    customerEmail: "tanvir.sherpur@gmail.com",
    customerIp: "103.112.54.142", // Real BTCL / BD broadband IP format
    customerIpCountry: "BD",
    deliveryZone: "sherpur_sadar",
    deliveryAddress: "House 14, College Road, Near Govt Victoria Academy",
    thana: "Sherpur Sadar",
    district: "Sherpur",
    specialNotes: "Please call before delivery. Deliver between 2 PM to 5 PM.",
    items: [
      {
        id: "item-1",
        productId: "prod-1",
        title: "Premium Embroidered Cotton Panjabi - Midnight Navy",
        price: 1850,
        quantity: 1,
        selectedSize: "L",
        selectedColor: "Navy Blue",
        image: "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?w=200&q=80"
      },
      {
        id: "item-2",
        productId: "prod-4",
        title: "Authentic Pure Leather Bifold Wallet - Tan Brown",
        price: 850,
        quantity: 1,
        selectedSize: "Standard",
        selectedColor: "Tan Brown",
        image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=200&q=80"
      }
    ],
    subtotal: 2700,
    deliveryFee: 60,
    discountAmount: 100,
    couponCode: "SHERPUR100",
    totalAmount: 2660,
    paymentMethod: "bkash",
    paymentSenderPhone: "01712345678",
    transactionId: "BK9X77L290",
    paymentStatus: "pending_verification",
    orderStatus: "pending",
    adminNotes: "bKash TrxID matching amount ৳2660. Needs quick admin verification."
  },
  {
    orderNumber: "TS-88420",
    createdAt: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
    customerName: "Sharmin Sultana",
    customerPhone: "01899887766",
    customerEmail: "sharmin.sultana@outlook.com",
    customerIp: "119.30.38.92",
    customerIpCountry: "BD",
    deliveryZone: "sherpur_sadar",
    deliveryAddress: "Flat 3B, Green View Tower, Mirganj, Sherpur Sadar",
    thana: "Sherpur Sadar",
    district: "Sherpur",
    specialNotes: "Leave with security guard if not reachable.",
    items: [
      {
        id: "item-3",
        productId: "prod-2",
        title: "Luxury Digital Print Georgette Three-Piece Suit",
        price: 2650,
        quantity: 1,
        selectedSize: "Stitched M",
        selectedColor: "Emerald Green",
        image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=200&q=80"
      }
    ],
    subtotal: 2650,
    deliveryFee: 60,
    discountAmount: 0,
    totalAmount: 2710,
    paymentMethod: "nagad",
    paymentSenderPhone: "01899887766",
    transactionId: "NG88201K7Q",
    paymentStatus: "approved",
    orderStatus: "processing",
    adminNotes: "Nagad verified by admin. Sent to packaging department."
  },
  {
    orderNumber: "TS-88419",
    createdAt: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    customerName: "Mahfuzur Rahman",
    customerPhone: "01911223344",
    customerEmail: "mahfuz.nakla@gmail.com",
    customerIp: "202.134.12.55",
    customerIpCountry: "BD",
    deliveryZone: "outside_sherpur",
    deliveryAddress: "Nakla Bazar Main Road, Near Upazila Health Complex",
    thana: "Nakla",
    district: "Sherpur",
    specialNotes: "Courier RedX / Steadfast parcel delivery.",
    items: [
      {
        id: "item-4",
        productId: "prod-3",
        title: "Vintage Denim Casual Jacket with Sherpa Lining",
        price: 2150,
        quantity: 1,
        selectedSize: "L",
        selectedColor: "Classic Denim Blue",
        image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=200&q=80"
      },
      {
        id: "item-5",
        productId: "prod-5",
        title: "Oversized Heavyweight Cotton Graphic Tee - 'Sherpur Urban'",
        price: 650,
        quantity: 2,
        selectedSize: "L",
        selectedColor: "Off White",
        image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200&q=80"
      }
    ],
    subtotal: 3450,
    deliveryFee: 120,
    discountAmount: 200,
    couponCode: "SHERPURWINTER",
    totalAmount: 3370,
    paymentMethod: "cod",
    paymentStatus: "approved",
    orderStatus: "shipped",
    adminNotes: "Shipped via Steadfast Courier. Tracking ID: ST-9921094."
  },
  {
    orderNumber: "TS-88418",
    createdAt: new Date(Date.now() - 1000 * 60 * 720).toISOString(),
    customerName: "Sadia Afrin",
    customerPhone: "01777889900",
    customerEmail: "sadia.afrin@yahoo.com",
    customerIp: "103.205.71.18",
    customerIpCountry: "BD",
    deliveryZone: "sherpur_sadar",
    deliveryAddress: "Noyaanikanda, Near Stadium Road, Sherpur Sadar",
    thana: "Sherpur Sadar",
    district: "Sherpur",
    items: [
      {
        id: "item-6",
        productId: "prod-6",
        title: "Traditional Handloom Tangail Cotton Saree",
        price: 1950,
        quantity: 1,
        selectedSize: "Standard 12 Haat",
        selectedColor: "Mustard Yellow",
        image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=200&q=80"
      }
    ],
    subtotal: 1950,
    deliveryFee: 60,
    totalAmount: 2010,
    paymentMethod: "bkash",
    paymentSenderPhone: "01777889900",
    transactionId: "BK7730PL12",
    paymentStatus: "approved",
    orderStatus: "delivered",
    adminNotes: "Delivered on time. Customer rated 5 stars."
  }
];

export const sampleBanners: Omit<Banner, 'id'>[] = [
  {
    title: "Sherpur Exclusive Eid & Festive Collection",
    subtitle: "Up to 30% OFF on Traditional Men & Women Wear with Fast Sadar Delivery",
    imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80",
    targetUrl: "/category/festive",
    type: "hero_slider",
    isActive: true,
    orderIndex: 1
  },
  {
    title: "Winter Casuals & Denim Outerwear Drop",
    subtitle: "Heavyweight hoodies, sherpa denim jackets & sweaters",
    imageUrl: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&q=80",
    targetUrl: "/category/winter",
    type: "hero_slider",
    isActive: true,
    orderIndex: 2
  },
  {
    title: "100% Genuine Leather Wallets & Belts",
    subtitle: "Handcrafted accessories for everyday refinement",
    imageUrl: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
    targetUrl: "/category/accessories",
    type: "promo_card",
    isActive: true,
    orderIndex: 3
  }
];

export const sampleCoupons: Omit<Coupon, 'id'>[] = [
  {
    code: "SHERPUR100",
    discountType: "fixed",
    discountValue: 100,
    minOrderAmount: 1000,
    expiryDate: "2026-12-31",
    usageLimit: 500,
    usedCount: 84,
    isActive: true
  },
  {
    code: "TRENDIFY15",
    discountType: "percentage",
    discountValue: 15,
    minOrderAmount: 2500,
    maxDiscount: 500,
    expiryDate: "2026-11-30",
    usageLimit: 200,
    usedCount: 42,
    isActive: true
  }
];

export const sampleUsers: UserProfile[] = [
  {
    uid: "admin-moynul",
    email: "moynulislammaruf268@gmail.com",
    displayName: "Moynul Islam Maruf",
    phoneNumber: "01750889922",
    role: "admin",
    createdAt: "2025-01-10T10:00:00Z",
    totalOrders: 14,
    totalSpent: 32400,
    city: "Sherpur Sadar"
  },
  {
    uid: "cust-tanvir",
    email: "tanvir.sherpur@gmail.com",
    displayName: "Tanvir Ahmed",
    phoneNumber: "01712345678",
    role: "customer",
    createdAt: "2025-06-12T14:30:00Z",
    totalOrders: 3,
    totalSpent: 6450,
    city: "Sherpur Sadar"
  },
  {
    uid: "cust-sharmin",
    email: "sharmin.sultana@outlook.com",
    displayName: "Sharmin Sultana",
    phoneNumber: "01899887766",
    role: "customer",
    createdAt: "2025-07-20T08:15:00Z",
    totalOrders: 2,
    totalSpent: 5200,
    city: "Sherpur Sadar"
  },
  {
    uid: "cust-mahfuz",
    email: "mahfuz.nakla@gmail.com",
    displayName: "Mahfuzur Rahman",
    phoneNumber: "01911223344",
    role: "customer",
    createdAt: "2025-08-01T12:00:00Z",
    totalOrders: 5,
    totalSpent: 12800,
    city: "Nakla, Sherpur"
  }
];

// Log Admin Action Helper
export async function logAdminAction(adminEmail: string, action: string, targetType: ActivityLog['targetType'], targetId: string, details: string) {
  try {
    const logsCol = collection(db, 'adminLogs');
    await addDoc(logsCol, {
      adminEmail,
      action,
      targetType,
      targetId,
      details,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.warn("Could not save admin log to Firestore:", err);
  }
}
