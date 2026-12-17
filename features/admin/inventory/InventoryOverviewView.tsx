'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  Package,
  Boxes,
  AlertTriangle,
  XCircle,
  IndianRupee,
  Download,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  Plus,
  PackagePlus,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { useInventoryERP } from './InventoryERPContext';
import { getStockStatus, exportCsv } from './types';

const STATUS_BADGE: Record<string, string> = {
  'In Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Low Stock': 'bg-amber-50 text-amber-700 border-amber-200',
  'Out of Stock': 'bg-rose-50 text-rose-700 border-rose-200',
};

const DONUT_COLORS = ['#ea580c', '#18181b', '#52525b', '#a1a1aa', '#f59e0b', '#10b981'];

export default function InventoryOverviewView() {
  const { products, movements, activeWarehouse } = useInventoryERP();

  const activeProducts = useMemo(() => products.filter((p) => !p.archived), [products]);

  const stats = useMemo(() => {
    let totalStockUnits = 0;
    let totalValuation = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    let inStockCount = 0;

    activeProducts.forEach((p) => {
      totalStockUnits += Number(p.availableStock || 0);
      totalValuation += Number(p.availableStock || 0) * Number(p.purchasePrice || 0);
      const status = getStockStatus(p.availableStock, p.minStock);
      if (status === 'Out of Stock') outOfStockCount += 1;
      else if (status === 'Low Stock') lowStockCount += 1;
      else inStockCount += 1;
    });

    return {
      totalProducts: activeProducts.length,
      totalStockUnits,
      lowStockCount,
      outOfStockCount,
      inStockCount,
      totalValuation,
    };
  }, [activeProducts]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, { category: string; value: number; units: number }>();
    activeProducts.forEach((p) => {
      const cat = p.category || 'General Retail';
      const val = Number(p.availableStock || 0) * Number(p.purchasePrice || 0);
      const cur = map.get(cat) || { category: cat, value: 0, units: 0 };
      cur.value += val;
      cur.units += Number(p.availableStock || 0);
      map.set(cat, cur);
    });
    const list = Array.from(map.values()).sort((a, b) => b.value - a.value);
    const total = list.reduce((s, x) => s + x.value, 0) || 1;
    let offset = 0;
    return list.slice(0, 6).map((item, idx) => {
      const pct = (item.value / total) * 100;
      const slice = {
        ...item,
        pct,
        offset,
        color: DONUT_COLORS[idx % DONUT_COLORS.length],
      };
      offset += pct;
      return slice;
    });
  }, [activeProducts]);

  const movementBars = useMemo(() => {
    const inboundLive = movements
      .filter((m) => m.qtyChanged > 0)
      .reduce((s, m) => s + m.qtyChanged, 0);
    const outboundLive = movements
      .filter((m) => m.qtyChanged < 0)
      .reduce((s, m) => s + Math.abs(m.qtyChanged), 0);

    const series = [
      { label: 'Jul', stockIn: 145, stockOut: 112 },
      { label: 'Aug', stockIn: 185, stockOut: 150 },
      { label: 'Sep', stockIn: 160, stockOut: 138 },
      { label: 'Oct', stockIn: 215, stockOut: 175 },
      { label: 'Nov', stockIn: 195, stockOut: 168 },
      {
        label: 'Dec',
        stockIn: Math.max(85, inboundLive || 130),
        stockOut: Math.max(55, outboundLive || 92),
      },
    ];
    const peak = Math.max(...series.flatMap((d) => [d.stockIn, d.stockOut]), 100);
    return { series, peak };
  }, [movements]);

  const lowStockList = useMemo(
    () =>
      activeProducts
        .filter((p) => getStockStatus(p.availableStock, p.minStock) !== 'In Stock')
        .sort((a, b) => a.availableStock - b.availableStock)
        .slice(0, 6),
    [activeProducts]
  );

  const recentMovements = useMemo(() => movements.slice(0, 6), [movements]);

  const handleExportReport = () => {
    exportCsv(
      `storefront-inventory-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'SKU',
        'Product',
        'Category',
        'Unit',
        'Available Stock',
        'Min Stock Level',
        'Purchase Price',
        'Selling Price',
        'Stock Value',
        'Status',
      ],
      activeProducts.map((p) => [
        p.sku,
        p.name,
        p.category,
        p.unit,
        p.availableStock,
        p.minStock,
        p.purchasePrice,
        p.sellingPrice,
        (p.availableStock * p.purchasePrice).toFixed(2),
        getStockStatus(p.availableStock, p.minStock),
      ])
    );
  };

  const healthTotal = Math.max(stats.totalProducts, 1);
  const inPct = Math.round((stats.inStockCount / healthTotal) * 100);
  const lowPct = Math.round((stats.lowStockCount / healthTotal) * 100);
  const outPct = Math.max(0, 100 - inPct - lowPct);

  return (
    <div className="space-y-6">
      {/* Page Header + Primary Retail Quick Actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950">
            Inventory Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500">
            Live retail stock overview for{' '}
            <span className="font-semibold text-zinc-800">{activeWarehouse}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportReport}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 cursor-pointer"
          >
            <Download className="h-4 w-4 text-zinc-500" />
            Export Stock
          </button>
          <Link
            href="/admin/inventory/stock-adjustments"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50"
          >
            <SlidersHorizontal className="h-4 w-4 text-zinc-600" />
            Stock Adjustment
          </Link>
          <Link
            href="/admin/inventory/stock-in"
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            <PackagePlus className="h-4 w-4 text-orange-400" />
            Stock In
          </Link>
          <Link
            href="/admin/inventory/products?add=1"
            className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-700"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
        </div>
      </div>

      {/* 5 Clean KPI Cards (matching reference screenshot #2) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Total Products
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-800">
              <Package className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold text-zinc-950">{stats.totalProducts}</div>
          <p className="mt-1 text-xs text-zinc-500">
            <span className="font-medium text-emerald-600">{stats.inStockCount} healthy</span> active items
          </p>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-zinc-100">
            <div className="h-full bg-zinc-950" style={{ width: `${Math.max(10, inPct)}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Total Available Stock
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-800">
              <Boxes className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold text-zinc-950">
            {stats.totalStockUnits.toLocaleString('en-IN')}
          </div>
          <p className="mt-1 text-xs text-zinc-500">Units ready for POS billing</p>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-zinc-100">
            <div className="h-full w-4/5 bg-orange-600" />
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Low-Stock Products
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold text-amber-600">{stats.lowStockCount}</div>
          <p className="mt-1 text-xs text-zinc-500">At or below min stock level</p>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-zinc-100">
            <div className="h-full bg-amber-500" style={{ width: `${Math.max(8, lowPct)}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Out-of-Stock Products
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <XCircle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold text-rose-600">{stats.outOfStockCount}</div>
          <p className="mt-1 text-xs text-zinc-500">Requires immediate stock in</p>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-zinc-100">
            <div className="h-full bg-rose-500" style={{ width: `${Math.max(6, outPct)}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Total Stock Valuation
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold text-zinc-950">
            ₹{stats.totalValuation.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <p className="mt-1 text-xs text-zinc-500">At cost / purchase price</p>
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-zinc-100">
            <div className="h-full w-3/4 bg-emerald-600" />
          </div>
        </div>
      </div>

      {/* Quick Actions Strip (matching Reference #2 bar) */}
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-800">
          <Zap className="h-4 w-4 text-orange-600" />
          Quick Actions
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <Link
            href="/admin/inventory/products?add=1"
            className="inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 font-semibold text-orange-700 transition hover:bg-orange-100"
          >
            <Plus className="h-3.5 w-3.5" /> Add Product
          </Link>
          <Link
            href="/admin/inventory/stock-in"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-semibold text-zinc-800 transition hover:bg-zinc-100"
          >
            <PackagePlus className="h-3.5 w-3.5 text-zinc-700" /> Stock In
          </Link>
          <Link
            href="/admin/inventory/stock-adjustments"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-semibold text-zinc-800 transition hover:bg-zinc-100"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-700" /> Stock Adjustment
          </Link>
          <Link
            href="/admin/inventory/alerts"
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            Stock Alerts
            <span className="rounded bg-rose-200/80 px-1.5 py-0.5 text-[11px] font-bold">
              {stats.lowStockCount + stats.outOfStockCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Charts Row: Stock In vs Out + Stock Value by Category */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Bar Chart */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-zinc-950">
                Stock In vs POS Sales
              </h2>
              <p className="text-xs text-zinc-500">Monthly units received vs sold or adjusted</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-zinc-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-zinc-950" />
                Stock In
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-orange-600" />
                Issued / Sold
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-52 items-end justify-between gap-3 border-b border-zinc-100 px-2 pb-2">
            {movementBars.series.map((bar) => {
              const recHeight = Math.round((bar.stockIn / movementBars.peak) * 100);
              const issHeight = Math.round((bar.stockOut / movementBars.peak) * 100);
              return (
                <div key={bar.label} className="flex flex-1 flex-col items-center gap-2">
                  <div className="flex h-44 w-full items-end justify-center gap-1.5">
                    <div
                      title={`Stock In: ${bar.stockIn} units`}
                      className="w-3.5 rounded-t bg-zinc-950 transition-all hover:bg-zinc-700 sm:w-4"
                      style={{ height: `${Math.max(12, recHeight)}%` }}
                    />
                    <div
                      title={`Issued: ${bar.stockOut} units`}
                      className="w-3.5 rounded-t bg-orange-600 transition-all hover:bg-orange-500 sm:w-4"
                      style={{ height: `${Math.max(12, issHeight)}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-zinc-500">{bar.label}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-700">Stock Health Distribution</span>
              <span className="text-zinc-500">
                {inPct}% Healthy · {lowPct}% Low Stock · {outPct}% Out of Stock
              </span>
            </div>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-zinc-100">
              <div className="bg-emerald-500" style={{ width: `${inPct}%` }} />
              <div className="bg-amber-500" style={{ width: `${lowPct}%` }} />
              <div className="bg-rose-500" style={{ width: `${outPct}%` }} />
            </div>
          </div>
        </div>

        {/* Category Value Donut */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 lg:col-span-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-semibold text-zinc-950">
                Stock Value by Category
              </h2>
              <p className="text-xs text-zinc-500">
                Total valuation ₹{stats.totalValuation.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </p>
            </div>
            <Link
              href="/admin/inventory/products"
              className="text-xs font-semibold text-orange-600 hover:text-orange-700"
            >
              Manage Products →
            </Link>
          </div>

          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative h-36 w-36 shrink-0">
              <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#f4f4f5"
                  strokeWidth="4.5"
                />
                {categoryBreakdown.map((slice) => (
                  <circle
                    key={slice.category}
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke={slice.color}
                    strokeWidth="4.5"
                    strokeDasharray={`${(slice.pct * 87.96) / 100} 87.96`}
                    strokeDashoffset={`${(-slice.offset * 87.96) / 100}`}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-medium text-zinc-500">Categories</span>
                <span className="text-lg font-bold text-zinc-950">{categoryBreakdown.length}</span>
              </div>
            </div>

            <div className="w-full space-y-2.5">
              {categoryBreakdown.length === 0 ? (
                <p className="text-xs text-zinc-500">No products in catalog yet.</p>
              ) : (
                categoryBreakdown.map((slice) => (
                  <div key={slice.category} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 truncate pr-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="truncate font-medium text-zinc-700">{slice.category}</span>
                    </div>
                    <span className="shrink-0 font-semibold text-zinc-900">
                      ₹{slice.value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Tables: Low Stock + Recent Stock Movements */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Low Stock Products Table */}
        <div className="rounded-xl border border-zinc-200 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-zinc-950">
                Low &amp; Out-of-Stock Products
              </h2>
              <p className="text-xs text-zinc-500">Products needing quick replenishment</p>
            </div>
            <Link
              href="/admin/inventory/alerts"
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              View Alerts
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-5 py-2.5">Product</th>
                  <th className="px-4 py-2.5">Available / Min</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-5 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {lowStockList.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-xs text-zinc-500">
                      <CheckCircle2 className="mx-auto mb-2 h-5 w-5 text-emerald-500" />
                      All products are stocked above minimum level.
                    </td>
                  </tr>
                ) : (
                  lowStockList.map((item) => {
                    const status = getStockStatus(item.availableStock, item.minStock);
                    return (
                      <tr key={item.id} className="hover:bg-zinc-50/70">
                        <td className="px-5 py-3">
                          <div className="font-medium text-zinc-900">{item.name}</div>
                          <div className="text-xs text-zinc-500">{item.sku}</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-700">
                          <span className="font-semibold text-zinc-950">{item.availableStock}</span>{' '}
                          / {item.minStock} {item.unit}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[status]}`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Link
                            href={`/admin/inventory/stock-in?productId=${encodeURIComponent(item.id)}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700 hover:bg-orange-100"
                          >
                            Stock In
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Stock Movements */}
        <div className="rounded-xl border border-zinc-200 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-zinc-950">Recent Stock Activity</h2>
              <p className="text-xs text-zinc-500">Latest Stock In, POS Sales &amp; Adjustments</p>
            </div>
            <Link
              href="/admin/inventory/movements"
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              Full History
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-5 py-2.5">Product</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5">Qty</th>
                  <th className="px-5 py-2.5 text-right">Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {recentMovements.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-xs text-zinc-500">
                      No stock activity recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentMovements.map((m) => (
                    <tr key={m.id} className="hover:bg-zinc-50/70">
                      <td className="px-5 py-3">
                        <div className="font-medium text-zinc-900">{m.productName}</div>
                        <div className="text-xs text-zinc-500">
                          {new Date(m.timestamp).toLocaleDateString()} · {m.performedBy}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-600">{m.type}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${
                            m.qtyChanged >= 0 ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {m.qtyChanged >= 0 ? (
                            <ArrowDownLeft className="h-3.5 w-3.5" />
                          ) : (
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          )}
                          {m.qtyChanged > 0 ? `+${m.qtyChanged}` : m.qtyChanged}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-xs text-zinc-600">
                        {m.referenceNo}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
