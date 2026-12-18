'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  PackagePlus,
  Search,
  CheckCircle2,
  ArrowRight,
  Download,
} from 'lucide-react';
import { useRestaurant } from '@/context/RestaurantContext';
import { useInventoryERP } from './InventoryERPContext';
import { exportCsv } from './types';

export default function StockInView() {
  const searchParams = useSearchParams();
  const { suppliers } = useRestaurant();
  const { products, movements, restockProduct, notify } = useInventoryERP();

  const activeProducts = useMemo(() => products.filter((p) => !p.archived), [products]);

  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('20');
  const [referenceNo, setReferenceNo] = useState<string>(
    `BILL-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}`
  );
  const [supplierName, setSupplierName] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const paramId = searchParams?.get('productId');
    if (paramId && activeProducts.some((p) => p.id === paramId)) {
      setSelectedProductId(paramId);
    } else if (!selectedProductId && activeProducts.length > 0) {
      setSelectedProductId(activeProducts[0].id);
    }
  }, [searchParams, activeProducts, selectedProductId]);

  const selectedProduct = useMemo(
    () => activeProducts.find((p) => p.id === selectedProductId) || null,
    [activeProducts, selectedProductId]
  );

  useEffect(() => {
    if (selectedProduct?.supplier) {
      setSupplierName(selectedProduct.supplier);
    }
  }, [selectedProduct]);

  const addQtyNum = Math.max(0, Number(quantity) || 0);
  const afterQty = (selectedProduct?.availableStock || 0) + addQtyNum;

  const stockInHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return movements.filter((m) => {
      const isInbound = m.qtyChanged > 0 && (m.type === 'GRN Receipt' || m.type === 'Return Restock' || m.type === 'Adjustment (+)');
      if (!isInbound) return false;
      if (!q) return true;
      return (
        m.productName.toLowerCase().includes(q) ||
        m.sku.toLowerCase().includes(q) ||
        m.referenceNo.toLowerCase().includes(q)
      );
    });
  }, [movements, searchQuery]);

  const handleConfirmStockIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) {
      notify('Please select a product first.');
      return;
    }
    if (addQtyNum <= 0) {
      notify('Enter a positive quantity to add.');
      return;
    }
    setSubmitting(true);
    try {
      const refLabel = supplierName
        ? `${referenceNo || 'STOCK-IN'} · ${supplierName}`
        : referenceNo || 'STOCK-IN';
      await restockProduct(selectedProduct.id, addQtyNum, refLabel);
      setQuantity('10');
    } finally {
      setSubmitting(false);
    }
  };

  const handleExport = () => {
    exportCsv(
      `storefront-stock-in-${new Date().toISOString().slice(0, 10)}.csv`,
      ['TXN ID', 'Date', 'Product', 'SKU', 'Previous Qty', 'Added Qty', 'New Qty', 'Reference', 'By'],
      stockInHistory.map((m) => [
        m.txnId,
        new Date(m.timestamp).toLocaleString(),
        m.productName,
        m.sku,
        m.previousQty,
        m.qtyChanged,
        m.newQty,
        m.referenceNo,
        m.performedBy,
      ])
    );
  };

  return (
    <div className="space-y-5">
      {/* WMS Hero Banner */}
      <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
            <PackagePlus className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">
              Stock In (Receive Stock)
            </h1>
            <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">
              Quickly add incoming inventory from suppliers or direct wholesale purchases
            </p>
          </div>
        </div>
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          <Download className="h-4 w-4" />
          Export Stock-In Log
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Simple Stock In Form */}
        <form
          onSubmit={handleConfirmStockIn}
          className="wms-card p-5 space-y-4 lg:col-span-5 h-fit"
        >
          <div className="flex items-center gap-2.5 border-b border-zinc-100 pb-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <PackagePlus className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-zinc-950">Add Incoming Stock</h2>
              <p className="text-xs text-zinc-500">Updates product stock level immediately</p>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-700">Select Product *</label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              {activeProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku}) — {p.availableStock} {p.unit}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-700">
                Quantity Added ({selectedProduct?.unit || 'pcs'}) *
              </label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold text-zinc-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-700">
                Bill / Ref No (Optional)
              </label>
              <input
                type="text"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                placeholder="e.g. INV-2041"
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-700">
              Supplier (Optional)
            </label>
            <select
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="">Direct Purchase / Self</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Before -> After Live Preview */}
          {selectedProduct && (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Stock Level Preview
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <div>
                  <span className="text-xs text-zinc-500 block">Current Stock</span>
                  <span className="font-bold text-zinc-900">
                    {selectedProduct.availableStock} {selectedProduct.unit}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-blue-600" />
                <div className="text-right">
                  <span className="text-xs text-zinc-500 block">New Stock</span>
                  <span className="font-bold text-emerald-600">
                    {afterQty} {selectedProduct.unit}
                  </span>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !selectedProduct}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            {submitting ? 'Updating Stock...' : 'Confirm Stock In'}
          </button>
        </form>

        {/* Right: Recent Stock In Log */}
        <div className="rounded-xl border border-zinc-200 bg-white lg:col-span-7 overflow-hidden flex flex-col">
          <div className="flex flex-col gap-3 border-b border-zinc-100 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-zinc-950">Recent Stock-In Entries</h2>
              <p className="text-xs text-zinc-500">{stockInHistory.length} inbound records</p>
            </div>
            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by product or ref..."
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pl-8 pr-3 text-xs text-zinc-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="w-16 text-center">Sr. No</th>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5">Product</th>
                  <th className="px-4 py-2.5 text-right">Added</th>
                  <th className="px-4 py-2.5 text-right">New Balance</th>
                  <th className="px-4 py-2.5">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {stockInHistory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-xs text-zinc-500">
                      No Stock-In entries recorded yet. Use the form on the left to receive stock.
                    </td>
                  </tr>
                ) : (
                  stockInHistory.slice(0, 12).map((m, idx) => (
                    <tr key={m.id} className="hover:bg-zinc-50/70">
                      <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                      <td className="px-4 py-3 text-xs text-zinc-500">
                        {new Date(m.timestamp).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-zinc-900">{m.productName}</div>
                        <div className="font-mono text-[11px] text-zinc-500">{m.sku}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-emerald-600">
                        +{m.qtyChanged}
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-semibold text-zinc-900">
                        {m.newQty}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-zinc-600">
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
