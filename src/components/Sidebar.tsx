import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { ActiveTab } from '../types';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Package, 
  Settings, 
  Image as ImageIcon, 
  TicketPercent, 
  Users, 
  History, 
  Sparkles, 
  X,
  Store,
  ChevronRight,
  Shield
} from 'lucide-react';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  mobileOpen,
  setMobileOpen,
}) => {
  const { t } = useAuth();
  const { orders, products } = useStore();

  const pendingPaymentsCount = orders.filter((o) => o.paymentStatus === 'pending_verification').length;
  const lowStockCount = products.filter((p) => p.stockCount <= 5).length;

  const navItems = [
    {
      id: 'dashboard' as ActiveTab,
      label: t.nav.dashboard,
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'orders' as ActiveTab,
      label: t.nav.orders,
      icon: ShoppingBag,
      badge: pendingPaymentsCount > 0 ? `${pendingPaymentsCount} pending` : null,
      badgeType: 'amber',
    },
    {
      id: 'products' as ActiveTab,
      label: t.nav.products,
      icon: Package,
      badge: lowStockCount > 0 ? `${lowStockCount} low` : null,
      badgeType: 'rose',
    },
    {
      id: 'settings' as ActiveTab,
      label: t.nav.settings,
      icon: Settings,
      badge: null,
    },
    {
      id: 'banners' as ActiveTab,
      label: t.nav.banners,
      icon: ImageIcon,
      badge: null,
    },
    {
      id: 'coupons' as ActiveTab,
      label: t.nav.coupons,
      icon: TicketPercent,
      badge: null,
    },
    {
      id: 'users' as ActiveTab,
      label: t.nav.users,
      icon: Users,
      badge: null,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 md:w-72 bg-[#06101E] border-r border-slate-800/90 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Header Branding */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-slate-800/80 bg-gradient-to-r from-[#0A2342]/70 to-[#06101E]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-900/30 text-slate-950 font-black">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-white tracking-tight flex items-center gap-1.5">
                <span>TRENDIFY</span>
                <span className="text-amber-400 text-xs px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30">SHERPUR</span>
              </h1>
              <p className="text-[11px] text-slate-400 font-medium tracking-wide uppercase">
                Control Portal
              </p>
            </div>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg lg:hidden hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 px-3.5 py-5 overflow-y-auto space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Main Management
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs md:text-sm transition-all group ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-500/20 to-amber-500/5 text-amber-300 border border-amber-500/30 font-semibold shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.badge && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                        item.badgeType === 'amber'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-amber-400" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Sherpur Sadar Delivery Status Footer */}
        <div className="p-3.5 m-3 rounded-xl bg-slate-900/80 border border-slate-800/90 text-slate-300 text-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold text-amber-400">Sherpur Hub</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">ACTIVE</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">
            Sadar: <strong>৳60</strong> • Outside: <strong>৳120</strong>
          </p>
        </div>
      </aside>
    </>
  );
};
