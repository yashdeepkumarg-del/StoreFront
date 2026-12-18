'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #E8F2FE 0%, #D8EBFE 40%, #C3DEF9 100%)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white border border-white/90 rounded-[26px] p-8 text-center space-y-6 shadow-[0_25px_65px_-12px_rgba(15,60,160,0.22)] relative z-10"
      >
        <div className="mx-auto w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center shadow-[0_0_22px_rgba(239,68,68,0.28)]">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center text-white">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">Access Restricted</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            You do not have the clearance/role required to view this retailer section.
          </p>
        </div>
        <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
          <Link
            href="/login"
            className="w-full py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold rounded-xl text-xs transition-all shadow-[0_6px_18px_-4px_rgba(37,99,235,0.48)]"
          >
            Sign In as Store Operator
          </Link>
          <Link
            href="/admin/dashboard"
            className="flex items-center justify-center gap-1.5 text-slate-500 hover:text-[#1D4ED8] transition-all text-xs font-semibold py-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Retailer Portal
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
