import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { OrdersView } from './components/OrdersView';
import { ProductsView } from './components/ProductsView';
import { SettingsView } from './components/SettingsView';
import { BannersView } from './components/BannersView';
import { CouponsView } from './components/CouponsView';
import { UsersView } from './components/UsersView';
import { OrderDetailsModal } from './components/OrderDetailsModal';
import { EditOrderModal } from './components/EditOrderModal';
import { NotificationToast } from './components/NotificationToast';
import { LoginScreen } from './components/LoginScreen';
import { ActiveTab, Order, UserProfile } from './types';

const AdminPortalApp: React.FC = () => {
  const { user, adminProfile, isAdmin, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [selectedOrderForView, setSelectedOrderForView] = useState<Order | null>(null);
  const [selectedOrderForEdit, setSelectedOrderForEdit] = useState<Order | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#040C18] flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center animate-pulse">
          <span className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-xs font-semibold text-slate-400">Loading Trendify Sherpur Admin Hub...</p>
      </div>
    );
  }

  // If user is not authenticated or not an admin, render the login view
  if (!isAdmin && !adminProfile) {
    return <LoginScreen />;
  }

  const handleOpenViewOrder = (order: Order) => {
    setSelectedOrderForView(order);
  };

  const handleOpenEditOrder = (order: Order) => {
    setSelectedOrderForEdit(order);
    setIsEditModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#040C18] text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Sidebar (Desktop Persistent & Mobile Drawer) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
      />

      {/* Main Layout Area */}
      <div className="lg:pl-72 flex flex-col min-h-screen">
        {/* Top Navbar */}
        <Navbar onToggleMobileMenu={() => setMobileSidebarOpen(!mobileSidebarOpen)} />

        {/* Dynamic View Content */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              setActiveTab={setActiveTab}
              onViewOrder={handleOpenViewOrder}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersView
              onViewOrder={handleOpenViewOrder}
              onEditOrder={handleOpenEditOrder}
            />
          )}

          {activeTab === 'products' && <ProductsView />}

          {activeTab === 'settings' && <SettingsView />}

          {activeTab === 'banners' && <BannersView />}

          {activeTab === 'coupons' && <CouponsView />}

          {activeTab === 'users' && <UsersView />}
        </main>

        {/* Bottom Status Ticker Bar */}
        <footer className="h-10 px-4 sm:px-6 border-t border-slate-800/80 bg-[#06101E] flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Trendify Sherpur Store Core: <strong>Live & Operational</strong></span>
          </div>
          <div className="hidden sm:block font-mono text-[10px] text-slate-400">
            Firebase: trendifysherpurstore.firebaseapp.com
          </div>
        </footer>
      </div>

      {/* Modals & Toast Center */}
      <OrderDetailsModal
        order={selectedOrderForView}
        onClose={() => setSelectedOrderForView(null)}
        onEdit={handleOpenEditOrder}
      />

      <EditOrderModal
        order={selectedOrderForEdit}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedOrderForEdit(null);
        }}
      />

      <NotificationToast />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <AdminPortalApp />
      </StoreProvider>
    </AuthProvider>
  );
}
