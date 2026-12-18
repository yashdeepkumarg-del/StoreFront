'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  Plus,
  Upload,
  Download,
  Eye,
  Pencil,
  PackagePlus,
  History,
  Archive,
  ArchiveRestore,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  X,
  Package,
  AlertCircle,
} from 'lucide-react';
import { useRestaurant } from '@/context/RestaurantContext';
import { useInventoryERP } from './InventoryERPContext';
import { StockProduct, WAREHOUSES, getStockStatus, exportCsv } from './types';

const STATUS_BADGE: Record<string, string> = {
  'In Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Low Stock': 'bg-amber-50 text-amber-700 border-amber-200',
  'Out of Stock': 'bg-rose-50 text-rose-700 border-rose-200',
};

type SortKey = 'name' | 'sku' | 'availableStock' | 'purchasePrice' | 'sellingPrice' | 'stockValue';

const EMPTY_FORM: Omit<StockProduct, 'id'> = {
  name: '',
  sku: '',
  barcode: '',
  category: 'Electronics & Accessories',
  subcategory: '',
  description: '',
  imageUrl: '',
  availableStock: 0,
  reservedStock: 0,
  minStock: 5,
  maxStock: 200,
  reorderQuantity: 25,
  unit: 'pcs',
  purchasePrice: 0,
  sellingPrice: 0,
  taxRate: 18,
  hsnCode: '',
  warehouse: WAREHOUSES[0],
  supplier: '',
  supplierRef: '',
  batchNumber: '',
  mfgDate: '',
  expiryDate: '',
  archived: false,
};

export default function ProductsSkusView() {
  const searchParams = useSearchParams();
  const { suppliers, categories } = useRestaurant();
  const {
    products,
    movements,
    activeWarehouse,
    saveProduct,
    restockProduct,
    archiveProduct,
    notify,
  } = useInventoryERP();

  // Search & filters
  const [query, setQuery] = useState(searchParams?.get('q') || '');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [supplierFilter, setSupplierFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Sorting & pagination
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // Modals & Drawers
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<StockProduct, 'id'>>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [viewProduct, setViewProduct] = useState<StockProduct | null>(null);
  const [historyProduct, setHistoryProduct] = useState<StockProduct | null>(null);
  const [restockTarget, setRestockTarget] = useState<StockProduct | null>(null);
  const [restockQty, setRestockQty] = useState('20');
  const [restockRef, setRestockRef] = useState('STOCK-IN');
  const [archiveConfirm, setArchiveConfirm] = useState<StockProduct | null>(null);

  const [importOpen, setImportOpen] = useState(false);
  const [csvPaste, setCsvPaste] = useState('');

  useEffect(() => {
    if (searchParams?.get('add') === '1') {
      openAddModal();
    }
    const qParam = searchParams?.get('q');
    if (qParam !== null && qParam !== query) {
      setQuery(qParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setViewProduct(null);
        setHistoryProduct(null);
        setRestockTarget(null);
        setArchiveConfirm(null);
        setImportOpen(false);
        setFormOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const categoryOptions = useMemo(() => {
    const set = new Set<string>(categories.map((c) => c.name));
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set)];
  }, [categories, products]);

  const supplierOptions = useMemo(() => {
    const names = new Set<string>(suppliers.map((s) => s.name));
    products.forEach((p) => {
      if (p.supplier) names.add(p.supplier);
    });
    return ['All', ...Array.from(names)];
  }, [suppliers, products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => {
        if (statusFilter === 'Archived') return p.archived;
        if (p.archived) return false;
        const st = getStockStatus(p.availableStock, p.minStock);
        if (statusFilter !== 'All' && st !== statusFilter) return false;
        if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
        if (supplierFilter !== 'All' && p.supplier !== supplierFilter) return false;

        if (q) {
          return (
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.barcode.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        const valA =
          sortKey === 'stockValue' ? a.availableStock * a.purchasePrice : a[sortKey];
        const valB =
          sortKey === 'stockValue' ? b.availableStock * b.purchasePrice : b[sortKey];
        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortAsc ? valA - valB : valB - valA;
        }
        return sortAsc
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
  }, [products, query, categoryFilter, supplierFilter, statusFilter, sortKey, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
    setPage(1);
  };

  function openAddModal() {
    setEditingId(null);
    setFormError('');
    setFormData({
      ...EMPTY_FORM,
      sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      barcode: `890${Math.floor(100000000 + Math.random() * 899999999)}`,
      warehouse: activeWarehouse || WAREHOUSES[0],
      supplier: '',
    });
    setFormOpen(true);
  }

  const openEditModal = (product: StockProduct) => {
    setEditingId(product.id);
    setFormError('');
    const { id: _id, ...rest } = product;
    setFormData({ ...rest });
    setFormOpen(true);
  };

  const handleSubmitForm = async (addAnother: boolean) => {
    if (!formData.name.trim()) {
      setFormError('Product name is required.');
      return;
    }
    if (!formData.sku.trim()) {
      setFormError('SKU is required.');
      return;
    }
    if (formData.purchasePrice < 0 || formData.sellingPrice < 0 || formData.availableStock < 0) {
      setFormError('Prices and opening stock cannot be negative.');
      return;
    }

    setFormError('');
    setSaving(true);
    try {
      await saveProduct({
        ...formData,
        id: editingId || undefined,
      });
      if (addAnother) {
        setEditingId(null);
        setFormData({
          ...EMPTY_FORM,
          sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
          barcode: `890${Math.floor(100000000 + Math.random() * 899999999)}`,
          warehouse: formData.warehouse,
          supplier: formData.supplier,
        });
      } else {
        setFormOpen(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    exportCsv(
      `storefront-products-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Name',
        'SKU',
        'Barcode',
        'Category',
        'Unit',
        'Available Stock',
        'Min Stock Level',
        'Purchase Price',
        'Selling Price',
        'GST %',
        'Stock Value',
        'Supplier',
        'Status',
      ],
      filtered.map((p) => [
        p.name,
        p.sku,
        p.barcode,
        p.category,
        p.unit,
        p.availableStock,
        p.minStock,
        p.purchasePrice,
        p.sellingPrice,
        p.taxRate,
        (p.availableStock * p.purchasePrice).toFixed(2),
        p.supplier || '—',
        getStockStatus(p.availableStock, p.minStock),
      ])
    );
    notify(`Exported ${filtered.length} products to CSV.`);
  };

  const handleImportCsv = async () => {
    const lines = csvPaste
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      notify('Include a header row plus at least 1 product line.');
      return;
    }
    let count = 0;
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim());
      if (!cols[0]) continue;
      await saveProduct({
        ...EMPTY_FORM,
        name: cols[0],
        sku: cols[1] || `SKU-${1000 + i}`,
        barcode: cols[2] || `89010000${100 + i}`,
        category: cols[3] || 'General Retail',
        unit: cols[4] || 'pcs',
        availableStock: Number(cols[5] || 10),
        minStock: Number(cols[6] || 5),
        purchasePrice: Number(cols[7] || 100),
        sellingPrice: Number(cols[8] || 149),
        taxRate: Number(cols[9] || 18),
      });
      count += 1;
    }
    setCsvPaste('');
    setImportOpen(false);
    notify(`Imported ${count} products.`);
  };

  const handleRestockConfirm = async () => {
    if (!restockTarget) return;
    const qty = Number(restockQty);
    if (!qty || qty <= 0) return;
    await restockProduct(restockTarget.id, qty, restockRef || 'STOCK-IN');
    setRestockTarget(null);
  };

  const productMovements = useMemo(() => {
    if (!historyProduct) return [];
    return movements.filter(
      (m) => m.productId === historyProduct.id || m.productName === historyProduct.name
    );
  }, [historyProduct, movements]);

  return (
    <div className="space-y-5">
      {/* WMS Hero Banner */}
      <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
            <Package className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">
              Product &amp; Stock Management
            </h1>
            <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">
              Retail SKU catalog, barcode master, GST pricing, and minimum stock alerts
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
          <button
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 hover:bg-white/25 border border-white/36 text-white text-[0.83rem] font-semibold hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            Import CSV
          </button>
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 hover:bg-white/25 border border-white/36 text-white text-[0.83rem] font-semibold hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="wms-card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by product name, SKU, or barcode..."
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Category filter"
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-800 focus:border-blue-500 focus:bg-white focus:outline-none"
        >
          {categoryOptions.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Categories' : c}
            </option>
          ))}
        </select>

        <select
          value={supplierFilter}
          onChange={(e) => {
            setSupplierFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Supplier filter"
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-800 focus:border-blue-500 focus:bg-white focus:outline-none"
        >
          {supplierOptions.map((s) => (
            <option key={s} value={s}>
              {s === 'All' ? 'All Suppliers' : s}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Stock status filter"
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-800 focus:border-blue-500 focus:bg-white focus:outline-none"
        >
          <option value="All">All Stock Status</option>
          <option value="In Stock">In Stock</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
          <option value="Archived">Archived</option>
        </select>
      </div>

      {/* Product Data Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="w-16 text-center">Sr. No</th>
                <th className="px-3 py-3">Product</th>
                <th className="px-2.5 py-3">
                  <button
                    onClick={() => toggleSort('sku')}
                    className="inline-flex items-center gap-1 hover:text-zinc-900 cursor-pointer"
                  >
                    SKU / Barcode <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-2.5 py-3">Category</th>
                <th className="px-2.5 py-3 text-right">
                  <button
                    onClick={() => toggleSort('availableStock')}
                    className="inline-flex items-center gap-1 hover:text-zinc-900 cursor-pointer"
                  >
                    Stock <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-2.5 py-3 text-right">
                  <button
                    onClick={() => toggleSort('sellingPrice')}
                    className="inline-flex items-center gap-1 hover:text-zinc-900 cursor-pointer"
                  >
                    Buy / Sell <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-2.5 py-3 text-right">
                  <button
                    onClick={() => toggleSort('stockValue')}
                    className="inline-flex items-center gap-1 hover:text-zinc-900 cursor-pointer"
                  >
                    Value <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-2.5 py-3">Supplier</th>
                <th className="px-2.5 py-3">Status</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-12 text-center text-sm text-zinc-500">
                    <Package className="mx-auto mb-2 h-8 w-8 text-zinc-300" />
                    No products match the current filters.
                  </td>
                </tr>
              ) : (
                paginated.map((p, idx) => {
                  const status = getStockStatus(p.availableStock, p.minStock);
                  const stockVal = p.availableStock * p.purchasePrice;
                  return (
                    <tr key={p.id} className="hover:bg-zinc-50/80">
                      <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          {p.imageUrl ? (
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              className="h-8 w-8 shrink-0 rounded-lg border border-zinc-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100 text-[11px] font-bold text-zinc-700">
                              {p.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <span className="font-medium text-zinc-950 leading-snug">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-2.5 py-3 font-mono text-xs">
                        <div className="font-semibold text-zinc-800">{p.sku}</div>
                        <div className="text-[11px] text-zinc-400">{p.barcode}</div>
                      </td>
                      <td className="px-2.5 py-3 text-xs text-zinc-700">{p.category}</td>
                      <td className="px-2.5 py-3 text-right">
                        <div className="font-semibold text-zinc-950">
                          {p.availableStock}{' '}
                          <span className="text-[11px] font-normal text-zinc-500">{p.unit}</span>
                        </div>
                        <div className="text-[11px] text-zinc-400">Min {p.minStock}</div>
                      </td>
                      <td className="px-2.5 py-3 text-right text-xs">
                        <div className="font-semibold text-zinc-900">
                          ₹{p.sellingPrice.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Buy ₹{p.purchasePrice.toLocaleString('en-IN')} · {p.taxRate}%
                        </div>
                      </td>
                      <td className="px-2.5 py-3 text-right text-xs font-semibold text-zinc-950">
                        ₹{stockVal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </td>
                      <td className="px-2.5 py-3 text-xs text-zinc-600">{p.supplier || '—'}</td>
                      <td className="px-2.5 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${STATUS_BADGE[status]}`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-end gap-0.5">
                          <button
                            onClick={() => setViewProduct(p)}
                            title="View details"
                            className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => openEditModal(p)}
                            title="Edit product"
                            className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setRestockTarget(p);
                              setRestockQty(String(p.reorderQuantity || 20));
                            }}
                            title="Stock In"
                            className="rounded-md p-1.5 text-blue-600 hover:bg-blue-50 cursor-pointer"
                          >
                            <PackagePlus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setHistoryProduct(p)}
                            title="Stock History"
                            className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer"
                          >
                            <History className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setArchiveConfirm(p)}
                            title={p.archived ? 'Restore' : 'Archive'}
                            className="rounded-md p-1.5 text-zinc-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          >
                            {p.archived ? (
                              <ArchiveRestore className="h-3.5 w-3.5" />
                            ) : (
                              <Archive className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/50 px-5 py-3 text-xs text-zinc-600 sm:flex-row">
          <div>
            Showing{' '}
            <span className="font-semibold text-zinc-900">
              {filtered.length === 0 ? 0 : (page - 1) * pageSize + 1}
            </span>{' '}
            to{' '}
            <span className="font-semibold text-zinc-900">
              {Math.min(page * pageSize, filtered.length)}
            </span>{' '}
            of <span className="font-semibold text-zinc-900">{filtered.length}</span> products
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

      {/* Simple & Spacious Retail Add/Edit Product Modal (Exact 12 Requested Fields) */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-[1px]">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-zinc-950">
                  {editingId ? 'Edit Product' : 'Add New Product'}
                </h2>
                <p className="text-xs text-zinc-500">
                  Enter core retail product details, GST pricing, and stock thresholds
                </p>
              </div>
              <button
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {formError && (
                <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {formError}
                </div>
              )}

              {/* Section 1: Product Identity */}
              <section className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-4">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-900">
                  1. Basic Product Information
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Wireless Barcode Scanner Pro"
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">SKU *</label>
                    <input
                      type="text"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      placeholder="e.g. SKU-1025"
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">
                      Barcode
                    </label>
                    <input
                      type="text"
                      value={formData.barcode}
                      onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                      placeholder="e.g. 8901234567890"
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">
                      Category
                    </label>
                    <input
                      type="text"
                      list="retail-categories"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      placeholder="Select or enter category"
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                    />
                    <datalist id="retail-categories">
                      {categoryOptions
                        .filter((c) => c !== 'All')
                        .map((c) => (
                          <option key={c} value={c} />
                        ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">Unit</label>
                    <select
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                    >
                      <option value="pcs">pcs (Pieces)</option>
                      <option value="box">box (Box)</option>
                      <option value="pack">pack (Pack)</option>
                      <option value="kg">kg (Kilogram)</option>
                      <option value="L">L (Liter)</option>
                      <option value="set">set (Set)</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Section 2: Pricing & GST */}
              <section className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-4">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-900">
                  2. Pricing &amp; GST
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">
                      Purchase Price (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formData.purchasePrice}
                      onChange={(e) =>
                        setFormData({ ...formData, purchasePrice: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">
                      Selling Price (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formData.sellingPrice}
                      onChange={(e) =>
                        setFormData({ ...formData, sellingPrice: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">
                      GST Rate (%)
                    </label>
                    <select
                      value={formData.taxRate}
                      onChange={(e) =>
                        setFormData({ ...formData, taxRate: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                    >
                      <option value={0}>0% (Exempt)</option>
                      <option value={5}>5% GST</option>
                      <option value={12}>12% GST</option>
                      <option value={18}>18% GST</option>
                      <option value={28}>28% GST</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Section 3: Stock & Optional Details */}
              <section className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-4">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-900">
                  3. Stock Thresholds &amp; Optional Details
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">
                      {editingId ? 'Current Available Stock' : 'Opening Stock'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formData.availableStock}
                      onChange={(e) =>
                        setFormData({ ...formData, availableStock: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">
                      Minimum Stock Level
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formData.minStock}
                      onChange={(e) =>
                        setFormData({ ...formData, minStock: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">
                      Supplier <span className="font-normal text-zinc-400">(optional)</span>
                    </label>
                    <select
                      value={formData.supplier}
                      onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                    >
                      <option value="">No supplier selected</option>
                      {suppliers.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-700">
                      Product Image URL{' '}
                      <span className="font-normal text-zinc-400">(optional)</span>
                    </label>
                    <input
                      type="url"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      placeholder="https://example.com/product.jpg"
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </section>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-zinc-200 bg-zinc-50 px-6 py-4">
              <button
                onClick={() => setFormOpen(false)}
                className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer"
              >
                Cancel
              </button>
              {!editingId && (
                <button
                  disabled={saving}
                  onClick={() => handleSubmitForm(true)}
                  className="rounded-lg border border-zinc-900 bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
                >
                  Save &amp; Add Another
                </button>
              )}
              <button
                disabled={saving}
                onClick={() => handleSubmitForm(false)}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Side Drawer */}
      {viewProduct && (
        <div className="fixed inset-0 z-50 flex justify-end bg-zinc-950/50">
          <div className="flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-zinc-950">{viewProduct.name}</h3>
                <p className="font-mono text-xs text-zinc-500">
                  {viewProduct.sku} · {viewProduct.barcode}
                </p>
              </div>
              <button
                onClick={() => setViewProduct(null)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                <div>
                  <span className="text-xs text-zinc-500">Available Stock</span>
                  <div className="text-lg font-bold text-zinc-950">
                    {viewProduct.availableStock} {viewProduct.unit}
                  </div>
                </div>
                <div>
                  <span className="text-xs text-zinc-500">Stock Valuation</span>
                  <div className="text-lg font-bold text-blue-600">
                    ₹{(viewProduct.availableStock * viewProduct.purchasePrice).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
              <dl className="divide-y divide-zinc-100 text-xs">
                {[
                  ['Category', viewProduct.category],
                  ['Unit', viewProduct.unit],
                  ['Purchase Price', `₹${viewProduct.purchasePrice}`],
                  ['Selling Price', `₹${viewProduct.sellingPrice}`],
                  ['GST Rate', `${viewProduct.taxRate}%`],
                  ['Minimum Stock Level', `${viewProduct.minStock} ${viewProduct.unit}`],
                  ['Supplier', viewProduct.supplier || 'Not specified'],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between py-2.5">
                    <dt className="text-zinc-500">{label}</dt>
                    <dd className="font-medium text-zinc-900">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      )}

      {/* Stock History Drawer */}
      {historyProduct && (
        <div className="fixed inset-0 z-50 flex justify-end bg-zinc-950/50">
          <div className="flex h-full w-full max-w-lg flex-col border-l border-zinc-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-zinc-950">
                  Stock History: {historyProduct.name}
                </h3>
                <p className="font-mono text-xs text-zinc-500">{historyProduct.sku}</p>
              </div>
              <button
                onClick={() => setHistoryProduct(null)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {productMovements.length === 0 ? (
                <p className="py-12 text-center text-sm text-zinc-500">
                  No stock movements recorded for this product yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {productMovements.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-zinc-900">{m.type}</span>
                        <span
                          className={`font-bold ${
                            m.qtyChanged >= 0 ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {m.qtyChanged > 0 ? `+${m.qtyChanged}` : m.qtyChanged}{' '}
                          {historyProduct.unit}
                        </span>
                      </div>
                      <div className="mt-1 flex justify-between text-zinc-500">
                        <span>
                          {m.previousQty} → {m.newQty} · Ref: {m.referenceNo}
                        </span>
                        <span>{new Date(m.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Stock In Modal */}
      {restockTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-zinc-950">Quick Stock In</h3>
            <p className="mt-0.5 text-xs text-zinc-500">
              {restockTarget.name} ({restockTarget.sku}) · Current:{' '}
              <strong>{restockTarget.availableStock}</strong>
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Quantity Added ({restockTarget.unit})
                </label>
                <input
                  type="number"
                  min={1}
                  value={restockQty}
                  onChange={(e) => setRestockQty(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Reference / Invoice No (Optional)
                </label>
                <input
                  type="text"
                  value={restockRef}
                  onChange={(e) => setRestockRef(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 font-mono text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setRestockTarget(null)}
                className="rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleRestockConfirm}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                Confirm Stock In
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Archive Confirmation Modal */}
      {archiveConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4">
          <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-zinc-950">
              {archiveConfirm.archived ? 'Restore Product?' : 'Archive Product?'}
            </h3>
            <p className="mt-1.5 text-sm text-zinc-600">
              {archiveConfirm.archived
                ? `Restore "${archiveConfirm.name}" to active retail stock?`
                : `Hide "${archiveConfirm.name}" from active stock tables? History remains saved.`}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setArchiveConfirm(null)}
                className="rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  archiveProduct(archiveConfirm.id, !archiveConfirm.archived);
                  setArchiveConfirm(null);
                }}
                className="rounded-lg bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Products Modal */}
      {importOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4">
          <div className="w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-950">Import Products CSV</h3>
              <button
                onClick={() => setImportOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:text-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Format:{' '}
              <code className="rounded bg-zinc-100 px-1 py-0.5">
                Name,SKU,Barcode,Category,Unit,OpeningStock,MinStock,PurchasePrice,SellingPrice,GSTRate
              </code>
            </p>
            <textarea
              rows={6}
              value={csvPaste}
              onChange={(e) => setCsvPaste(e.target.value)}
              placeholder={`Name,SKU,Barcode,Category,Unit,OpeningStock,MinStock,PurchasePrice,SellingPrice,GSTRate\nUSB-C Thermal Printer,SKU-4401,8901122334455,POS Hardware,pcs,12,4,2400,3299,18`}
              className="mt-3 w-full rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-xs text-zinc-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setImportOpen(false)}
                className="rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700"
              >
                Cancel
              </button>
              <button
                onClick={handleImportCsv}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Import Rows
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
