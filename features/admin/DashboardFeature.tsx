'use client';

import React from 'react';
import Link from 'next/link';
import { useRestaurant } from '@/context/RestaurantContext';
import {
  TrendingUp,
  AlertTriangle,
  Gauge,
  PlusCircle,
  FileText,
  BarChart2,
  IndianRupee,
  ShoppingBag,
  Receipt,
  Wallet,
} from 'lucide-react';

export default function DashboardFeature() {
  const { orders, expenses, ingredients } = useRestaurant();
  const [chartMetric, setChartMetric] = React.useState<'revenue' | 'orders'>('revenue');

  // State calculations for Dashboard
  const totalSalesCount = orders.length;
  const totalRevenue = orders.reduce(
    (acc, o) => (o.paymentStatus === 'Paid' ? acc + o.total : acc),
    0
  );
  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
  const netProfit = totalRevenue - totalExpenses;
  const lowStockCount = ingredients.filter((i) => i.stock <= i.minStock).length;

  const orderTrendPoints = React.useMemo(() => {
    const valid = [...orders]
      .filter((o) => o.status !== 'Cancelled')
      .slice(-8);
    if (valid.length === 0) return { items: [], maxVal: 100, peakId: '' };
    const maxVal = Math.max(
      ...valid.map((o) => (chartMetric === 'revenue' ? Number(o.total || 0) : Number(o.items?.length || 1))),
      1
    );
    const peak = valid.reduce((best, cur) =>
      Number(cur.total || 0) > Number(best.total || 0) ? cur : best
    , valid[0]);
    return { items: valid, maxVal, peakId: peak.id };
  }, [orders, chartMetric]);

  const avgOrderValue = totalSalesCount > 0 ? Math.round(totalRevenue / totalSalesCount) : 0;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Vibrant Enterprise Page Hero Banner (WMS Style) */}
      <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
            <Gauge className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">
              StoreFront Retail Command
            </h2>
            <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">
              Real-time POS sales, SKU stock audits &bull; Operations &amp; Cashflow Command Center
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/admin/pos/billing"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] hover:-translate-y-0.5 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New POS Bill</span>
          </Link>
          <Link
            href="/admin/pos/orders"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 hover:bg-white/25 border border-white/36 text-white text-[0.83rem] font-semibold hover:-translate-y-0.5 transition-all"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Customer Orders</span>
          </Link>
          <Link
            href="/admin/inventory/overview"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 hover:bg-white/25 border border-white/36 text-white text-[0.83rem] font-semibold hover:-translate-y-0.5 transition-all"
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Stock Book</span>
          </Link>
        </div>
      </div>

      {/* Vibrant Solid Gradient KPI Cards (WMS Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Link href="/admin/reports/sales" className="dms-kpi-card dms-kpi-blue p-4.5 block">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <IndianRupee className="w-4 h-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.71rem] font-bold tracking-[0.04em] uppercase">
            Gross Sales Volume
          </div>
          <div className="text-white text-2xl font-extrabold leading-tight mt-1.5">
            ₹{totalRevenue.toLocaleString()}
          </div>
          <div className="text-white/90 text-xs mt-1.5 flex items-center gap-1 font-medium">
            <TrendingUp className="w-3.5 h-3.5" /> +14.8% from yesterday
          </div>
        </Link>

        <Link href="/admin/pos/orders" className="dms-kpi-card dms-kpi-violet p-4.5 block">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <ShoppingBag className="w-4 h-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.71rem] font-bold tracking-[0.04em] uppercase">
            Orders Processed
          </div>
          <div className="text-white text-2xl font-extrabold leading-tight mt-1.5">
            {totalSalesCount}
          </div>
          <div className="text-white/90 text-xs mt-1.5 font-medium">
            Counter / Pickup / Delivery
          </div>
        </Link>

        <Link href="/admin/finance/expenses" className="dms-kpi-card dms-kpi-amber p-4.5 block">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <Receipt className="w-4 h-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.71rem] font-bold tracking-[0.04em] uppercase">
            Operation Expenses
          </div>
          <div className="text-white text-2xl font-extrabold leading-tight mt-1.5">
            ₹{totalExpenses.toLocaleString()}
          </div>
          <div className="text-white/90 text-xs mt-1.5 font-medium">
            Suppliers &amp; store utilities
          </div>
        </Link>

        <Link
          href="/admin/reports/sales"
          className={`dms-kpi-card ${netProfit >= 0 ? 'dms-kpi-emerald' : 'dms-kpi-red'} p-4.5 block`}
        >
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <Wallet className="w-4 h-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.71rem] font-bold tracking-[0.04em] uppercase">
            Net Operational Profit
          </div>
          <div className="text-white text-2xl font-extrabold leading-tight mt-1.5">
            ₹{netProfit.toLocaleString()}
          </div>
          <div className="text-white/90 text-xs mt-1.5 font-medium">
            Audited margin metrics
          </div>
        </Link>
      </div>

      {/* Quick warning flags */}
      {lowStockCount > 0 && (
        <div className="bg-red-50/90 border border-red-200 border-l-4 border-l-red-600 text-red-700 px-4 py-3.5 rounded-2xl flex items-center justify-between gap-3 flex-wrap shadow-xs">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <p className="text-xs font-medium">
              <span className="font-bold">INVENTORY CRITICAL WARNING:</span> There are{' '}
              <span className="font-bold underline">{lowStockCount} stock SKUs</span> under safe
              minimum reorder levels.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                window.BookFlowAlert?.warning(
                  'Low Stock Alert',
                  `${lowStockCount} SKUs are currently below safe minimum reorder levels.`
                )
              }
              className="px-3 py-1.5 rounded-lg border border-red-300 bg-white text-red-700 hover:bg-red-50 text-xs font-semibold cursor-pointer transition-colors"
            >
              Inspect Alert
            </button>
            <Link
              href="/admin/inventory/alerts"
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
            >
              Open Stock Alerts
            </Link>
          </div>
        </div>
      )}

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 wms-card flex flex-col">
          <div className="wms-card-header flex items-center justify-between gap-2 flex-wrap">
            <span className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#2563EB]" />
              Sales &amp; Order Trend Line
            </span>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-full border border-slate-200 bg-white p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setChartMetric('revenue')}
                  className={`px-2.5 py-0.5 rounded-full cursor-pointer transition-colors ${
                    chartMetric === 'revenue'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Bill Value (₹)
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric('orders')}
                  className={`px-2.5 py-0.5 rounded-full cursor-pointer transition-colors ${
                    chartMetric === 'orders'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Items Qty
                </button>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
            </div>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
            {orderTrendPoints.items.length === 0 ? (
              <div className="h-52 flex items-center justify-center text-xs text-slate-400">
                No completed orders yet to plot trend line.
              </div>
            ) : (
              (() => {
                const w = 620;
                const h = 200;
                const padX = 34;
                const padTop = 30;
                const padBottom = 12;
                const plotH = h - padTop - padBottom;
                const count = orderTrendPoints.items.length;
                const stepX = count > 1 ? (w - padX * 2) / (count - 1) : 0;

                const pts = orderTrendPoints.items.map((ord, idx) => {
                  const x = count === 1 ? w / 2 : padX + idx * stepX;
                  const val =
                    chartMetric === 'revenue'
                      ? Number(ord.total || 0)
                      : Number(ord.items?.length || 1);
                  const ratio = orderTrendPoints.maxVal > 0 ? val / orderTrendPoints.maxVal : 0;
                  const y = padTop + plotH - ratio * plotH;
                  return { x, y, ord, val };
                });

                const linePath = pts.reduce((acc, pt, idx) => {
                  if (idx === 0) return `M ${pt.x} ${pt.y}`;
                  const prev = pts[idx - 1];
                  const cx = (prev.x + pt.x) / 2;
                  return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
                }, '');

                const areaPath =
                  pts.length > 1
                    ? `${linePath} L ${pts[pts.length - 1].x} ${h - padBottom} L ${pts[0].x} ${h - padBottom} Z`
                    : '';

                return (
                  <div className="space-y-1">
                    <div className="flex items-stretch">
                      {/* Y-axis ticks */}
                      <div className="w-14 flex flex-col justify-between text-[10px] font-semibold text-slate-400 py-2 pr-2 text-right shrink-0">
                        <span>
                          {chartMetric === 'revenue'
                            ? `₹${Math.round(orderTrendPoints.maxVal).toLocaleString('en-IN')}`
                            : `${orderTrendPoints.maxVal}`}
                        </span>
                        <span>
                          {chartMetric === 'revenue'
                            ? `₹${Math.round(orderTrendPoints.maxVal * 0.5).toLocaleString('en-IN')}`
                            : `${Math.round(orderTrendPoints.maxVal * 0.5)}`}
                        </span>
                        <span>{chartMetric === 'revenue' ? '₹0' : '0'}</span>
                      </div>

                      {/* Crisp SVG Line + Area */}
                      <div className="flex-1">
                        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-52 overflow-visible">
                          <defs>
                            <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.24" />
                              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
                            </linearGradient>
                            <linearGradient id="trendStroke" x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0%" stopColor="#3B82F6" />
                              <stop offset="50%" stopColor="#2563EB" />
                              <stop offset="100%" stopColor="#0EA5E9" />
                            </linearGradient>
                          </defs>

                          {[0, 0.5, 1].map((t) => {
                            const gy = padTop + plotH * t;
                            return (
                              <line
                                key={t}
                                x1={12}
                                x2={w - 12}
                                y1={gy}
                                y2={gy}
                                stroke="#E2E8F0"
                                strokeDasharray="4 4"
                                strokeWidth="1"
                              />
                            );
                          })}

                          {areaPath && <path d={areaPath} fill="url(#trendFill)" />}
                          {pts.length > 1 && (
                            <path
                              d={linePath}
                              fill="none"
                              stroke="url(#trendStroke)"
                              strokeWidth="3.2"
                              strokeLinecap="round"
                            />
                          )}

                          {pts.map((pt) => {
                            const isPeak = pt.ord.id === orderTrendPoints.peakId;
                            return (
                              <g key={pt.ord.id} className="group">
                                <line
                                  x1={pt.x}
                                  x2={pt.x}
                                  y1={pt.y}
                                  y2={h - padBottom}
                                  stroke="#CBD5E1"
                                  strokeDasharray="3 3"
                                  strokeWidth="1"
                                />
                                {isPeak && (
                                  <circle cx={pt.x} cy={pt.y} r="10" fill="rgba(37, 99, 235, 0.16)" />
                                )}
                                <circle
                                  cx={pt.x}
                                  cy={pt.y}
                                  r={isPeak ? 5.5 : 4.5}
                                  fill="#FFFFFF"
                                  stroke="#2563EB"
                                  strokeWidth="2.8"
                                />
                                <rect
                                  x={pt.x - 26}
                                  y={pt.y - 25}
                                  width="52"
                                  height="17"
                                  rx="8.5"
                                  fill={isPeak ? '#0D235C' : '#EFF6FF'}
                                  stroke={isPeak ? 'none' : '#BFDBFE'}
                                />
                                <text
                                  x={pt.x}
                                  y={pt.y - 13.5}
                                  textAnchor="middle"
                                  fill={isPeak ? '#FFFFFF' : '#1D4ED8'}
                                  fontSize="9.5"
                                  fontWeight="700"
                                >
                                  {chartMetric === 'revenue'
                                    ? `₹${Math.round(pt.val).toLocaleString('en-IN')}`
                                    : `${pt.val} item${pt.val > 1 ? 's' : ''}`}
                                </text>
                              </g>
                            );
                          })}
                        </svg>

                        {/* X-axis order labels */}
                        <div
                          className="grid gap-1 pt-1.5 border-t border-slate-200"
                          style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
                        >
                          {orderTrendPoints.items.map((ord) => (
                            <div key={ord.id} className="text-center truncate">
                              <span className="text-[11px] font-bold text-slate-700 block truncate">
                                {ord.id}
                              </span>
                              <span className="text-[10px] text-slate-400 truncate block">
                                {ord.customerName.split(' ')[0]}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            )}

            {/* Cashflow Ratio Bar + Summary Strip */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              {(() => {
                const cashflowTotal = Math.max(totalRevenue + totalExpenses, 1);
                const revShare = Math.round((totalRevenue / cashflowTotal) * 100);
                const expShare = 100 - revShare;
                return (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-emerald-700">Inflow (Sales): ₹{totalRevenue.toLocaleString('en-IN')} ({revShare}%)</span>
                      <span className="text-rose-600">Outflow (Expenses): ₹{totalExpenses.toLocaleString('en-IN')} ({expShare}%)</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
                      <div className="bg-emerald-500 h-full" style={{ width: `${revShare}%` }} />
                      <div className="bg-rose-500 h-full" style={{ width: `${expShare}%` }} />
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl bg-blue-50/70 border border-blue-200/70 px-3 py-2">
                  <span className="text-[10px] font-bold uppercase text-[#1E40AF] block">Highest Bill</span>
                  <span className="font-extrabold text-[#0D235C]">
                    {orderTrendPoints.peakId || '—'}
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">Avg Bill Value</span>
                  <span className="font-extrabold text-[#0F172A]">₹{avgOrderValue.toLocaleString('en-IN')}</span>
                </div>
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 px-3 py-2">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 block">Paid Orders</span>
                  <span className="font-extrabold text-emerald-700">
                    {orders.filter((o) => o.paymentStatus === 'Paid').length} / {totalSalesCount}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 wms-card flex flex-col">
          <div className="wms-card-header flex items-center justify-between">
            <span className="text-sm font-bold text-[#0F172A]">Channel &amp; Payment Mix</span>
            <Link
              href="/admin/pos/order-history"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Ledger →
            </Link>
          </div>
          <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
            {(() => {
              const walkIn = orders.filter((o) => o.orderType === 'Dine In').length;
              const pickup = orders.filter((o) => o.orderType === 'Take Away').length;
              const delivery = orders.filter((o) => o.orderType === 'Delivery').length;
              const total = Math.max(walkIn + pickup + delivery, 1);

              const upiCount = orders.filter((o) => String(o.paymentMode).toLowerCase().includes('upi')).length;
              const cardCount = orders.filter((o) => String(o.paymentMode).toLowerCase().includes('card')).length;
              const cashCount = Math.max(0, orders.length - upiCount - cardCount);

              return (
                <>
                  {/* Channel Tiles */}
                  <div className="space-y-2.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Order Channels ({totalSalesCount})
                    </p>
                    {[
                      { label: 'Walk-In Counter', count: walkIn, pct: Math.round((walkIn / total) * 100), color: 'bg-[#2563EB]', badge: 'bg-blue-50 text-[#1D4ED8] border-blue-200' },
                      { label: 'Store Pickup', count: pickup, pct: Math.round((pickup / total) * 100), color: 'bg-[#0EA5E9]', badge: 'bg-sky-50 text-sky-700 border-sky-200' },
                      { label: 'Home Delivery', count: delivery, pct: Math.round((delivery / total) * 100), color: 'bg-[#10B981]', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                    ].map((ch) => (
                      <div key={ch.label} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">{ch.label}</span>
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${ch.badge}`}>
                            {ch.count} ({ch.pct}%)
                          </span>
                        </div>
                        <div className="h-2 bg-slate-200/70 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${ch.color}`} style={{ width: `${ch.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Payment Mode Pills */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Payment Modes
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl border border-blue-200 bg-blue-50/70 py-2.5 px-2">
                        <span className="text-[10px] font-bold text-[#1D4ED8] uppercase block">UPI</span>
                        <span className="text-base font-extrabold text-[#0D235C]">{upiCount}</span>
                      </div>
                      <div className="rounded-xl border border-violet-200 bg-violet-50/70 py-2.5 px-2">
                        <span className="text-[10px] font-bold text-violet-700 uppercase block">Card</span>
                        <span className="text-base font-extrabold text-violet-900">{cardCount}</span>
                      </div>
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 py-2.5 px-2">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase block">Cash</span>
                        <span className="text-base font-extrabold text-emerald-900">{cashCount}</span>
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Bottom Live Operations Tables (WMS Style) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Orders */}
        <div className="lg:col-span-7 wms-card">
          <div className="wms-card-header flex items-center justify-between">
            <span className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#2563EB]" />
              Recent Store &amp; POS Orders
            </span>
            <Link
              href="/admin/pos/order-history"
              className="rounded-lg border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-[#1D4ED8] hover:bg-[#2563EB] hover:text-white transition-colors"
            >
              Full Ledger →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr>
                  <th className="w-14 text-center">Sr. No</th>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Channel</th>
                  <th className="text-right">Total</th>
                  <th className="text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 6).map((o, idx) => (
                  <tr key={o.id}>
                    <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                    <td className="font-bold text-[#1D4ED8]">{o.id}</td>
                    <td className="font-semibold text-slate-900">{o.customerName}</td>
                    <td className="text-slate-600">
                      {o.orderType === 'Dine In'
                        ? 'Counter'
                        : o.orderType === 'Take Away'
                        ? 'Pickup'
                        : 'Delivery'}
                    </td>
                    <td className="text-right font-bold text-slate-900">
                      ₹{Number(o.total || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="text-right">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          o.status === 'Delivered'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : o.status === 'Cancelled'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-blue-50 text-[#1D4ED8] border-blue-200'
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      No orders recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Watchlist */}
        <div className="lg:col-span-5 wms-card">
          <div className="wms-card-header flex items-center justify-between">
            <span className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Low-Stock Reorder Watchlist
            </span>
            <Link
              href="/admin/inventory/alerts"
              className="rounded-lg border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-[#1D4ED8] hover:bg-[#2563EB] hover:text-white transition-colors"
            >
              Stock Alerts →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr>
                  <th className="w-14 text-center">Sr. No</th>
                  <th>Item</th>
                  <th className="text-right">Stock / Min</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {ingredients
                  .filter((i) => i.stock <= i.minStock)
                  .slice(0, 6)
                  .map((item, idx) => (
                    <tr key={item.id}>
                      <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                      <td>
                        <div className="font-semibold text-slate-900">{item.name}</div>
                        <div className="text-[10px] text-slate-500">{item.unit}</div>
                      </td>
                      <td className="text-right font-bold text-rose-600">
                        {item.stock} / {item.minStock}
                      </td>
                      <td className="text-right">
                        <Link
                          href="/admin/inventory/stock-in"
                          className="inline-flex items-center px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[#1D4ED8] hover:bg-[#2563EB] hover:text-white text-[11px] font-semibold transition-colors"
                        >
                          Restock
                        </Link>
                      </td>
                    </tr>
                  ))}
                {lowStockCount === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-emerald-600 font-semibold">
                      All SKUs are above minimum reorder levels.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
