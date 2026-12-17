'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Search, CheckCircle2, PackageCheck, Package, Check, ClipboardCheck } from 'lucide-react';
import { useRestaurant } from '@/context/RestaurantContext';

export default function TrackingFeature() {
  const { 
    orders, 
    trackingOrderId, 
    setTrackingOrderId, 
    currentUser 
  } = useRestaurant();

  const currentTrackingOrder = orders.find(o => o.id === trackingOrderId);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="max-w-2xl mx-auto px-4 py-8 space-y-8 animate-fade-in"
    >
      <div className="text-center">
        <h2 className="font-display text-3xl font-black text-stone-900">Live Order Tracking</h2>
        <p className="text-stone-500 text-sm mt-1">Follow your order from confirmation through store packing &amp; dispatch</p>
      </div>

      {/* Order selector/search */}
      <div className="bg-white border border-stone-200 p-6 rounded-3xl shadow-sm flex flex-col sm:flex-row gap-4 items-center">
        <div className="relative flex-grow w-full">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Enter Order ID (e.g., ORD-9813)" 
            value={trackingOrderId || ''}
            onChange={(e) => setTrackingOrderId(e.target.value.toUpperCase())}
            className="w-full pl-12 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl text-sm focus:outline-none focus:border-orange-500 transition-all font-medium font-mono"
          />
        </div>
        {orders.length > 0 && !trackingOrderId && (
          <select 
            onChange={(e) => setTrackingOrderId(e.target.value)}
            className="px-4 py-3 bg-white border border-stone-200 rounded-2xl text-xs font-semibold focus:outline-none text-stone-700 w-full sm:w-auto"
          >
            <option value="">Select your order</option>
            {orders.filter(o => o.customerPhone === currentUser?.phone).map(o => (
              <option key={o.id} value={o.id}>{o.id} ({o.items.length} items) - {o.status}</option>
            ))}
          </select>
        )}
      </div>

      {/* Tracking Status Pipeline */}
      {currentTrackingOrder ? (
        <div className="bg-white border border-stone-200 p-8 rounded-3xl shadow-md space-y-8 relative overflow-hidden">
          {/* Watermark brand */}
          <div className="absolute right-4 top-4 text-xs font-mono font-bold text-stone-200 border border-stone-100 px-3 py-1 rounded">
            {currentTrackingOrder.id}
          </div>

          <div className="flex justify-between items-center pb-4 border-b border-stone-100">
            <div>
              <p className="text-xs text-stone-400 font-mono">Order Placed By</p>
              <p className="font-bold text-base text-stone-800">{currentTrackingOrder.customerName}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-stone-400 font-mono">Total Paid</p>
              <p className="font-bold text-base text-orange-600 font-mono">₹{currentTrackingOrder.total}</p>
            </div>
          </div>

          {/* Pipeline Graph */}
          <div className="relative space-y-6">
            {/* Visual Vertical line */}
            <div className="absolute left-3.5 top-2 bottom-2 w-0.5 bg-stone-200" />

            {/* Step Cards */}
            {(['Received', 'Preparing', 'Ready', 'Delivered'] as const).map((stage, idx) => {
              const stagesList = ['Received', 'Preparing', 'Ready', 'Delivered'];
              const currentIdx = stagesList.indexOf(currentTrackingOrder.status);
              const isCompleted = stagesList.indexOf(stage) < currentIdx;
              const isActive = stage === currentTrackingOrder.status;
              const isUpcoming = stagesList.indexOf(stage) > currentIdx;

              // Icons & Text
              const icons = {
                'Received': <ClipboardCheck className="w-4 h-4" />,
                'Preparing': <Package className="w-4 h-4" />,
                'Ready': <PackageCheck className="w-4 h-4" />,
                'Delivered': <CheckCircle2 className="w-4 h-4" />
              };

              const stageDetails = {
                'Received': { title: 'Order Confirmed', desc: 'StoreFront received your order and reserved stock' },
                'Preparing': { title: 'Packing & QC Check', desc: 'Store team is picking and packing your items' },
                'Ready': { title: 'Ready for Pickup / Dispatch', desc: 'Order is packed and ready at store counter or out for delivery' },
                'Delivered': { title: 'Delivered / Picked Up', desc: 'Order fulfilled and handed over successfully' }
              };

              return (
                <div 
                  key={stage} 
                  className={`flex gap-4 relative items-start transition-all duration-300 ${isUpcoming ? 'opacity-40' : ''}`}
                >
                  <div 
                    className={`w-7.5 h-7.5 rounded-full flex items-center justify-center relative z-10 text-white font-bold text-xs border shadow-sm transition-all ${isCompleted ? 'bg-emerald-500 border-emerald-500' : isActive ? 'bg-orange-600 border-orange-600 ring-4 ring-orange-100' : 'bg-white border-stone-200 text-stone-400'}`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : icons[stage]}
                  </div>
                  <div>
                    <h4 className={`font-bold text-sm leading-none ${isActive ? 'text-orange-600' : 'text-stone-800'}`}>{stageDetails[stage].title}</h4>
                    <p className="text-stone-400 text-xs mt-1.5 leading-relaxed">{stageDetails[stage].desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Ordered Items review inside tracking page */}
          <div className="pt-6 border-t border-stone-100 space-y-4">
            <p className="text-xs font-mono font-bold uppercase text-stone-400 tracking-wider">Order Line Items</p>
            <div className="space-y-2">
              {currentTrackingOrder.items.map((item, idx) => {
                const variantPrice = item.selectedVariant ? item.selectedVariant.price : 0;
                const addonsPrice = (item.selectedAddons || []).reduce((sum, a) => sum + a.price, 0);
                const unitPrice = item.menuItem.price + variantPrice + addonsPrice;
                return (
                  <div key={idx} className="flex justify-between items-start bg-stone-50 p-3 rounded-xl border border-stone-100 text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-stone-500 font-mono">x{item.quantity}</span>
                        <span className="font-semibold text-stone-800">{item.menuItem.name}</span>
                        {item.selectedVariant && (
                          <span className="text-[10px] text-stone-400 font-medium">({item.selectedVariant.name})</span>
                        )}
                      </div>
                      {item.selectedAddons && item.selectedAddons.length > 0 && (
                        <p className="text-[10px] text-orange-600 font-mono pl-5">
                          + Addons: {item.selectedAddons.map(a => `${a.name} (+₹${a.price})`).join(', ')}
                        </p>
                      )}
                    </div>
                    <span className="font-mono text-stone-600 font-semibold">₹{unitPrice * item.quantity}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-stone-200 rounded-3xl space-y-4">
          <Package className="w-12 h-12 text-stone-200 mx-auto" />
          <p className="text-stone-500 text-sm font-semibold font-mono">No active order tracking.</p>
          <p className="text-stone-400 text-xs">Please enter an Order ID or log in to track your purchase history.</p>
        </div>
      )}
    </motion.div>
  );
}
