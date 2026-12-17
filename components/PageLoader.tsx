'use client';

import React from 'react';
import { Store, Loader2 } from 'lucide-react';

interface PageLoaderProps {
  message?: string;
  theme?: 'dark' | 'light';
}

export default function PageLoader({
  message = 'Loading StoreFront Retail System...',
}: PageLoaderProps) {
  return (
    <div className="min-h-[60vh] w-full flex flex-col items-center justify-center p-8 rounded-2xl transition-all duration-300 bg-slate-50 text-slate-900">
      <div className="relative flex items-center justify-center mb-6">
        <div className="absolute w-20 h-20 rounded-full animate-ping opacity-20 bg-orange-400" />
        <div className="relative w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg border bg-white border-orange-200 text-orange-600">
          <Store className="w-8 h-8 animate-bounce" />
        </div>
      </div>

      <div className="flex items-center gap-2 mb-2">
        <Loader2 className="w-4 h-4 animate-spin text-orange-600" />
        <h3 className="font-bold text-base tracking-wide text-slate-900">
          STOREFRONT
        </h3>
      </div>

      <p className="text-xs font-mono max-w-xs text-center text-slate-500">
        {message}
      </p>

      <div className="w-36 h-1 bg-slate-200 rounded-full overflow-hidden mt-4">
        <div className="h-full bg-gradient-to-r from-orange-600 to-amber-500 w-1/2 animate-pulse rounded-full" />
      </div>
    </div>
  );
}
