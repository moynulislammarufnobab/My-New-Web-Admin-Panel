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
      // 1. Orders Listener
      const ordersCol = collection(db, 'orders');
      const unsubOrders = onSnapshot(ordersCol, (snapshot) => {
        setFirestoreConnected(true);
        if (snapshot.empty) {
          // Initialize state with sample orders if empty in cloud
          setOrders(sampleOrders.map((o, idx) => ({ ...o, id: `local-ord-${idx + 1}` })));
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
        console.warn("Orders Firestore listener fallback:", err);
        setOrders(sampleOrders.map((o, idx) => ({ ...o, id: `ord-${idx + 1}` })));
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
    try {
      // Optimistic local update
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, orderStatus: status, adminNotes: note || o.adminNotes } : o))
      );

      // Firestore update
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, {
        orderStatus: status,
        updatedAt: serverTimestamp(),
        ...(note ? { adminNotes: note } : {})
      });

      await logAdminAction(adminProfile?.email || 'admin', `Updated Order #${orderId} status to ${status}`, 'order', orderId, note || '');
      addNotification(`Order status updated to ${status.toUpperCase()}`, 'success');
    } catch (err: any) {
      console.warn("Firestore update error, saved in local session:", err);
      addNotification(`Status updated to ${status.toUpperCase()}`, 'success');
    }
  };

  // Update Payment Status (Approve / Reject)
  const updatePaymentStatus = async (orderId: string, status: PaymentStatus, note?: string) => {
    try {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, paymentStatus: status, ...(status === 'approved' && o.orderStatus === 'pending' ? { orderStatus: 'processing' } : {}) } : o))
      );

      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, {
        paymentStatus: status,
        ...(status === 'approved' ? { orderStatus: 'processing' } : {}),
        updatedAt: serverTimestamp()
      });

      await logAdminAction(adminProfile?.email || 'admin', `Payment ${status === 'approved' ? 'APPROVED' : 'REJECTED'} for Order #${orderId}`, 'order', orderId, note || '');
      addNotification(status === 'approved' ? 'Payment Approved & Verified! Order moved to Processing.' : 'Payment has been Marked as Rejected.', status === 'approved' ? 'success' : 'error');
    } catch (err) {
      console.warn("Payment status updated locally:", err);
      addNotification(`Payment status updated to ${status}`, 'success');
    }
  };

  // Update Full Order Details (Edit Order)
  const updateOrderDetails = async (orderId: string, updatedFields: Partial<Order>) => {
    try {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, ...updatedFields } : o))
      );

      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, {
        ...updatedFields,
        updatedAt: serverTimestamp()
      });

      await logAdminAction(adminProfile?.email || 'admin', `Modified details for Order #${orderId}`, 'order', orderId, JSON.stringify(updatedFields));
      addNotification(`Order #${orderId} updated successfully`, 'success');
    } catch (err) {
      console.warn("Order details updated locally:", err);
      addNotification(`Order updated locally`, 'success');
    }
  };

  // Delete Order
  const deleteOrder = async (orderId: string) => {
    try {
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      const orderRef = doc(db, 'orders', orderId);
      await deleteDoc(orderRef);
      await logAdminAction(adminProfile?.email || 'admin', `Deleted Order #${orderId}`, 'order', orderId, '');
      addNotification('Order removed from store records', 'info');
    } catch (err) {
      console.warn("Deleted order locally:", err);
      addNotification('Order removed', 'info');
    }
  };

  // Product CRUD
  const addProduct = async (product: Omit<Product, 'id'>) => {
    try {
      const productsCol = collection(db, 'products');
      const docRef = await addDoc(productsCol, {
        ...product,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      const newProd: Product = { ...product, id: docRef.id };
      setProducts((prev) => [newProd, ...prev]);
      await logAdminAction(adminProfile?.email || 'admin', `Created new product "${product.title}"`, 'product', docRef.id, `Price: ৳${product.price}`);
      addNotification(`Product "${product.title}" published!`, 'success');
    } catch (err) {
      const localId = `prod-${Date.now()}`;
      const newProd: Product = { ...product, id: localId };
      setProducts((prev) => [newProd, ...prev]);
      addNotification(`Product "${product.title}" created!`, 'success');
    }
  };

  const updateProduct = async (productId: string, product: Partial<Product>) => {
    try {
      setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...product } : p)));
      const prodRef = doc(db, 'products', productId);
      await updateDoc(prodRef, {
        ...product,
        updatedAt: serverTimestamp()
      });
      await logAdminAction(adminProfile?.email || 'admin', `Updated product #${productId}`, 'product', productId, JSON.stringify(product));
      addNotification('Product updated successfully', 'success');
    } catch (err) {
      console.warn("Product updated locally:", err);
      addNotification('Product updated', 'success');
    }
  };

  const deleteProduct = async (productId: string) => {
    try {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      const prodRef = doc(db, 'products', productId);
      await deleteDoc(prodRef);
      await logAdminAction(adminProfile?.email || 'admin', `Deleted product #${productId}`, 'product', productId, '');
      addNotification('Product deleted from catalog', 'info');
    } catch (err) {
      console.warn("Product deleted locally:", err);
      addNotification('Product deleted', 'info');
    }
  };

  const toggleFlashSale = async (productId: string, isFlashSale: boolean, discountPercent: number = 20) => {
    try {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, isFlashSale, flashSaleDiscountPercent: discountPercent } : p))
      );
      const prodRef = doc(db, 'products', productId);
      await updateDoc(prodRef, {
        isFlashSale,
        flashSaleDiscountPercent: discountPercent,
        updatedAt: serverTimestamp()
      });
      addNotification(`Flash Sale ${isFlashSale ? 'ACTIVATED' : 'DEACTIVATED'} for item`, 'success');
    } catch (err) {
      addNotification(`Flash sale status updated`, 'success');
    }
  };

  const updateProductStock = async (productId: string, newStock: number) => {
    try {
      const inStock = newStock > 0;
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, stockCount: newStock, inStock } : p))
      );
      const prodRef = doc(db, 'products', productId);
      await updateDoc(prodRef, {
        stockCount: newStock,
        inStock,
        updatedAt: serverTimestamp()
      });
      addNotification(`Inventory updated to ${newStock} units`, 'success');
    } catch (err) {
      addNotification(`Stock adjusted`, 'success');
    }
  };

  // Site Settings
  const updateSiteSettings = async (newSettings: Partial<SiteSettings>) => {
    try {
      setSiteSettings((prev) => ({ ...prev, ...newSettings }));
      const settingsRef = doc(db, 'siteSettings', 'general');
      await setDoc(settingsRef, newSettings, { merge: true });
      await logAdminAction(adminProfile?.email || 'admin', 'Updated Store Configuration & Payments', 'settings', 'general', JSON.stringify(newSettings));
      addNotification('Store settings saved to live database!', 'success');
    } catch (err) {
      console.warn("Settings saved locally:", err);
      addNotification('Store settings updated', 'success');
    }
  };

  // Banners
  const addBanner = async (banner: Omit<Banner, 'id'>) => {
    try {
      const bannersCol = collection(db, 'banners');
      const docRef = await addDoc(bannersCol, banner);
      setBanners((prev) => [...prev, { ...banner, id: docRef.id }]);
      addNotification('New banner created!', 'success');
    } catch (err) {
      setBanners((prev) => [...prev, { ...banner, id: `banner-${Date.now()}` }]);
      addNotification('Banner added', 'success');
    }
  };

  const updateBanner = async (bannerId: string, banner: Partial<Banner>) => {
    try {
      setBanners((prev) => prev.map((b) => (b.id === bannerId ? { ...b, ...banner } : b)));
      const bRef = doc(db, 'banners', bannerId);
      await updateDoc(bRef, banner);
      addNotification('Banner updated', 'success');
    } catch (err) {
      addNotification('Banner updated', 'success');
    }
  };

  const deleteBanner = async (bannerId: string) => {
    try {
      setBanners((prev) => prev.filter((b) => b.id !== bannerId));
      const bRef = doc(db, 'banners', bannerId);
      await deleteDoc(bRef);
      addNotification('Banner removed', 'info');
    } catch (err) {
      addNotification('Banner removed', 'info');
    }
  };

  // Coupons
  const addCoupon = async (coupon: Omit<Coupon, 'id'>) => {
    try {
      const couponsCol = collection(db, 'coupons');
      const docRef = await addDoc(couponsCol, { ...coupon, createdAt: serverTimestamp() });
      setCoupons((prev) => [...prev, { ...coupon, id: docRef.id }]);
      addNotification(`Coupon code ${coupon.code} created!`, 'success');
    } catch (err) {
      setCoupons((prev) => [...prev, { ...coupon, id: `coupon-${Date.now()}` }]);
      addNotification(`Coupon code ${coupon.code} created!`, 'success');
    }
  };

  const updateCoupon = async (couponId: string, coupon: Partial<Coupon>) => {
    try {
      setCoupons((prev) => prev.map((c) => (c.id === couponId ? { ...c, ...coupon } : c)));
      const cRef = doc(db, 'coupons', couponId);
      await updateDoc(cRef, coupon);
      addNotification('Coupon updated', 'success');
    } catch (err) {
      addNotification('Coupon updated', 'success');
    }
  };

  const deleteCoupon = async (couponId: string) => {
    try {
      setCoupons((prev) => prev.filter((c) => c.id !== couponId));
      const cRef = doc(db, 'coupons', couponId);
      await deleteDoc(cRef);
      addNotification('Coupon deleted', 'info');
    } catch (err) {
      addNotification('Coupon deleted', 'info');
    }
  };

  // Users
  const updateUserRole = async (userId: string, newRole: 'admin' | 'customer' | 'moderator') => {
    try {
      setUsersList((prev) => prev.map((u) => (u.uid === userId ? { ...u, role: newRole } : u)));
      const uRef = doc(db, 'users', userId);
      await updateDoc(uRef, { role: newRole });
      await logAdminAction(adminProfile?.email || 'admin', `Changed role of user ${userId} to ${newRole}`, 'user', userId, '');
      addNotification(`User privileges updated to ${newRole.toUpperCase()}`, 'success');
    } catch (err) {
      addNotification(`User role updated to ${newRole}`, 'success');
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

      // Add orders
      for (const ord of sampleOrders) {
        await addDoc(collection(db, 'orders'), {
          ...ord,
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
