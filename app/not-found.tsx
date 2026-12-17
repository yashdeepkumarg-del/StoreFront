import React from 'react';
import Link from 'next/link';
import { ChefHat, ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 relative overflow-hidden font-sans">
      <div className="text-center space-y-6 max-w-md animate-fade-in">
        <div className="mx-auto w-16 h-16 bg-orange-100 rounded-3xl flex items-center justify-center border border-orange-200">
          <ChefHat className="w-8 h-8 text-orange-600" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-5xl font-black text-stone-900 tracking-tight">404</h1>
          <h2 className="text-lg font-bold text-stone-800">Dish Not Found!</h2>
          <p className="text-xs text-stone-500 leading-relaxed">
            The page you are looking for has been taken off the menu, renamed, or is temporarily out of stock.
          </p>
        </div>
        <div className="pt-4 flex flex-col gap-2">
          <Link 
            href="/" 
            className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-2xl text-xs transition-all shadow-lg inline-flex items-center justify-center gap-1.5"
          >
            Back to main menu
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

