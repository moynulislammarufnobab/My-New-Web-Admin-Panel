import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { ProductModal } from './ProductModal';
import { 
  Plus, 
  Search, 
  Filter, 
  Sparkles, 
  Edit3, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2, 
  Layers, 
  Tag, 
  Flame,
  ArrowUpDown,
  RefreshCw
} from 'lucide-react';

export const ProductsView: React.FC = () => {
  const { t, addNotification } = useAuth();
  const { products, addProduct, updateProduct, deleteProduct, toggleFlashSale, updateProductStock } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [newStockVal, setNewStockVal] = useState<number>(0);

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || (
        p.title.toLowerCase().includes(q) ||
        (p.sku && p.sku.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q))
      );

      const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
      const matchesStock = stockFilter === 'all' || (
        stockFilter === 'in_stock' ? p.stockCount > 0 :
        stockFilter === 'low_stock' ? p.stockCount > 0 && p.stockCount <= 5 :
        stockFilter === 'out_of_stock' ? p.stockCount <= 0 : true
      );

      return matchesSearch && matchesCat && matchesStock;
    });
  }, [products, searchQuery, selectedCategory, stockFilter]);

  const handleOpenAdd = () => {
    setProductToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setProductToEdit(p);
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (payload: Omit<Product, 'id'>) => {
    if (productToEdit) {
      await updateProduct(productToEdit.id, payload);
    } else {
      await addProduct(payload);
    }
  };

  const handleStockSave = async (id: string) => {
    await updateProductStock(id, newStockVal);
    setEditingStockId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header with Title and Add Product CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>{t.products.title}</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono border border-amber-500/30">
              {filteredProducts.length} items
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage inventory levels, flash deals, multiple variant sizes, and live selling prices.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{t.products.addNewProduct}</span>
        </button>
      </div>

      {/* Control Bar: Search & Category Filters */}
      <div className="p-4 rounded-2xl bg-[#09162A] border border-slate-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.products.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 bg-[#06101E] border border-slate-700/80 rounded-xl text-xs sm:text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2.5 bg-[#06101E] border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-300 focus:outline-none focus:border-amber-500"
          >
            <option value="all">{t.products.filterCategory}</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Stock Filter */}
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="px-3 py-2.5 bg-[#06101E] border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-300 focus:outline-none focus:border-amber-500"
          >
            <option value="all">{t.products.filterStock}</option>
            <option value="in_stock">{t.products.inStock}</option>
            <option value="low_stock">Low Stock (≤ 5 units)</option>
            <option value="out_of_stock">{t.products.outOfStock}</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredProducts.map((p) => {
          const mainImage = p.images?.[0] || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&q=80';
          const isLowStock = p.stockCount > 0 && p.stockCount <= 5;
          const isOutStock = p.stockCount <= 0;

          return (
            <div
              key={p.id}
              className={`rounded-2xl bg-[#09162A] border transition-all overflow-hidden flex flex-col justify-between ${
                p.isFlashSale ? 'border-amber-500/50 shadow-md shadow-amber-950/20' : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                {/* Product Image & Badges */}
                <div className="relative h-48 w-full bg-[#06101E] overflow-hidden group">
                  <img
                    src={mainImage}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09162A] via-transparent to-transparent opacity-80" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-[#0A2342]/90 backdrop-blur-md text-amber-300 text-[10px] font-bold border border-amber-500/30">
                      {p.category}
                    </span>
                    {p.isFlashSale && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-black flex items-center gap-1 shadow-md">
                        <Flame className="w-3 h-3 fill-slate-950" />
                        FLASH SALE {p.flashSaleDiscountPercent ? `-${p.flashSaleDiscountPercent}%` : ''}
                      </span>
                    )}
                  </div>

                  {/* Stock Status Badge */}
                  <div className="absolute top-3 right-3">
                    {isOutStock ? (
                      <span className="px-2 py-0.5 rounded-md bg-rose-950/90 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                        Out of Stock
                      </span>
                    ) : isLowStock ? (
                      <span className="px-2 py-0.5 rounded-md bg-amber-950/90 text-amber-300 text-[10px] font-bold border border-amber-500/40 flex items-center gap-1 animate-pulse">
                        <AlertTriangle className="w-3 h-3 text-amber-400" />
                        Only {p.stockCount} left
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-950/90 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                        {p.stockCount} in stock
                      </span>
                    )}
                  </div>

                  {/* SKU */}
                  {p.sku && (
                    <div className="absolute bottom-2 left-3 font-mono text-[10px] text-slate-300 bg-slate-900/80 px-1.5 py-0.5 rounded">
                      {p.sku}
                    </div>
                  )}
                </div>

                {/* Details Section */}
                <div className="p-4 space-y-3">
                  <h3 className="font-bold text-white text-sm line-clamp-1" title={p.title}>
                    {p.title}
                  </h3>

                  {/* Price Row */}
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-black text-amber-400">
                      ৳{p.price.toLocaleString()}
                    </span>
                    {p.originalPrice && p.originalPrice > p.price && (
                      <span className="text-xs text-slate-500 line-through">
                        ৳{p.originalPrice.toLocaleString()}
                      </span>
                    )}
                  </div>

                  {/* Sizes & Colors */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="text-slate-400 text-[10px]">Sizes:</span>
                    {p.sizes?.slice(0, 4).map((s) => (
                      <span key={s} className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 text-[10px] font-mono">
                        {s}
                      </span>
                    ))}
                  </div>

                  {/* Description preview */}
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>
                </div>
              </div>

              {/* Action Controls & Stock Quick Edit Footer */}
              <div className="p-4 pt-3 border-t border-slate-800/80 bg-[#071326]/60 space-y-2.5">
                {/* Inline Stock Quantity Editor */}
                <div className="flex items-center justify-between">
                  <div className="text-[11px] text-slate-400 font-medium">Inventory Stock:</div>
                  {editingStockId === p.id ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={0}
                        value={newStockVal}
                        onChange={(e) => setNewStockVal(Number(e.target.value))}
                        className="w-16 px-2 py-0.5 bg-[#06101E] border border-amber-500 rounded text-xs text-white font-bold text-center"
                      />
                      <button
                        onClick={() => handleStockSave(p.id)}
                        className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-bold"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingStockId(null)}
                        className="px-1.5 text-xs text-slate-400"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingStockId(p.id);
                        setNewStockVal(p.stockCount);
                      }}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold font-mono transition-colors"
                      title="Click to quickly adjust stock count"
                    >
                      {p.stockCount} Units ✎
                    </button>
                  )}
                </div>

                {/* 1-Click Flash Sale Toggle & Edit/Delete */}
                <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                  <button
                    onClick={() => toggleFlashSale(p.id, !p.isFlashSale, 25)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                      p.isFlashSale
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>{p.isFlashSale ? 'Flash Sale Active' : 'Make Flash Sale'}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(p)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                      title="Edit Product"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    {deleteConfirmId === p.id ? (
                      <div className="flex items-center gap-1 bg-rose-950 p-1 rounded-lg border border-rose-500/40">
                        <button
                          onClick={() => {
                            deleteProduct(p.id);
                            setDeleteConfirmId(null);
                          }}
                          className="px-1.5 py-0.5 bg-rose-600 text-white rounded text-[10px] font-bold"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-1 text-[10px] text-slate-400"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirmId(p.id)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Product Modal for Create & Edit */}
      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveProduct}
        productToEdit={productToEdit}
      />
    </div>
  );
};
