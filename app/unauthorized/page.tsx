'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 relative overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-6 shadow-xl relative z-10"
      >
        <div className="mx-auto w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center border border-red-200">
          <ShieldAlert className="w-6 h-6 text-red-600" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Access Restricted</h2>
          <p className="text-xs text-slate-500">You do not have the clearance/role required to view this retailer section.</p>
        </div>
        <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
          <Link
            href="/login"
            className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs transition-all shadow-md"
          >
            Sign In as Store Operator
          </Link>
          <Link href="/admin/dashboard" className="flex items-center justify-center gap-1.5 text-slate-500 hover:text-slate-800 transition-all text-xs py-2">
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Retailer Portal
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
