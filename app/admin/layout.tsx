'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useRestaurant } from '@/context/RestaurantContext';
import { apiClient } from '@/lib/apiClient';
import { InventoryERPProvider, useInventoryERP } from '@/features/admin/inventory/InventoryERPContext';
import { getStockStatus } from '@/features/admin/inventory/types';
import { canAccessRoute, getDefaultHomeRoute } from '@/lib/rbac';
import PageLoader from '@/components/PageLoader';

import {
  BarChart3,
  Store,
  LayoutDashboard,
  ShoppingBag,
  Package,
  Settings,
  Users,
  ReceiptText,
  LogOut,
  LogIn,
  User,
  ShieldAlert,
  Key,
  Bell,
  Search,
  ChevronDown,
  Menu,
  X,
  Plus,
  AlertTriangle,
  Lock,
} from 'lucide-react';

interface NavSubItem {
  name: string;
  href: string;
}

interface NavItem {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  tab: string;
  href: string;
  badge?: number;
  alertBadge?: string;
  subItems?: NavSubItem[];
}

function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const router = useRouter();
  const {
    orders,
    ingredients,
    setActiveRole,
    currentUser,
    logoutUser,
    loginUser,
    accessProfile,
    stores,
    outlets,
    selectedStoreId,
    setSelectedStoreId,
    selectedOutletId,
    setSelectedOutletId,
    can,
    canVisitRoute,
  } = useRestaurant();

  const { setActiveWarehouse, products, toastMessage } = useInventoryERP();

  const [headerSearch, setHeaderSearch] = useState('');
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const getActiveTab = () => {
    if (pathname.includes('/admin/dashboard')) return 'dashboard';
    if (pathname.includes('/admin/pos')) return 'pos';
    if (pathname.includes('/admin/menu')) return 'menu';
    if (pathname.includes('/admin/inventory')) return 'inventory';
    if (pathname.includes('/admin/staff') || pathname.includes('/admin/customers')) return 'employees';
    if (pathname.includes('/admin/reports') || pathname.includes('/admin/finance')) return 'reports';
    if (pathname.includes('/admin/settings')) return 'settings';
    return 'dashboard';
  };

  const activeTab = getActiveTab();
  const lowOrOutAlerts = products.filter(
    (p) => !p.archived && getStockStatus(p.availableStock, p.minStock) !== 'In Stock'
  );
  const lowStockCount = ingredients.filter((i) => i.stock <= i.minStock).length;
  const activeOrdersCount = orders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled').length;

  const rawNavItems: NavItem[] = [
    {
      name: 'Overview Dashboard',
      icon: LayoutDashboard,
      tab: 'dashboard',
      href: '/admin/dashboard',
    },
    {
      name: 'Cashier POS & Orders',
      icon: ReceiptText,
      tab: 'pos',
      href: '/admin/pos/billing',
      badge: activeOrdersCount,
      subItems: [
        { name: 'Billing POS Screen', href: '/admin/pos/billing' },
        { name: 'Fulfillment & Dispatch', href: '/admin/pos/orders' },
        { name: 'Order History Ledger', href: '/admin/pos/order-history' },
        { name: 'Returns & Exchanges', href: '/admin/pos/returns' },
      ],
    },
    {
      name: 'Product Catalog',
      icon: ShoppingBag,
      tab: 'menu',
      href: '/admin/menu/items',
      subItems: [
        { name: 'Products & SKUs', href: '/admin/menu/items' },
        { name: 'Product Categories', href: '/admin/menu/categories' },
        { name: 'Size / Pack Variants', href: '/admin/menu/variants' },
        { name: 'Bundles & Add-ons', href: '/admin/menu/addons' },
      ],
    },
    {
      name: 'Inventory & Stock',
      icon: Package,
      tab: 'inventory',
      href: '/admin/inventory/overview',
      alertBadge: lowStockCount > 0 ? `${lowStockCount}` : undefined,
      subItems: [
        { name: 'Inventory Dashboard', href: '/admin/inventory/overview' },
        { name: 'Products & Stock', href: '/admin/inventory/ingredients' },
        { name: 'Stock In', href: '/admin/inventory/stock-in' },
        { name: 'Stock Adjustment', href: '/admin/inventory/stock-adjustments' },
        { name: 'Stock Movement History', href: '/admin/inventory/movements' },
        { name: 'Stock Alerts', href: '/admin/inventory/alerts' },
        { name: 'Vendor Suppliers', href: '/admin/inventory/suppliers' },
      ],
    },
    {
      name: 'Staff & Customers',
      icon: Users,
      tab: 'employees',
      href: '/admin/staff/employees',
      subItems: [
        { name: 'Active Staff List', href: '/admin/staff/employees' },
        { name: 'Shift Attendance', href: '/admin/staff/attendance' },
        { name: 'Job Role Designations', href: '/admin/staff/roles' },
        { name: 'Customers Directory', href: '/admin/customers/list' },
        { name: 'Coupons & Loyalty', href: '/admin/customers/loyalty' },
        { name: 'Reviews & Feedback', href: '/admin/customers/reviews' },
      ],
    },
    {
      name: 'Reports & Finance',
      icon: BarChart3,
      tab: 'reports',
      href: '/admin/reports/sales',
      subItems: [
        { name: 'Sales Performance', href: '/admin/reports/sales' },
        { name: 'Daily Orders Audit', href: '/admin/reports/orders' },
        { name: 'Inventory Valuation', href: '/admin/reports/inventory' },
        { name: 'Expense Breakdown', href: '/admin/reports/expenses' },
        { name: 'GST & Taxes Ledger', href: '/admin/reports/gst' },
        { name: 'Expense Ledger Book', href: '/admin/finance/expenses' },
        { name: 'Expense Categories', href: '/admin/finance/expense-categories' },
        { name: 'Payment Transactions', href: '/admin/finance/payments' },
      ],
    },
    {
      name: 'Store Settings',
      icon: Settings,
      tab: 'settings',
      href: '/admin/settings/restaurant',
      subItems: [
        { name: 'Store Profile', href: '/admin/settings/restaurant' },
        { name: 'Branch Locations', href: '/admin/settings/branch' },
        { name: 'Business Open Hours', href: '/admin/settings/business-hours' },
        { name: 'User Access Control', href: '/admin/settings/users' },
        { name: 'Receipt & Barcode Printers', href: '/admin/settings/printers' },
        { name: 'Tax Setup & GST', href: '/admin/settings/tax' },
        { name: 'System Role Settings', href: '/admin/settings/roles' },
      ],
    },
  ];

  // Enforce strict role & permission filtering on BOTH menus and submenus
  const navItems = useMemo(() => {
    return rawNavItems
      .map((item) => {
        if (item.subItems && item.subItems.length > 0) {
          const allowedSubs = item.subItems.filter((sub) =>
            canAccessRoute(accessProfile, sub.href)
          );
          if (allowedSubs.length === 0) return null;
          return {
            ...item,
            href: allowedSubs[0].href,
            subItems: allowedSubs,
          };
        }
        return canAccessRoute(accessProfile, item.href) ? item : null;
      })
      .filter((x): x is NavItem => x !== null);
  }, [accessProfile, activeOrdersCount, lowStockCount]);

  // Scoped outlet list for header switcher
  const visibleOutlets = useMemo(() => {
    if (accessProfile.roleTier === 'app_admin' && selectedStoreId) {
      return outlets.filter((o) => o.restaurantId === selectedStoreId);
    }
    return outlets;
  }, [outlets, accessProfile.roleTier, selectedStoreId]);

  const handleOutletChange = (val: string) => {
    if (val === 'all') {
      setSelectedOutletId(null);
      setActiveWarehouse('All Store Outlets');
      return;
    }
    const idNum = Number(val);
    setSelectedOutletId(idNum);
    const match = outlets.find((o) => o.id === idNum);
    if (match) {
      setActiveWarehouse(`${match.branchName} (${match.branchCode})`);
    }
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = headerSearch.trim();
    if (!q) return;
    if (can('inventory.products')) {
      router.push(`/admin/inventory/ingredients?q=${encodeURIComponent(q)}`);
    } else {
      router.push(`/admin/menu/items`);
    }
  };

  if (!currentUser?.isLoggedIn) {
    return (
      <div className="min-h-screen bg-zinc-100 text-zinc-900 flex flex-col">
        <header className="bg-white border-b border-zinc-200 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-950 text-white flex items-center justify-center">
              <Store className="w-4 h-4 text-orange-500" />
            </div>
            <div>
              <p className="text-sm font-black tracking-tight text-zinc-950 leading-none">STOREFRONT</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Retail Command &amp; POS Suite
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-semibold transition-all"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </Link>
        </header>

        <div className="flex-grow flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-zinc-200 rounded-2xl p-8 text-center space-y-6 shadow-sm">
            <div className="w-14 h-14 bg-zinc-950 rounded-2xl flex items-center justify-center mx-auto text-orange-500">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-2xl font-black text-zinc-950">Retailer Login Required</h2>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Sign in with your App Admin, Store Admin, or Cashier credentials to access StoreFront.
              </p>
            </div>
            <div className="space-y-2.5 pt-2">
              <button
                onClick={async () => {
                  const res = await apiClient.login('admin@storefront.local', 'admin123');
                  if (res.success) {
                    loginUser('admin@storefront.local', '+91 95482 11042', res.data?.fullName || 'App Admin', res.token);
                    setActiveRole('admin');
                  } else {
                    router.push('/login');
                  }
                }}
                className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Key className="w-4 h-4" />
                1-Click App Admin Login
              </button>
              <Link
                href="/login"
                className="block w-full py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-200 font-semibold rounded-xl text-xs transition-all"
              >
                Open Full Login Page
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const routeAllowed = canVisitRoute(pathname);

  return (
    <div id="storefront-panel-root" className="min-h-screen bg-zinc-100/80 text-zinc-900 flex font-sans">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-zinc-950 text-white px-4 py-2.5 rounded-xl shadow-lg border border-zinc-800 text-xs font-semibold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-orange-500" />
          <span>{toastMessage}</span>
        </div>
      )}

      {isMobileSidebarOpen && (
        <div
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 bg-zinc-950/50 z-40 md:hidden"
        />
      )}

      {/* LEFT SIDEBAR — Role & Permission Scoped Navigation */}
      <aside
        id="admin-sidebar"
        className={`fixed md:sticky top-0 left-0 z-50 h-screen w-60 lg:w-64 bg-zinc-950 text-zinc-300 border-r border-zinc-900 flex flex-col shrink-0 transition-transform duration-200 ${
          isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="px-5 py-4 border-b border-zinc-900 flex items-center justify-between">
          <Link href={getDefaultHomeRoute(accessProfile)} className="flex items-center gap-2.5">
            <div className="bg-orange-600 p-2 rounded-lg text-white">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <p className="font-black text-sm tracking-tight text-white leading-none">STOREFRONT</p>
              <p className="text-[9px] tracking-widest text-zinc-400 uppercase font-semibold mt-1">
                {accessProfile.roleName || 'Retail Suite'}
              </p>
            </div>
          </Link>
          <button
            onClick={() => setIsMobileSidebarOpen(false)}
            className="md:hidden p-1 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-grow p-3 space-y-1 overflow-y-auto">
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            const isSelected = activeTab === item.tab;
            return (
              <div key={idx} className="space-y-1">
                <Link
                  href={item.href}
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-orange-600 text-white shadow-xs'
                      : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </div>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-zinc-800 text-zinc-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.alertBadge && (
                    <span className="bg-amber-500 text-zinc-950 font-bold text-[10px] px-1.5 py-0.5 rounded-full">
                      {item.alertBadge}
                    </span>
                  )}
                </Link>

                {isSelected && item.subItems && (
                  <div className="ml-4 pl-3 border-l border-zinc-800 space-y-0.5 my-1">
                    {item.subItems.map((sub, sIdx) => {
                      const isSubActive = pathname === sub.href || pathname.startsWith(`${sub.href}/`);
                      return (
                        <Link
                          key={sIdx}
                          href={sub.href}
                          onClick={() => setIsMobileSidebarOpen(false)}
                          className={`block w-full text-left px-2.5 py-1.5 rounded-md text-[11px] transition-all truncate ${
                            isSubActive
                              ? 'text-orange-400 font-semibold bg-zinc-900'
                              : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/60'
                          }`}
                        >
                          {sub.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="p-3 border-t border-zinc-900 space-y-2">
          <div className="flex items-center justify-between bg-zinc-900/90 p-2.5 rounded-lg border border-zinc-800">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-white truncate">{currentUser.name}</p>
                <p className="text-[10px] text-zinc-400 truncate">{accessProfile.roleName}</p>
              </div>
            </div>
            <button
              onClick={() => {
                logoutUser();
                router.push('/login');
              }}
              className="p-1.5 text-zinc-400 hover:text-red-400 rounded-md hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Log Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[10px] text-zinc-500 text-center font-medium">
            StoreFront ERP v2.0
          </p>
        </div>
      </aside>

      {/* RIGHT COLUMN: TOP HEADER + WORKSPACE */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header
          id="panel-controller-bar"
          className="sticky top-0 z-30 bg-white border-b border-zinc-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Role-Scoped Store Selector */}
            {accessProfile.roleTier === 'app_admin' && stores.length > 0 && (
              <div className="hidden lg:flex items-center gap-1.5 bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1.5">
                <Store className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <select
                  value={selectedStoreId ?? 'all'}
                  onChange={(e) => {
                    const v = e.target.value === 'all' ? null : Number(e.target.value);
                    setSelectedStoreId(v);
                    setSelectedOutletId(null);
                  }}
                  aria-label="Store selector"
                  className="bg-transparent text-xs font-semibold text-zinc-800 focus:outline-none cursor-pointer"
                >
                  <option value="all">All Stores ({stores.length})</option>
                  {stores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.restaurantName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Role-Scoped Outlet / Branch Selector */}
            {accessProfile.roleTier === 'cashier' ? (
              <div
                aria-label="Assigned outlet"
                className="hidden sm:inline-flex items-center gap-2 bg-zinc-100 border border-zinc-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-zinc-800"
              >
                <Lock className="w-3 h-3 text-orange-600 shrink-0" />
                <span>
                  {outlets[0]
                    ? `${outlets[0].branchName} (${outlets[0].branchCode})`
                    : `Outlet #${accessProfile.branchId || 1}`}
                </span>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <select
                  value={selectedOutletId ?? 'all'}
                  onChange={(e) => handleOutletChange(e.target.value)}
                  aria-label="Current outlet selector"
                  className="bg-transparent text-xs font-semibold text-zinc-800 focus:outline-none cursor-pointer pr-1"
                >
                  {accessProfile.roleTier === 'app_admin' && (
                    <option value="all">All Outlets ({visibleOutlets.length})</option>
                  )}
                  {visibleOutlets.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.branchName} ({b.branchCode})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Global Quick Search */}
            <form onSubmit={handleGlobalSearch} className="hidden xl:block relative w-64">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Search SKU, barcode, product..."
                className="w-full pl-8 pr-3 py-1.5 bg-zinc-50 border border-zinc-200 focus:border-zinc-400 focus:bg-white rounded-lg text-xs text-zinc-900 focus:outline-none transition-all"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            {can('inventory.stock_in') ? (
              <Link
                href="/admin/inventory/stock-in"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-semibold transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Stock In</span>
              </Link>
            ) : can('pos.billing') ? (
              <Link
                href="/admin/pos/billing"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-semibold transition-all"
              >
                <ReceiptText className="w-3.5 h-3.5" />
                <span>POS Billing</span>
              </Link>
            ) : null}

            {/* Notifications Dropdown (only if alerts allowed) */}
            {can('inventory.alerts') && (
              <div className="relative">
                <button
                  onClick={() => {
                    setIsNotifOpen((prev) => !prev);
                    setIsUserMenuOpen(false);
                  }}
                  aria-label="Stock notifications"
                  className="relative p-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {lowOrOutAlerts.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-orange-600 text-white text-[9px] font-bold flex items-center justify-center">
                      {lowOrOutAlerts.length}
                    </span>
                  )}
                </button>

                {isNotifOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white border border-zinc-200 rounded-xl shadow-lg p-3 space-y-2 z-50">
                    <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
                      <span className="text-xs font-bold text-zinc-900">Stock Alerts ({lowOrOutAlerts.length})</span>
                      <Link
                        href="/admin/inventory/alerts"
                        onClick={() => setIsNotifOpen(false)}
                        className="text-[11px] font-semibold text-orange-600 hover:underline"
                      >
                        View All
                      </Link>
                    </div>
                    {lowOrOutAlerts.length === 0 ? (
                      <p className="text-xs text-zinc-500 py-3 text-center">All SKU stock levels are healthy.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-56 overflow-y-auto">
                        {lowOrOutAlerts.slice(0, 5).map((p) => (
                          <Link
                            key={p.id}
                            href="/admin/inventory/alerts"
                            onClick={() => setIsNotifOpen(false)}
                            className="flex items-center justify-between p-2 rounded-lg hover:bg-zinc-50 text-xs"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              <span className="truncate font-medium text-zinc-800">{p.name}</span>
                            </span>
                            <span className="text-[11px] text-red-600 font-semibold shrink-0">
                              {p.availableStock} {p.unit}
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* User Profile Menu */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsUserMenuOpen((prev) => !prev);
                  setIsNotifOpen(false);
                }}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-zinc-900 text-white text-[10px] font-bold flex items-center justify-center">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block text-left leading-tight">
                  <p className="text-xs font-semibold text-zinc-900">{currentUser.name}</p>
                  <p className="text-[10px] text-zinc-500">{accessProfile.roleName}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white border border-zinc-200 rounded-xl shadow-lg py-1.5 z-50 text-xs">
                  {can('settings.store') && (
                    <Link
                      href="/admin/settings/restaurant"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-zinc-700 hover:bg-zinc-50"
                    >
                      <User className="w-3.5 h-3.5 text-zinc-500" />
                      <span>Store Profile</span>
                    </Link>
                  )}
                  {can('settings.users') && (
                    <Link
                      href="/admin/settings/users"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-zinc-700 hover:bg-zinc-50"
                    >
                      <Settings className="w-3.5 h-3.5 text-zinc-500" />
                      <span>User Access Control</span>
                    </Link>
                  )}
                  {(can('settings.store') || can('settings.users')) && (
                    <div className="my-1 border-t border-zinc-100" />
                  )}
                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      logoutUser();
                      router.push('/login');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 font-semibold cursor-pointer text-left"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* WORKSPACE AREA + DIRECT ROUTE GUARD */}
        <main className="flex-grow p-4 sm:p-6 lg:p-8 space-y-6">
          <Suspense fallback={<PageLoader theme="light" message="Loading retailer module..." />}>
            {routeAllowed ? (
              children
            ) : (
              <div className="mx-auto max-w-lg rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-xs space-y-4 mt-8">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <span className="inline-block rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-rose-700">
                    403 · Access Restricted
                  </span>
                  <h2 className="text-xl font-bold text-zinc-950">
                    You don&apos;t have permission to access this page
                  </h2>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Signed in as <strong>{accessProfile.roleName}</strong>. Contact your App Admin or Store Admin if you need access to this module.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => router.push(getDefaultHomeRoute(accessProfile))}
                    className="rounded-lg bg-orange-600 px-5 py-2 text-xs font-semibold text-white hover:bg-orange-700 cursor-pointer"
                  >
                    Return to Allowed Workspace
                  </button>
                </div>
              </div>
            )}
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <InventoryERPProvider>
      <AdminShell>{children}</AdminShell>
    </InventoryERPProvider>
  );
}
