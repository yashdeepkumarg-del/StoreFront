'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Store,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Package,
  Barcode,
  ClipboardList,
  ShieldCheck,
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

  const processLogin = async (userEmail: string, userPass: string) => {
    setIsSubmitting(true);
    setErrorMessage(null);

    const result = await apiClient.login(userEmail, userPass);
    setIsSubmitting(false);

    if (!result.success) {
      const msg = result.error || 'Invalid credentials. Please check your email and password.';
      setErrorMessage(msg);
      window.BookFlowAlert?.error('Action Required', msg);
      return false;
    }

    const token = result.token || result.data?.token || result.data?.jwt;
    const finalName = result.data?.user?.name || result.data?.fullName || 'Store Operator';
    loginUser(userEmail, '+91 95482 11042', finalName, token);
    setActiveRole('admin');
    const isCashierRole =
      result.data?.roleId === 3 ||
      String(result.data?.roleName || '').toLowerCase().includes('cashier');
    const targetRoute = isCashierRole ? '/admin/pos/billing' : '/admin/dashboard';

    if (window.BookFlowAlert) {
      await window.BookFlowAlert.fire({
        type: 'success',
        title: 'Signed in successfully',
        text: isCashierRole ? 'Opening POS Billing Terminal...' : 'Opening StoreFront Dashboard...',
        confirmText: 'Continue',
      });
    }
    router.push(targetRoute);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMessage('Please enter both email and password.');
      window.BookFlowAlert?.warning('Please Check', 'Please enter both email and password.');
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
      sqClass: 'sq-blue',
      title: 'Live Stock Accounting',
      desc: 'Real-time SKU balances & valuation',
    },
    {
      icon: Barcode,
      sqClass: 'sq-emerald',
      title: 'Barcode & Price Master',
      desc: 'Instant SKU lookup, GST & billing',
    },
    {
      icon: ClipboardList,
      sqClass: 'sq-violet',
      title: 'Quick Stock In & Alerts',
      desc: 'Simple restocking & low-stock triggers',
    },
    {
      icon: ShieldCheck,
      sqClass: 'sq-orange',
      title: 'Stock Adjustments & Audit',
      desc: 'Damage tracking & movement history',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-6 py-7 overflow-y-auto"
      style={{
        background: 'linear-gradient(135deg, #E8F2FE 0%, #D8EBFE 30%, #C3DEF9 70%, #9BC8FD 100%)',
      }}
    >
      {/* Top-right dot pattern */}
      <div className="pointer-events-none absolute top-6 right-8 z-[1] opacity-80" aria-hidden="true">
        <svg width="140" height="90" viewBox="0 0 140 90" fill="none">
          <pattern id="dot-pattern" x="0" y="0" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="11" cy="11" r="3" fill="#2563EB" fillOpacity="0.32" />
          </pattern>
          <rect width="140" height="90" fill="url(#dot-pattern)" />
        </svg>
      </div>

      {/* Top & bottom blue gradient waves */}
      <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden" aria-hidden="true">
        <svg className="absolute top-0 left-0 w-full h-[240px]" viewBox="0 0 1440 420" fill="none" preserveAspectRatio="none">
          <path
            d="M0,0 L1440,0 L1440,90 C1280,210 1100,260 920,200 C740,130 600,40 380,140 C220,210 100,180 0,90 Z"
            fill="url(#grad-wave-top)"
            opacity="0.75"
          />
          <defs>
            <linearGradient id="grad-wave-top" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#BFDBFE" />
              <stop offset="50%" stopColor="#93C5FD" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
        </svg>
        <svg className="absolute bottom-0 left-0 w-full h-[220px]" viewBox="0 0 1440 340" fill="none" preserveAspectRatio="none">
          <path
            d="M0,170 C280,310 540,150 840,250 C1120,340 1320,190 1440,230 L1440,340 L0,340 Z"
            fill="url(#grad-wave-bottom)"
            opacity="0.95"
          />
          <defs>
            <linearGradient id="grad-wave-bottom" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="50%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Split container */}
      <div className="relative z-10 flex flex-wrap items-center justify-between max-w-[1060px] w-full gap-9">
        {/* Left Hero Column */}
        <div className="flex-1 min-w-[300px] max-w-[510px] pt-2">
          <div className="text-center mb-6">
            <div
              className="w-[78px] h-[78px] mx-auto mb-4 rounded-[18px] flex items-center justify-center text-white shadow-[0_10px_25px_rgba(15,23,42,0.18)] border border-white/40"
              style={{ background: 'linear-gradient(135deg, #0D235C 0%, #2563EB 100%)' }}
            >
              <Store className="w-9 h-9 text-white" />
            </div>
            <h1 className="text-[clamp(2rem,3vw,2.95rem)] font-extrabold text-[#0B132B] leading-[1.06] tracking-tight">
              StoreFront Retail
              <br />
              POS System
            </h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white/92 backdrop-blur-md rounded-2xl px-3.5 py-3 border-[1.5px] border-white/95 shadow-[0_8px_24px_rgba(37,99,235,0.08)] flex items-center gap-3 hover:-translate-y-0.5 transition-transform"
                >
                  <span className={`wts-sq wts-sq-lg ${item.sqClass}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[0.83rem] font-bold text-[#0F172A] leading-tight truncate">
                      {item.title}
                    </div>
                    <div className="text-[0.69rem] text-[#64748B] leading-snug mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="sm:col-span-2 justify-self-center inline-flex items-center justify-center gap-2 mt-1.5 px-4 py-1.5 bg-white/90 rounded-full text-[0.68rem] font-extrabold text-[#1E3A8A] tracking-[0.8px] uppercase shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              STOREFRONT RETAIL SUITE &bull; CONNECTED TO STOREDB
            </div>
          </div>
        </div>

        {/* Right Floating Login Card */}
        <div className="w-full sm:w-[410px] shrink-0 mx-auto lg:mx-0">
          <div className="bg-white rounded-[26px] px-7 pt-8 pb-6 shadow-[0_25px_65px_-12px_rgba(15,60,160,0.22)] border border-white/90">
            {/* Glowing circular lock badge */}
            <div className="w-16 h-16 rounded-full bg-[#DBEAFE] flex items-center justify-center mx-auto -mt-1 mb-2.5 shadow-[0_0_22px_rgba(59,130,246,0.35)]">
              <div
                className="w-[46px] h-[46px] rounded-full flex items-center justify-center text-white"
                style={{ background: 'linear-gradient(135deg, #1D4ED8 0%, #3B82F6 100%)' }}
              >
                <Lock className="w-5 h-5" />
              </div>
            </div>

            <h2 className="text-[1.8rem] font-extrabold text-[#0F172A] text-center mb-1.5 tracking-tight">
              Login
            </h2>

            <div className="flex items-center gap-2.5 mb-5">
              <div className="flex-1 h-px bg-[#E2E8F0]" />
              <span className="text-[0.66rem] font-bold text-[#64748B] tracking-[1.4px] uppercase">
                StoreFront Access
              </span>
              <div className="flex-1 h-px bg-[#E2E8F0]" />
            </div>

            {errorMessage && (
              <div className="mb-3.5 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-700">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="bg-[#F8FAFC] border-[1.5px] border-[#E2E8F0] focus-within:border-[#2563EB] focus-within:ring-[3px] focus-within:ring-blue-600/12 focus-within:bg-white rounded-xl h-11 flex items-center px-3.5 mb-3 transition-all">
                  <Mail className="w-4 h-4 text-[#64748B] mr-2.5 shrink-0" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email or Username"
                    autoComplete="username"
                    className="border-none bg-transparent outline-none text-[0.9rem] text-[#0F172A] w-full placeholder:text-slate-400"
                  />
                </div>

                <div className="bg-[#F8FAFC] border-[1.5px] border-[#E2E8F0] focus-within:border-[#2563EB] focus-within:ring-[3px] focus-within:ring-blue-600/12 focus-within:bg-white rounded-xl h-11 flex items-center px-3.5 mb-4 transition-all">
                  <Lock className="w-4 h-4 text-[#64748B] mr-2.5 shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    autoComplete="current-password"
                    className="border-none bg-transparent outline-none text-[0.9rem] text-[#0F172A] w-full placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-[#64748B] hover:text-[#0F172A] px-1 cursor-pointer"
                    aria-label="Show/Hide Password"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 shadow-[0_6px_18px_-4px_rgba(37,99,235,0.48)] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <span>Login</span>
                  )}
                </button>
              </form>

            <div className="mt-4 pt-3.5 border-t border-slate-200 text-center">
              <div className="text-slate-500 mb-2 text-[0.72rem]">
                <strong className="text-slate-700">Quick Fill Demo Role</strong> (password:{' '}
                <code className="text-[#1E40AF] font-bold">admin123</code>)
              </div>
              <div className="flex flex-wrap gap-1.5 justify-center">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleQuickDemoLogin('admin@storefront.local')}
                  className="px-2.5 py-1 rounded-lg border border-blue-200 text-[#1D4ED8] bg-blue-50/70 hover:bg-[#2563EB] hover:text-white hover:border-[#2563EB] disabled:opacity-50 text-[0.73rem] font-semibold transition-colors cursor-pointer"
                >
                  App Admin
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleQuickDemoLogin('storeadmin@storefront.local')}
                  className="px-2.5 py-1 rounded-lg border border-blue-200 text-[#1D4ED8] bg-blue-50/70 hover:bg-[#2563EB] hover:text-white hover:border-[#2563EB] disabled:opacity-50 text-[0.73rem] font-semibold transition-colors cursor-pointer"
                >
                  Store Admin
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleQuickDemoLogin('cashier@storefront.local')}
                  className="px-2.5 py-1 rounded-lg border border-blue-200 text-[#1D4ED8] bg-blue-50/70 hover:bg-[#2563EB] hover:text-white hover:border-[#2563EB] disabled:opacity-50 text-[0.73rem] font-semibold transition-colors cursor-pointer"
                >
                  Cashier
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
