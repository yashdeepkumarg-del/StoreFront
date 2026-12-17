'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Store,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Package,
  Barcode,
  ClipboardList,
  ShieldCheck,
  Zap,
  Loader2,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { useRestaurant } from '@/context/RestaurantContext';
import { apiClient } from '@/lib/apiClient';

export default function LoginPage() {
  const router = useRouter();
  const { loginUser, setActiveRole } = useRestaurant();

  const [email, setEmail] = useState('admin@storefront.local');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const processLogin = async (userEmail: string, userPass: string) => {
    setIsSubmitting(true);
    setErrorMessage(null);

    const result = await apiClient.login(userEmail, userPass);
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMessage(result.error || 'Invalid credentials. Please check your email and password.');
      setIsSuccess(false);
      return false;
    }

    const token = result.token || result.data?.token || result.data?.jwt;
    const finalName = result.data?.user?.name || result.data?.fullName || 'Store Operator';
    loginUser(userEmail, '+91 95482 11042', finalName, token);
    setActiveRole('admin');
    setIsSuccess(true);
    const isCashierRole = result.data?.roleId === 3 || String(result.data?.roleName || '').toLowerCase().includes('cashier');
    setTimeout(() => router.push(isCashierRole ? '/admin/pos/billing' : '/admin/dashboard'), 450);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }
    await processLogin(email.trim(), password);
  };

  const handleQuickDemoLogin = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('admin123');
    await processLogin(demoEmail, 'admin123');
  };

  const highlights = [
    {
      icon: Package,
      title: 'Live Stock Accounting',
      desc: 'Real-time SKU balances & valuation',
    },
    {
      icon: Barcode,
      title: 'Barcode & Price Master',
      desc: 'Instant SKU lookup, GST & billing',
    },
    {
      icon: ClipboardList,
      title: 'Quick Stock In & Alerts',
      desc: 'Simple restocking & low-stock triggers',
    },
    {
      icon: ShieldCheck,
      title: 'Stock Adjustments & Audit',
      desc: 'Damage tracking & movement history',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-100 via-white to-zinc-200/80 text-zinc-900 flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* Subtle monochrome architectural wave accents */}
      <svg
        className="pointer-events-none absolute top-0 left-0 w-full h-44 text-zinc-900/[0.04]"
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path d="M0,96 C320,160 640,20 960,84 C1180,126 1340,90 1440,60 L1440,0 L0,0 Z" />
      </svg>
      <svg
        className="pointer-events-none absolute bottom-0 left-0 w-full h-44 text-zinc-900/[0.06]"
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path d="M0,90 C360,20 720,150 1080,80 C1260,45 1380,75 1440,100 L1440,180 L0,180 Z" />
      </svg>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
        {/* Left Hero Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2.5 bg-white border border-zinc-200 px-3.5 py-1.5 rounded-full shadow-2xs">
            <span className="w-6 h-6 rounded-lg bg-zinc-950 text-white flex items-center justify-center">
              <Store className="w-3.5 h-3.5 text-orange-500" />
            </span>
            <span className="text-xs font-bold tracking-wide text-zinc-900 uppercase">
              StoreFront Retail &amp; POS Suite
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-zinc-950 leading-[1.08]">
              Retail Inventory &amp;
              <br />
              Store Operations
            </h1>
            <p className="text-sm text-zinc-600 max-w-lg leading-relaxed">
              Unified retail workspace for cashier POS billing, product &amp; SKU management, fast stock-in replenishment, and live stock valuation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white/95 border border-zinc-200/90 rounded-xl p-3.5 flex items-center justify-between gap-3 shadow-2xs hover:border-zinc-300 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-zinc-100 border border-zinc-200 text-zinc-900 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-orange-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-900 truncate">{item.title}</p>
                      <p className="text-[11px] text-zinc-500 truncate">{item.desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                </div>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-2 bg-white border border-zinc-200 px-4 py-2 rounded-full text-[11px] font-semibold tracking-wider text-zinc-700 uppercase shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-orange-600" />
            StoreFront Command • Connected to StoreDB
          </div>
        </div>

        {/* Right Login Card */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-zinc-200 rounded-2xl p-7 sm:p-8 shadow-xl space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-zinc-950 text-white mx-auto flex items-center justify-center shadow-md ring-4 ring-zinc-100">
                <Lock className="w-5 h-5 text-orange-500" />
              </div>
              <h2 className="text-2xl font-black text-zinc-950 tracking-tight">Log in</h2>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                StoreFront Retail &amp; Inventory System
              </p>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-700">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {isSuccess ? (
              <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-sm font-bold text-zinc-900">Signed in successfully</p>
                <p className="text-xs text-emerald-700">Opening StoreFront Dashboard...</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-700 block">
                    Operator Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@storefront.local"
                      className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 focus:border-zinc-900 focus:bg-white rounded-xl text-xs text-zinc-900 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-700 block">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full pl-10 pr-10 py-2.5 bg-zinc-50 border border-zinc-200 focus:border-zinc-900 focus:bg-white rounded-xl text-xs text-zinc-900 focus:outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <ArrowRight className="w-4 h-4" />
                      <span>Log In</span>
                    </>
                  )}
                </button>
              </form>
            )}

            <div className="pt-4 border-t border-zinc-100 space-y-2.5 text-center">
              <p className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                Quick Role Demo Access (admin123)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleQuickDemoLogin('admin@storefront.local')}
                  className="py-2 px-2 bg-zinc-950 hover:bg-zinc-800 disabled:opacity-50 text-white rounded-lg text-[11px] font-semibold transition-all cursor-pointer"
                >
                  App Admin
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleQuickDemoLogin('storeadmin@storefront.local')}
                  className="py-2 px-2 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 disabled:opacity-50 text-zinc-900 rounded-lg text-[11px] font-semibold transition-all cursor-pointer"
                >
                  Store Admin
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleQuickDemoLogin('cashier@storefront.local')}
                  className="py-2 px-2 bg-orange-50 hover:bg-orange-100 border border-orange-200 disabled:opacity-50 text-orange-700 rounded-lg text-[11px] font-semibold transition-all cursor-pointer"
                >
                  Cashier
                </button>
              </div>
              <p className="text-[10px] text-zinc-400">
                App Admin · Store Admin · Cashier
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
