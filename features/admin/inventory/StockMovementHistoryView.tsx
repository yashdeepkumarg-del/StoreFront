'use client';

import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  History,
} from 'lucide-react';
import { useInventoryERP } from './InventoryERPContext';
import { MovementType, exportCsv } from './types';

const TYPE_OPTIONS: ('All' | MovementType)[] = [
  'All',
  'GRN Receipt',
  'POS Sale',
  'Adjustment (+)',
  'Adjustment (-)',
  'Return Restock',
];

export default function StockMovementHistoryView() {
  const { movements, notify } = useInventoryERP();

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | MovementType>('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return movements.filter((m) => {
      if (typeFilter !== 'All' && m.type !== typeFilter) return false;
      const day = m.timestamp.slice(0, 10);
      if (fromDate && day < fromDate) return false;
      if (toDate && day > toDate) return false;
      if (q) {
        return (
          m.txnId.toLowerCase().includes(q) ||
          m.productName.toLowerCase().includes(q) ||
          m.sku.toLowerCase().includes(q) ||
          m.referenceNo.toLowerCase().includes(q) ||
          m.performedBy.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [movements, query, typeFilter, fromDate, toDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleExport = () => {
    exportCsv(
      `storefront-stock-history-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Transaction ID',
        'Date & Time',
        'Product',
        'SKU',
        'Type',
        'Previous Qty',
        'Qty Changed',
        'New Qty',
        'Reference No',
        'Performed By',
        'Remarks',
      ],
      filtered.map((m) => [
        m.txnId,
        new Date(m.timestamp).toLocaleString(),
        m.productName,
        m.sku,
        m.type,
        m.previousQty,
        m.qtyChanged,
        m.newQty,
        m.referenceNo,
        m.performedBy,
        m.remarks,
      ])
    );
    notify(`Exported ${filtered.length} stock transactions.`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950">
            Stock Movement History
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500">
            Complete audit ledger of Stock In receipts, POS sales, and stock adjustments
          </p>
        </div>
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer self-start sm:self-auto"
        >
          <Download className="h-4 w-4 text-zinc-500" />
          Export Ledger CSV
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search TXN ID, product, SKU, or reference..."
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-900 focus:border-orange-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value as 'All' | MovementType);
            setPage(1);
          }}
          aria-label="Transaction type filter"
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-800 focus:border-orange-500 focus:bg-white focus:outline-none"
        >
          {TYPE_OPTIONS.map((t) => (
            <option key={t} value={t}>
              {t === 'All' ? 'All Transaction Types' : t === 'GRN Receipt' ? 'Stock In' : t}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={fromDate}
          onChange={(e) => {
            setFromDate(e.target.value);
            setPage(1);
          }}
          aria-label="From date"
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-800 focus:border-orange-500 focus:bg-white focus:outline-none"
        />

        <input
          type="date"
          value={toDate}
          onChange={(e) => {
            setToDate(e.target.value);
            setPage(1);
          }}
          aria-label="To date"
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-800 focus:border-orange-500 focus:bg-white focus:outline-none"
        />
      </div>

      {/* Ledger Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="px-3 py-3">TXN &amp; Date</th>
                <th className="px-3 py-3">Product</th>
                <th className="px-3 py-3">Type</th>
                <th className="px-2.5 py-3 text-right">Prev</th>
                <th className="px-2.5 py-3 text-right">Change</th>
                <th className="px-2.5 py-3 text-right">New</th>
                <th className="px-3 py-3">Reference</th>
                <th className="px-3 py-3">By / Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-sm text-zinc-500">
                    <History className="mx-auto mb-2 h-8 w-8 text-zinc-300" />
                    No stock transactions found for these filters.
                  </td>
                </tr>
              ) : (
                paginated.map((m) => (
                  <tr key={m.id} className="hover:bg-zinc-50/80">
                    <td className="px-3 py-3">
                      <div className="font-mono text-xs font-semibold text-zinc-900">{m.txnId}</div>
                      <div className="text-[11px] text-zinc-400">
                        {new Date(m.timestamp).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-medium text-zinc-950">{m.productName}</div>
                      <div className="font-mono text-[11px] text-zinc-500">{m.sku}</div>
                    </td>
                    <td className="px-3 py-3">
                      <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 whitespace-nowrap">
                        {m.type === 'GRN Receipt' ? 'Stock In' : m.type}
                      </span>
                    </td>
                    <td className="px-2.5 py-3 text-right text-xs text-zinc-600">{m.previousQty}</td>
                    <td className="px-2.5 py-3 text-right">
                      <span
                        className={`inline-flex items-center gap-0.5 font-semibold text-xs ${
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
                    <td className="px-2.5 py-3 text-right text-xs font-bold text-zinc-950">
                      {m.newQty}
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-zinc-600">{m.referenceNo}</td>
                    <td className="px-3 py-3 text-xs">
                      <div className="font-medium text-zinc-800">{m.performedBy}</div>
                      <div className="text-[11px] text-zinc-500">{m.remarks || '—'}</div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/50 px-5 py-3 text-xs text-zinc-600 sm:flex-row">
          <div>
            Showing {filtered.length === 0 ? 0 : (page - 1) * pageSize + 1} to{' '}
            {Math.min(page * pageSize, filtered.length)} of {filtered.length} entries
          </div>
          <div className="flex items-center gap-1.5">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <span className="px-2 font-medium text-zinc-800">
              Page {page} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 cursor-pointer"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
