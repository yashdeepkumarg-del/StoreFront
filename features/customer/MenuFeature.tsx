'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { Search, Compass, Heart, Plus, Clock, Gift, Sparkles } from 'lucide-react';
import { useRestaurant, MenuItem } from '@/context/RestaurantContext';

function MenuFeatureContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');

  const { 
    categories,
    menuItems, 
    wishlist, 
    setWishlist,
    setSelectedMenuItem,
     currentUser,
    isFirstTimeCustomer
  } = useRestaurant();
  const isFirstTime = isFirstTimeCustomer(currentUser?.phone || currentUser?.email);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showInStockOnly, setShowInStockOnly] = useState(false);

  const [prevCategoryParam, setPrevCategoryParam] = useState<string | null>(null);
  if (categoryParam !== prevCategoryParam) {
    setPrevCategoryParam(categoryParam);
    setSelectedCategory(categoryParam || 'All');
  }

  const handleToggleWishlist = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWishlist(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleOpenItemDetails = (item: MenuItem) => {
    setSelectedMenuItem(item);
  };

  // Filter retail catalog
  const filteredItems = menuItems.filter(item => {
    const q = searchTerm.toLowerCase();
    const matchesSearch = item.name.toLowerCase().includes(q) || 
                          item.description.toLowerCase().includes(q) ||
                          (item.itemCode && item.itemCode.toLowerCase().includes(q));
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesStock = !showInStockOnly || item.isAvailable;
    return matchesSearch && matchesCategory && matchesStock;
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in"
    >
      {/* First-Time Customer Welcome Banner */}
      {isFirstTime && (
        <div className="bg-gradient-to-r from-emerald-500/15 via-orange-500/10 to-emerald-500/15 border border-emerald-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-stone-800 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600 text-white rounded-xl shadow-sm shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
                <span>First-Time Customer Special Offer</span>
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md text-[10px] uppercase font-bold tracking-wider">10% OFF</span>
              </p>
              <p className="text-xs text-stone-600 mt-0.5">
                Enjoy an automatic 10% discount on your first order. No code needed—applied instantly at checkout!
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-bold text-emerald-800 font-mono shrink-0 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>10% Auto Applied</span>
          </div>
        </div>
      )}
      {/* Category selector & Search bar combined */}
      <div className="bg-white border border-stone-200 p-6 rounded-3xl shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row gap-4 justify-between">
          <div className="relative flex-grow max-w-xl">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search products by name, category, or SKU code..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-stone-50 border border-stone-200 rounded-2xl text-sm focus:outline-none focus:border-orange-500 transition-all font-medium"
            />
          </div>

          <div className="flex items-center gap-4">
            {/* Toggle In-Stock */}
            <button 
              onClick={() => setShowInStockOnly(prev => !prev)}
              className={`px-4 py-3 rounded-2xl border text-xs font-bold uppercase transition-all flex items-center gap-2 cursor-pointer ${showInStockOnly ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-50'}`}
            >
              <span className={`w-2.5 h-2.5 rounded-full ${showInStockOnly ? 'bg-emerald-500 animate-pulse' : 'bg-stone-300'}`} />
              In Stock Only
            </button>
          </div>
        </div>

       {/* Categories strip */}
        <div className="flex overflow-x-auto sm:flex-wrap gap-1.5 sm:gap-2 pt-2 border-t border-stone-100 pb-1 sm:pb-0 scrollbar-none">
          {['All', ...categories.map(c => typeof c === 'string' ? c : c.name)].map((cat) => (
            <button 
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-semibold tracking-wider transition-all cursor-pointer shrink-0 whitespace-nowrap ${selectedCategory === cat ? 'bg-orange-600 text-white shadow-md' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Catalog Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-20 bg-white border border-stone-200 rounded-3xl space-y-4">
          <Compass className="w-12 h-12 text-stone-300 mx-auto" />
          <p className="text-stone-500 text-sm font-semibold font-mono">No products found matching your selection.</p>
          <button 
            onClick={() => { setSearchTerm(''); setSelectedCategory('All'); setShowInStockOnly(false); }} 
            className="text-orange-600 font-bold text-xs hover:underline cursor-pointer"
          >
            Reset Filters
        </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {filteredItems.map((item) => (
            <div 
              key={item.id}
              onClick={() => handleOpenItemDetails(item)}
              className={`bg-white border border-stone-200/80 rounded-2xl overflow-hidden group hover:shadow-lg transition-all flex flex-col justify-between cursor-pointer ${!item.isAvailable ? 'opacity-65 grayscale' : ''}`}
            >
              <div className="relative h-32 sm:h-44 overflow-hidden bg-stone-100">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                />
                <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-wrap gap-1">
                  {item.itemCode && (
                    <span className="px-1.5 sm:px-2 py-0.5 rounded text-[8px] sm:text-[9px] font-mono font-bold uppercase tracking-wider text-white bg-stone-900/80 shadow-sm">
                      {item.itemCode}
                    </span>
                  )}
                  {item.isBestSeller && (
                    <span className="hidden xs:inline-block sm:inline-block px-1.5 sm:px-2 py-0.5 rounded text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-stone-950 bg-amber-400 shadow-sm">
                      Best Seller
                    </span>
                  )}
                  {!item.isAvailable && (
                    <span className="px-1.5 sm:px-2 py-0.5 rounded text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-white bg-stone-900 shadow-sm">
                      OUT OF STOCK
                    </span>
                  )}
                </div>
                <button 
                  onClick={(e) => handleToggleWishlist(item.id, e)}
                  className="absolute top-2 right-2 sm:top-3 sm:right-3 p-1 sm:p-1.5 bg-white/80 hover:bg-white text-stone-700 rounded-full shadow-sm hover:text-orange-600 transition-all cursor-pointer"
                >
                  <Heart className={`w-3.5 h-3.5 ${wishlist.includes(item.id) ? 'fill-orange-600 text-orange-600' : ''}`} />
                </button>
              </div>

               <div className="p-2.5 sm:p-4 flex-grow flex flex-col justify-between space-y-2 sm:space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between items-start gap-1">
                    <h4 className="font-display font-bold text-xs sm:text-base text-stone-900 leading-snug line-clamp-1 sm:line-clamp-none">{item.name}</h4>
                    <div className="text-right shrink-0">
                      <span className="font-mono font-bold text-orange-600 text-xs sm:text-sm block">₹{item.price}</span>
                      {Boolean(item.discountPrice && item.discountPrice > item.price) && (
                        <span className="font-mono text-[10px] text-stone-400 line-through block">₹{item.discountPrice}</span>
                      )}
                    </div>
                  </div>
                  <p className="text-stone-500 text-[10px] sm:text-xs leading-tight sm:leading-relaxed line-clamp-2">{item.description}</p>
                </div>

                <div className="pt-1.5 sm:pt-2 border-t border-stone-100 flex items-center justify-between gap-1">
                  <span className="text-[9px] sm:text-[10px] text-stone-400 font-mono truncate max-w-[65px] sm:max-w-none">
                    {item.category}
                  </span>
                  {item.isAvailable ? (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenItemDetails(item);
                      }}
                      className="px-2 sm:px-3 py-1 sm:py-1.5 bg-orange-600 text-white font-bold rounded-lg text-[10px] sm:text-xs hover:bg-orange-700 transition-all flex items-center gap-1 shadow-sm sm:shadow-md cursor-pointer shrink-0"
                    >
                      <Plus className="w-3 h-3" /> Add
                    </button>
                  ) : (
                    <span className="text-[9px] sm:text-[10px] text-stone-500 font-bold uppercase font-mono">Out of Stock</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

export default function MenuFeature() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <MenuFeatureContent />
    </Suspense>
  );
}
