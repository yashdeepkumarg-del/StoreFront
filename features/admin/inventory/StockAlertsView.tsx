'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  XCircle,
  PackagePlus,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { useInventoryERP } from './InventoryERPContext';
import { getStockStatus } from './types';

type AlertTab = 'all' | 'low' | 'out' | 'expiring';

export default function StockAlertsView() {
  const { products, restockProduct } = useInventoryERP();
  const [activeTab, setActiveTab] = useState<AlertTab>('all');

  const activeProducts = useMemo(() => products.filter((p) => !p.archived), [products]);

  const categorized = useMemo(() => {
    const today = new Date();
    const soon = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    const low = activeProducts.filter(
      (p) => getStockStatus(p.availableStock, p.minStock) === 'Low Stock'
    );
    const out = activeProducts.filter(
      (p) => getStockStatus(p.availableStock, p.minStock) === 'Out of Stock'
    );
    const expiring = activeProducts.filter((p) => {
      if (!p.expiryDate) return false;
      const d = new Date(p.expiryDate);
      return !isNaN(d.getTime()) && d <= soon;
    });

    const combined = Array.from(new Set([...out, ...low, ...expiring]));
    return { low, out, expiring, combined };
  }, [activeProducts]);

  const rows =
    activeTab === 'low'
      ? categorized.low
      : activeTab === 'out'
      ? categorized.out
      : activeTab === 'expiring'
      ? categorized.expiring
      : categorized.combined;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950">Stock Alerts</h1>
          <p className="mt-0.5 text-sm text-zinc-500">
            Monitor low-stock, out-of-stock, and expiring retail items with 1-click Stock In
          </p>
        </div>
        <Link
          href="/admin/inventory/stock-in"
          className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 self-start sm:self-auto"
        >
          <PackagePlus className="h-4 w-4" /> Go to Stock In
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-200 pb-3">
        {[
          { key: 'all', label: `All Alerts (${categorized.combined.length})` },
          { key: 'out', label: `Out of Stock (${categorized.out.length})` },
          { key: 'low', label: `Low Stock (${categorized.low.length})` },
          { key: 'expiring', label: `Expiring / Expired (${categorized.expiring.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as AlertTab)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === tab.key
                ? 'bg-zinc-950 text-white'
                : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Alert List Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Available</th>
                <th className="px-4 py-3 text-right">Min Stock Level</th>
                <th className="px-4 py-3">Alert Type</th>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-5 py-3 text-right">Quick Replenish</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-zinc-500">
                    <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-500" />
                    No stock alerts in this category.
                  </td>
                </tr>
              ) : (
                rows.map((p) => {
                  const status = getStockStatus(p.availableStock, p.minStock);
                  const suggested = Math.max(p.reorderQuantity || 20, p.minStock * 2 - p.availableStock);
                  return (
                    <tr key={p.id} className="hover:bg-zinc-50/80">
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-zinc-950">{p.name}</div>
                        <div className="font-mono text-xs text-zinc-500">{p.sku}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-zinc-600">{p.category}</td>
                      <td className="px-4 py-3.5 text-right font-bold text-zinc-950">
                        {p.availableStock} {p.unit}
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs text-zinc-600">
                        {p.minStock} {p.unit}
                      </td>
                      <td className="px-4 py-3.5">
                        {status === 'Out of Stock' ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                            <XCircle className="h-3.5 w-3.5" /> Out of Stock
                          </span>
                        ) : status === 'Low Stock' ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                            <AlertTriangle className="h-3.5 w-3.5" /> Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-700">
                            <Clock className="h-3.5 w-3.5" /> Expiring ({p.expiryDate})
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-zinc-600">{p.supplier || 'Direct'}</td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => restockProduct(p.id, suggested, 'ALERT-STOCK-IN')}
                            className="rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-700 cursor-pointer"
                          >
                            + Add {suggested} {p.unit}
                          </button>
                          <Link
                            href={`/admin/inventory/stock-in?productId=${encodeURIComponent(p.id)}`}
                            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                          >
                            Custom
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
