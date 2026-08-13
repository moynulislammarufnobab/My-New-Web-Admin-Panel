import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { X, Plus, Trash2, Image as ImageIcon, Sparkles } from 'lucide-react';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Omit<Product, 'id'>) => Promise<void>;
  productToEdit?: Product | null;
}

const DEFAULT_CATEGORIES = [
  "Men's Ethnic",
  "Women's Wear",
  "T-Shirts",
  "Winter Wear",
  "Accessories",
  "Footwear",
  "Kids & Teens"
];

const AVAILABLE_SIZES = ["S", "M", "L", "XL", "XXL", "Free Size", "Standard 12 Haat"];

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  onSave,
  productToEdit,
}) => {
  const { t } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number>(1200);
  const [originalPrice, setOriginalPrice] = useState<number>(1600);
  const [costPrice, setCostPrice] = useState<number>(750);
  const [category, setCategory] = useState("Men's Ethnic");
  const [images, setImages] = useState<string[]>(['']);
  const [sizes, setSizes] = useState<string[]>(['M', 'L', 'XL']);
  const [colors, setColors] = useState<string>('Navy Blue, Black');
  const [stockCount, setStockCount] = useState<number>(20);
  const [sku, setSku] = useState('TS-001');
  const [isFlashSale, setIsFlashSale] = useState(false);
  const [flashSaleDiscountPercent, setFlashSaleDiscountPercent] = useState<number>(20);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (productToEdit) {
      setTitle(productToEdit.title || '');
      setDescription(productToEdit.description || '');
      setPrice(productToEdit.price || 0);
      setOriginalPrice(productToEdit.originalPrice || 0);
      setCostPrice(productToEdit.costPrice || 0);
      setCategory(productToEdit.category || DEFAULT_CATEGORIES[0]);
      setImages(productToEdit.images?.length ? productToEdit.images : ['']);
      setSizes(productToEdit.sizes || []);
      setColors(productToEdit.colors?.join(', ') || '');
      setStockCount(productToEdit.stockCount ?? 10);
      setSku(productToEdit.sku || '');
      setIsFlashSale(!!productToEdit.isFlashSale);
      setFlashSaleDiscountPercent(productToEdit.flashSaleDiscountPercent || 20);
    } else {
      // Reset form
      setTitle('');
      setDescription('');
      setPrice(1500);
      setOriginalPrice(2000);
      setCostPrice(900);
      setCategory(DEFAULT_CATEGORIES[0]);
      setImages(['https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?w=800&q=80']);
      setSizes(['M', 'L', 'XL']);
      setColors('Black, Navy Blue');
      setStockCount(25);
      setSku(`TS-${Math.floor(100 + Math.random() * 900)}`);
      setIsFlashSale(false);
      setFlashSaleDiscountPercent(20);
    }
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  const handleAddImageField = () => {
    setImages([...images, '']);
  };

  const handleImageChange = (index: number, val: string) => {
    const updated = [...images];
    updated[index] = val;
    setImages(updated);
  };

  const handleRemoveImage = (index: number) => {
    if (images.length === 1) {
      setImages(['']);
    } else {
      setImages(images.filter((_, i) => i !== index));
    }
  };

  const handleToggleSize = (size: string) => {
    if (sizes.includes(size)) {
      setSizes(sizes.filter((s) => s !== size));
    } else {
      setSizes([...sizes, size]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || price <= 0) return;

    setIsSubmitting(true);
    const cleanedImages = images.filter((img) => img.trim().length > 0);
    const parsedColors = colors.split(',').map((c) => c.trim()).filter((c) => c.length > 0);

    const productPayload: Omit<Product, 'id'> = {
      title: title.trim(),
      description: description.trim(),
      price: Number(price),
      originalPrice: Number(originalPrice) || Number(price),
      costPrice: Number(costPrice) || 0,
      category,
      images: cleanedImages.length > 0 ? cleanedImages : ['https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&q=80'],
      sizes,
      colors: parsedColors,
      inStock: stockCount > 0,
      stockCount: Number(stockCount),
      sku: sku.trim(),
      isFlashSale,
      flashSaleDiscountPercent: isFlashSale ? Number(flashSaleDiscountPercent) : 0,
    };

    try {
      await onSave(productPayload);
    } catch (err) {
      console.error("Save product error:", err);
    } finally {
      setIsSubmitting(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-[#071326] border border-slate-700/80 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 md:p-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-[#0A2342] to-[#071326]">
          <div>
            <h3 className="text-base md:text-lg font-bold text-white">
              {productToEdit ? t.products.edit : t.products.addNewProduct}
            </h3>
            <p className="text-xs text-slate-400">
              Set pricing in BDT, inventory quantities, images, and flash sale options.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Title & SKU */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Product Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Premium Cotton Panjabi - Midnight Navy"
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">SKU / Item Code</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="TS-PAN-001"
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Pricing Grid (Sale Price, Original Price, Cost Price) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-amber-400">Selling Price (BDT ৳) *</label>
              <input
                type="number"
                required
                min={0}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-amber-500/50 rounded-xl text-sm font-bold text-white focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Original Price (for strikethrough)</label>
              <input
                type="number"
                min={0}
                value={originalPrice}
                onChange={(e) => setOriginalPrice(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-300 focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400">Estimated Cost Price (৳)</label>
              <input
                type="number"
                min={0}
                value={costPrice}
                onChange={(e) => setCostPrice(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-300 focus:outline-none"
              />
            </div>
          </div>

          {/* Category & Stock Quantity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500"
              >
                {DEFAULT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Available Stock Quantity (Units)</label>
              <input
                type="number"
                min={0}
                value={stockCount}
                onChange={(e) => setStockCount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Sizes Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Available Sizes</label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_SIZES.map((size) => {
                const selected = sizes.includes(size);
                return (
                  <button
                    type="button"
                    key={size}
                    onClick={() => handleToggleSize(size)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      selected
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                        : 'bg-[#06101E] text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Colors */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Colors (comma separated)</label>
            <input
              type="text"
              value={colors}
              onChange={(e) => setColors(e.target.value)}
              placeholder="e.g. Navy Blue, Maroon, Emerald Green, Black"
              className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Flash Sale Toggle */}
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <div>
                <span className="text-xs font-bold text-white block">Promote in Storefront Flash Sale</span>
                <span className="text-[11px] text-slate-400">Highlights item with special badge on store homepage</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isFlashSale && (
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={5}
                    max={90}
                    value={flashSaleDiscountPercent}
                    onChange={(e) => setFlashSaleDiscountPercent(Number(e.target.value))}
                    className="w-14 px-2 py-1 bg-[#06101E] border border-amber-500/40 rounded-lg text-xs text-center text-amber-300 font-bold"
                  />
                  <span className="text-xs text-amber-400 font-bold">% OFF</span>
                </div>
              )}
              <input
                type="checkbox"
                checked={isFlashSale}
                onChange={(e) => setIsFlashSale(e.target.checked)}
                className="w-5 h-5 rounded border-slate-700 text-amber-500 focus:ring-amber-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Image URLs */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300">Product Image URLs</label>
              <button
                type="button"
                onClick={handleAddImageField}
                className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Image Link
              </button>
            </div>
            {images.map((img, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="url"
                  value={img}
                  onChange={(e) => handleImageChange(idx, e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="flex-1 px-3.5 py-2 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                />
                {img && (
                  <img
                    src={img}
                    alt="preview"
                    className="w-8 h-8 rounded object-cover border border-slate-700 shrink-0"
                    onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                  />
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Detailed Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide craftsmanship details, fabric composition, care guide, etc."
              className="w-full px-3.5 py-2.5 bg-[#06101E] border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Footer Submit */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
            >
              {t.products.cancel}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : t.products.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
