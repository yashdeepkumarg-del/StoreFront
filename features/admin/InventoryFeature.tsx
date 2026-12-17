'use client';

import React, { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import InventoryOverviewView from './inventory/InventoryOverviewView';
import ProductsSkusView from './inventory/ProductsSkusView';
import StockInView from './inventory/StockInView';
import StockAdjustmentView from './inventory/StockAdjustmentView';
import StockMovementHistoryView from './inventory/StockMovementHistoryView';
import StockAlertsView from './inventory/StockAlertsView';
import VendorSuppliersView from './inventory/VendorSuppliersView';

export default function InventoryFeature() {
  const pathname = usePathname() || '/admin/inventory/overview';

  const renderView = () => {
    if (pathname.includes('/admin/inventory/products') || pathname.includes('/admin/inventory/ingredients')) {
      return <ProductsSkusView />;
    }
    if (pathname.includes('/admin/inventory/stock-in') || pathname.includes('/admin/inventory/purchases')) {
      return <StockInView />;
    }
    if (pathname.includes('/admin/inventory/stock-adjustments')) {
      return <StockAdjustmentView />;
    }
    if (pathname.includes('/admin/inventory/movements')) {
      return <StockMovementHistoryView />;
    }
    if (pathname.includes('/admin/inventory/alerts')) {
      return <StockAlertsView />;
    }
    if (pathname.includes('/admin/inventory/suppliers')) {
      return <VendorSuppliersView />;
    }
    return <InventoryOverviewView />;
  };

  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-zinc-200 bg-white p-10 text-center text-sm text-zinc-500">
          Loading retail inventory module...
        </div>
      }
    >
      {renderView()}
    </Suspense>
  );
}
