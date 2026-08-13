import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc, 
  setDoc, 
  addDoc, 
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { db, defaultSiteSettings, sampleOrders, sampleProducts, sampleBanners, sampleCoupons, sampleUsers, logAdminAction } from '../lib/firebase';
import { Order, Product, SiteSettings, Banner, Coupon, UserProfile, OrderStatus, PaymentStatus } from '../types';
import { useAuth } from './AuthContext';

interface StoreContextType {
  orders: Order[];
  products: Product[];
  siteSettings: SiteSettings;
  banners: Banner[];
  coupons: Coupon[];
  usersList: UserProfile[];
  loadingData: boolean;
  firestoreConnected: boolean;
  
  // Order Actions
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => Promise<void>;
  updatePaymentStatus: (orderId: string, status: PaymentStatus, note?: string) => Promise<void>;
  updateOrderDetails: (orderId: string, updatedFields: Partial<Order>) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  
  // Product Actions
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (productId: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  toggleFlashSale: (productId: string, isFlashSale: boolean, discountPercent?: number) => Promise<void>;
  updateProductStock: (productId: string, newStock: number) => Promise<void>;
  
  // Settings Actions
  updateSiteSettings: (settings: Partial<SiteSettings>) => Promise<void>;
  
  // Banner Actions
  addBanner: (banner: Omit<Banner, 'id'>) => Promise<void>;
  updateBanner: (bannerId: string, banner: Partial<Banner>) => Promise<void>;
  deleteBanner: (bannerId: string) => Promise<void>;
  
  // Coupon Actions
  addCoupon: (coupon: Omit<Coupon, 'id'>) => Promise<void>;
  updateCoupon: (couponId: string, coupon: Partial<Coupon>) => Promise<void>;
  deleteCoupon: (couponId: string) => Promise<void>;
  
  // User Actions
  updateUserRole: (userId: string, newRole: 'admin' | 'customer' | 'moderator') => Promise<void>;
  
  // Database Seeder
  seedInitialDataToFirestore: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

// Safe Timeout Promise Helper to prevent UI lockups during network delays/offline/rules
const withTimeout = <T,>(promise: Promise<T>, timeoutMs = 2500): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), timeoutMs))
  ]);
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { adminProfile, addNotification } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(defaultSiteSettings);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [loadingData, setLoadingData] = useState<boolean>(true);
  const [firestoreConnected, setFirestoreConnected] = useState<boolean>(false);

  // Real-time Firestore Listeners
  useEffect(() => {
    let unsubs: (() => void)[] = [];

    try {
      // 1. Orders Listener - Real live orders only (no demo/mock fallback)
      const ordersCol = collection(db, 'orders');
      const unsubOrders = onSnapshot(ordersCol, (snapshot) => {
        setFirestoreConnected(true);
        if (snapshot.empty) {
          setOrders([]);
        } else {
          const list: Order[] = [];
          snapshot.forEach((d) => {
            const data = d.data();
            list.push({
              id: d.id,
              ...data,
              createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || new Date().toISOString()
            } as Order);
          });
          // Sort by latest first
          list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setOrders(list);
        }
      }, (err) => {
        console.warn("Orders Firestore listener error:", err);
        setOrders([]);
      });
      unsubs.push(unsubOrders);

      // 2. Products Listener
      const productsCol = collection(db, 'products');
      const unsubProducts = onSnapshot(productsCol, (snapshot) => {
        if (snapshot.empty) {
          setProducts(sampleProducts.map((p, idx) => ({ ...p, id: `prod-${idx + 1}` })));
        } else {
          const list: Product[] = [];
          snapshot.forEach((d) => {
            list.push({ id: d.id, ...d.data() } as Product);
          });
          setProducts(list);
        }
      }, (err) => {
        console.warn("Products Firestore listener fallback:", err);
        setProducts(sampleProducts.map((p, idx) => ({ ...p, id: `prod-${idx + 1}` })));
      });
      unsubs.push(unsubProducts);

      // 3. Site Settings Listener
      const settingsDocRef = doc(db, 'siteSettings', 'general');
      const unsubSettings = onSnapshot(settingsDocRef, (snap) => {
        if (snap.exists()) {
          setSiteSettings({ ...defaultSiteSettings, ...snap.data() } as SiteSettings);
        } else {
          setSiteSettings(defaultSiteSettings);
        }
      }, (err) => {
        console.warn("Settings Firestore listener fallback:", err);
      });
      unsubs.push(unsubSettings);

      // 4. Banners Listener
      const bannersCol = collection(db, 'banners');
      const unsubBanners = onSnapshot(bannersCol, (snap) => {
        if (snap.empty) {
          setBanners(sampleBanners.map((b, idx) => ({ ...b, id: `ban-${idx + 1}` })));
        } else {
          const list: Banner[] = [];
          snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Banner));
          list.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
          setBanners(list);
        }
      }, (err) => {
        console.warn("Banners Firestore listener fallback:", err);
        setBanners(sampleBanners.map((b, idx) => ({ ...b, id: `ban-${idx + 1}` })));
      });
      unsubs.push(unsubBanners);

      // 5. Coupons Listener
      const couponsCol = collection(db, 'coupons');
      const unsubCoupons = onSnapshot(couponsCol, (snap) => {
        if (snap.empty) {
          setCoupons(sampleCoupons.map((c, idx) => ({ ...c, id: `coup-${idx + 1}` })));
        } else {
          const list: Coupon[] = [];
          snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Coupon));
          setCoupons(list);
        }
      }, (err) => {
        console.warn("Coupons Firestore listener fallback:", err);
        setCoupons(sampleCoupons.map((c, idx) => ({ ...c, id: `coup-${idx + 1}` })));
      });
      unsubs.push(unsubCoupons);

      // 6. Users Listener
      const usersCol = collection(db, 'users');
      const unsubUsers = onSnapshot(usersCol, (snap) => {
        if (snap.empty) {
          setUsersList(sampleUsers);
        } else {
          const list: UserProfile[] = [];
          snap.forEach((d) => list.push({ uid: d.id, ...d.data() } as UserProfile));
          setUsersList(list);
        }
      }, (err) => {
        console.warn("Users Firestore listener fallback:", err);
        setUsersList(sampleUsers);
      });
      unsubs.push(unsubUsers);

    } catch (error) {
      console.error("Error setting up Firestore snapshot listeners:", error);
    } finally {
      setLoadingData(false);
    }

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, []);

  // Update Order Status
  const updateOrderStatus = async (orderId: string, status: OrderStatus, note?: string) => {
    // Optimistic local update
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, orderStatus: status, adminNotes: note || o.adminNotes } : o))
    );
    addNotification(`Order status updated to ${status.toUpperCase()}`, 'success');

    try {
      const orderRef = doc(db, 'orders', orderId);
      await withTimeout(updateDoc(orderRef, {
        orderStatus: status,
        updatedAt: serverTimestamp(),
        ...(note ? { adminNotes: note } : {})
      }));
      logAdminAction(adminProfile?.email || 'admin', `Updated Order #${orderId} status to ${status}`, 'order', orderId, note || '');
    } catch (err: any) {
      console.warn("Firestore order update sync note/offline:", err);
    }
  };

  // Update Payment Status (Approve / Reject)
  const updatePaymentStatus = async (orderId: string, status: PaymentStatus, note?: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, paymentStatus: status, ...(status === 'approved' && o.orderStatus === 'pending' ? { orderStatus: 'processing' } : {}) } : o))
    );
    addNotification(status === 'approved' ? 'Payment Approved & Verified! Order moved to Processing.' : 'Payment marked as Rejected.', status === 'approved' ? 'success' : 'error');

    try {
      const orderRef = doc(db, 'orders', orderId);
      await withTimeout(updateDoc(orderRef, {
        paymentStatus: status,
        ...(status === 'approved' ? { orderStatus: 'processing' } : {}),
        updatedAt: serverTimestamp()
      }));
      logAdminAction(adminProfile?.email || 'admin', `Payment ${status === 'approved' ? 'APPROVED' : 'REJECTED'} for Order #${orderId}`, 'order', orderId, note || '');
    } catch (err) {
      console.warn("Firestore payment update sync:", err);
    }
  };

  // Update Full Order Details (Edit Order)
  const updateOrderDetails = async (orderId: string, updatedFields: Partial<Order>) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, ...updatedFields } : o))
    );
    addNotification(`Order #${orderId.slice(0, 6)} updated successfully`, 'success');

    try {
      const orderRef = doc(db, 'orders', orderId);
      await withTimeout(updateDoc(orderRef, {
        ...updatedFields,
        updatedAt: serverTimestamp()
      }));
      logAdminAction(adminProfile?.email || 'admin', `Modified details for Order #${orderId}`, 'order', orderId, JSON.stringify(updatedFields));
    } catch (err) {
      console.warn("Firestore update details sync:", err);
    }
  };

  // Delete Order
  const deleteOrder = async (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    addNotification('Order removed from records', 'info');

    try {
      const orderRef = doc(db, 'orders', orderId);
      await withTimeout(deleteDoc(orderRef));
      logAdminAction(adminProfile?.email || 'admin', `Deleted Order #${orderId}`, 'order', orderId, '');
    } catch (err) {
      console.warn("Firestore delete order sync:", err);
    }
  };

  // Product CRUD
  const addProduct = async (product: Omit<Product, 'id'>) => {
    const tempId = `prod-${Date.now()}`;
    const newProd: Product = { ...product, id: tempId };
    
    // Instant local state update & UI notification
    setProducts((prev) => [newProd, ...prev]);
    addNotification(`Product "${product.title}" saved successfully!`, 'success');

    try {
      const productsCol = collection(db, 'products');
      const docRef = await withTimeout(addDoc(productsCol, {
        ...product,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }));

      if (docRef?.id) {
        setProducts((prev) => prev.map((p) => (p.id === tempId ? { ...p, id: docRef.id } : p)));
        logAdminAction(adminProfile?.email || 'admin', `Created product "${product.title}"`, 'product', docRef.id, `Price: ৳${product.price}`);
      }
    } catch (err) {
      console.warn("Firestore product save fallback (saved locally):", err);
    }
  };

  const updateProduct = async (productId: string, product: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...product } : p)));
    addNotification('Product updated successfully', 'success');

    try {
      const prodRef = doc(db, 'products', productId);
      await withTimeout(updateDoc(prodRef, {
        ...product,
        updatedAt: serverTimestamp()
      }));
      logAdminAction(adminProfile?.email || 'admin', `Updated product #${productId}`, 'product', productId, JSON.stringify(product));
    } catch (err) {
      console.warn("Firestore update product sync:", err);
    }
  };

  const deleteProduct = async (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    addNotification('Product deleted from catalog', 'info');

    try {
      const prodRef = doc(db, 'products', productId);
      await withTimeout(deleteDoc(prodRef));
      logAdminAction(adminProfile?.email || 'admin', `Deleted product #${productId}`, 'product', productId, '');
    } catch (err) {
      console.warn("Firestore delete product sync:", err);
    }
  };

  const toggleFlashSale = async (productId: string, isFlashSale: boolean, discountPercent: number = 20) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, isFlashSale, flashSaleDiscountPercent: discountPercent } : p))
    );
    addNotification(`Flash Sale ${isFlashSale ? 'ACTIVATED' : 'DEACTIVATED'} for item`, 'success');

    try {
      const prodRef = doc(db, 'products', productId);
      await withTimeout(updateDoc(prodRef, {
        isFlashSale,
        flashSaleDiscountPercent: discountPercent,
        updatedAt: serverTimestamp()
      }));
    } catch (err) {
      console.warn("Flash sale update note:", err);
    }
  };

  const updateProductStock = async (productId: string, newStock: number) => {
    const inStock = newStock > 0;
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stockCount: newStock, inStock } : p))
    );
    addNotification(`Inventory updated to ${newStock} units`, 'success');

    try {
      const prodRef = doc(db, 'products', productId);
      await withTimeout(updateDoc(prodRef, {
        stockCount: newStock,
        inStock,
        updatedAt: serverTimestamp()
      }));
    } catch (err) {
      console.warn("Stock update note:", err);
    }
  };

  // Site Settings
  const updateSiteSettings = async (newSettings: Partial<SiteSettings>) => {
    setSiteSettings((prev) => ({ ...prev, ...newSettings }));
    addNotification('Store settings saved successfully!', 'success');

    try {
      const settingsRef = doc(db, 'siteSettings', 'general');
      await withTimeout(setDoc(settingsRef, newSettings, { merge: true }));
      logAdminAction(adminProfile?.email || 'admin', 'Updated Store Configuration & Payments', 'settings', 'general', JSON.stringify(newSettings));
    } catch (err) {
      console.warn("Settings saved locally:", err);
    }
  };

  // Banners
  const addBanner = async (banner: Omit<Banner, 'id'>) => {
    const tempId = `banner-${Date.now()}`;
    setBanners((prev) => [...prev, { ...banner, id: tempId }]);
    addNotification('New banner created!', 'success');

    try {
      const bannersCol = collection(db, 'banners');
      const docRef = await withTimeout(addDoc(bannersCol, banner));
      if (docRef?.id) {
        setBanners((prev) => prev.map((b) => (b.id === tempId ? { ...b, id: docRef.id } : b)));
      }
    } catch (err) {
      console.warn("Banner add sync:", err);
    }
  };

  const updateBanner = async (bannerId: string, banner: Partial<Banner>) => {
    setBanners((prev) => prev.map((b) => (b.id === bannerId ? { ...b, ...banner } : b)));
    addNotification('Banner updated', 'success');

    try {
      const bRef = doc(db, 'banners', bannerId);
      await withTimeout(updateDoc(bRef, banner));
    } catch (err) {
      console.warn("Banner update sync:", err);
    }
  };

  const deleteBanner = async (bannerId: string) => {
    setBanners((prev) => prev.filter((b) => b.id !== bannerId));
    addNotification('Banner removed', 'info');

    try {
      const bRef = doc(db, 'banners', bannerId);
      await withTimeout(deleteDoc(bRef));
    } catch (err) {
      console.warn("Banner delete sync:", err);
    }
  };

  // Coupons
  const addCoupon = async (coupon: Omit<Coupon, 'id'>) => {
    const tempId = `coupon-${Date.now()}`;
    setCoupons((prev) => [...prev, { ...coupon, id: tempId }]);
    addNotification(`Coupon code ${coupon.code} created!`, 'success');

    try {
      const couponsCol = collection(db, 'coupons');
      const docRef = await withTimeout(addDoc(couponsCol, { ...coupon, createdAt: serverTimestamp() }));
      if (docRef?.id) {
        setCoupons((prev) => prev.map((c) => (c.id === tempId ? { ...c, id: docRef.id } : c)));
      }
    } catch (err) {
      console.warn("Coupon add sync:", err);
    }
  };

  const updateCoupon = async (couponId: string, coupon: Partial<Coupon>) => {
    setCoupons((prev) => prev.map((c) => (c.id === couponId ? { ...c, ...coupon } : c)));
    addNotification('Coupon updated', 'success');

    try {
      const cRef = doc(db, 'coupons', couponId);
      await withTimeout(updateDoc(cRef, coupon));
    } catch (err) {
      console.warn("Coupon update sync:", err);
    }
  };

  const deleteCoupon = async (couponId: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== couponId));
    addNotification('Coupon deleted', 'info');

    try {
      const cRef = doc(db, 'coupons', couponId);
      await withTimeout(deleteDoc(cRef));
    } catch (err) {
      console.warn("Coupon delete sync:", err);
    }
  };

  // Users
  const updateUserRole = async (userId: string, newRole: 'admin' | 'customer' | 'moderator') => {
    setUsersList((prev) => prev.map((u) => (u.uid === userId ? { ...u, role: newRole } : u)));
    addNotification(`User privileges updated to ${newRole.toUpperCase()}`, 'success');

    try {
      const uRef = doc(db, 'users', userId);
      await withTimeout(updateDoc(uRef, { role: newRole }));
      logAdminAction(adminProfile?.email || 'admin', `Changed role of user ${userId} to ${newRole}`, 'user', userId, '');
    } catch (err) {
      console.warn("User role sync:", err);
    }
  };

  // Database Seeder Button (Syncs sample products, orders, settings, banners, coupons into the live Firestore)
  const seedInitialDataToFirestore = async () => {
    try {
      addNotification('Syncing catalog & settings to Firestore...', 'info');
      // Set settings
      await setDoc(doc(db, 'siteSettings', 'general'), defaultSiteSettings, { merge: true });

      // Add products
      for (const prod of sampleProducts) {
        await addDoc(collection(db, 'products'), {
          ...prod,
          createdAt: serverTimestamp()
        });
      }

      // Add banners
      for (const ban of sampleBanners) {
        await addDoc(collection(db, 'banners'), ban);
      }

      // Add coupons
      for (const coup of sampleCoupons) {
        await addDoc(collection(db, 'coupons'), {
          ...coup,
          createdAt: serverTimestamp()
        });
      }

      addNotification('Successfully seeded data to Firestore project!', 'success');
    } catch (err: any) {
      console.error("Seeding error:", err);
      addNotification(`Seeding error: ${err.message || 'Check firestore permissions'}`, 'error');
    }
  };

  return (
    <StoreContext.Provider
      value={{
        orders,
        products,
        siteSettings,
        banners,
        coupons,
        usersList,
        loadingData,
        firestoreConnected,
        updateOrderStatus,
        updatePaymentStatus,
        updateOrderDetails,
        deleteOrder,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleFlashSale,
        updateProductStock,
        updateSiteSettings,
        addBanner,
        updateBanner,
        deleteBanner,
        addCoupon,
        updateCoupon,
        deleteCoupon,
        updateUserRole,
        seedInitialDataToFirestore,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
