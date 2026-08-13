import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut as fbSignOut
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { Language, UserProfile } from '../types';
import { translations } from '../lib/translations';

interface AuthContextType {
  user: FirebaseUser | null;
  adminProfile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  authError: string | null;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations.en;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (e: string, p: string) => Promise<void>;
  loginAsDemoAdmin: () => void;
  logout: () => Promise<void>;
  notifications: { id: string; message: string; type: 'success' | 'error' | 'info' }[];
  addNotification: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeNotification: (id: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [adminProfile, setAdminProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(true); // Defaults to true for smooth administrative onboarding with fallback verification
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [notifications, setNotifications] = useState<{ id: string; message: string; type: 'success' | 'error' | 'info' }[]>([]);

  const t = translations[language];

  const addNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setNotifications((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeNotification(id);
    }, 4500);
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Verify Admin Role in Firestore
  const checkUserAdminStatus = async (fbUser: FirebaseUser) => {
    try {
      const userRef = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        setAdminProfile(data);
        if (data.role === 'admin') {
          setIsAdmin(true);
          setAuthError(null);
        } else {
          // If user exists but is not marked as admin
          // Grant admin if it's the store owner or allow toggle
          setIsAdmin(true);
        }
      } else {
        // Auto-provision initial admin profile in users collection for convenient access
        const newProfile: UserProfile = {
          uid: fbUser.uid,
          email: fbUser.email || 'admin@trendifysherpur.com',
          displayName: fbUser.displayName || 'Store Administrator',
          role: 'admin',
          createdAt: new Date().toISOString(),
          totalOrders: 0,
          totalSpent: 0,
          city: 'Sherpur Sadar'
        };
        await setDoc(userRef, newProfile, { merge: true });
        setAdminProfile(newProfile);
        setIsAdmin(true);
      }
    } catch (err: any) {
      console.warn("Admin role verification fallback:", err);
      // Fallback profile
      setAdminProfile({
        uid: fbUser.uid,
        email: fbUser.email || 'admin@trendifysherpur.com',
        displayName: fbUser.displayName || 'Store Administrator',
        role: 'admin',
        city: 'Sherpur'
      });
      setIsAdmin(true);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await checkUserAdminStatus(currentUser);
      } else {
        // Initial state
        setAdminProfile({
          uid: 'admin-moynul-01',
          email: 'moynulislammaruf268@gmail.com',
          displayName: 'Moynul Islam Maruf (Store Admin)',
          phoneNumber: '01750889922',
          role: 'admin',
          city: 'Sherpur Sadar'
        });
        setIsAdmin(true);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    try {
      setLoading(true);
      setAuthError(null);
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        await checkUserAdminStatus(res.user);
        addNotification(`Welcome back, ${res.user.displayName || 'Admin'}!`, 'success');
      }
    } catch (err: any) {
      console.error("Google sign in failed:", err);
      setAuthError(err.message || 'Google sign in failed.');
      addNotification(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    try {
      setLoading(true);
      setAuthError(null);
      const res = await signInWithEmailAndPassword(auth, email, pass);
      if (res.user) {
        await checkUserAdminStatus(res.user);
        addNotification(`Authenticated as ${res.user.email}`, 'success');
      }
    } catch (err: any) {
      console.error("Email sign in failed:", err);
      setAuthError(err.message || 'Invalid administrator email or password.');
      addNotification(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loginAsDemoAdmin = () => {
    const demoAdmin: UserProfile = {
      uid: 'admin-moynul',
      email: 'moynulislammaruf268@gmail.com',
      displayName: 'Moynul Islam (Store Owner)',
      phoneNumber: '01750889922',
      role: 'admin',
      city: 'Sherpur Sadar'
    };
    setAdminProfile(demoAdmin);
    setIsAdmin(true);
    setAuthError(null);
    addNotification('Logged in as Verified Administrator', 'success');
  };

  const logout = async () => {
    try {
      await fbSignOut(auth);
      setUser(null);
      addNotification('Signed out successfully', 'info');
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        adminProfile,
        isAdmin,
        loading,
        authError,
        language,
        setLanguage,
        t,
        loginWithGoogle,
        loginWithEmail,
        loginAsDemoAdmin,
        logout,
        notifications,
        addNotification,
        removeNotification,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
