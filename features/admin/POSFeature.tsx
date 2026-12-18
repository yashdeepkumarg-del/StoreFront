'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useRestaurant, MenuItem, Order, OrderStatus } from '@/context/RestaurantContext';
import {
  Search,
  Printer,
  Barcode,
  ReceiptText,
  MessageSquare,
  LayoutGrid,
  List,
  Trash2,
  X,
  Plus,
  ShoppingCart,
} from 'lucide-react';

export default function POSFeature() {
  const {
    categories,
    menuItems,
    orders,
    gstRate,
    addOrder,
    updateOrderStatus,
    updatePaymentStatus
  } = useRestaurant();

  const pathname = usePathname() || '';

  // Search, Barcode Scan & Filter POS state
  const [posSearchTerm, setPosSearchTerm] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [posSelectedCategory, setPosSelectedCategory] = useState<string>('All');
  const [posViewMode, setPosViewMode] = useState<'grid' | 'list'>('grid');
  const [returnReasons, setReturnReasons] = useState<Record<string, string>>({});
  
  // Manual POS Cart
  interface POSCartItem {
    id: string;
    menuItem: MenuItem;
    quantity: number;
    selectedVariant?: MenuItem['variants'][0];
    selectedAddons: { name: string; price: number }[];
    notes?: string;
  }

  const [posCart, setPosCart] = useState<POSCartItem[]>([]);
  const [posCustomerName, setPosCustomerName] = useState('');
  const [posCustomerPhone, setPosCustomerPhone] = useState('');
  const [posOrderType, setPosOrderType] = useState<'Dine In' | 'Take Away' | 'Delivery'>('Dine In');
  const [activeBillSplit, setActiveBillSplit] = useState<number>(1);
  const [posPaymentMode, setPosPaymentMode] = useState<'UPI' | 'Card' | 'Cash on Delivery'>('UPI');
  const [posDiscount, setPosDiscount] = useState<number>(0); 
  const [activeReceiptOrder, setActiveReceiptOrder] = useState<Order | null>(null);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  // POS Add-ons Customization Modal State
  const [posCustomizingItem, setPosCustomizingItem] = useState<MenuItem | null>(null);
  const [posCustomVariant, setPosCustomVariant] = useState<MenuItem['variants'][0] | undefined>(undefined);
  const [posCustomAddons, setPosCustomAddons] = useState<{ name: string; price: number }[]>([]);
  const [posCustomQuantity, setPosCustomQuantity] = useState<number>(1);
  const [posCustomNotes, setPosCustomNotes] = useState<string>('');

  const showAlert = (msg: string) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(null), 3000);
  };

  const handleOpenPOSCustomizer = (item: MenuItem) => {
    if (!item.isAvailable) {
      showAlert('This product is currently OUT OF STOCK!');
      return;
    }
    setPosCustomizingItem(item);
    setPosCustomVariant(item.variants && item.variants.length > 0 ? item.variants[0] : undefined);
    setPosCustomAddons([]);
    setPosCustomQuantity(1);
    setPosCustomNotes('');
  };

  const handlePOSAddonToggle = (addon: { name: string; price: number }) => {
    setPosCustomAddons(prev =>
      prev.some(a => a.name === addon.name)
        ? prev.filter(a => a.name !== addon.name)
        : [...prev, addon]
    );
  };

  const handleConfirmAddCustomizedToPOSCart = () => {
    if (!posCustomizingItem) return;
    const addonsKey = posCustomAddons.map(a => a.name).sort().join(',');
    const variantKey = posCustomVariant ? posCustomVariant.name : '';
    const trimmedNotes = posCustomNotes.trim();
    const cartItemId = `pos-${posCustomizingItem.id}-${variantKey}-${addonsKey}-${trimmedNotes}`;

    setPosCart(prev => {
      const existingIndex = prev.findIndex(c => c.id === cartItemId);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += posCustomQuantity;
        return updated;
      } else {
        return [...prev, {
          id: cartItemId,
          menuItem: posCustomizingItem,
          quantity: posCustomQuantity,
          selectedVariant: posCustomVariant,
          selectedAddons: posCustomAddons,
          notes: trimmedNotes || undefined
        }];
      }
    });

    showAlert(`Added "${posCustomizingItem.name}" ${posCustomAddons.length > 0 ? `with ${posCustomAddons.length} add-on(s)` : ''} to POS cart!`);
    setPosCustomizingItem(null);
  };

  const handleQuickAddToPOSCart = (item: MenuItem) => {
    if (!item.isAvailable) {
      showAlert('This product is currently OUT OF STOCK!');
      return;
    }
    if ((item.addons && item.addons.length > 0) || (item.variants && item.variants.length > 0)) {
      handleOpenPOSCustomizer(item);
      return;
    }

    const cartItemId = `pos-${item.id}`;
    setPosCart(prev => {
      const existingIndex = prev.findIndex(c => c.id === cartItemId);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      } else {
        return [...prev, {
          id: cartItemId,
          menuItem: item,
          quantity: 1,
          selectedAddons: []
        }];
      }
    });
  };

  const getPOSItemUnitPrice = (item: POSCartItem) => {
    const base = item.menuItem.price;
    const variantPrice = item.selectedVariant ? item.selectedVariant.price : 0;
    const addonsPrice = (item.selectedAddons || []).reduce((sum, a) => sum + a.price, 0);
    return base + variantPrice + addonsPrice;
  };

  const posCartSubtotal = posCart.reduce((sum, item) => sum + getPOSItemUnitPrice(item) * item.quantity, 0);

  const handlePOSCartQuantity = (idx: number, change: number) => {
    setPosCart(prev => {
      const updated = [...prev];
      updated[idx].quantity += change;
      if (updated[idx].quantity <= 0) {
        return updated.filter((_, i) => i !== idx);
      }
      return updated;
    });
  };

  const handlePOSCartNotes = (idx: number, notes: string) => {
    setPosCart(prev => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], notes };
      return updated;
    });
  };

  const handleBarcodeScan = (e: React.FormEvent) => {
    e.preventDefault();
    const query = barcodeInput.trim().toLowerCase();
    if (!query) return;
    const match = menuItems.find(
      item =>
        (item.itemCode && item.itemCode.toLowerCase() === query) ||
        item.id.toLowerCase() === query ||
        item.name.toLowerCase() === query
    );
    if (!match) {
      showAlert(`No product found for SKU / Barcode "${barcodeInput.trim()}"`);
      return;
    }
    handleQuickAddToPOSCart(match);
    setBarcodeInput('');
    showAlert(`Scanned & added "${match.name}" to POS cart!`);
  };

  const handlePOSOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (posCart.length === 0) return;

    // Subtotal
    const subtotal = posCartSubtotal;
    const gstAmount = Math.round(subtotal * (gstRate / 100) * 100) / 100;
    const finalTotal = Math.max(0, Math.round((subtotal + gstAmount - posDiscount) * 100) / 100);

    const formattedItems = posCart.map((item, idx) => ({
      id: `posi-${idx}-${Date.now()}`,
      menuItem: item.menuItem,
      quantity: item.quantity,
      selectedVariant: item.selectedVariant,
      selectedAddons: item.selectedAddons || [],
      notes: item.notes?.trim() || undefined
    }));

    const details = {
      items: formattedItems,
      customerName: posCustomerName || 'Walk-in Customer',
      customerPhone: posCustomerPhone || 'POS Counter',
      orderType: posOrderType,
      status: 'Delivered' as const, 
      paymentStatus: 'Paid' as const,
      paymentMode: posPaymentMode,
      couponDiscount: posDiscount,
      gst: gstAmount,
      subtotal,
      total: finalTotal
    };

    const placed = addOrder(details);

    setActiveReceiptOrder(placed);
    setPosCart([]);
    setPosCustomerName('');
    setPosCustomerPhone('');
    setPosDiscount(0);
    showAlert('POS Invoice Billed Successfully!');
  };

  const filteredMenuItems = menuItems.filter(item => {
    const q = posSearchTerm.toLowerCase();
    const matchesSearch = item.name.toLowerCase().includes(q) ||
                          (item.itemCode && item.itemCode.toLowerCase().includes(q)) ||
                          item.id.toLowerCase().includes(q);
    const matchesCategory = posSelectedCategory === 'All' || item.category === posSelectedCategory;
    return matchesSearch && matchesCategory;
  });

  // ----------------------------------------------------
  // SUB-ROUTE PATH LOGIC
  // ----------------------------------------------------
  const isOrdersView = pathname.includes('/admin/pos/orders');
  const isHistoryView = pathname.includes('/admin/pos/order-history');
  const isReturnsView = pathname.includes('/admin/pos/returns');

  return (
    <div className="space-y-6 animate-fade-in relative">
      
      {alertMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-blue-600 text-white px-5 py-3 rounded-2xl shadow-xl border border-blue-500 font-semibold text-xs">
          {alertMsg}
        </div>
      )}

      {/* ----------------------------------------------------
          1. ORIGINAL BILLING VIEW (DEFAULT)
         ---------------------------------------------------- */}
      {!isOrdersView && !isHistoryView && !isReturnsView && (
        <div className="space-y-5">
          {/* WMS POS Hero Banner */}
          <div className="pa-hero px-6 py-4 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[44px] h-[44px] rounded-[13px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <ReceiptText className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.3rem] font-extrabold text-white leading-tight m-0">
                  Cashier POS Billing Terminal
                </h2>
                <p className="text-[0.83rem] text-white/85 font-medium mt-0.5 m-0">
                  Barcode scan, instant SKU search, GST billing &amp; split-payment checkout
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 border border-white/30 text-xs font-semibold text-white">
                {menuItems.length} Catalog SKUs
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#0D235C] text-xs font-bold shadow-sm">
                <ShoppingCart className="w-3.5 h-3.5" />
                {posCart.reduce((s, i) => s + i.quantity, 0)} Items in Cart
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* POS Left Panel: Barcode Scanner, Filters & Scalable Catalog */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-4">
              {/* Scanner + Search + View Toggle Card */}
              <div className="wms-card p-3.5 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <form onSubmit={handleBarcodeScan} className="flex gap-2">
                    <div className="relative flex-grow">
                      <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 text-[#2563EB] w-4 h-4" />
                      <input
                        type="text"
                        placeholder="Scan barcode or SKU + Enter..."
                        value={barcodeInput}
                        onChange={(e) => setBarcodeInput(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-3.5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0"
                    >
                      Scan Add
                    </button>
                  </form>

                  <div className="flex gap-2">
                    <div className="relative flex-grow">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <input
                        type="text"
                        placeholder="Filter by name, SKU, or ID..."
                        value={posSearchTerm}
                        onChange={(e) => setPosSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                      />
                      {posSearchTerm && (
                        <button
                          type="button"
                          onClick={() => setPosSearchTerm('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                          aria-label="Clear search"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPosViewMode('grid')}
                        title="Grid View"
                        className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                          posViewMode === 'grid'
                            ? 'bg-[#2563EB] text-white shadow-xs'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        <LayoutGrid className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPosViewMode('list')}
                        title="Compact List View (for large catalogs)"
                        className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                          posViewMode === 'list'
                            ? 'bg-[#2563EB] text-white shadow-xs'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        <List className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Scrollable Category Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setPosSelectedCategory('All')}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap border cursor-pointer transition-all ${
                      posSelectedCategory === 'All'
                        ? 'bg-gradient-to-br from-[#102B6B] to-[#2563EB] border-[#1D4ED8] text-white shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-[#2563EB] hover:text-[#1D4ED8]'
                    }`}
                  >
                    All ({menuItems.length})
                  </button>
                  {categories.map((c) => {
                    const catName = typeof c === 'string' ? c : c.name;
                    const count = menuItems.filter((m) => m.category === catName).length;
                    const active = posSelectedCategory === catName;
                    return (
                      <button
                        key={catName}
                        type="button"
                        onClick={() => setPosSelectedCategory(catName)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap border cursor-pointer transition-all ${
                          active
                            ? 'bg-gradient-to-br from-[#102B6B] to-[#2563EB] border-[#1D4ED8] text-white shadow-xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-[#2563EB] hover:text-[#1D4ED8]'
                        }`}
                      >
                        {catName} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scrollable Product Grid / Compact List */}
              {filteredMenuItems.length === 0 ? (
                <div className="wms-card p-10 text-center space-y-2">
                  <p className="text-sm font-bold text-slate-700">No products match your filter</p>
                  <p className="text-xs text-slate-500">Try clearing the search query or switching category.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setPosSearchTerm('');
                      setPosSelectedCategory('All');
                    }}
                    className="mt-2 px-4 py-1.5 rounded-full bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : posViewMode === 'grid' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5 max-h-[calc(100vh-290px)] overflow-y-auto pr-1">
                  {filteredMenuItems.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleQuickAddToPOSCart(item)}
                      className={`wms-card p-3.5 cursor-pointer hover:border-[#2563EB] hover:-translate-y-0.5 transition-all flex flex-col justify-between min-h-[126px] group ${
                        !item.isAvailable ? 'opacity-50 grayscale pointer-events-none' : ''
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-start gap-1">
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full truncate">
                            {item.itemCode || `SKU-${item.id}`}
                          </span>
                          {((item.addons && item.addons.length > 0) ||
                            (item.variants && item.variants.length > 0)) && (
                            <span className="text-[9px] bg-[#DBEAFE] text-[#1D4ED8] font-bold px-1.5 py-0.5 rounded-full border border-[#BFDBFE] shrink-0">
                              +Variants
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-xs text-[#0F172A] leading-snug line-clamp-2 group-hover:text-[#2563EB] transition-colors">
                          {item.name}
                        </h4>
                        <p className="text-[10px] text-slate-500 truncate">{item.category}</p>
                      </div>
                      <div className="flex justify-between items-center pt-2 mt-2 border-t border-slate-100">
                        <span className="text-sm text-[#1D4ED8] font-extrabold">₹{item.price}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            item.isAvailable
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {item.isAvailable ? '+ Add' : 'Out'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="wms-card max-h-[calc(100vh-290px)] overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr>
                        <th className="w-12 text-center">#</th>
                        <th>Product</th>
                        <th>SKU</th>
                        <th>Category</th>
                        <th className="text-right">Price</th>
                        <th className="text-right">Add</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMenuItems.map((item, idx) => (
                        <tr
                          key={item.id}
                          onClick={() => item.isAvailable && handleQuickAddToPOSCart(item)}
                          className={`${
                            item.isAvailable
                              ? 'cursor-pointer'
                              : 'opacity-50 pointer-events-none'
                          }`}
                        >
                          <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                          <td className="font-bold text-slate-900">{item.name}</td>
                          <td className="text-slate-500 font-semibold">
                            {item.itemCode || `SKU-${item.id}`}
                          </td>
                          <td className="text-slate-600">{item.category}</td>
                          <td className="text-right font-extrabold text-[#1D4ED8]">₹{item.price}</td>
                          <td className="text-right">
                            <button
                              type="button"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[#1D4ED8] hover:bg-[#2563EB] hover:text-white font-bold text-[11px] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" /> Add
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* POS Right Panel: Sticky Live Cart & Checkout */}
            <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20">
              <div className="wms-card flex flex-col justify-between">
                <div className="wms-card-header flex justify-between items-center gap-2">
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4 text-[#2563EB]" />
                    <p className="font-bold text-sm text-[#0F172A]">Active POS Cart</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] px-2.5 py-0.5 rounded-full">
                      #{orders.length + 1001}
                    </span>
                    {posCart.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setPosCart([])}
                        title="Clear Cart"
                        className="p-1 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-4 space-y-4">
                  <form id="pos-billing-form" onSubmit={handlePOSOrderSubmit} className="grid grid-cols-2 gap-2.5">
                    <div className="col-span-2">
                      <label>Customer Name</label>
                      <input
                        type="text"
                        placeholder="Walk-in Customer / Member name"
                        value={posCustomerName}
                        onChange={(e) => setPosCustomerName(e.target.value)}
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                      />
                    </div>
                    <div>
                      <label>Mobile Phone</label>
                      <input
                        type="tel"
                        placeholder="Customer mobile"
                        value={posCustomerPhone}
                        onChange={(e) => setPosCustomerPhone(e.target.value)}
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                      />
                    </div>
                    <div>
                      <label>Channel</label>
                      <select
                        value={posOrderType}
                        onChange={(e) => setPosOrderType(e.target.value as any)}
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 cursor-pointer"
                      >
                        <option value="Dine In">Walk-In Counter</option>
                        <option value="Take Away">In-Store Pickup</option>
                        <option value="Delivery">Home Delivery</option>
                      </select>
                    </div>
                  </form>

                  {/* Cart Items List */}
                  <div className="space-y-2.5 pt-3 border-t border-slate-100 max-h-[260px] overflow-y-auto pr-1">
                    {posCart.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-xs">
                        POS cart empty. Scan a barcode or tap products on the left to add.
                      </div>
                    ) : (
                      posCart.map((item, idx) => {
                        const unitPrice = getPOSItemUnitPrice(item);
                        return (
                          <div key={item.id || idx} className="space-y-1.5 border-b border-slate-100 pb-2.5 text-xs">
                            <div className="flex justify-between items-start gap-2">
                              <div className="space-y-0.5 min-w-0 flex-1">
                                <p className="font-bold text-slate-900 truncate">{item.menuItem.name}</p>
                                {item.selectedVariant && (
                                  <p className="text-[10px] text-amber-700 font-medium">
                                    Variant: {item.selectedVariant.name} (+₹{item.selectedVariant.price})
                                  </p>
                                )}
                                {item.selectedAddons && item.selectedAddons.length > 0 && (
                                  <p className="text-[10px] text-blue-600 leading-snug">
                                    + Addons: {item.selectedAddons.map(a => `${a.name} (+₹${a.price})`).join(', ')}
                                  </p>
                                )}
                                <p className="text-[10px] text-slate-500">₹{unitPrice} each</p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                                  <button type="button" onClick={() => handlePOSCartQuantity(idx, -1)} className="px-2 py-0.5 text-slate-600 hover:bg-slate-200 cursor-pointer font-bold">-</button>
                                  <span className="font-bold px-2 text-[11px] text-slate-900">{item.quantity}</span>
                                  <button type="button" onClick={() => handlePOSCartQuantity(idx, 1)} className="px-2 py-0.5 text-slate-600 hover:bg-slate-200 cursor-pointer font-bold">+</button>
                                </div>
                                <span className="font-extrabold text-[#0F172A] w-14 text-right">₹{unitPrice * item.quantity}</span>
                              </div>
                            </div>
                            <div className="relative">
                              <MessageSquare className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                type="text"
                                value={item.notes || ''}
                                onChange={(e) => handlePOSCartNotes(idx, e.target.value)}
                                aria-label={`Remark for ${item.menuItem.name}`}
                                placeholder="Item remark (gift wrap, serial #, warranty)..."
                                className="w-full pl-7 pr-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-800 placeholder:text-slate-400"
                              />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Calculations & Submit button */}
                  {posCart.length > 0 && (
                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <div className="bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl flex justify-between items-center text-xs">
                        <span className="text-slate-600 font-semibold">Split Payment:</span>
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => setActiveBillSplit(s => Math.max(1, s - 1))} className="px-2 py-0.5 bg-white border border-slate-200 rounded text-xs cursor-pointer font-bold">-</button>
                          <span className="font-bold text-slate-900">{activeBillSplit} ways</span>
                          <button type="button" onClick={() => setActiveBillSplit(s => s + 1)} className="px-2 py-0.5 bg-white border border-slate-200 rounded text-xs cursor-pointer font-bold">+</button>
                        </div>
                      </div>
                      {activeBillSplit > 1 && (
                        <p className="text-[11px] font-bold text-[#2563EB] text-right">
                          ₹{(posCartSubtotal / activeBillSplit).toFixed(1)} per share
                        </p>
                      )}

                      <div className="space-y-1.5 text-xs text-slate-600">
                        <div className="flex justify-between"><span>Cart Subtotal:</span> <span className="font-bold text-slate-900">₹{posCartSubtotal}</span></div>
                        <div className="flex justify-between"><span>GST CGST+SGST ({gstRate}%):</span> <span className="font-bold text-slate-900">₹{Math.round(posCartSubtotal * (gstRate / 100) * 100) / 100}</span></div>
                        <div className="flex justify-between items-center">
                          <span>Operator Discount:</span>
                          <input
                            type="number"
                            value={posDiscount}
                            onChange={(e) => setPosDiscount(parseInt(e.target.value) || 0)}
                            className="w-20 px-2 py-1 bg-slate-50 border border-slate-200 text-xs text-slate-900 text-right font-bold"
                          />
                        </div>
                        <div className="flex justify-between items-center text-sm font-extrabold text-[#0F172A] px-3 py-2.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] mt-1">
                          <span>Bill Final Net:</span>
                          <span className="text-base text-[#1D4ED8]">
                            ₹{Math.max(0, posCartSubtotal + Math.round(posCartSubtotal * (gstRate / 100) * 100) / 100 - posDiscount)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-1">
                        <select
                          value={posPaymentMode}
                          onChange={(e) => setPosPaymentMode(e.target.value as any)}
                          className="col-span-1 px-2 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-bold text-slate-900 cursor-pointer"
                        >
                          <option value="UPI">UPI Sync</option>
                          <option value="Card">Card Tap</option>
                          <option value="Cash on Delivery">Cash Drawer</option>
                        </select>
                        <button
                          type="submit"
                          form="pos-billing-form"
                          className="col-span-2 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold rounded-xl text-xs transition-all shadow-[0_6px_18px_-4px_rgba(37,99,235,0.48)] flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Printer className="w-4 h-4" /> Billed &amp; Print GST Bill
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          2. FULFILLMENT & DISPATCH QUEUE VIEW
         ---------------------------------------------------- */}
      {isOrdersView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <ReceiptText className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Order Fulfillment &amp; Dispatch Queue</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Pick, pack, and dispatch pending online and store pickup orders</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').map((order) => (
              <div key={order.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_8px_24px_-14px_rgba(15,23,42,0.16)] hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-16px_rgba(15,23,42,0.22)] transition-all">
                <div
                  className="px-5 py-3.5 border-b border-slate-200 flex justify-between items-start gap-2"
                  style={{ background: 'linear-gradient(90deg, #F8FAFC 0%, #EFF6FF 100%)' }}
                >
                  <div className="min-w-0">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8]">
                      {order.orderType === 'Dine In' ? 'Counter' : order.orderType === 'Take Away' ? 'Store Pickup' : 'Delivery'} &bull; {order.id}
                    </span>
                    <h3 className="font-extrabold text-[#0F172A] text-sm mt-2 truncate">{order.customerName}</h3>
                    {order.customerAddress && <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{order.customerAddress}</p>}
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-white border border-blue-200 text-[#2563EB] shrink-0">
                    {order.status}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    {order.items.map((i, idx) => {
                      const variantPrice = i.selectedVariant ? i.selectedVariant.price : 0;
                      const addonsTotal = (i.selectedAddons || []).reduce((sum, a) => sum + a.price, 0);
                      const lineUnitPrice = i.menuItem.price + variantPrice + addonsTotal;
                      return (
                        <div key={idx} className="flex justify-between items-start text-xs text-slate-700 pb-1.5 border-b border-slate-100 last:border-b-0 last:pb-0">
                          <div className="space-y-0.5 max-w-[210px]">
                            <p className="font-semibold text-slate-900">{i.menuItem.name} &times;{i.quantity}</p>
                            {i.selectedVariant && (
                              <p className="text-[10px] text-amber-700 font-medium">Variant: {i.selectedVariant.name}</p>
                            )}
                            {i.selectedAddons && i.selectedAddons.length > 0 && (
                              <p className="text-[10px] text-blue-600 font-medium">
                                + Addons: {i.selectedAddons.map(a => `${a.name} (+₹${a.price})`).join(', ')}
                              </p>
                            )}
                            {i.notes && (
                              <p className="text-[10px] text-slate-500 italic">Remark: {i.notes}</p>
                            )}
                          </div>
                          <span className="font-bold text-slate-800">₹{lineUnitPrice * i.quantity}</span>
                        </div>
                      );
                    })}
                    {order.items.length === 0 && (
                      <p className="text-xs text-slate-400 italic py-2 text-center">No line items recorded</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 pt-3 border-t border-slate-100">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        updateOrderStatus(order.id, 'Preparing');
                        showAlert(`Order ${order.id} is now PACKING`);
                      }}
                      className="flex-grow py-2 bg-slate-100 hover:bg-slate-200 text-slate-900 text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                    >
                      Start Packing
                    </button>
                    <button 
                      onClick={() => {
                        updateOrderStatus(order.id, 'Ready');
                        showAlert(`Order ${order.id} is marked READY for Pickup / Dispatch`);
                      }}
                      className="flex-grow py-2 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                    >
                      Ready / Dispatched
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        updateOrderStatus(order.id, 'Delivered');
                        updatePaymentStatus(order.id, 'Paid');
                        showAlert(`Order ${order.id} marked as DELIVERED & PAID`);
                      }}
                      className="flex-grow py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                    >
                      Complete &amp; Close
                    </button>
                    <button 
                      onClick={() => {
                        updateOrderStatus(order.id, 'Cancelled');
                        showAlert(`Order ${order.id} has been CANCELLED`);
                      }}
                      className="py-2 px-3 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                    >
                      Cancel Order
                    </button>
                  </div>
                  </div>
                </div>
              </div>
            ))}
            {orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length === 0 && (
              <div className="col-span-full py-16 bg-white border border-dashed border-slate-200 text-center rounded-2xl text-slate-500 font-mono text-xs">
                No pending fulfillment orders in queue.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          3. HISTORIC ORDERS LEDGER VIEW
         ---------------------------------------------------- */}
      {isHistoryView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <ReceiptText className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Interactive Orders Ledger</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Comprehensive log of all completed, pending and cancelled retail transactions in StoreDB</p>
              </div>
            </div>
          </div>

          <div className="wms-card">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-mono uppercase text-slate-500">
                    <th className="w-16 text-center">Sr. No</th>
                    <th className="p-4">Order Details</th>
                    <th className="p-4">Customer Details</th>
                    <th className="p-4">Method &amp; Type</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Bill Net</th>
                    <th className="p-4 text-center">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {orders.map((order, idx) => (
                    <tr key={order.id} className="hover:bg-slate-100 transition-all">
                      <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                      <td className="p-4">
                        <p className="font-bold text-slate-900 font-mono">{order.id}</p>
                        <p className="text-[10px] text-slate-500">{new Date(order.createdAt).toLocaleTimeString()}</p>
                      </td>
                      <td className="p-4">
                        <p className="font-semibold text-slate-900">{order.customerName}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{order.customerPhone}</p>
                      </td>
                      <td className="p-4 font-mono text-slate-500">
                        {order.orderType} • {order.paymentMode}
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${order.status === 'Delivered' ? 'bg-emerald-500/10 text-emerald-500' : order.status === 'Cancelled' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="p-4 font-mono font-bold text-blue-500">
                        ₹{order.total}
                      </td>
                      <td className="p-4 text-center">
                        <button 
                          onClick={() => setActiveReceiptOrder(order)}
                          className="p-2 bg-slate-100 hover:bg-blue-600 text-slate-700 hover:text-white rounded-lg transition-all cursor-pointer"
                        >
                          <ReceiptText className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500 font-mono">
                        No invoices registered in system ledger.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          4. RETURNS, EXCHANGES & REFUNDS VIEW
         ---------------------------------------------------- */}
      {isReturnsView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Printer className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Returns, Exchanges &amp; Refunds</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Process product returns, item exchanges, billing reversals, and refund authorizations</p>
              </div>
            </div>
          </div>

          <div className="wms-card">
            <div className="wms-card-header flex justify-between items-center">
              <span className="text-xs font-bold text-[#0F172A] uppercase">Invoiced Bills Ledger</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-mono uppercase text-slate-500">
                    <th className="w-16 text-center">Sr. No</th>
                    <th className="p-4">Invoice Code</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Paid Amount</th>
                    <th className="p-4">Return / Exchange Reason</th>
                    <th className="p-4">Gateway State</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {orders.map((order, idx) => (
                    <tr key={order.id} className="hover:bg-slate-100 transition-all">
                      <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                      <td className="p-4 font-mono font-bold text-slate-900">{order.id}</td>
                      <td className="p-4 text-slate-700 font-semibold">{order.customerName}</td>
                      <td className="p-4 font-mono text-blue-500 font-bold">₹{order.total}</td>
                      <td className="p-4">
                        <select
                          value={returnReasons[order.id] || 'Defective / Damaged'}
                          onChange={(e) => setReturnReasons(prev => ({ ...prev, [order.id]: e.target.value }))}
                          className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-700"
                        >
                          <option value="Defective / Damaged">Defective / Damaged</option>
                          <option value="Size / Variant Exchange">Size / Variant Exchange</option>
                          <option value="Customer Changed Mind">Customer Changed Mind</option>
                          <option value="Billing Correction">Billing Correction</option>
                        </select>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${order.paymentStatus === 'Paid' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                          {order.paymentStatus === 'Paid' ? 'SETTLED' : 'REFUNDED/VOIDED'}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        {order.status !== 'Cancelled' ? (
                          <>
                            <button
                              onClick={() => {
                                const reason = returnReasons[order.id] || 'Size / Variant Exchange';
                                showAlert(`Exchange logged for ${order.id} (${reason})`);
                              }}
                              className="px-3 py-1.5 bg-amber-50 hover:bg-amber-600 text-amber-700 hover:text-white border border-amber-200 rounded-lg text-[10px] transition-all font-mono font-bold cursor-pointer"
                            >
                              Log Exchange
                            </button>
                            <button 
                              onClick={() => {
                                const reason = returnReasons[order.id] || 'Defective / Damaged';
                                updateOrderStatus(order.id, 'Cancelled');
                                updatePaymentStatus(order.id, 'Pending');
                                showAlert(`Refund processed for ${order.id} (${reason}).`);
                              }}
                              className="px-3 py-1.5 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white rounded-lg text-[10px] transition-all font-mono font-bold cursor-pointer"
                            >
                              Return &amp; Refund
                            </button>
                          </>
                        ) : (
                          <span className="text-[10px] font-mono text-slate-500 italic">Refunded / Void</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500 font-mono">
                        No transactions registered to refund.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* POS Add-ons Customization Dialog Overlay */}
      {posCustomizingItem && (
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 p-6 rounded-2xl max-w-md w-full shadow-2xl space-y-6 border border-slate-200 animate-fade-in">
            <div className="flex justify-between items-start border-b border-slate-200 pb-4">
              <div>
                <span className="text-[10px] font-mono text-blue-500 font-bold uppercase">Select Product Variant &amp; Options</span>
                <h3 className="font-display font-bold text-lg text-slate-900">{posCustomizingItem.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5 font-mono">Base Price: ₹{posCustomizingItem.price}</p>
              </div>
              <button 
                onClick={() => setPosCustomizingItem(null)}
                className="text-slate-500 hover:text-slate-900 hover:bg-slate-100 p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Variants */}
            {posCustomizingItem.variants && posCustomizingItem.variants.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] font-mono font-bold uppercase text-slate-500">Select Portion / Variant</p>
                <div className="grid grid-cols-2 gap-2">
                  {posCustomizingItem.variants.map((v) => (
                    <div 
                      key={v.name}
                      onClick={() => setPosCustomVariant(v)}
                      className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${posCustomVariant?.name === v.name ? 'border-[#2563EB] bg-blue-50 text-[#1D4ED8] font-bold' : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'}`}
                    >
                      <div className="flex justify-between items-center">
                        <span>{v.name}</span>
                        <span className="font-mono text-blue-600">+₹{v.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add-ons */}
            {posCustomizingItem.addons && posCustomizingItem.addons.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] font-mono font-bold uppercase text-slate-500">Choose Extra Add-ons</p>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {posCustomizingItem.addons.map((addon) => {
                    const isChecked = posCustomAddons.some(a => a.name === addon.name);
                    return (
                      <div 
                        key={addon.name}
                        onClick={() => handlePOSAddonToggle(addon)}
                        className={`p-3 rounded-xl border flex justify-between items-center cursor-pointer transition-all ${isChecked ? 'bg-blue-500/10 border-blue-500 text-blue-700 font-bold' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-200'}`}
                      >
                        <div className="flex items-center gap-2">
                          <input type="checkbox" checked={isChecked} onChange={() => {}} className="accent-blue-500 rounded cursor-pointer" />
                          <span className="font-medium text-xs">{addon.name}</span>
                        </div>
                        <span className="font-mono text-xs text-blue-600">+₹{addon.price}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Item Remark / Note Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase text-slate-500 block">
                Item Remark / Note (Optional)
              </label>
              <input
                type="text"
                value={posCustomNotes}
                onChange={(e) => setPosCustomNotes(e.target.value)}
                placeholder="e.g. Gift wrap, serial number, warranty check..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl text-xs text-slate-900 focus:outline-none"
              />
            </div>

            {/* Quantity & Summary */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <div>
                <p className="text-[10px] font-mono uppercase text-slate-500">Item Unit Net</p>
                <p className="text-lg font-bold font-mono text-blue-500">
                  ₹{(posCustomizingItem.price + (posCustomVariant?.price || 0) + posCustomAddons.reduce((s, a) => s + a.price, 0)) * posCustomQuantity}
                </p>
              </div>
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
                <button onClick={() => setPosCustomQuantity(q => Math.max(1, q - 1))} className="px-3 py-1.5 text-slate-700 hover:bg-slate-100 font-bold cursor-pointer">-</button>
                <span className="font-mono font-bold px-3 text-sm text-slate-900">{posCustomQuantity}</span>
                <button onClick={() => setPosCustomQuantity(q => q + 1)} className="px-3 py-1.5 text-slate-700 hover:bg-slate-100 font-bold cursor-pointer">+</button>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setPosCustomizingItem(null)}
                className="w-1/3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold rounded-xl text-xs transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmAddCustomizedToPOSCart}
                className="w-2/3 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Add to Billing Ticket
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Thermal GST Invoice Viewer Overlay */}
      {activeReceiptOrder && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white text-stone-900 p-6 rounded-2xl max-w-sm w-full shadow-2xl space-y-6 border border-stone-200">
            <div className="text-center font-mono text-xs border-b border-dashed border-stone-300 pb-4 space-y-1">
              <p className="font-bold text-base font-sans">STOREFRONT RETAIL</p>
              <p>D-45, Green Park Main, New Delhi</p>
              <p>GSTIN: 07AAAAB1234C1ZX</p>
              <p>Tel: +91 95482 11042</p>
            </div>

            <div className="font-mono text-[11px] space-y-1">
              <p>Invoice ID: {activeReceiptOrder.id}</p>
              <p>Date: {new Date(activeReceiptOrder.createdAt).toLocaleString()}</p>
              <p>Channel: {activeReceiptOrder.orderType === 'Dine In' ? 'Counter POS' : activeReceiptOrder.orderType === 'Take Away' ? 'Store Pickup' : 'Delivery'}</p>
              <p>Customer: {activeReceiptOrder.customerName}</p>
            </div>

            <div className="border-t border-b border-dashed border-stone-300 py-3 font-mono text-xs space-y-2">
              {activeReceiptOrder.items.map((item, idx) => {
                const variantPrice = item.selectedVariant ? item.selectedVariant.price : 0;
                const addonsTotal = (item.selectedAddons || []).reduce((sum, a) => sum + a.price, 0);
                const unitPrice = item.menuItem.price + variantPrice + addonsTotal;
                return (
                  <div key={idx} className="space-y-0.5">
                    <div className="flex justify-between font-bold">
                      <span>
                        {item.menuItem.name} {item.selectedVariant ? `(${item.selectedVariant.name})` : ''} x{item.quantity}
                      </span>
                      <span>₹{unitPrice * item.quantity}</span>
                    </div>
                    {item.menuItem.itemCode && (
                      <p className="text-[10px] text-stone-500">SKU: {item.menuItem.itemCode}</p>
                    )}
                    {item.selectedAddons && item.selectedAddons.length > 0 && (
                      <p className="text-[10px] text-stone-600 pl-2">
                        + Addons: {item.selectedAddons.map(a => `${a.name} (+₹${a.price})`).join(', ')}
                      </p>
                    )}
                    {item.notes && (
                      <p className="text-[10px] text-stone-700 pl-2 italic">
                        Remark: {item.notes}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="font-mono text-xs space-y-1 text-right">
              <p>Subtotal: ₹{activeReceiptOrder.subtotal}</p>
              <p>GST ({gstRate}%): ₹{activeReceiptOrder.gst}</p>
              {activeReceiptOrder.couponDiscount > 0 && <p className="text-red-600">Discount: -₹{activeReceiptOrder.couponDiscount}</p>}
              <p className="font-bold text-sm pt-2 border-t border-dashed border-stone-200 text-blue-600">GRAND TOTAL: ₹{activeReceiptOrder.total}</p>
            </div>

            <div className="text-center font-mono text-[10px] text-stone-400">
              <p>Thank you for shopping with us!</p>
              <p>Powered by StoreFront Retail POS</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="w-1/2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print Receipt
              </button>
              <button 
                onClick={() => setActiveReceiptOrder(null)}
                className="w-1/2 py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-bold rounded-xl text-xs transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
