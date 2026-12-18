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
  BarChart3,
  PieChart,
  History,
} from 'lucide-react';
import { useInventoryERP } from './InventoryERPContext';
import { getStockStatus, exportCsv } from './types';

const STATUS_BADGE: Record<string, string> = {
  'In Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Low Stock': 'bg-amber-50 text-amber-700 border-amber-200',
  'Out of Stock': 'bg-rose-50 text-rose-700 border-rose-200',
};

const DONUT_COLORS = ['#2563EB', '#0EA5E9', '#10B981', '#7C3AED', '#F59E0B', '#0891B2'];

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
    <div className="space-y-5">
      {/* Vibrant Enterprise Page Hero Banner (WMS Style) */}
      <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
            <Package className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">
              Inventory Dashboard
            </h1>
            <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">
              Live retail stock overview for{' '}
              <span className="font-bold text-white">{activeWarehouse}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/inventory/products?add=1"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] hover:-translate-y-0.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </Link>
          <Link
            href="/admin/inventory/stock-in"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 hover:bg-white/25 border border-white/36 text-white text-[0.83rem] font-semibold hover:-translate-y-0.5 transition-all"
          >
            <PackagePlus className="w-3.5 h-3.5" />
            <span>Stock In</span>
          </Link>
          <Link
            href="/admin/inventory/stock-adjustments"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 hover:bg-white/25 border border-white/36 text-white text-[0.83rem] font-semibold hover:-translate-y-0.5 transition-all"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Adjustment</span>
          </Link>
          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 hover:bg-white/25 border border-white/36 text-white text-[0.83rem] font-semibold hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 5 Vibrant Solid Gradient KPI Cards (WMS Style) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        <Link href="/admin/inventory/products" className="dms-kpi-card dms-kpi-blue p-4.5 block">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <Package className="w-4 h-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.7rem] font-bold tracking-[0.04em] uppercase">
            Total Products
          </div>
          <div className="text-white text-2xl font-extrabold leading-tight mt-1.5">
            {stats.totalProducts}
          </div>
          <div className="text-white/90 text-xs mt-1.5 font-medium">
            {stats.inStockCount} healthy active SKUs
          </div>
        </Link>

        <Link href="/admin/inventory/ingredients" className="dms-kpi-card dms-kpi-cyan p-4.5 block">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <Boxes className="w-4 h-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.7rem] font-bold tracking-[0.04em] uppercase">
            Available Stock
          </div>
          <div className="text-white text-2xl font-extrabold leading-tight mt-1.5">
            {stats.totalStockUnits.toLocaleString('en-IN')}
          </div>
          <div className="text-white/90 text-xs mt-1.5 font-medium">
            Units ready for POS billing
          </div>
        </Link>

        <Link href="/admin/inventory/alerts" className="dms-kpi-card dms-kpi-amber p-4.5 block">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <AlertTriangle className="w-4 h-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.7rem] font-bold tracking-[0.04em] uppercase">
            Low-Stock SKUs
          </div>
          <div className="text-white text-2xl font-extrabold leading-tight mt-1.5">
            {stats.lowStockCount}
          </div>
          <div className="text-white/90 text-xs mt-1.5 font-medium">
            At or below min stock level
          </div>
        </Link>

        <Link href="/admin/inventory/alerts" className="dms-kpi-card dms-kpi-red p-4.5 block">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <XCircle className="w-4 h-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.7rem] font-bold tracking-[0.04em] uppercase">
            Out-of-Stock
          </div>
          <div className="text-white text-2xl font-extrabold leading-tight mt-1.5">
            {stats.outOfStockCount}
          </div>
          <div className="text-white/90 text-xs mt-1.5 font-medium">
            Requires immediate stock in
          </div>
        </Link>

        <Link href="/admin/reports/inventory" className="dms-kpi-card dms-kpi-emerald p-4.5 block">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <IndianRupee className="w-4 h-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.7rem] font-bold tracking-[0.04em] uppercase">
            Stock Valuation
          </div>
          <div className="text-white text-2xl font-extrabold leading-tight mt-1.5">
            ₹{stats.totalValuation.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <div className="text-white/90 text-xs mt-1.5 font-medium">
            At cost / purchase price
          </div>
        </Link>
      </div>

      {/* Quick Actions Strip */}
      <div className="wms-card px-5 py-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-[#0F172A]">
          <span className="wts-sq sq-blue">
            <Zap className="h-3.5 w-3.5" />
          </span>
          Quick Actions
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href="/admin/inventory/products?add=1"
            className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 font-semibold text-[#1D4ED8] transition hover:bg-[#2563EB] hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Add Product
          </Link>
          <Link
            href="/admin/inventory/stock-in"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 font-semibold text-slate-700 transition hover:border-[#2563EB] hover:text-[#1D4ED8]"
          >
            <PackagePlus className="h-3.5 w-3.5" /> Stock In
          </Link>
          <Link
            href="/admin/inventory/stock-adjustments"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 font-semibold text-slate-700 transition hover:border-[#2563EB] hover:text-[#1D4ED8]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Stock Adjustment
          </Link>
          <Link
            href="/admin/inventory/alerts"
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white"
          >
            Stock Alerts
            <span className="rounded-full bg-rose-200/80 text-rose-900 px-1.5 py-0.5 text-[10px] font-bold">
              {stats.lowStockCount + stats.outOfStockCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Charts Row: Stock In vs Out + Stock Value by Category */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Bar Chart */}
        <div className="wms-card lg:col-span-7 flex flex-col">
          <div className="wms-card-header flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#2563EB]" />
              <h2 className="text-sm font-bold text-[#0F172A]">Stock In vs POS Sales</h2>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#0D235C]" />
                Stock In
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#2563EB]" />
                Issued / Sold
              </span>
            </div>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-between">
            <div className="flex h-52 items-end justify-between gap-3 border-b border-slate-100 px-2 pb-2">
              {movementBars.series.map((bar) => {
                const recHeight = Math.round((bar.stockIn / movementBars.peak) * 100);
                const issHeight = Math.round((bar.stockOut / movementBars.peak) * 100);
                return (
                  <div key={bar.label} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex h-44 w-full items-end justify-center gap-1.5">
                      <div
                        title={`Stock In: ${bar.stockIn} units`}
                        className="w-3.5 rounded-t bg-[#0D235C] transition-all hover:bg-[#1E40AF] sm:w-4"
                        style={{ height: `${Math.max(12, recHeight)}%` }}
                      />
                      <div
                        title={`Issued: ${bar.stockOut} units`}
                        className="w-3.5 rounded-t bg-[#2563EB] transition-all hover:bg-[#3B82F6] sm:w-4"
                        style={{ height: `${Math.max(12, issHeight)}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-500">{bar.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700">Stock Health Distribution</span>
                <span className="text-slate-500 font-medium">
                  {inPct}% Healthy &bull; {lowPct}% Low Stock &bull; {outPct}% Out of Stock
                </span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="bg-emerald-500" style={{ width: `${inPct}%` }} />
                <div className="bg-amber-500" style={{ width: `${lowPct}%` }} />
                <div className="bg-rose-500" style={{ width: `${outPct}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Category Value Donut */}
        <div className="wms-card lg:col-span-5 flex flex-col">
          <div className="wms-card-header flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PieChart className="h-4 w-4 text-[#2563EB]" />
              <h2 className="text-sm font-bold text-[#0F172A]">Stock Value by Category</h2>
            </div>
            <Link
              href="/admin/inventory/products"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Manage Products →
            </Link>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-center">
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <div className="relative h-36 w-36 shrink-0">
                <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#F1F5F9"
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
                  <span className="text-[11px] font-semibold text-slate-500">Categories</span>
                  <span className="text-lg font-extrabold text-[#0F172A]">
                    {categoryBreakdown.length}
                  </span>
                </div>
              </div>

              <div className="w-full space-y-2.5">
                {categoryBreakdown.length === 0 ? (
                  <p className="text-xs text-slate-500">No products in catalog yet.</p>
                ) : (
                  categoryBreakdown.map((slice) => (
                    <div key={slice.category} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 truncate pr-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: slice.color }}
                        />
                        <span className="truncate font-semibold text-slate-700">
                          {slice.category}
                        </span>
                      </div>
                      <span className="shrink-0 font-bold text-[#0F172A]">
                        ₹{slice.value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Tables: Low Stock + Recent Stock Movements */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Low Stock Products Table */}
        <div className="wms-card">
          <div className="wms-card-header flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">Low &amp; Out-of-Stock Products</h2>
              </div>
            </div>
            <Link
              href="/admin/inventory/alerts"
              className="rounded-lg border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-[#1D4ED8] hover:bg-[#2563EB] hover:text-white transition-colors"
            >
              View Alerts
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th className="w-16 text-center">Sr. No</th>
                  <th>Product</th>
                  <th>Available / Min</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {lowStockList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">
                      <CheckCircle2 className="mx-auto mb-2 h-5 w-5 text-emerald-500" />
                      All products are stocked above minimum level.
                    </td>
                  </tr>
                ) : (
                  lowStockList.map((item, idx) => {
                    const status = getStockStatus(item.availableStock, item.minStock);
                    return (
                      <tr key={item.id}>
                        <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                        <td>
                          <div className="font-semibold text-slate-900">{item.name}</div>
                          <div className="text-[11px] text-slate-500">{item.sku}</div>
                        </td>
                        <td className="text-xs text-slate-700">
                          <span className="font-bold text-slate-900">{item.availableStock}</span> /{' '}
                          {item.minStock} {item.unit}
                        </td>
                        <td>
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[status]}`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="text-right">
                          <Link
                            href={`/admin/inventory/stock-in?productId=${encodeURIComponent(item.id)}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] hover:bg-[#2563EB] hover:text-white transition-colors"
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
        <div className="wms-card">
          <div className="wms-card-header flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#2563EB]" />
              <h2 className="text-sm font-bold text-[#0F172A]">Recent Stock Activity</h2>
            </div>
            <Link
              href="/admin/inventory/movements"
              className="rounded-lg border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-[#1D4ED8] hover:bg-[#2563EB] hover:text-white transition-colors"
            >
              Full History
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th className="w-16 text-center">Sr. No</th>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Qty</th>
                  <th className="text-right">Ref</th>
                </tr>
              </thead>
              <tbody>
                {recentMovements.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">
                      No stock activity recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentMovements.map((m, idx) => (
                    <tr key={m.id}>
                      <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                      <td>
                        <div className="font-semibold text-slate-900">{m.productName}</div>
                        <div className="text-[11px] text-slate-500">
                          {new Date(m.timestamp).toLocaleDateString()} &bull; {m.performedBy}
                        </div>
                      </td>
                      <td className="text-xs text-slate-600">{m.type}</td>
                      <td>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold ${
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
                      <td className="text-right font-semibold text-xs text-slate-600">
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
