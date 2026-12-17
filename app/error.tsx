'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ShieldAlert, RotateCw } from 'lucide-react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled runtime error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-6 shadow-xl"
      >
        <div className="mx-auto w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center border border-red-200">
          <ShieldAlert className="w-6 h-6 text-red-600" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Something went wrong!</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            An unexpected error occurred in StoreFront. Please try resetting the view.
          </p>
        </div>
        <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
          <button
            onClick={() => reset()}
            className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCw className="w-4 h-4" />
            Try Again
          </button>
          <Link href="/admin/dashboard" className="text-xs text-slate-500 hover:text-slate-800 transition-all font-semibold py-2">
            Return to Retailer Portal
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
