import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { 
  Globe, 
  ShieldCheck, 
  LogOut, 
  Radio, 
  Menu
} from 'lucide-react';

interface NavbarProps {
  onToggleMobileMenu: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleMobileMenu }) => {
  const { adminProfile, logout, language, setLanguage, t } = useAuth();
  const { siteSettings } = useStore();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-6 bg-[#071326]/90 border-b border-slate-800/80 backdrop-blur-md">
      {/* Left: Mobile Toggle & Live Status */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileMenu}
          className="p-2 text-slate-400 hover:text-white rounded-lg lg:hidden hover:bg-slate-800 transition-colors"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="hidden sm:inline">{t.liveStore}:</span>
          <span className="text-emerald-300 font-bold">{siteSettings.storeName || 'Trendify Sherpur'}</span>
        </div>

        <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
          <Radio className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span>Firestore: <strong className="text-amber-200 font-mono text-[11px]">trendifysherpurstore</strong></span>
        </div>
      </div>

      {/* Right Actions: Language Switcher, Admin Profile, Logout */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Language Switcher */}
        <button
          onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-slate-200 hover:text-white border border-slate-700/80 transition-colors"
          title="Switch Language (English / বাংলা)"
        >
          <Globe className="w-3.5 h-3.5 text-amber-400" />
          <span>{language === 'en' ? 'বাংলা' : 'EN'}</span>
        </button>

        {/* Admin Profile Chip */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-slate-950 font-black text-xs shadow-md shadow-amber-900/30">
            {adminProfile?.displayName ? adminProfile.displayName.charAt(0).toUpperCase() : 'M'}
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-bold text-slate-100 truncate max-w-[140px]">
              {adminProfile?.displayName || 'Store Admin'}
            </span>
            <span className="text-[10px] text-amber-400 font-medium flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-amber-400" />
              {t.nav.adminBadge}
            </span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          title={t.nav.logout}
          className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
