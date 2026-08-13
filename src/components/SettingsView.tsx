import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { SiteSettings } from '../types';
import { 
  Settings, 
  CreditCard, 
  Truck, 
  Megaphone, 
  PhoneCall, 
  Mail, 
  Store, 
  Save, 
  CheckCircle2, 
  MapPin,
  Sparkles
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { t } = useAuth();
  const { siteSettings, updateSiteSettings } = useStore();

  const [formData, setFormData] = useState<SiteSettings>(siteSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setFormData(siteSettings);
  }, [siteSettings]);

  const handleChange = (field: keyof SiteSettings, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await updateSiteSettings(formData);
    setIsSaving(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>{t.settings.title}</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
              Live Firestore Sync
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {t.settings.subtitle}
          </p>
        </div>

        <button
          onClick={handleSubmit}
          disabled={isSaving}
          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50"
        >
          {isSaving ? (
            <span>{t.settings.saving}</span>
          ) : savedSuccess ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-slate-950" />
              <span>Saved!</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>{t.settings.saveChanges}</span>
            </>
          )}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Payment Gateways (bKash & Nagad) */}
        <div className="p-5 rounded-2xl bg-[#09162A] border border-slate-800 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
            <CreditCard className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-sm md:text-base font-bold text-white">
                Mobile Financial Services (MFS) Gateways
              </h3>
              <p className="text-xs text-slate-400">
                Official store accounts shown to customers during bKash and Nagad checkout.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* bKash Settings */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-pink-950/30 to-[#06101E] border border-pink-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-pink-400 uppercase tracking-wider">bKash Account</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 font-bold">BKASH MFS</span>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">{t.settings.bkashNumber}</label>
                <input
                  type="text"
                  value={formData.bkashNumber}
                  onChange={(e) => handleChange('bkashNumber', e.target.value)}
                  placeholder="017xxxxxxxx"
                  className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs sm:text-sm text-white font-mono focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">{t.settings.bkashType}</label>
                <select
                  value={formData.bkashType}
                  onChange={(e) => handleChange('bkashType', e.target.value as 'personal' | 'merchant')}
                  className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-pink-500"
                >
                  <option value="merchant">Merchant Account (Payment Option)</option>
                  <option value="personal">Personal (Send Money Option)</option>
                </select>
              </div>
            </div>

            {/* Nagad Settings */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-orange-950/30 to-[#06101E] border border-orange-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-orange-400 uppercase tracking-wider">Nagad Account</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 font-bold">NAGAD MFS</span>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">{t.settings.nagadNumber}</label>
                <input
                  type="text"
                  value={formData.nagadNumber}
                  onChange={(e) => handleChange('nagadNumber', e.target.value)}
                  placeholder="018xxxxxxxx"
                  className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs sm:text-sm text-white font-mono focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">{t.settings.nagadType}</label>
                <select
                  value={formData.nagadType}
                  onChange={(e) => handleChange('nagadType', e.target.value as 'personal' | 'merchant')}
                  className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-orange-500"
                >
                  <option value="merchant">Merchant Account (Payment Option)</option>
                  <option value="personal">Personal (Send Money Option)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Delivery Charges Matrix */}
        <div className="p-5 rounded-2xl bg-[#09162A] border border-slate-800 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
            <Truck className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-sm md:text-base font-bold text-white">
                {t.settings.deliveryCharges}
              </h3>
              <p className="text-xs text-slate-400">
                Configure delivery rates dynamically based on customer shipping area.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#06101E] border border-slate-700/80 space-y-1.5">
              <label className="text-xs font-bold text-amber-400">{t.settings.sadarFee}</label>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  value={formData.deliveryFeeSadar}
                  onChange={(e) => handleChange('deliveryFeeSadar', Number(e.target.value))}
                  className="w-full pl-8 pr-4 py-2.5 bg-[#09162A] border border-slate-700 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-amber-500"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">৳</span>
              </div>
              <span className="text-[11px] text-slate-400">Applied for all locations inside Sherpur Sadar</span>
            </div>

            <div className="p-4 rounded-xl bg-[#06101E] border border-slate-700/80 space-y-1.5">
              <label className="text-xs font-bold text-indigo-400">{t.settings.outsideFee}</label>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  value={formData.deliveryFeeOutside}
                  onChange={(e) => handleChange('deliveryFeeOutside', Number(e.target.value))}
                  className="w-full pl-8 pr-4 py-2.5 bg-[#09162A] border border-slate-700 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-indigo-500"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">৳</span>
              </div>
              <span className="text-[11px] text-slate-400">Applied for Nakla, Nalitabari, Jhenaigati, Sreebardi & other districts</span>
            </div>
          </div>
        </div>

        {/* Section 3: Announcement Marquee Bar */}
        <div className="p-5 rounded-2xl bg-[#09162A] border border-slate-800 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
            <Megaphone className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-sm md:text-base font-bold text-white">
                {t.settings.announcementTitle}
              </h3>
              <p className="text-xs text-slate-400">
                Displayed in the scrolling top bar across the entire e-commerce storefront.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#06101E] border border-slate-700/80">
              <span className="text-xs font-bold text-slate-200">{t.settings.announcementActive}</span>
              <input
                type="checkbox"
                checked={formData.isAnnouncementActive}
                onChange={(e) => handleChange('isAnnouncementActive', e.target.checked)}
                className="w-5 h-5 rounded border-slate-700 text-amber-500 focus:ring-amber-500 cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">Ticker Content</label>
              <textarea
                rows={2}
                value={formData.announcementText}
                onChange={(e) => handleChange('announcementText', e.target.value)}
                placeholder={t.settings.announcementPlaceholder}
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Store Support & Address Contacts */}
        <div className="p-5 rounded-2xl bg-[#09162A] border border-slate-800 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
            <PhoneCall className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-sm md:text-base font-bold text-white">
                Customer Support & Store Information
              </h3>
              <p className="text-xs text-slate-400">
                Direct WhatsApp helpline, email support, and physical store pickup location.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">{t.settings.whatsapp}</label>
              <input
                type="text"
                value={formData.whatsappNumber}
                onChange={(e) => handleChange('whatsappNumber', e.target.value)}
                placeholder="+8801750889922"
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300">{t.settings.supportEmail}</label>
              <input
                type="email"
                value={formData.supportEmail}
                onChange={(e) => handleChange('supportEmail', e.target.value)}
                placeholder="support@trendifysherpur.com"
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-slate-300">Physical Store Pickup / Return Address</label>
              <input
                type="text"
                value={formData.physicalStoreAddress || ''}
                onChange={(e) => handleChange('physicalStoreAddress', e.target.value)}
                placeholder="Raghunath Bazar, Sherpur Sadar, Sherpur 2190"
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
