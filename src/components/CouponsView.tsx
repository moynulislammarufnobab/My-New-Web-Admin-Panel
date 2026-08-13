import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { Coupon } from '../types';
import { 
  Plus, 
  TicketPercent, 
  Edit3, 
  Trash2, 
  Calendar, 
  DollarSign, 
  Check, 
  X,
  Sparkles
} from 'lucide-react';

export const CouponsView: React.FC = () => {
  const { t, addNotification } = useAuth();
  const { coupons, addCoupon, updateCoupon, deleteCoupon } = useStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'fixed' | 'percentage'>('fixed');
  const [discountValue, setDiscountValue] = useState<number>(100);
  const [minOrderAmount, setMinOrderAmount] = useState<number>(1000);
  const [expiryDate, setExpiryDate] = useState('2026-12-31');
  const [usageLimit, setUsageLimit] = useState<number>(500);
  const [isActive, setIsActive] = useState(true);

  const handleOpenAdd = () => {
    setEditingCoupon(null);
    setCode('SHERPUR100');
    setDiscountType('fixed');
    setDiscountValue(100);
    setMinOrderAmount(1000);
    setExpiryDate('2026-12-31');
    setUsageLimit(500);
    setIsActive(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: Coupon) => {
    setEditingCoupon(c);
    setCode(c.code);
    setDiscountType(c.discountType);
    setDiscountValue(c.discountValue);
    setMinOrderAmount(c.minOrderAmount || 0);
    setExpiryDate(c.expiryDate || '');
    setUsageLimit(c.usageLimit || 100);
    setIsActive(c.isActive);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || discountValue <= 0) return;

    if (editingCoupon) {
      await updateCoupon(editingCoupon.id, {
        code: code.trim().toUpperCase(),
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount),
        expiryDate,
        usageLimit: Number(usageLimit),
        isActive,
      });
    } else {
      await addCoupon({
        code: code.trim().toUpperCase(),
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount),
        expiryDate,
        usageLimit: Number(usageLimit),
        usedCount: 0,
        isActive,
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>{t.coupons.title}</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono border border-amber-500/30">
              {coupons.length} Promo Codes
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Create promotional codes (flat BDT or percentage), minimum cart values, and expiration rules.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{t.coupons.addNew}</span>
        </button>
      </div>

      {/* Coupons List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((coupon) => (
          <div
            key={coupon.id}
            className={`p-5 rounded-2xl bg-[#09162A] border transition-all flex flex-col justify-between ${
              coupon.isActive ? 'border-amber-500/40 shadow-sm' : 'border-slate-800 opacity-60'
            }`}
          >
            <div className="space-y-3">
              {/* Header Badge */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                    <TicketPercent className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-base font-black text-amber-300 tracking-wider">
                    {coupon.code}
                  </span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  coupon.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                }`}>
                  {coupon.isActive ? 'ACTIVE' : 'EXPIRED'}
                </span>
              </div>

              {/* Discount Amount */}
              <div className="text-2xl font-black text-white">
                {coupon.discountType === 'fixed' ? `৳${coupon.discountValue} OFF` : `${coupon.discountValue}% OFF`}
              </div>

              {/* Rules Info */}
              <div className="space-y-1.5 text-xs text-slate-400 pt-2 border-t border-slate-800">
                <div className="flex justify-between">
                  <span>Min. Order Value:</span>
                  <strong className="text-slate-200">৳{coupon.minOrderAmount.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Times Claimed:</span>
                  <strong className="text-amber-400 font-mono">{coupon.usedCount || 0} / {coupon.usageLimit || '∞'}</strong>
                </div>
                {coupon.expiryDate && (
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-500" /> Expiry:
                    </span>
                    <strong className="text-slate-300 font-mono">{coupon.expiryDate}</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 mt-3 border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => updateCoupon(coupon.id, { isActive: !coupon.isActive })}
                className="text-xs font-semibold text-slate-400 hover:text-white"
              >
                {coupon.isActive ? 'Deactivate' : 'Activate'}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleOpenEdit(coupon)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteCoupon(coupon.id)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Coupon Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-[#071326] border border-slate-700 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-[#0A2342] to-[#071326]">
              <h3 className="text-base font-bold text-white">
                {editingCoupon ? 'Edit Coupon' : t.coupons.addNew}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">{t.coupons.code} *</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. SHERPUR100"
                  className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white font-mono uppercase focus:outline-none focus:border-amber-500 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">{t.coupons.discountType}</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="fixed">{t.coupons.fixed}</option>
                    <option value="percentage">{t.coupons.percent}</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-amber-400">{t.coupons.value} *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Min. Order Total (৳)</label>
                  <input
                    type="number"
                    min={0}
                    value={minOrderAmount}
                    onChange={(e) => setMinOrderAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Expiry Date</label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs shadow-md shadow-amber-500/20"
                >
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
