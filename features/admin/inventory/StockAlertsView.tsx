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
      {/* WMS Hero Banner */}
      <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
            <AlertTriangle className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">
              Stock Alerts
            </h1>
            <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">
              Monitor low-stock, out-of-stock, and expiring retail items with 1-click Stock In
            </p>
          </div>
        </div>
        <Link
          href="/admin/inventory/stock-in"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] hover:-translate-y-0.5 transition-all"
        >
          <PackagePlus className="h-4 w-4" /> Go to Stock In
        </Link>
      </div>

      {/* WMS Pill Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: `All Alerts (${categorized.combined.length})` },
          { key: 'out', label: `Out of Stock (${categorized.out.length})` },
          { key: 'low', label: `Low Stock (${categorized.low.length})` },
          { key: 'expiring', label: `Expiring / Expired (${categorized.expiring.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as AlertTab)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer border ${
              activeTab === tab.key
                ? 'bg-gradient-to-br from-[#102B6B] to-[#2563EB] border-[#1D4ED8] text-white shadow-[0_6px_14px_-6px_rgba(37,99,235,0.5)]'
                : 'bg-white border-slate-300 text-slate-600 hover:border-[#2563EB] hover:text-[#1D4ED8] hover:bg-blue-50/60'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Alert List Table */}
      <div className="wms-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="w-16 text-center">Sr. No</th>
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
                  <td colSpan={8} className="px-5 py-12 text-center text-sm text-zinc-500">
                    <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-500" />
                    No stock alerts in this category.
                  </td>
                </tr>
              ) : (
                rows.map((p, idx) => {
                  const status = getStockStatus(p.availableStock, p.minStock);
                  const suggested = Math.max(p.reorderQuantity || 20, p.minStock * 2 - p.availableStock);
                  return (
                    <tr key={p.id} className="hover:bg-zinc-50/80">
                      <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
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
                          <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                            <Clock className="h-3.5 w-3.5" /> Expiring ({p.expiryDate})
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-zinc-600">{p.supplier || 'Direct'}</td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => restockProduct(p.id, suggested, 'ALERT-STOCK-IN')}
                            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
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
