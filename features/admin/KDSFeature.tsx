'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useRestaurant, OrderStatus } from '@/context/RestaurantContext';
import { CookingPot, Check, ArrowRight, Hourglass, Flame, ClipboardCheck } from 'lucide-react';

export default function KDSFeature() {
  const {
    orders,
    updateOrderStatus
  } = useRestaurant();

  const pathname = usePathname() || '';

  // Alert State
  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  const showAlert = (msg: string) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(null), 3000);
  };

  // Determine subpage
  const isKDSMonitorView = pathname.includes('/admin/kitchen/display') || pathname === '/admin/kitchen';
  const isRunningView = pathname.includes('/admin/kitchen/running-orders');
  const isCompletedView = pathname.includes('/admin/kitchen/completed-orders');

  return (
    <div className="space-y-6 animate-fade-in relative">
      
      {alertMsg && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-orange-600 text-white px-6 py-3 rounded-full shadow-2xl border border-orange-500 font-semibold text-sm">
          {alertMsg}
        </div>
      )}

      {/* ----------------------------------------------------
          1. KDS BOARD MONITOR SCREEN (DEFAULT)
         ---------------------------------------------------- */}
      {!isRunningView && !isCompletedView && (
        <>
          <div>
            <h2 className="font-display text-2xl font-black text-white">Kitchen Display System (KDS) Board</h2>
            <p className="text-slate-400 text-xs">Live cooking statuses and order completion pipeline</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* 1. Received / Incoming */}
            <div className="space-y-4">
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center">
                <span className="text-xs font-bold font-mono tracking-wider text-slate-300">Incoming KOTs</span>
                <span className="px-2 py-0.5 bg-slate-800 text-white text-[10px] font-mono rounded font-bold">
                  {orders.filter(o => o.status === 'Received').length}
                </span>
              </div>
              <div className="space-y-3">
                {orders.filter(o => o.status === 'Received').map(ord => (
                  <div key={ord.id} className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-3 hover:border-slate-700 transition-all">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="font-bold text-white">{ord.id}</span>
                      <span className="text-[10px] text-orange-500">{ord.orderType}</span>
                    </div>
                    <div className="text-xs text-slate-400 space-y-1.5 font-mono font-bold">
                      {ord.items.map((i, k) => (
                        <div key={k} className="space-y-0.5">
                          <div className="flex justify-between">
                            <span>• {i.menuItem.name} {i.selectedVariant ? `(${i.selectedVariant.name})` : ''}</span>
                            <span className="font-bold text-white">x{i.quantity}</span>
                          </div>
                          {i.selectedAddons && i.selectedAddons.length > 0 && (
                            <p className="text-[10px] text-orange-400 font-mono pl-3 font-medium">
                              + Addons: {i.selectedAddons.map(a => a.name).join(', ')}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                    <button 
                      onClick={() => { updateOrderStatus(ord.id, 'Preparing'); showAlert(`${ord.id} ticket sent to chef burners.`); }}
                      className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg text-[10px] transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <CookingPot className="w-3.5 h-3.5" /> Start Cooking
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Preparing / Cooking */}
            <div className="space-y-4">
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center">
                <span className="text-xs font-bold font-mono tracking-wider text-slate-300">On Burner / Preparing</span>
                <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 text-[10px] font-mono rounded font-bold">
                  {orders.filter(o => o.status === 'Preparing').length}
                </span>
              </div>
              <div className="space-y-3">
                {orders.filter(o => o.status === 'Preparing').map(ord => (
                  <div key={ord.id} className="bg-slate-900 border border-amber-900/30 p-4 rounded-xl space-y-3 hover:border-amber-900/50 transition-all">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="font-bold text-white">{ord.id}</span>
                      <span className="text-[10px] text-amber-500 animate-pulse">{ord.orderType}</span>
                    </div>
                    <div className="text-xs text-slate-400 space-y-1.5 font-mono font-bold">
                      {ord.items.map((i, k) => (
                        <div key={k} className="space-y-0.5">
                          <div className="flex justify-between">
                            <span>• {i.menuItem.name} {i.selectedVariant ? `(${i.selectedVariant.name})` : ''}</span>
                            <span className="font-bold text-white">x{i.quantity}</span>
                          </div>
                          {i.selectedAddons && i.selectedAddons.length > 0 && (
                            <p className="text-[10px] text-orange-400 font-mono pl-3 font-medium">
                              + Addons: {i.selectedAddons.map(a => a.name).join(', ')}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                    <button 
                      onClick={() => { updateOrderStatus(ord.id, 'Ready'); showAlert(`${ord.id} food cooked and boxed.`); }}
                      className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg text-[10px] transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Set Ready / Pack
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Ready */}
            <div className="space-y-4">
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center">
                <span className="text-xs font-bold font-mono tracking-wider text-slate-300">Ready / Dispatching</span>
                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-[10px] font-mono rounded font-bold">
                  {orders.filter(o => o.status === 'Ready').length}
                </span>
              </div>
              <div className="space-y-3">
                {orders.filter(o => o.status === 'Ready').map(ord => (
                  <div key={ord.id} className="bg-slate-900 border border-emerald-900/30 p-4 rounded-xl space-y-3 hover:border-emerald-900/50 transition-all">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="font-bold text-white">{ord.id}</span>
                      <span className="text-[10px] text-emerald-500">{ord.orderType}</span>
                    </div>
                    <div className="text-xs text-slate-400 space-y-1.5 font-mono font-bold">
                      {ord.items.map((i, k) => (
                        <div key={k} className="space-y-0.5">
                          <div className="flex justify-between">
                            <span>• {i.menuItem.name} {i.selectedVariant ? `(${i.selectedVariant.name})` : ''}</span>
                            <span className="font-bold text-white">x{i.quantity}</span>
                          </div>
                          {i.selectedAddons && i.selectedAddons.length > 0 && (
                            <p className="text-[10px] text-orange-400 font-mono pl-3 font-medium">
                              + Addons: {i.selectedAddons.map(a => a.name).join(', ')}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                    <button 
                      onClick={() => { updateOrderStatus(ord.id, 'Delivered'); showAlert(`${ord.id} handed to dispatcher / waiter.`); }}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[10px] transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5" /> Complete / Dispatched
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Historical / Delivered (Recent 4) */}
            <div className="space-y-4">
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex justify-between items-center">
                <span className="text-xs font-bold font-mono tracking-wider text-slate-300">Dispatched History</span>
                <span className="px-2 py-0.5 bg-slate-800 text-white text-[10px] font-mono rounded font-bold">
                  {orders.filter(o => o.status === 'Delivered').length}
                </span>
              </div>
              <div className="space-y-3">
                {orders.filter(o => o.status === 'Delivered').slice(0, 4).map(ord => (
                  <div key={ord.id} className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl space-y-1 opacity-70">
                    <div className="flex justify-between items-center text-[11px] font-mono">
                      <span className="font-bold text-slate-300">{ord.id}</span>
                      <span className="text-emerald-500">Delivered</span>
                    </div>
                    <p className="text-[10px] text-slate-500 font-sans truncate font-semibold">
                      {ord.items.map(i => `${i.menuItem.name} x${i.quantity}`).join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </>
      )}

      {/* ----------------------------------------------------
          2. ACTIVE RUNNING ORDERS VIEW
         ---------------------------------------------------- */}
      {isRunningView && (
        <>
          <div>
            <h2 className="font-display text-2xl font-black text-white">Active Running Kitchen KOTs</h2>
            <p className="text-slate-400 text-xs">Cooking monitoring dashboard dedicated strictly to recipes currently in prep</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {orders.filter(o => o.status === 'Received' || o.status === 'Preparing').map((ord) => (
              <div key={ord.id} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-xs font-bold text-white">{ord.id}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase ${ord.status === 'Preparing' ? 'bg-amber-500/10 text-amber-500' : 'bg-orange-500/10 text-orange-500'}`}>
                    {ord.status}
                  </span>
                </div>

                <div className="border-t border-b border-slate-800/60 py-3 space-y-1.5 font-mono text-xs text-slate-300">
                  {ord.items.map((i, k) => (
                    <div key={k} className="space-y-0.5">
                      <div className="flex justify-between">
                        <span>{i.menuItem.name} {i.selectedVariant ? `(${i.selectedVariant.name})` : ''}</span>
                        <span className="font-bold text-white">x{i.quantity}</span>
                      </div>
                      {i.selectedAddons && i.selectedAddons.length > 0 && (
                        <p className="text-[10px] text-orange-400 font-mono pl-2 font-medium">
                          + Addons: {i.selectedAddons.map(a => a.name).join(', ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  {ord.status === 'Received' ? (
                    <button 
                      onClick={() => { updateOrderStatus(ord.id, 'Preparing'); showAlert(`${ord.id} cooking started.`); }}
                      className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Flame className="w-3.5 h-3.5" /> Start cooking
                    </button>
                  ) : (
                    <button 
                      onClick={() => { updateOrderStatus(ord.id, 'Ready'); showAlert(`${ord.id} marked as ready.`); }}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" /> Set Ready / Packed
                    </button>
                  )}
                </div>
              </div>
            ))}
            {orders.filter(o => o.status === 'Received' || o.status === 'Preparing').length === 0 && (
              <div className="col-span-full py-16 bg-slate-900/40 border border-dashed border-slate-800 text-center rounded-2xl text-slate-400 font-mono text-xs">
                No active cooking tickets currently in prep. Good job, chefs!
              </div>
            )}
          </div>
        </>
      )}

      {/* ----------------------------------------------------
          3. COMPLETED FOOD ORDERS VIEW
         ---------------------------------------------------- */}
      {isCompletedView && (
        <>
          <div>
            <h2 className="font-display text-2xl font-black text-white">Completed Food Deliveries</h2>
            <p className="text-slate-400 text-xs">Archive log of all dispatched meals, preparation durations and deliveries</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-mono uppercase text-slate-500">
                    <th className="p-4">KOT Ticket</th>
                    <th className="p-4">Dispatched Items</th>
                    <th className="p-4">Fulfillment Channel</th>
                    <th className="p-4 text-right">State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {orders.filter(o => o.status === 'Delivered').map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-800/30 transition-all">
                      <td className="p-4 font-mono font-bold text-white">{ord.id}</td>
                      <td className="p-4 font-sans text-slate-300 font-semibold">
                        {ord.items.map(i => `${i.menuItem.name} x${i.quantity}`).join(', ')}
                      </td>
                      <td className="p-4 font-mono text-slate-400">{ord.orderType}</td>
                      <td className="p-4 text-right">
                        <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-500 text-[10px] font-bold rounded">
                          DISPATCHED
                        </span>
                      </td>
                    </tr>
                  ))}
                  {orders.filter(o => o.status === 'Delivered').length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-500 font-mono">
                        No orders dispatched yet today.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

    </div>
  );
}
