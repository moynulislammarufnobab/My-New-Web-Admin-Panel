import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { Banner } from '../types';
import { 
  Plus, 
  Image as ImageIcon, 
  Edit3, 
  Trash2, 
  ExternalLink, 
  Check, 
  X,
  Layers,
  Sparkles
} from 'lucide-react';

export const BannersView: React.FC = () => {
  const { t, addNotification } = useAuth();
  const { banners, addBanner, updateBanner, deleteBanner } = useStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [type, setType] = useState<Banner['type']>('hero_slider');
  const [isActive, setIsActive] = useState(true);

  const handleOpenAdd = () => {
    setEditingBanner(null);
    setTitle('');
    setSubtitle('');
    setImageUrl('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80');
    setTargetUrl('/category/festive');
    setType('hero_slider');
    setIsActive(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (b: Banner) => {
    setEditingBanner(b);
    setTitle(b.title);
    setSubtitle(b.subtitle || '');
    setImageUrl(b.imageUrl);
    setTargetUrl(b.targetUrl || '');
    setType(b.type);
    setIsActive(b.isActive);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) return;

    if (editingBanner) {
      await updateBanner(editingBanner.id, {
        title: title.trim(),
        subtitle: subtitle.trim(),
        imageUrl: imageUrl.trim(),
        targetUrl: targetUrl.trim(),
        type,
        isActive,
      });
    } else {
      await addBanner({
        title: title.trim(),
        subtitle: subtitle.trim(),
        imageUrl: imageUrl.trim(),
        targetUrl: targetUrl.trim(),
        type,
        isActive,
        orderIndex: banners.length + 1,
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
            <span>{t.banners.title}</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono border border-amber-500/30">
              {banners.length} Active
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure homepage hero carousels, seasonal promotional cards, and category banner redirects.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{t.banners.addNew}</span>
        </button>
      </div>

      {/* Banners Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {banners.map((banner) => (
          <div
            key={banner.id}
            className={`rounded-2xl bg-[#09162A] border overflow-hidden transition-all flex flex-col justify-between ${
              banner.isActive ? 'border-slate-800 hover:border-amber-500/40' : 'border-slate-800/40 opacity-60'
            }`}
          >
            <div>
              {/* Image Preview */}
              <div className="relative h-44 w-full bg-[#06101E] overflow-hidden">
                <img
                  src={banner.imageUrl}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09162A] via-transparent to-transparent opacity-90" />

                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-[#06101E]/90 backdrop-blur-md text-[10px] font-bold text-amber-300 border border-amber-500/30">
                    {banner.type === 'hero_slider' ? 'Hero Slider' : banner.type === 'promo_card' ? 'Promo Card' : 'Category'}
                  </span>
                </div>

                <div className="absolute top-3 right-3">
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                    banner.isActive ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {banner.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              {/* Text Info */}
              <div className="p-4 space-y-2">
                <h3 className="font-bold text-white text-sm line-clamp-1">{banner.title}</h3>
                {banner.subtitle && (
                  <p className="text-xs text-slate-400 line-clamp-2">{banner.subtitle}</p>
                )}
                {banner.targetUrl && (
                  <div className="flex items-center gap-1 text-[11px] text-amber-400 font-mono">
                    <ExternalLink className="w-3 h-3" />
                    <span className="truncate">{banner.targetUrl}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 pt-3 border-t border-slate-800/80 bg-[#071326]/60 flex items-center justify-between">
              <button
                onClick={() => updateBanner(banner.id, { isActive: !banner.isActive })}
                className="text-xs font-semibold text-slate-400 hover:text-white"
              >
                Toggle {banner.isActive ? 'Off' : 'On'}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleOpenEdit(banner)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteBanner(banner.id)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Banner Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-[#071326] border border-slate-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-[#0A2342] to-[#071326]">
              <h3 className="text-base font-bold text-white">
                {editingBanner ? 'Edit Banner' : t.banners.addNew}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Banner Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Eid Festive Collection"
                  className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Subtitle / Offer Line</label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Up to 30% OFF with fast Sherpur delivery"
                  className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Image URL *</label>
                <input
                  type="url"
                  required
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Placement Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="hero_slider">{t.banners.heroSlider}</option>
                    <option value="promo_card">{t.banners.promoCard}</option>
                    <option value="category_banner">{t.banners.categoryBanner}</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Target Redirect Link</label>
                  <input
                    type="text"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="/category/festive"
                    className="w-full px-3 py-2 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-[#06101E] border border-slate-700">
                <span className="text-xs font-bold text-slate-200">Active on Storefront</span>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-5 h-5 rounded border-slate-700 text-amber-500 focus:ring-amber-500 cursor-pointer"
                />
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
                  Save Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
