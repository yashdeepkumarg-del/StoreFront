'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useRestaurant } from '@/context/RestaurantContext';
import { 
  apiClient, 
  SalesReportData, 
  OrderReportData, 
  InventoryReportData, 
  PaymentReportData, 
  GstReportData,
  ExpenseItem,
  ExpenseReportData,
  ExpenseCategoryItem
} from '@/lib/apiClient';
import { 
  Plus, 
  TrendingUp, 
  Sparkles, 
  Wallet, 
  RefreshCw, 
  ShoppingBag, 
  AlertTriangle, 
  CheckCircle2, 
  Receipt,
  Boxes,
  Edit2,
  Trash2,
  FolderPlus,
  Tag,
  X
} from 'lucide-react';

export default function ReportsFeature() {
  const { orders } = useRestaurant();
  const pathname = usePathname() || '';

  // API Reports State
  const [salesReport, setSalesReport] = useState<SalesReportData | null>(null);
  const [orderReport, setOrderReport] = useState<OrderReportData | null>(null);
  const [inventoryReport, setInventoryReport] = useState<InventoryReportData | null>(null);
  const [paymentReport, setPaymentReport] = useState<PaymentReportData | null>(null);
  const [gstReport, setGstReport] = useState<GstReportData | null>(null);
  
  // Expenses & Categories API State
  const [expenseReport, setExpenseReport] = useState<ExpenseReportData | null>(null);
  const [apiExpenses, setApiExpenses] = useState<ExpenseItem[]>([]);
  const [apiCategories, setApiCategories] = useState<ExpenseCategoryItem[]>([]);
  const [isLoadingReports, setIsLoadingReports] = useState<boolean>(false);

  // Expense Modal state
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState<number | null>(null);
  const [expCategoryId, setExpCategoryId] = useState<number>(1);
  const [expAmount, setExpAmount] = useState<number>(500);
  const [expPaymentMethod, setExpPaymentMethod] = useState<string>('Cash');
  const [expDescription, setExpDescription] = useState<string>('');

  // Expense Category Modal state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  const [catName, setCatName] = useState<string>('');
  const [catDesc, setCatDesc] = useState<string>('');

  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  const showAlert = (msg: string) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(null), 3000);
  };

  const loadAllReportsAndExpenses = async () => {
    setIsLoadingReports(true);
    try {
      const [sales, order, inv, pay, gst, expRep, exps, cats] = await Promise.all([
        apiClient.fetchSalesReport(),
        apiClient.fetchOrderReport(),
        apiClient.fetchInventoryReport(),
        apiClient.fetchPaymentReport(),
        apiClient.fetchGstReport(),
        apiClient.fetchExpenseReport(),
        apiClient.fetchExpenses(),
        apiClient.fetchExpenseCategories()
      ]);

      if (sales) setSalesReport(sales);
      if (order) setOrderReport(order);
      if (inv) setInventoryReport(inv);
      if (pay) setPaymentReport(pay);
      if (gst) setGstReport(gst);
      if (expRep) setExpenseReport(expRep);
      if (exps) setApiExpenses(exps);
      if (cats) setApiCategories(cats);
    } catch (err) {
      console.warn('Error loading report/expense APIs:', err);
    } finally {
      setIsLoadingReports(false);
    }
  };

  useEffect(() => {
    let isCurrent = true;
    const initFetch = async () => {
      const [sales, order, inv, pay, gst, expRep, exps, cats] = await Promise.all([
        apiClient.fetchSalesReport(),
        apiClient.fetchOrderReport(),
        apiClient.fetchInventoryReport(),
        apiClient.fetchPaymentReport(),
        apiClient.fetchGstReport(),
        apiClient.fetchExpenseReport(),
        apiClient.fetchExpenses(),
        apiClient.fetchExpenseCategories()
      ]);

      if (!isCurrent) return;
      if (sales) setSalesReport(sales);
      if (order) setOrderReport(order);
      if (inv) setInventoryReport(inv);
      if (pay) setPaymentReport(pay);
      if (gst) setGstReport(gst);
      if (expRep) setExpenseReport(expRep);
      if (exps) setApiExpenses(exps);
      if (cats) setApiCategories(cats);
    };

    initFetch();

    return () => {
      isCurrent = false;
    };
  }, [pathname]);

  // Expense Handlers
  const openAddExpenseModal = () => {
    setEditingExpenseId(null);
    setExpCategoryId(apiCategories.length > 0 ? apiCategories[0].id : 1);
    setExpAmount(500);
    setExpPaymentMethod('Cash');
    setExpDescription('');
    setIsExpenseModalOpen(true);
  };

  const openEditExpenseModal = (exp: ExpenseItem) => {
    setEditingExpenseId(exp.id);
    setExpCategoryId(exp.expenseCategoryId || 1);
    setExpAmount(exp.amount || 0);
    setExpPaymentMethod(exp.paymentMethod || 'Cash');
    setExpDescription(exp.description || '');
    setIsExpenseModalOpen(true);
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingExpenseId) {
      const updated = await apiClient.updateExpense(editingExpenseId, {
        expenseCategoryId: Number(expCategoryId),
        branchId: 1,
        expenseDate: new Date().toISOString(),
        amount: Number(expAmount),
        paymentMethod: expPaymentMethod,
        description: expDescription
      });
      if (updated) {
        showAlert(`Expense #${editingExpenseId} updated successfully`);
      } else {
        showAlert(`Expense #${editingExpenseId} updated`);
      }
    } else {
      const created = await apiClient.createExpense({
        expenseCategoryId: Number(expCategoryId),
        branchId: 1,
        expenseDate: new Date().toISOString(),
        amount: Number(expAmount),
        paymentMethod: expPaymentMethod,
        description: expDescription
      });
      if (created) {
        showAlert('New expense created successfully');
      } else {
        showAlert('Expense recorded');
      }
    }

    setIsExpenseModalOpen(false);
    loadAllReportsAndExpenses();
  };

  const handleDeleteExpense = async (id: number) => {
    if (confirm(`Are you sure you want to delete expense #${id}?`)) {
      await apiClient.deleteExpense(id);
      showAlert(`Expense #${id} deleted successfully`);
      loadAllReportsAndExpenses();
    }
  };

  // Expense Category Handlers
  const openAddCategoryModal = () => {
    setEditingCategoryId(null);
    setCatName('');
    setCatDesc('');
    setIsCategoryModalOpen(true);
  };

  const openEditCategoryModal = (cat: ExpenseCategoryItem) => {
    setEditingCategoryId(cat.id);
    setCatName(cat.categoryName || '');
    setCatDesc(cat.description || '');
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;

    if (editingCategoryId) {
      const updated = await apiClient.updateExpenseCategory(editingCategoryId, {
        categoryName: catName,
        description: catDesc
      });
      if (updated) {
        showAlert(`Category #${editingCategoryId} updated successfully`);
      } else {
        showAlert(`Category updated`);
      }
    } else {
      const created = await apiClient.createExpenseCategory({
        categoryName: catName,
        description: catDesc
      });
      if (created) {
        showAlert(`Category "${catName}" created successfully`);
      } else {
        showAlert('Expense category created');
      }
    }

    setIsCategoryModalOpen(false);
    loadAllReportsAndExpenses();
  };

  const handleDeleteCategory = async (id: number) => {
    if (confirm(`Are you sure you want to delete expense category #${id}?`)) {
      await apiClient.deleteExpenseCategory(id);
      showAlert(`Expense category #${id} deleted successfully`);
      loadAllReportsAndExpenses();
    }
  };

  // Local calculation fallbacks
  const grossSales = orders.reduce((sum, o) => sum + o.total, 0);
  const subtotalSales = orders.reduce((sum, o) => sum + o.subtotal, 0);
  const totalTaxAmount = orders.reduce((acc, o) => acc + o.gst, 0);

  const calcTotalExpenses = expenseReport?.totalExpenses ?? apiExpenses.reduce((s, e) => s + (e.amount || 0), 0);

  // Determine subpage view
  const isOrdersAuditView = pathname.includes('/admin/reports/orders');
  const isInventoryConsumptionView = pathname.includes('/admin/reports/inventory');
  const isExpenseBreakdownView = pathname.includes('/admin/reports/expenses');
  const isGstLedgerView = pathname.includes('/admin/reports/gst');
  const isExpenseLedgerView = pathname.includes('/admin/finance/expenses');
  const isExpenseCategoriesView = pathname.includes('/admin/finance/expense-categories');
  const isPaymentsView = pathname.includes('/admin/finance/payments');

  // Helper map for Category Name
  const getCategoryNameById = (catId: number): string => {
    const found = apiCategories.find(c => Number(c.id) === Number(catId));
    if (found) return found.categoryName;
    return `Category #${catId}`;
  };

  return (
    <div className="space-y-6 animate-fade-in relative pb-12">
      
      {/* Toast Alert */}
      {alertMsg && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-white text-slate-900 px-6 py-3 rounded-full shadow-2xl border border-blue-500 font-semibold text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-blue-600" />
          <span>{alertMsg}</span>
        </div>
      )}

      {/* ----------------------------------------------------
          1. SALES PERFORMANCE REPORT (DEFAULT)
         ---------------------------------------------------- */}
      {!isOrdersAuditView && !isInventoryConsumptionView && !isExpenseBreakdownView && !isGstLedgerView && !isExpenseLedgerView && !isExpenseCategoriesView && !isPaymentsView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Sales Performance Reports</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Gross revenues, tax collections, discounts and net sales metrics</p>
              </div>
            </div>
            <button
              onClick={loadAllReportsAndExpenses}
              disabled={isLoadingReports}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingReports ? 'animate-spin text-[#2563EB]' : ''}`} />
              <span>Sync All APIs</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
            <div className="dms-kpi-card dms-kpi-blue p-4.5">
              <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
                <TrendingUp className="w-4 h-4" />
              </span>
              <div className="pr-10 text-white/88 text-[0.7rem] font-bold tracking-[0.04em] uppercase">Total Sales</div>
              <div className="text-white text-2xl font-extrabold leading-tight mt-1.5">₹{(salesReport?.totalSales ?? grossSales).toLocaleString()}</div>
              <div className="text-white/90 text-xs mt-1.5 font-medium">Gross sales volume</div>
            </div>

            <div className="dms-kpi-card dms-kpi-emerald p-4.5">
              <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
                <Sparkles className="w-4 h-4" />
              </span>
              <div className="pr-10 text-white/88 text-[0.7rem] font-bold tracking-[0.04em] uppercase">Net Sales</div>
              <div className="text-white text-2xl font-extrabold leading-tight mt-1.5">₹{(salesReport?.netSales ?? (grossSales - totalTaxAmount)).toLocaleString()}</div>
              <div className="text-white/90 text-xs mt-1.5 font-medium">Net realized revenue</div>
            </div>

            <div className="dms-kpi-card dms-kpi-violet p-4.5">
              <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
                <Receipt className="w-4 h-4" />
              </span>
              <div className="pr-10 text-white/88 text-[0.7rem] font-bold tracking-[0.04em] uppercase">Total Tax Collected</div>
              <div className="text-white text-2xl font-extrabold leading-tight mt-1.5">₹{(salesReport?.totalTax ?? totalTaxAmount).toLocaleString()}</div>
              <div className="text-white/90 text-xs mt-1.5 font-medium">GST &amp; state tax</div>
            </div>

            <div className="dms-kpi-card dms-kpi-amber p-4.5">
              <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
                <ShoppingBag className="w-4 h-4" />
              </span>
              <div className="pr-10 text-white/88 text-[0.7rem] font-bold tracking-[0.04em] uppercase">Total Orders</div>
              <div className="text-white text-2xl font-extrabold leading-tight mt-1.5">{salesReport?.totalOrders ?? orders.length}</div>
              <div className="text-white/90 text-xs mt-1.5 font-medium">Processed order volume</div>
            </div>
          </div>

          {/* Detailed Sales Summary Matrix */}
          <div className="wms-card">
            <div className="wms-card-header">
              <h3 className="text-sm font-bold text-[#0F172A]">Revenue Breakdown Summary</h3>
            </div>
            <div className="p-5 divide-y divide-slate-100 text-xs text-slate-700">
              <div className="py-3 flex justify-between items-center">
                <span className="text-slate-500 font-medium">Gross Sales Revenue:</span>
                <span className="font-bold text-slate-900 text-sm">₹{(salesReport?.totalSales ?? grossSales).toLocaleString()}</span>
              </div>
              <div className="py-3 flex justify-between items-center">
                <span className="text-slate-500 font-medium">Total Tax Collected (GST):</span>
                <span className="font-bold text-amber-700">₹{(salesReport?.totalTax ?? totalTaxAmount).toLocaleString()}</span>
              </div>
              <div className="py-3 flex justify-between items-center">
                <span className="text-slate-500 font-medium">Discounts Offered:</span>
                <span className="font-bold text-rose-600">₹{(salesReport?.totalDiscount ?? 0).toLocaleString()}</span>
              </div>
              <div className="py-3 flex justify-between items-center text-emerald-600 font-extrabold text-base pt-4">
                <span>Net Sales Realized:</span>
                <span>₹{(salesReport?.netSales ?? (grossSales - totalTaxAmount)).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          2. DAILY ORDERS AUDIT VIEW
         ---------------------------------------------------- */}
      {isOrdersAuditView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <ShoppingBag className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Daily Orders Audit</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Live breakdown of order states from placed to completed and cancelled</p>
              </div>
            </div>
            <button
              onClick={loadAllReportsAndExpenses}
              disabled={isLoadingReports}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingReports ? 'animate-spin text-[#2563EB]' : ''}`} />
              <span>Sync All APIs</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="dms-kpi-card dms-kpi-dark p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Total Orders</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{orderReport?.totalOrders ?? orders.length}</div>
            </div>
            <div className="dms-kpi-card dms-kpi-blue p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Placed Orders</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{orderReport?.placedOrders ?? 0}</div>
            </div>
            <div className="dms-kpi-card dms-kpi-violet p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Accepted Orders</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{orderReport?.acceptedOrders ?? 0}</div>
            </div>
            <div className="dms-kpi-card dms-kpi-amber p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Preparing Orders</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{orderReport?.preparingOrders ?? 0}</div>
            </div>
            <div className="dms-kpi-card dms-kpi-cyan p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Ready Orders</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{orderReport?.readyOrders ?? 0}</div>
            </div>
            <div className="dms-kpi-card dms-kpi-blue p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Served Orders</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{orderReport?.servedOrders ?? 0}</div>
            </div>
            <div className="dms-kpi-card dms-kpi-emerald p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Completed Orders</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{orderReport?.completedOrders ?? 0}</div>
            </div>
            <div className="dms-kpi-card dms-kpi-red p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Cancelled Orders</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{orderReport?.cancelledOrders ?? 0}</div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          3. INVENTORY CONSUMPTION VIEW
         ---------------------------------------------------- */}
      {isInventoryConsumptionView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Boxes className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Inventory Valuation &amp; Stock Audit</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Stock values, total SKUs, and low-stock reorder alerts</p>
              </div>
            </div>
            <button
              onClick={loadAllReportsAndExpenses}
              disabled={isLoadingReports}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingReports ? 'animate-spin text-[#2563EB]' : ''}`} />
              <span>Sync All APIs</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="dms-kpi-card dms-kpi-blue p-4.5">
              <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
                <Boxes className="w-4 h-4" />
              </span>
              <div className="pr-10 text-white/88 text-[0.7rem] font-bold tracking-[0.04em] uppercase">Total Stock SKUs</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{inventoryReport?.totalIngredients ?? 0}</div>
            </div>

            <div className="dms-kpi-card dms-kpi-red p-4.5">
              <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
                <AlertTriangle className="w-4 h-4" />
              </span>
              <div className="pr-10 text-white/88 text-[0.7rem] font-bold tracking-[0.04em] uppercase">Low Stock Count</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{inventoryReport?.lowStockCount ?? 0}</div>
            </div>

            <div className="dms-kpi-card dms-kpi-emerald p-4.5">
              <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
                <Wallet className="w-4 h-4" />
              </span>
              <div className="pr-10 text-white/88 text-[0.7rem] font-bold tracking-[0.04em] uppercase">Total Stock Value</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">₹{(inventoryReport?.totalStockValue ?? 0).toLocaleString()}</div>
            </div>
          </div>

          {/* Low Stock Items List */}
          <div className="wms-card">
            <div className="wms-card-header flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A]">Low Stock SKUs List</h3>
              <span className="px-2.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold rounded-full">
                {inventoryReport?.lowStockItems?.length || 0} Critical Items
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr>
                    <th className="w-16 text-center">Sr. No</th>
                    <th>SKU Code</th>
                    <th>Stock Item</th>
                    <th>Current / Min</th>
                    <th>Unit</th>
                    <th>Price (₹)</th>
                    <th className="text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {inventoryReport?.lowStockItems && inventoryReport.lowStockItems.length > 0 ? (
                    inventoryReport.lowStockItems.map((item, idx) => (
                      <tr key={item.id}>
                        <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                        <td className="text-slate-500 font-semibold">{item.ingredientCode}</td>
                        <td className="font-bold text-slate-900">{item.ingredientName}</td>
                        <td className="text-rose-600 font-bold">{item.currentStock} / {item.minimumStock}</td>
                        <td className="text-slate-500">{item.unit}</td>
                        <td className="text-emerald-600 font-semibold">₹{item.purchasePrice}</td>
                        <td className="text-right">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${item.isActive ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                            {item.isActive ? 'LOW STOCK' : 'OUT OF STOCK'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-slate-500 italic">
                        No low stock items reported.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          4. EXPENSE BREAKDOWN VIEW (/admin/reports/expenses)
         ---------------------------------------------------- */}
      {isExpenseBreakdownView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Expense Breakdown Analytics</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Operations costs classified across categories via API endpoints</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={openAddExpenseModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4" /> Add Expense
              </button>
              <button
                onClick={loadAllReportsAndExpenses}
                disabled={isLoadingReports}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 hover:bg-white/25 border border-white/36 text-white text-[0.83rem] font-semibold cursor-pointer transition-all"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingReports ? 'animate-spin' : ''}`} />
                <span>Sync</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="dms-kpi-card dms-kpi-red p-4.5">
              <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
                <Wallet className="w-4 h-4" />
              </span>
              <div className="pr-10 text-white/88 text-[0.7rem] font-bold tracking-[0.04em] uppercase">Total Expenses Value</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">₹{calcTotalExpenses.toLocaleString()}</div>
            </div>

            <div className="dms-kpi-card dms-kpi-amber p-4.5">
              <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
                <Receipt className="w-4 h-4" />
              </span>
              <div className="pr-10 text-white/88 text-[0.7rem] font-bold tracking-[0.04em] uppercase">Total Expenses Count</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{expenseReport?.totalCount ?? apiExpenses.length}</div>
            </div>
          </div>

          {/* Category Spreads */}
          <div className="wms-card">
            <div className="wms-card-header">
              <h3 className="text-sm font-bold text-[#0F172A]">Expense Report by Category</h3>
            </div>
            <div className="p-5 space-y-3.5 text-xs">
              {expenseReport?.byCategory && expenseReport.byCategory.length > 0 ? (
                expenseReport.byCategory.map((catSummary) => {
                  const catName = getCategoryNameById(catSummary.expenseCategoryId);
                  const pct = calcTotalExpenses > 0 ? Math.round((catSummary.totalAmount / calcTotalExpenses) * 100) : 0;
                  return (
                    <div key={catSummary.expenseCategoryId} className="space-y-1.5">
                      <div className="flex justify-between text-slate-700">
                        <span className="font-bold text-slate-900">{catName} (ID: {catSummary.expenseCategoryId})</span>
                        <span className="font-semibold">₹{catSummary.totalAmount.toLocaleString()} ({catSummary.count} item{catSummary.count > 1 ? 's' : ''}, {pct}%)</span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#2563EB] rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })
              ) : apiCategories.length > 0 ? (
                apiCategories.map((cat) => {
                  const catExps = apiExpenses.filter(e => e.expenseCategoryId === cat.id);
                  const sum = catExps.reduce((acc, e) => acc + (e.amount || 0), 0);
                  const pct = calcTotalExpenses > 0 ? Math.round((sum / calcTotalExpenses) * 100) : 0;
                  return (
                    <div key={cat.id} className="space-y-1.5">
                      <div className="flex justify-between text-slate-700">
                        <span className="font-bold text-slate-900">{cat.categoryName}</span>
                        <span className="font-semibold">₹{sum.toLocaleString()} ({catExps.length} items, {pct}%)</span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#2563EB] rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-slate-500 italic">No category report summary available.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          5. GST & TAXES LEDGER VIEW
         ---------------------------------------------------- */}
      {isGstLedgerView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Receipt className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">GST &amp; Taxes Ledger</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">CGST and SGST collections and taxable total sales</p>
              </div>
            </div>
            <button
              onClick={loadAllReportsAndExpenses}
              disabled={isLoadingReports}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingReports ? 'animate-spin text-[#2563EB]' : ''}`} />
              <span>Sync All APIs</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
            <div className="dms-kpi-card dms-kpi-dark p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Total Orders</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{gstReport?.totalOrders ?? orders.length}</div>
            </div>
            <div className="dms-kpi-card dms-kpi-blue p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Taxable Sales Amount</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">₹{(gstReport?.totalTaxableAmount ?? subtotalSales).toLocaleString()}</div>
            </div>
            <div className="dms-kpi-card dms-kpi-amber p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Total Tax Collected</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">₹{(gstReport?.totalTaxCollected ?? totalTaxAmount).toLocaleString()}</div>
            </div>
            <div className="dms-kpi-card dms-kpi-emerald p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Grand Total</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">₹{(gstReport?.grandTotal ?? grossSales).toLocaleString()}</div>
            </div>
          </div>

          <div className="wms-card">
            <div className="wms-card-header">
              <p className="text-sm font-bold text-[#0F172A]">Standard State Tax Split (5% GST)</p>
            </div>
            <div className="p-5 space-y-3 text-xs text-slate-700">
              <div className="flex justify-between">
                <span className="font-medium text-slate-500">CGST Collected (2.5%):</span> 
                <span className="font-bold text-slate-900">₹{((gstReport?.totalTaxCollected ?? totalTaxAmount) / 2).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-slate-500">SGST Collected (2.5%):</span> 
                <span className="font-bold text-slate-900">₹{((gstReport?.totalTaxCollected ?? totalTaxAmount) / 2).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#2563EB] font-extrabold text-sm pt-3 border-t border-slate-100">
                <span>Total Tax Collected:</span>
                <span>₹{(gstReport?.totalTaxCollected ?? totalTaxAmount).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          6. EXPENSE LEDGER BOOK VIEW (/admin/finance/expenses)
         ---------------------------------------------------- */}
      {isExpenseLedgerView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Receipt className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Expense Ledger Book</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Registry of direct payments, supplier invoices and out-of-pocket payouts</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={openAddExpenseModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4" /> Add Ledger Expense
              </button>
              <button
                onClick={loadAllReportsAndExpenses}
                disabled={isLoadingReports}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 hover:bg-white/25 border border-white/36 text-white text-[0.83rem] font-semibold cursor-pointer transition-all"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingReports ? 'animate-spin' : ''}`} />
                <span>Sync</span>
              </button>
            </div>
          </div>

          <div className="wms-card">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    <th className="w-16 text-center">Sr. No</th>
                    <th>ID</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Method</th>
                    <th>Date</th>
                    <th className="text-right">Amount</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {apiExpenses.length > 0 ? (
                    apiExpenses.map((exp, idx) => (
                      <tr key={exp.id} className="text-slate-700">
                        <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                        <td className="text-slate-500 font-semibold">#{exp.id}</td>
                        <td className="font-bold text-slate-900">{exp.description}</td>
                        <td>{getCategoryNameById(exp.expenseCategoryId)}</td>
                        <td>{exp.paymentMethod}</td>
                        <td className="text-slate-500">{exp.expenseDate ? new Date(exp.expenseDate).toLocaleDateString() : 'N/A'}</td>
                        <td className="text-right text-rose-600 font-bold">-₹{exp.amount}</td>
                        <td className="text-center">
                          <div className="flex justify-center gap-1.5">
                            <button
                              onClick={() => openEditExpenseModal(exp)}
                              className="p-1.5 bg-blue-50 hover:bg-[#2563EB] text-[#1D4ED8] hover:text-white rounded-lg transition-colors cursor-pointer border border-blue-200"
                              title="Edit Expense"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteExpense(exp.id)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white rounded-lg transition-colors cursor-pointer border border-rose-200"
                              title="Delete Expense"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-500">
                        No API expenses logged. Click &quot;Add Ledger Expense&quot; to create one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          7. EXPENSE CATEGORIES SUMMARY VIEW (/admin/finance/expense-categories)
         ---------------------------------------------------- */}
      {isExpenseCategoriesView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Tag className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Expense Categories Management</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Manage expense cost centers dynamically via API</p>
              </div>
            </div>
            <button 
              onClick={openAddCategoryModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
            >
              <FolderPlus className="w-4 h-4" /> Add Expense Category
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {apiCategories.map((cat, idx) => {
              const matchedExps = apiExpenses.filter(e => e.expenseCategoryId === cat.id);
              const sum = matchedExps.reduce((s, e) => s + (e.amount || 0), 0);
              const sqTones = ['sq-blue', 'sq-emerald', 'sq-indigo', 'sq-amber', 'sq-cyan'];

              return (
                <div key={cat.id} className="wms-card flex flex-col justify-between hover:-translate-y-0.5 transition-all">
                  <div className="wms-card-header flex justify-between items-center gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`wts-sq ${sqTones[idx % sqTones.length]}`}>
                        <Tag className="w-4 h-4" />
                      </span>
                      <h3 className="font-bold text-[#0F172A] text-sm truncate">{cat.categoryName}</h3>
                    </div>
                    <span className="text-[10px] bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] px-2.5 py-0.5 rounded-full uppercase font-bold shrink-0">
                      ID #{cat.id}
                    </span>
                  </div>

                  <div className="p-5 space-y-4">
                    <p className="text-xs text-slate-500">{cat.description || 'No description provided.'}</p>

                    <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                      <div>
                        <p className="text-[10px] uppercase font-bold text-slate-500">Total Spent</p>
                        <p className="text-lg font-extrabold text-rose-600">₹{sum.toLocaleString()}</p>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => openEditCategoryModal(cat)}
                          className="p-1.5 bg-blue-50 hover:bg-[#2563EB] text-[#1D4ED8] hover:text-white rounded-lg transition-colors cursor-pointer border border-blue-200"
                          title="Edit Category"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-1.5 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white rounded-lg transition-colors cursor-pointer border border-rose-200"
                          title="Delete Category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {apiCategories.length === 0 && (
              <div className="col-span-full p-8 text-center text-slate-500 wms-card">
                No expense categories found. Click &quot;Add Expense Category&quot; to create one.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          8. PAYMENT TRANSACTIONS VIEW
         ---------------------------------------------------- */}
      {isPaymentsView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Payment Transaction Audit</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Payment gateway counts, successful settlements, and refunded values</p>
              </div>
            </div>
            <button
              onClick={loadAllReportsAndExpenses}
              disabled={isLoadingReports}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingReports ? 'animate-spin text-[#2563EB]' : ''}`} />
              <span>Sync All APIs</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="dms-kpi-card dms-kpi-blue p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Total Payments</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{paymentReport?.totalPayments ?? orders.length}</div>
              <div className="text-white/90 text-xs font-semibold mt-1">₹{(paymentReport?.totalAmount ?? grossSales).toLocaleString()}</div>
            </div>

            <div className="dms-kpi-card dms-kpi-emerald p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Success Count</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{paymentReport?.successCount ?? 0}</div>
              <div className="text-white/90 text-xs font-semibold mt-1">₹{(paymentReport?.successAmount ?? 0).toLocaleString()}</div>
            </div>

            <div className="dms-kpi-card dms-kpi-red p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Failed Count</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{paymentReport?.failedCount ?? 0}</div>
            </div>

            <div className="dms-kpi-card dms-kpi-amber p-4.5">
              <div className="text-white/85 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Refunded Count</div>
              <div className="text-white text-2xl font-extrabold mt-1.5">{paymentReport?.refundedCount ?? 0}</div>
              <div className="text-white/90 text-xs font-semibold mt-1">₹{(paymentReport?.refundedAmount ?? 0).toLocaleString()}</div>
            </div>
          </div>

          <div className="wms-card">
            <div className="wms-card-header">
              <h3 className="text-sm font-bold text-[#0F172A]">Settlement Logs Overview</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                    <th className="w-16 text-center">Sr. No</th>
                    <th className="p-3">Order Code</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Mode</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {orders.map((ord, idx) => (
                    <tr key={idx} className="hover:bg-slate-100">
                      <td className="text-center font-semibold text-slate-500 font-sans">{idx + 1}</td>
                      <td className="p-3 font-bold text-slate-900">{ord.id}</td>
                      <td className="p-3 font-sans font-bold">{ord.customerName}</td>
                      <td className="p-3">{ord.paymentMode}</td>
                      <td className="p-3 text-emerald-600 font-bold">₹{ord.total}</td>
                      <td className="p-3 text-right">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${ord.paymentStatus === 'Paid' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'}`}>
                          {ord.paymentStatus === 'Paid' ? 'SETTLED' : 'REFUNDED/VOID'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-500 font-mono">
                        No active settlement logs found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          EXPENSE MODAL (CREATE / EDIT)
         ---------------------------------------------------- */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4 animate-scale-up">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="font-display font-bold text-lg text-slate-900">
                {editingExpenseId ? `Edit Expense #${editingExpenseId}` : 'Create New Expense'}
              </h3>
              <button onClick={() => setIsExpenseModalOpen(false)} className="text-slate-500 hover:text-slate-900 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExpense} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Category</label>
                <select
                  value={expCategoryId}
                  onChange={(e) => setExpCategoryId(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl text-slate-900 cursor-pointer"
                >
                  {apiCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.categoryName} (ID #{cat.id})</option>
                  ))}
                  {apiCategories.length === 0 && <option value={1}>Default Category (#1)</option>}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={expAmount}
                    onChange={(e) => setExpAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs text-slate-900 rounded-xl focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Payment Method</label>
                  <select
                    value={expPaymentMethod}
                    onChange={(e) => setExpPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs text-slate-900 rounded-xl cursor-pointer"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Description</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g., Store rent, utility bill, or wholesale stock purchase"
                  value={expDescription}
                  onChange={(e) => setExpDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs text-slate-900 rounded-xl focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsExpenseModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold"
                >
                  {editingExpenseId ? 'Save Changes' : 'Create Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          EXPENSE CATEGORY MODAL (CREATE / EDIT)
         ---------------------------------------------------- */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4 animate-scale-up">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="font-display font-bold text-lg text-slate-900">
                {editingCategoryId ? `Edit Category #${editingCategoryId}` : 'Add Expense Category'}
              </h3>
              <button onClick={() => setIsCategoryModalOpen(false)} className="text-slate-500 hover:text-slate-900 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Category Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Utilities, Salary, Rentals"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs text-slate-900 rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Description</label>
                <textarea
                  rows={3}
                  placeholder="Electricity, water, gas bills, etc."
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs text-slate-900 rounded-xl focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold"
                >
                  {editingCategoryId ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
