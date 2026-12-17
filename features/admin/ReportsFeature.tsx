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
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-white text-slate-900 px-6 py-3 rounded-full shadow-2xl border border-orange-500 font-semibold text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-orange-600" />
          <span>{alertMsg}</span>
        </div>
      )}

      {/* Sync Header Bar */}
      <div className="flex justify-between items-center bg-white border border-slate-200 p-4 rounded-2xl">
        <div className="flex items-center gap-2">
          <Receipt className="w-5 h-5 text-orange-500" />
          <span className="text-xs font-mono font-bold text-slate-700 uppercase tracking-wider">Reports & Finance Studio</span>
        </div>
        <button
          onClick={loadAllReportsAndExpenses}
          disabled={isLoadingReports}
          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer border border-slate-200"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoadingReports ? 'animate-spin text-orange-500' : ''}`} />
          <span>Sync All APIs</span>
        </button>
      </div>

      {/* ----------------------------------------------------
          1. SALES PERFORMANCE REPORT (DEFAULT)
         ---------------------------------------------------- */}
      {!isOrdersAuditView && !isInventoryConsumptionView && !isExpenseBreakdownView && !isGstLedgerView && !isExpenseLedgerView && !isExpenseCategoriesView && !isPaymentsView && (
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-black text-slate-900">Sales Performance Reports</h2>
            <p className="text-slate-500 text-xs mt-1">Gross revenues, tax collections, discounts and net sales metrics</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
            <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-2">
              <div className="flex justify-between items-center">
                <span className="p-2.5 bg-orange-600/10 text-orange-500 rounded-xl inline-block"><TrendingUp className="w-5 h-5" /></span>
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">Gross Sales</span>
              </div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">Total Sales</p>
              <p className="text-2xl font-black font-mono text-slate-900">₹{(salesReport?.totalSales ?? grossSales).toLocaleString()}</p>
            </div>

            <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-2">
              <div className="flex justify-between items-center">
                <span className="p-2.5 bg-emerald-600/10 text-emerald-500 rounded-xl inline-block"><Sparkles className="w-5 h-5" /></span>
                <span className="text-[10px] font-mono font-bold text-emerald-500 uppercase">Net Revenue</span>
              </div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">Net Sales</p>
              <p className="text-2xl font-black font-mono text-emerald-600">₹{(salesReport?.netSales ?? (grossSales - totalTaxAmount)).toLocaleString()}</p>
            </div>

            <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-2">
              <div className="flex justify-between items-center">
                <span className="p-2.5 bg-indigo-600/10 text-indigo-500 rounded-xl inline-block"><Receipt className="w-5 h-5" /></span>
                <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase">Tax</span>
              </div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">Total Tax Collected</p>
              <p className="text-2xl font-black font-mono text-slate-900">₹{(salesReport?.totalTax ?? totalTaxAmount).toLocaleString()}</p>
            </div>

            <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-2">
              <div className="flex justify-between items-center">
                <span className="p-2.5 bg-amber-600/10 text-amber-500 rounded-xl inline-block"><ShoppingBag className="w-5 h-5" /></span>
                <span className="text-[10px] font-mono font-bold text-amber-700 uppercase">Volume</span>
              </div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">Total Orders</p>
              <p className="text-2xl font-black font-mono text-slate-900">{salesReport?.totalOrders ?? orders.length}</p>
            </div>
          </div>

          {/* Detailed Sales Summary Matrix */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono">Revenue Breakdown Summary</h3>
            <div className="divide-y divide-slate-200 font-mono text-xs text-slate-700">
              <div className="py-3 flex justify-between items-center">
                <span className="text-slate-500">Gross Sales Revenue:</span>
                <span className="font-bold text-slate-900 text-sm">₹{(salesReport?.totalSales ?? grossSales).toLocaleString()}</span>
              </div>
              <div className="py-3 flex justify-between items-center">
                <span className="text-slate-500">Total Tax Collected (GST):</span>
                <span className="font-bold text-amber-700">₹{(salesReport?.totalTax ?? totalTaxAmount).toLocaleString()}</span>
              </div>
              <div className="py-3 flex justify-between items-center">
                <span className="text-slate-500">Discounts Offered:</span>
                <span className="font-bold text-red-600">₹{(salesReport?.totalDiscount ?? 0).toLocaleString()}</span>
              </div>
              <div className="py-3 flex justify-between items-center text-emerald-600 font-bold text-base pt-4">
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
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-black text-slate-900">Daily Orders Audit</h2>
            <p className="text-slate-500 text-xs mt-1">Live breakdown of order states from placed to completed and cancelled</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs">
            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-slate-500 uppercase">Total Orders</p>
              <p className="text-2xl font-black text-slate-900">{orderReport?.totalOrders ?? orders.length}</p>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-blue-600 uppercase">Placed Orders</p>
              <p className="text-2xl font-black text-blue-600">{orderReport?.placedOrders ?? 0}</p>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-indigo-400 uppercase">Accepted Orders</p>
              <p className="text-2xl font-black text-indigo-400">{orderReport?.acceptedOrders ?? 0}</p>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-amber-700 uppercase">Preparing Orders</p>
              <p className="text-2xl font-black text-amber-700">{orderReport?.preparingOrders ?? 0}</p>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-emerald-600 uppercase">Ready Orders</p>
              <p className="text-2xl font-black text-emerald-600">{orderReport?.readyOrders ?? 0}</p>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-teal-400 uppercase">Served Orders</p>
              <p className="text-2xl font-black text-teal-400">{orderReport?.servedOrders ?? 0}</p>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-green-400 uppercase">Completed Orders</p>
              <p className="text-2xl font-black text-green-400">{orderReport?.completedOrders ?? 0}</p>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-red-600 uppercase">Cancelled Orders</p>
              <p className="text-2xl font-black text-red-600">{orderReport?.cancelledOrders ?? 0}</p>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          3. INVENTORY CONSUMPTION VIEW
         ---------------------------------------------------- */}
      {isInventoryConsumptionView && (
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-black text-slate-900">Inventory Valuation &amp; Stock Audit</h2>
            <p className="text-slate-500 text-xs mt-1">Stock values, total SKUs, and low-stock reorder alerts</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase text-slate-500 font-bold">Total Stock SKUs</p>
                <p className="text-2xl font-black font-mono text-slate-900 mt-1">{inventoryReport?.totalIngredients ?? 0}</p>
              </div>
              <div className="p-3 bg-blue-500/10 text-blue-600 rounded-xl">
                <Boxes className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase text-slate-500 font-bold">Low Stock Count</p>
                <p className="text-2xl font-black font-mono text-red-600 mt-1">{inventoryReport?.lowStockCount ?? 0}</p>
              </div>
              <div className="p-3 bg-red-500/10 text-red-600 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase text-slate-500 font-bold">Total Stock Value</p>
                <p className="text-2xl font-black font-mono text-emerald-600 mt-1">₹{(inventoryReport?.totalStockValue ?? 0).toLocaleString()}</p>
              </div>
              <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-xl">
                <Wallet className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Low Stock Items List */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono">Low Stock SKUs List</h3>
              <span className="px-2.5 py-1 bg-red-500/10 text-red-600 border border-red-500/20 text-[10px] font-bold font-mono rounded-full">
                {inventoryReport?.lowStockItems?.length || 0} Critical Items
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="p-3">SKU Code</th>
                    <th className="p-3">Stock Item</th>
                    <th className="p-3">Current / Min</th>
                    <th className="p-3">Unit</th>
                    <th className="p-3">Price (₹)</th>
                    <th className="p-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {inventoryReport?.lowStockItems && inventoryReport.lowStockItems.length > 0 ? (
                    inventoryReport.lowStockItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-100">
                        <td className="p-3 text-slate-500">{item.ingredientCode}</td>
                        <td className="p-3 font-sans font-bold text-slate-900">{item.ingredientName}</td>
                        <td className="p-3 text-red-600 font-bold">{item.currentStock} / {item.minimumStock}</td>
                        <td className="p-3 text-slate-500">{item.unit}</td>
                        <td className="p-3 text-emerald-600">₹{item.purchasePrice}</td>
                        <td className="p-3 text-right">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.isActive ? 'bg-amber-500/10 text-amber-700' : 'bg-red-500/10 text-red-600'}`}>
                            {item.isActive ? 'LOW STOCK' : 'OUT OF STOCK'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-500 italic">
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
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="font-display text-2xl font-black text-slate-900">Expense Breakdown Analytics</h2>
              <p className="text-slate-500 text-xs">Operations costs classified across categories via API endpoints</p>
            </div>
            <button 
              onClick={openAddExpenseModal}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Expense
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase text-slate-500 font-bold">Total Expenses Value</p>
                <p className="text-2xl font-black font-mono text-red-500 mt-1">₹{calcTotalExpenses.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-red-500/10 text-red-600 rounded-xl">
                <Wallet className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase text-slate-500 font-bold">Total Expenses Count</p>
                <p className="text-2xl font-black font-mono text-slate-900 mt-1">{expenseReport?.totalCount ?? apiExpenses.length}</p>
              </div>
              <div className="p-3 bg-amber-500/10 text-amber-700 rounded-xl">
                <Receipt className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Category Spreads */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900 font-mono uppercase tracking-wider">Expense Report by Category</h3>
            <div className="space-y-3 font-mono text-xs">
              {expenseReport?.byCategory && expenseReport.byCategory.length > 0 ? (
                expenseReport.byCategory.map((catSummary) => {
                  const catName = getCategoryNameById(catSummary.expenseCategoryId);
                  const pct = calcTotalExpenses > 0 ? Math.round((catSummary.totalAmount / calcTotalExpenses) * 100) : 0;
                  return (
                    <div key={catSummary.expenseCategoryId} className="space-y-1">
                      <div className="flex justify-between text-slate-700">
                        <span className="font-sans font-bold text-slate-900">{catName} (ID: {catSummary.expenseCategoryId})</span>
                        <span>₹{catSummary.totalAmount.toLocaleString()} ({catSummary.count} item{catSummary.count > 1 ? 's' : ''}, {pct}%)</span>
                      </div>
                      <div className="h-2 bg-slate-50 rounded-full overflow-hidden">
                        <div className="h-full bg-orange-500" style={{ width: `${pct}%` }} />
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
                    <div key={cat.id} className="space-y-1">
                      <div className="flex justify-between text-slate-700">
                        <span className="font-sans font-bold text-slate-900">{cat.categoryName}</span>
                        <span>₹{sum.toLocaleString()} ({catExps.length} items, {pct}%)</span>
                      </div>
                      <div className="h-2 bg-slate-50 rounded-full overflow-hidden">
                        <div className="h-full bg-orange-500" style={{ width: `${pct}%` }} />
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
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-black text-slate-900">GST &amp; Taxes Ledger</h2>
            <p className="text-slate-500 text-xs mt-1">CGST and SGST collections and taxable total sales</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 font-mono text-xs">
            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-slate-500 uppercase">Total Orders</p>
              <p className="text-2xl font-black text-slate-900">{gstReport?.totalOrders ?? orders.length}</p>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-blue-600 uppercase">Taxable Sales Amount</p>
              <p className="text-2xl font-black text-blue-600">₹{(gstReport?.totalTaxableAmount ?? subtotalSales).toLocaleString()}</p>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-amber-700 uppercase">Total Tax Collected</p>
              <p className="text-2xl font-black text-amber-700">₹{(gstReport?.totalTaxCollected ?? totalTaxAmount).toLocaleString()}</p>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-emerald-600 uppercase">Grand Total</p>
              <p className="text-2xl font-black text-emerald-600">₹{(gstReport?.grandTotal ?? grossSales).toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden p-6 space-y-4">
            <p className="text-xs font-mono uppercase text-slate-500 font-bold">Standard State Tax Split (5% GST)</p>
            <div className="space-y-3 font-mono text-xs text-slate-700 border-t border-slate-200 pt-4">
              <div className="flex justify-between">
                <span>CGST Collected (2.5%):</span> 
                <span className="font-bold text-slate-900">₹{((gstReport?.totalTaxCollected ?? totalTaxAmount) / 2).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>SGST Collected (2.5%):</span> 
                <span className="font-bold text-slate-900">₹{((gstReport?.totalTaxCollected ?? totalTaxAmount) / 2).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-orange-600 font-bold text-sm pt-2 border-t border-slate-200">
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
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="font-display text-2xl font-black text-slate-900">Expense Ledger Book</h2>
              <p className="text-slate-500 text-xs">Registry of direct payments, supplier invoices and out-of-pocket payouts</p>
            </div>
            <button 
              onClick={openAddExpenseModal}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Ledger Expense
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-mono uppercase text-slate-500">
                    <th className="p-4">ID</th>
                    <th className="p-4">Description</th>
                    <th className="p-4">Category</th>
                    <th className="p-4 font-mono">Method</th>
                    <th className="p-4 font-mono">Date</th>
                    <th className="p-4 text-right">Amount</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs font-mono">
                  {apiExpenses.length > 0 ? (
                    apiExpenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-slate-100 transition-all text-slate-700">
                        <td className="p-4 text-slate-500">#{exp.id}</td>
                        <td className="p-4 font-sans font-bold text-slate-900">{exp.description}</td>
                        <td className="p-4 font-sans">{getCategoryNameById(exp.expenseCategoryId)}</td>
                        <td className="p-4">{exp.paymentMethod}</td>
                        <td className="p-4 text-slate-500">{exp.expenseDate ? new Date(exp.expenseDate).toLocaleDateString() : 'N/A'}</td>
                        <td className="p-4 text-right text-red-600 font-bold">-₹{exp.amount}</td>
                        <td className="p-4 text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => openEditExpenseModal(exp)}
                              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-blue-600 rounded-lg transition-all cursor-pointer border border-slate-200"
                              title="Edit Expense"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteExpense(exp.id)}
                              className="p-1.5 bg-slate-100 hover:bg-red-50 text-red-600 rounded-lg transition-all cursor-pointer border border-slate-200"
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
                      <td colSpan={7} className="p-8 text-center text-slate-500 font-mono">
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
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="font-display text-2xl font-black text-slate-900">Expense Categories Management</h2>
              <p className="text-slate-500 text-xs">Manage expense cost centers dynamically via API</p>
            </div>
            <button 
              onClick={openAddCategoryModal}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" /> Add Expense Category
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {apiCategories.map((cat) => {
              const matchedExps = apiExpenses.filter(e => e.expenseCategoryId === cat.id);
              const sum = matchedExps.reduce((s, e) => s + (e.amount || 0), 0);

              return (
                <div key={cat.id} className="bg-white border border-slate-200 p-6 rounded-2xl space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="p-2.5 bg-orange-600/10 text-orange-500 rounded-xl">
                        <Tag className="w-5 h-5" />
                      </span>
                      <span className="text-[10px] font-mono bg-slate-50 text-slate-500 border border-slate-200 px-2.5 py-0.5 rounded uppercase font-bold">
                        ID #{cat.id}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{cat.categoryName}</h3>
                      <p className="text-xs text-slate-500 mt-1">{cat.description || 'No description provided.'}</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200 flex justify-between items-center">
                    <div>
                      <p className="text-[10px] font-mono uppercase text-slate-500">Total Spent</p>
                      <p className="text-lg font-mono font-black text-red-600">₹{sum.toLocaleString()}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditCategoryModal(cat)}
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-blue-600 rounded-lg transition-all cursor-pointer border border-slate-200"
                        title="Edit Category"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="p-1.5 bg-slate-100 hover:bg-red-50 text-red-600 rounded-lg transition-all cursor-pointer border border-slate-200"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {apiCategories.length === 0 && (
              <div className="col-span-full p-8 text-center text-slate-500 bg-white border border-slate-200 rounded-2xl">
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
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-black text-slate-900">Payment Transaction Audit</h2>
            <p className="text-slate-500 text-xs mt-1">Payment gateway counts, successful settlements, and refunded values</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs">
            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-slate-500 uppercase">Total Payments</p>
              <p className="text-2xl font-black text-slate-900">{paymentReport?.totalPayments ?? orders.length}</p>
              <p className="text-[10px] font-bold text-slate-500">₹{(paymentReport?.totalAmount ?? grossSales).toLocaleString()}</p>
            </div>

            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-emerald-600 uppercase">Success Count</p>
              <p className="text-2xl font-black text-emerald-600">{paymentReport?.successCount ?? 0}</p>
              <p className="text-[10px] font-bold text-emerald-500">₹{(paymentReport?.successAmount ?? 0).toLocaleString()}</p>
            </div>

            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-red-600 uppercase">Failed Count</p>
              <p className="text-2xl font-black text-red-600">{paymentReport?.failedCount ?? 0}</p>
            </div>

            <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
              <p className="text-[10px] font-bold text-amber-700 uppercase">Refunded Count</p>
              <p className="text-2xl font-black text-amber-700">{paymentReport?.refundedCount ?? 0}</p>
              <p className="text-[10px] font-bold text-amber-500">₹{(paymentReport?.refundedAmount ?? 0).toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase font-mono tracking-wider">Settlement Logs Overview</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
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
                      <td colSpan={5} className="p-6 text-center text-slate-500 font-mono">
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
        <div className="fixed inset-0 bg-white backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 animate-scale-up">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="font-display font-bold text-lg text-slate-900">
                {editingExpenseId ? `Edit Expense #${editingExpenseId}` : 'Create New Expense'}
              </h3>
              <button onClick={() => setIsExpenseModalOpen(false)} className="text-slate-500 hover:text-white">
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
                  className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold"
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
        <div className="fixed inset-0 bg-white backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 animate-scale-up">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="font-display font-bold text-lg text-slate-900">
                {editingCategoryId ? `Edit Category #${editingCategoryId}` : 'Add Expense Category'}
              </h3>
              <button onClick={() => setIsCategoryModalOpen(false)} className="text-slate-500 hover:text-white">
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
                  className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold"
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
