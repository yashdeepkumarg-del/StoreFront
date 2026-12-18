'use client';

import React, { useMemo, useState } from 'react';
import {
  SlidersHorizontal,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
} from 'lucide-react';
import { useInventoryERP } from './InventoryERPContext';

const REASONS = [
  'Damaged / Defective Item',
  'Shrinkage / Store Loss',
  'Expired / Obsolete Stock',
  'Physical Count Correction',
  'Customer Return Restock',
];

export default function StockAdjustmentView() {
  const { products, adjustments, submitAdjustment, approveAdjustment, notify } = useInventoryERP();
  const activeProducts = useMemo(() => products.filter((p) => !p.archived), [products]);

  const [productId, setProductId] = useState<string>(activeProducts[0]?.id || '');
  const [adjustmentType, setAdjustmentType] = useState<'Increase' | 'Decrease'>('Decrease');
  const [quantity, setQuantity] = useState<string>('1');
  const [reason, setReason] = useState<string>(REASONS[0]);
  const [remarks, setRemarks] = useState<string>('');
  const [attachmentName, setAttachmentName] = useState<string>('');
  const [applyImmediately, setApplyImmediately] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState(false);

  const selectedProduct = useMemo(
    () => activeProducts.find((p) => p.id === productId) || activeProducts[0] || null,
    [activeProducts, productId]
  );

  const qtyNum = Math.max(0, Number(quantity) || 0);
  const prevQty = selectedProduct?.availableStock || 0;
  const newQty =
    adjustmentType === 'Increase' ? prevQty + qtyNum : Math.max(0, prevQty - qtyNum);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) {
      notify('Select a product to adjust.');
      return;
    }
    if (qtyNum <= 0) {
      notify('Adjustment quantity must be greater than zero.');
      return;
    }
    setSubmitting(true);
    try {
      await submitAdjustment({
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        sku: selectedProduct.sku,
        adjustmentType,
        quantity: qtyNum,
        reason,
        remarks,
        attachmentName: attachmentName || undefined,
        autoApprove: applyImmediately,
      });
      setQuantity('1');
      setRemarks('');
      setAttachmentName('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* WMS Hero Banner */}
      <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
            <SlidersHorizontal className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">
              Stock Adjustment
            </h1>
            <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">
              Reconcile damaged goods, count discrepancies, shrinkage, or returns with audit tracking
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="wms-card p-5 space-y-4 lg:col-span-5 h-fit"
        >
          <div className="flex items-center gap-2.5 border-b border-zinc-100 pb-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-900">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-zinc-950">Create Stock Adjustment</h2>
              <p className="text-xs text-zinc-500">Verify before &amp; after stock impact</p>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-700">Product *</label>
            <select
              value={selectedProduct?.id || ''}
              onChange={(e) => setProductId(e.target.value)}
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
                Adjustment Type
              </label>
              <select
                value={adjustmentType}
                onChange={(e) => setAdjustmentType(e.target.value as 'Increase' | 'Decrease')}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
              >
                <option value="Decrease">Decrease (-)</option>
                <option value="Increase">Increase (+)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-700">
                Quantity ({selectedProduct?.unit || 'pcs'}) *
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
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-700">Reason</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
            >
              {REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-700">Remarks</label>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Explain why stock is being adjusted..."
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-700">
              Supporting Attachment (Optional)
            </label>
            <input
              type="file"
              onChange={(e) => setAttachmentName(e.target.files?.[0]?.name || '')}
              className="block w-full text-xs text-zinc-600 file:mr-3 file:rounded-lg file:border file:border-zinc-200 file:bg-zinc-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-zinc-800 hover:file:bg-zinc-100"
            />
            {attachmentName && (
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-zinc-500">
                <FileText className="h-3 w-3" /> {attachmentName}
              </p>
            )}
          </div>

          {selectedProduct && (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Before &amp; After Preview
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <div>
                  <span className="block text-xs text-zinc-500">Before</span>
                  <span className="font-bold text-zinc-900">
                    {prevQty} {selectedProduct.unit}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-blue-600" />
                <div className="text-right">
                  <span className="block text-xs text-zinc-500">After</span>
                  <span
                    className={`font-bold ${
                      adjustmentType === 'Increase' ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {newQty} {selectedProduct.unit}
                  </span>
                </div>
              </div>
            </div>
          )}

          <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={applyImmediately}
              onChange={(e) => setApplyImmediately(e.target.checked)}
              className="rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
            />
            Approve and apply stock change immediately
          </label>

          <button
            type="submit"
            disabled={submitting || !selectedProduct}
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? 'Saving...'
              : applyImmediately
              ? 'Save & Apply Adjustment'
              : 'Submit for Approval'}
          </button>
        </form>

        {/* Adjustment History Table */}
        <div className="rounded-xl border border-zinc-200 bg-white lg:col-span-7 overflow-hidden">
          <div className="border-b border-zinc-100 px-5 py-4">
            <h2 className="text-base font-semibold text-zinc-950">Adjustment History</h2>
            <p className="text-xs text-zinc-500">
              {adjustments.length} adjustment records logged
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="w-16 text-center">Sr. No</th>
                  <th className="px-4 py-2.5">Adj No</th>
                  <th className="px-4 py-2.5">Product</th>
                  <th className="px-4 py-2.5">Change</th>
                  <th className="px-4 py-2.5">Reason</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {adjustments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-xs text-zinc-500">
                      No stock adjustments recorded yet.
                    </td>
                  </tr>
                ) : (
                  adjustments.map((a, idx) => (
                    <tr key={a.id} className="hover:bg-zinc-50/70">
                      <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-zinc-800">
                        {a.adjustmentNo}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-zinc-900">{a.productName}</div>
                        <div className="text-xs text-zinc-500">
                          {a.previousQty} → {a.newQty} · {a.date}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`font-semibold text-xs ${
                            a.adjustmentType === 'Increase' ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {a.adjustmentType === 'Increase' ? '+' : '-'}
                          {a.quantity}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-600">{a.reason}</td>
                      <td className="px-4 py-3">
                        {a.status === 'Approved' ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" /> Approved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                            <Clock className="h-3 w-3" /> Pending
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {a.status === 'Pending' ? (
                          <button
                            onClick={() => approveAdjustment(a.id)}
                            className="rounded-lg bg-zinc-950 px-2.5 py-1 text-xs font-semibold text-white hover:bg-zinc-800 cursor-pointer"
                          >
                            Approve
                          </button>
                        ) : (
                          <span className="text-xs text-zinc-400">Applied</span>
                        )}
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
