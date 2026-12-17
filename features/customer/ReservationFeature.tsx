'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, CheckCircle2, User, Phone, Mail, Users, Clock } from 'lucide-react';
import { useRestaurant } from '@/context/RestaurantContext';

export default function ReservationFeature() {
  const router = useRouter();
  const { 
    tables, 
    addReservation, 
    currentUser 
  } = useRestaurant();

  // Reservation form state
  const [resName, setResName] = useState(currentUser?.name || '');
  const [resPhone, setResPhone] = useState(currentUser?.phone || '');
  const [resEmail, setResEmail] = useState(currentUser?.email || '');
  const [resTable, setResTable] = useState('101');
  const [resDate, setResDate] = useState('2026-06-28');
  const [resTime, setResTime] = useState('19:00');
  const [resGuests, setResGuests] = useState(2);
  const [reservationSuccess, setReservationSuccess] = useState(false);

  const handleReservationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addReservation({
      customerName: resName,
      customerPhone: resPhone,
      customerEmail: resEmail,
      tableNumber: resTable,
      date: resDate,
      time: resTime,
      guests: resGuests
    });
    setReservationSuccess(true);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="max-w-4xl mx-auto px-4 py-12"
    >
      <div className="text-center max-w-xl mx-auto mb-10">
        <Calendar className="w-12 h-12 text-orange-600 mx-auto" />
        <h2 className="font-display text-3xl font-black text-stone-900 mt-2">Book Dining Table</h2>
        <p className="text-stone-500 text-sm mt-1">Online instant reservation with premium floor layout and live seating confirmation</p>
      </div>

      <AnimatePresence mode="wait">
        {reservationSuccess ? (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-md mx-auto text-center space-y-6 bg-white p-8 rounded-3xl border border-stone-200 shadow-xl"
          >
            <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto stroke-[1.5]" />
            <div className="space-y-2">
              <h3 className="font-display text-2xl font-black text-stone-900">Booking Confirmed!</h3>
              <p className="text-stone-500 text-xs leading-relaxed">
                We are holding Table {resTable} for you. A confirmation SMS & WhatsApp with your table layout QR code has been dispatched.
              </p>
            </div>
            
            <div className="bg-stone-50 border border-stone-100 p-5 rounded-2xl text-left space-y-3 font-mono text-xs text-stone-600">
              <p className="flex justify-between"><span>Guest Name:</span> <span className="font-bold font-sans text-stone-950">{resName}</span></p>
              <p className="flex justify-between"><span>Reserved Table:</span> <span className="font-bold text-orange-600">Table {resTable} ({resGuests} Seats)</span></p>
              <p className="flex justify-between"><span>Date &amp; Time:</span> <span className="font-bold font-sans text-stone-950">{resDate} at {resTime}</span></p>
              <p className="flex justify-between"><span>Status:</span> <span className="font-bold px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded">CONFIRMED</span></p>
            </div>

            <button 
              onClick={() => router.push('/')} 
              className="w-full py-3.5 bg-stone-950 hover:bg-orange-600 text-white font-bold rounded-2xl text-xs transition-all shadow-md cursor-pointer"
            >
              Go back Home
            </button>
          </motion.div>
        ) : (
          <motion.div 
            key="form"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white border border-stone-200 rounded-[32px] overflow-hidden shadow-xl p-8 space-y-6"
          >
            <form onSubmit={handleReservationSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold uppercase text-stone-400 flex items-center gap-1">
                    <User className="w-3 h-3" /> Your Name
                  </label>
                  <input 
                    type="text" 
                    required
                    value={resName}
                    onChange={(e) => setResName(e.target.value)}
                    placeholder="E.g. Yogesh Gupta"
                    className="w-full px-4 py-3 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 font-medium bg-stone-50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold uppercase text-stone-400 flex items-center gap-1">
                    <Phone className="w-3 h-3" /> Mobile Phone
                  </label>
                  <input 
                    type="tel" 
                    required
                    value={resPhone}
                    onChange={(e) => setResPhone(e.target.value)}
                    placeholder="E.g. +91 95482 11042"
                    className="w-full px-4 py-3 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 font-medium bg-stone-50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold uppercase text-stone-400 flex items-center gap-1">
                    <Mail className="w-3 h-3" /> Email Address
                  </label>
                  <input 
                    type="email" 
                    required
                    value={resEmail}
                    onChange={(e) => setResEmail(e.target.value)}
                    placeholder="E.g. name@gmail.com"
                    className="w-full px-4 py-3 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 font-medium bg-stone-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold uppercase text-stone-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Select Table
                  </label>
                  <select 
                    value={resTable} 
                    onChange={(e) => setResTable(e.target.value)}
                    className="w-full px-4 py-3 border border-stone-200 rounded-xl text-xs focus:outline-none bg-stone-50 font-medium"
                  >
                    {tables.map(t => (
                      <option key={t.id} value={t.number}>Table {t.number} ({t.capacity} Seats)</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold uppercase text-stone-400 flex items-center gap-1">
                    <Users className="w-3 h-3" /> Guests Count
                  </label>
                  <input 
                    type="number" 
                    required
                    min="1"
                    max="10"
                    value={resGuests}
                    onChange={(e) => setResGuests(parseInt(e.target.value))}
                    className="w-full px-4 py-3 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 font-medium bg-stone-50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold uppercase text-stone-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Date
                  </label>
                  <input 
                    type="date" 
                    required
                    value={resDate}
                    onChange={(e) => setResDate(e.target.value)}
                    className="w-full px-4 py-3 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 font-medium bg-stone-50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold uppercase text-stone-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Time Slot
                  </label>
                  <select 
                    value={resTime}
                    onChange={(e) => setResTime(e.target.value)}
                    className="w-full px-4 py-3 border border-stone-200 rounded-xl text-xs focus:outline-none bg-stone-50 font-medium"
                  >
                    <option value="12:00">Lunch - 12:00 PM</option>
                    <option value="13:30">Lunch - 1:30 PM</option>
                    <option value="19:00">Dinner - 7:00 PM</option>
                    <option value="20:30">Dinner - 8:30 PM</option>
                    <option value="21:30">Dinner - 9:30 PM</option>
                  </select>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-4 bg-stone-900 hover:bg-orange-600 text-white font-bold rounded-2xl text-sm transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                Confirm Table Reservation
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
