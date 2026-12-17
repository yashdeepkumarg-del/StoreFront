'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { useRestaurant } from '@/context/RestaurantContext';

export default function ProfileFeature() {
  const router = useRouter();
  const { 
    currentUser, 
    logoutUser, 
     orders,
    isFirstTimeCustomer  
  } = useRestaurant();
  const isFirstTime = isFirstTimeCustomer(currentUser?.phone || currentUser?.email);

  const handleLogout = () => {
    logoutUser();
    router.push('/');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="max-w-4xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-12 gap-8 animate-fade-in"
    >
      {/* User Bio Card */}
      <div className="md:col-span-4 bg-white border border-stone-200 p-6 rounded-3xl shadow-sm text-center space-y-4 h-fit">
        <div className="w-20 h-20 rounded-full bg-orange-100 text-orange-700 font-bold text-2xl flex items-center justify-center mx-auto border-2 border-orange-200 shadow-inner">
          {currentUser?.name.charAt(0) || 'U'}
        </div>
        <div>
          <h3 className="font-display font-bold text-xl text-stone-900">{currentUser?.name || 'Guest User'}</h3>
          <p className="text-xs text-stone-500 font-mono mt-0.5">{currentUser?.email || 'guest@storefront.local'}</p>
        </div>
        <div className="pt-4 border-t border-stone-100 text-left space-y-3 font-mono text-xs">
          <p className="flex justify-between text-stone-500"><span>Loyalty Level:</span> <span className="text-orange-600 font-bold font-sans">Platinum Elite</span></p>
          <p className="flex justify-between text-stone-500"><span>Loyalty Points:</span> <span className="text-stone-800 font-bold">1,240 pts</span></p>
          <p className="flex justify-between text-stone-500"><span>Simulated Wallet:</span> <span className="text-emerald-600 font-bold">₹500</span></p>
       
         {isFirstTime ? (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-sans text-[11px] font-medium leading-tight">
              🎁 <strong>First-Time Discount:</strong> 10% will be automatically deducted on your next checkout!
            </div>
          ) : (
            <div className="p-2.5 bg-orange-50 border border-orange-200 rounded-xl text-orange-800 font-sans text-[11px] font-medium leading-tight">
              ⭐ <strong>Valued Member:</strong> Earn 10 points for every ₹100 spent in-store or online!
            </div>
          )}
        </div>
        <button 
          onClick={handleLogout}
          className="w-full py-2.5 bg-stone-100 hover:bg-stone-200 rounded-xl text-xs font-bold text-stone-600 transition-all cursor-pointer"
        >
          Log Out Session
        </button>
      </div>

      {/* Order History */}
      <div className="md:col-span-8 bg-white border border-stone-200 p-6 rounded-3xl shadow-sm space-y-6">
        <div>
          <h3 className="font-display font-bold text-xl text-stone-900">Your Order History</h3>
          <p className="text-xs text-stone-400 mt-0.5">Showing live and historical store pickups and deliveries</p>
        </div>

        <div className="space-y-4">
          {orders.filter(o => o.customerPhone === currentUser?.phone).length === 0 ? (
            <div className="text-center py-12 text-stone-400 font-mono text-xs">
              No orders placed during this sandbox session yet.
            </div>
          ) : (
            orders.filter(o => o.customerPhone === currentUser?.phone).map((ord) => (
              <div key={ord.id} className="border border-stone-100 rounded-2xl p-4 hover:border-orange-200 transition-all space-y-3">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="font-bold text-stone-800">{ord.id}</span>
                  <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${ord.status === 'Delivered' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800 animate-pulse'}`}>{ord.status}</span>
                </div>
                <div className="text-xs text-stone-500 font-sans">
                  {ord.items.map(i => `${i.menuItem.name} (x${i.quantity})`).join(', ')}
                </div>
                <div className="pt-3 border-t border-stone-100 flex justify-between items-center text-xs">
                  <span className="text-stone-400 font-mono">{new Date(ord.createdAt).toLocaleDateString()}</span>
                  <span className="font-bold text-orange-600 font-mono">₹{ord.total}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
}
