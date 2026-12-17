'use client';

import React from 'react';
import { useRestaurant } from '@/context/RestaurantContext';
import { TrendingUp, AlertTriangle } from 'lucide-react';

export default function DashboardFeature() {
  const { 
    orders, 
    expenses, 
    ingredients 
  } = useRestaurant();
  

  // State calculations for Dashboard 
  const totalSalesCount = orders.length;
  const totalRevenue = orders.reduce((acc, o) => o.paymentStatus === 'Paid' ? acc + o.total : acc, 0);
  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
  const netProfit = totalRevenue - totalExpenses;
  const lowStockCount = ingredients.filter(i => i.stock <= i.minStock).length;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-display text-2xl font-black text-slate-900">Store Overview Dashboard</h2>
          <p className="text-slate-500 text-xs">Real-time POS sales, SKU stock audits, and ledger summaries</p>
        </div>
        <div className="text-xs font-mono text-slate-500 bg-white border border-slate-200 px-3.5 py-1.5 rounded-lg flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          Live Syncing • StoreDB Connected
        </div>
      </div>

      {/* Metrics block */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-2">
          <p className="text-[10px] font-mono tracking-wider uppercase text-slate-500">Gross Sales Volume</p>
          <p className="text-2xl font-bold text-slate-900 font-mono">₹{totalRevenue.toLocaleString()}</p>
          <p className="text-[10px] text-emerald-500 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +14.8% from yesterday
          </p>
        </div>
        <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-2">
          <p className="text-[10px] font-mono tracking-wider uppercase text-slate-500">Orders Processed</p>
          <p className="text-2xl font-bold text-slate-900 font-mono">{totalSalesCount}</p>
          <p className="text-[10px] text-slate-500">All channels (Counter / Pickup / Delivery)</p>
        </div>
        <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-2">
          <p className="text-[10px] font-mono tracking-wider uppercase text-slate-500">Operation Expenses</p>
          <p className="text-2xl font-bold text-slate-900 font-mono">₹{totalExpenses.toLocaleString()}</p>
          <p className="text-[10px] text-red-600">Suppliers, utility rentals</p>
        </div>
        <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-2">
          <p className="text-[10px] font-mono tracking-wider uppercase text-slate-500">Net Operational Profit</p>
          <p className={`text-2xl font-bold font-mono ${netProfit >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
            ₹{netProfit.toLocaleString()}
          </p>
          <p className="text-[10px] text-slate-500">Audited margin metrics</p>
        </div>
      </div>

      {/* Quick warning flags */}
      {lowStockCount > 0 && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 animate-bounce" />
          <p className="text-xs font-mono">
            <span className="font-bold">INVENTORY CRITICAL WARNING:</span> There are <span className="font-bold underline">{lowStockCount} stock SKUs</span> under safe minimum reorder levels! Check Inventory &amp; Stock immediately.
          </p>
        </div>
      )}

      {/* Interactive SVG Chart for Revenue Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-slate-200 p-6 rounded-2xl space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Hourly Revenue Trends (24h Simulation)</p>
          <div className="h-64 relative border-b border-l border-slate-200 mt-6 flex items-end justify-between px-6 pb-2">
            <svg className="absolute inset-0 w-full h-full p-6 text-orange-600/20" fill="none" stroke="currentColor" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="M 0 90 Q 20 80 40 50 T 80 15 T 100 5" stroke="#ea580c" strokeWidth="2.5" fill="none" />
              <path d="M 0 90 Q 20 80 40 50 T 80 15 T 100 5 L 100 100 L 0 100 Z" fill="rgba(234, 88, 12, 0.04)" />
            </svg>
            
            <div className="w-8 bg-slate-200 hover:bg-orange-600 transition-all rounded-t h-[20%] relative group"><span className="absolute -top-6 text-[9px] font-mono left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all bg-slate-900 text-white px-1.5 py-0.5 rounded">₹1K</span></div>
            <div className="w-8 bg-slate-200 hover:bg-orange-600 transition-all rounded-t h-[35%] relative group"><span className="absolute -top-6 text-[9px] font-mono left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all bg-slate-900 text-white px-1.5 py-0.5 rounded">₹2.4K</span></div>
            <div className="w-8 bg-slate-200 hover:bg-orange-600 transition-all rounded-t h-[55%] relative group"><span className="absolute -top-6 text-[9px] font-mono left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all bg-slate-900 text-white px-1.5 py-0.5 rounded">₹4K</span></div>
            <div className="w-8 bg-slate-200 hover:bg-orange-600 transition-all rounded-t h-[80%] relative group"><span className="absolute -top-6 text-[9px] font-mono left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all bg-slate-900 text-white px-1.5 py-0.5 rounded">₹6.5K</span></div>
            <div className="w-8 bg-orange-600 rounded-t h-[95%] relative group"><span className="absolute -top-6 text-[9px] font-mono left-1/2 -translate-x-1/2 bg-slate-900 text-white px-1.5 py-0.5 rounded">₹8.2K</span></div>
          </div>
          <div className="flex justify-between text-[9px] font-mono text-slate-500 pt-2 px-2">
            <span>9:30 AM (Open)</span>
            <span>1:00 PM (Midday)</span>
            <span>5:00 PM (Evening)</span>
            <span>8:30 PM (Peak rush)</span>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200 p-6 rounded-2xl flex flex-col justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Order Channel Split</p>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono"><span>Walk-In Counter</span> <span>{orders.filter(o => o.orderType === 'Dine In').length} Orders</span></div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-orange-500" style={{ width: `${orders.length ? (orders.filter(o => o.orderType === 'Dine In').length / orders.length) * 100 : 0}%` }} />
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono"><span>Store Pickup</span> <span>{orders.filter(o => o.orderType === 'Take Away').length} Orders</span></div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-500" style={{ width: `${orders.length ? (orders.filter(o => o.orderType === 'Take Away').length / orders.length) * 100 : 0}%` }} />
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono"><span>Home Delivery</span> <span>{orders.filter(o => o.orderType === 'Delivery').length} Orders</span></div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500" style={{ width: `${orders.length ? (orders.filter(o => o.orderType === 'Delivery').length / orders.length) * 100 : 0}%` }} />
              </div>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 leading-relaxed font-mono">Automatic order classification across POS counter and online storefront.</p>
        </div>
      </div>
    </div>
  );
}
