'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useRestaurant } from '@/context/RestaurantContext';
import { apiClient } from '@/lib/apiClient';
import { InventoryERPProvider, useInventoryERP } from '@/features/admin/inventory/InventoryERPContext';
import { getStockStatus } from '@/features/admin/inventory/types';
import { canAccessRoute, getDefaultHomeRoute } from '@/lib/rbac';
import PageLoader from '@/components/PageLoader';

import {
  TrendingUp,
  Store,
  LayoutGrid,
  Layers,
  Boxes,
  SlidersHorizontal,
  UsersRound,
  CreditCard,
  Settings,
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
  PanelLeft,
  Calendar,
} from 'lucide-react';

interface NavSubItem {
  name: string;
  href: string;
}

interface NavItem {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  sqClass: string;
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
  const [isSidebarPinned, setIsSidebarPinned] = useState(false);
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    setAuthChecked(true);
    try {
      if (localStorage.getItem('wts_side_pinned') === '1') {
        setIsSidebarPinned(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleSidebarPinned = () => {
    setIsSidebarPinned((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('wts_side_pinned', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Trigger BookFlow SweetAlert when InventoryERPContext emits a toastMessage
  useEffect(() => {
    if (toastMessage) {
      window.BookFlowAlert?.success('All Set!', toastMessage);
    }
  }, [toastMessage]);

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

  useEffect(() => {
    setOpenGroup(activeTab);
  }, [activeTab]);

  const lowOrOutAlerts = products.filter(
    (p) => !p.archived && getStockStatus(p.availableStock, p.minStock) !== 'In Stock'
  );
  const lowStockCount = ingredients.filter((i) => i.stock <= i.minStock).length;
  const activeOrdersCount = orders.filter(
    (o) => o.status !== 'Delivered' && o.status !== 'Cancelled'
  ).length;

  const rawNavItems: NavItem[] = [
    {
      name: 'Overview Dashboard',
      icon: LayoutGrid,
      sqClass: 'sq-blue',
      tab: 'dashboard',
      href: '/admin/dashboard',
    },
    {
      name: 'Cashier POS & Orders',
      icon: CreditCard,
      sqClass: 'sq-indigo',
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
      icon: Layers,
      sqClass: 'sq-pink',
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
      icon: Boxes,
      sqClass: 'sq-orange',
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
      icon: UsersRound,
      sqClass: 'sq-cyan',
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
      icon: TrendingUp,
      sqClass: 'sq-violet',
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
      icon: SlidersHorizontal,
      sqClass: 'sq-slate',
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

  if (!authChecked) {
    return <div className="min-h-screen bg-[#F3F6FB]" />;
  }

  if (!currentUser?.isLoggedIn) {
    return (
      <div
        className="min-h-screen text-slate-900 flex flex-col"
        style={{
          background: 'linear-gradient(135deg, #E8F2FE 0%, #D8EBFE 40%, #C3DEF9 100%)',
        }}
      >
        <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 px-6 h-16 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-[10px] text-white flex items-center justify-center shadow-sm"
              style={{ background: 'linear-gradient(135deg, #0D235C 0%, #2563EB 100%)' }}
            >
              <Store className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight text-[#0F172A] leading-none">
                StoreFront
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-0.5">
                Retail Command &amp; POS Suite
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl text-xs font-semibold transition-all shadow-sm"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </Link>
        </header>

        <div className="flex-grow flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-white/90 rounded-[26px] p-8 text-center space-y-6 shadow-[0_25px_65px_-12px_rgba(15,60,160,0.22)]">
            <div className="w-16 h-16 rounded-full bg-[#DBEAFE] flex items-center justify-center mx-auto shadow-[0_0_22px_rgba(59,130,246,0.35)]">
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center text-white"
                style={{ background: 'linear-gradient(135deg, #1D4ED8 0%, #3B82F6 100%)' }}
              >
                <ShieldAlert className="w-5 h-5" />
              </div>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-2xl font-extrabold text-[#0F172A]">Retailer Login Required</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Sign in with your App Admin, Store Admin, or Cashier credentials to access StoreFront.
              </p>
            </div>
            <div className="space-y-2.5 pt-2">
              <button
                onClick={async () => {
                  const res = await apiClient.login('admin@storefront.local', 'admin123');
                  if (res.success) {
                    loginUser(
                      'admin@storefront.local',
                      '+91 95482 11042',
                      res.data?.fullName || 'App Admin',
                      res.token
                    );
                    setActiveRole('admin');
                  } else {
                    router.push('/login');
                  }
                }}
                className="w-full py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_6px_18px_-4px_rgba(37,99,235,0.45)]"
              >
                <Key className="w-4 h-4" />
                1-Click App Admin Login
              </button>
              <Link
                href="/login"
                className="block w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-semibold rounded-xl text-xs transition-all"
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
  const isSidebarExpanded = isSidebarPinned || isSidebarHovered || isMobileSidebarOpen;
  const initials = currentUser.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('') || 'SF';

  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div id="storefront-panel-root" className="min-h-screen text-slate-900 flex font-sans">
      {isMobileSidebarOpen && (
        <div
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/45 z-40 md:hidden backdrop-blur-[2px]"
        />
      )}

      {/* ENTERPRISE NAVY SIDEBAR (WMS Style) */}
      <aside
        id="admin-sidebar"
        onMouseEnter={() => setIsSidebarHovered(true)}
        onMouseLeave={() => setIsSidebarHovered(false)}
        className={`wms-sidebar fixed md:sticky top-0 left-0 z-50 h-screen text-[#DDE7FF] flex flex-col shrink-0 transition-all duration-200 ease-out overflow-y-auto overflow-x-hidden ${
          isMobileSidebarOpen
            ? 'translate-x-0 w-[262px]'
            : `-translate-x-full md:translate-x-0 ${
                isSidebarExpanded ? 'w-[262px]' : 'w-[68px]'
              }`
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 min-h-16 px-3.5 border-b border-white/14 flex items-center justify-between gap-2.5 shrink-0">
          <Link
            href={getDefaultHomeRoute(accessProfile)}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="w-[38px] h-[38px] rounded-[10px] bg-white border border-[#38BDF8]/45 flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(37,99,235,0.28)]">
              <Store className="w-5 h-5 text-[#0D235C]" />
            </div>
            {isSidebarExpanded && (
              <div className="min-w-0">
                <p className="font-extrabold text-[0.98rem] text-white leading-[1.15] truncate">
                  StoreFront
                </p>
                <p className="text-[0.68rem] text-[#93C5FD] font-medium truncate">
                  {accessProfile.roleName || 'Retail Suite'}
                </p>
              </div>
            )}
          </Link>

          {isSidebarExpanded && (
            <button
              type="button"
              onClick={toggleSidebarPinned}
              title={isSidebarPinned ? 'Unpin sidebar' : 'Pin sidebar'}
              aria-label="Pin / unpin sidebar"
              className={`hidden md:grid w-[30px] h-[30px] rounded-lg border place-items-center cursor-pointer transition-colors shrink-0 ${
                isSidebarPinned
                  ? 'bg-[#38BDF8]/22 border-[#38BDF8] text-white'
                  : 'bg-white/8 border-white/18 text-[#DDE7FF] hover:bg-white/15'
              }`}
            >
              <PanelLeft className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={() => setIsMobileSidebarOpen(false)}
            className="md:hidden p-1 text-blue-200 hover:text-white cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2.5 py-3 flex flex-col gap-1">
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            const isSelected = activeTab === item.tab;
            const hasSubs = Boolean(item.subItems && item.subItems.length > 0);
            const isGroupOpen = openGroup === item.tab;

            if (!hasSubs) {
              return (
                <Link
                  key={idx}
                  href={item.href}
                  onClick={() => setIsMobileSidebarOpen(false)}
                  aria-label={item.name}
                  className={`relative flex items-center min-h-[40px] px-2.5 py-2 rounded-[10px] text-[0.855rem] whitespace-nowrap transition-all ${
                    isSidebarExpanded ? 'justify-start gap-3' : 'justify-center'
                  } ${
                    isSelected
                      ? 'bg-gradient-to-br from-[#3B82F6] to-[#2563EB] text-white font-semibold shadow-[0_4px_12px_rgba(37,99,235,0.38)] border border-white/18'
                      : 'text-[#E2E8F0]/88 font-medium hover:bg-white/9 hover:text-white'
                  }`}
                >
                  <span className={`wts-sq ${item.sqClass}`}>
                    <Icon className="w-[15px] h-[15px]" />
                  </span>
                  {isSidebarExpanded && <span className="truncate">{item.name}</span>}
                </Link>
              );
            }

            return (
              <div key={idx} className="space-y-0.5">
                <button
                  type="button"
                  aria-label={item.name}
                  onClick={() => {
                    if (!isSidebarExpanded) {
                      router.push(item.href);
                      return;
                    }
                    setOpenGroup((prev) => (prev === item.tab ? null : item.tab));
                  }}
                  className={`relative w-full flex items-center min-h-[42px] px-2.5 py-2 rounded-[10px] text-[0.86rem] font-semibold whitespace-nowrap cursor-pointer transition-all ${
                    isSidebarExpanded ? 'justify-between gap-2' : 'justify-center'
                  } ${
                    isSelected
                      ? 'bg-[#38BDF8]/14 text-white'
                      : 'text-[#E2E8F0]/90 hover:bg-white/9 hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute left-0 top-[7px] bottom-[7px] w-[3px] rounded-r bg-[#38BDF8]" />
                  )}
                  <span className={`flex items-center min-w-0 ${isSidebarExpanded ? 'gap-3' : ''}`}>
                    <span className={`wts-sq ${item.sqClass}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    {isSidebarExpanded && <span className="truncate">{item.name}</span>}
                  </span>

                  {isSidebarExpanded && (
                    <span className="flex items-center gap-1.5 shrink-0">
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-white/15 text-white">
                          {item.badge}
                        </span>
                      )}
                      {item.alertBadge && (
                        <span className="bg-amber-400 text-slate-950 font-bold text-[10px] px-1.5 py-0.5 rounded-full">
                          {item.alertBadge}
                        </span>
                      )}
                      <span className="text-[#93C5FD] text-base font-bold w-[18px] text-center leading-none">
                        {isGroupOpen ? '−' : '+'}
                      </span>
                    </span>
                  )}
                </button>

                {isSidebarExpanded && isGroupOpen && item.subItems && (
                  <div className="flex flex-col gap-0.5 ml-[18px] pl-2.5 my-1 border-l-[1.5px] border-[#93C5FD]/25">
                    {item.subItems.map((sub, sIdx) => {
                      const isSubActive =
                        pathname === sub.href || pathname.startsWith(`${sub.href}/`);
                      return (
                        <Link
                          key={sIdx}
                          href={sub.href}
                          onClick={() => setIsMobileSidebarOpen(false)}
                          className={`flex items-center gap-2.5 min-h-[34px] px-2.5 py-1.5 rounded-[9px] text-[0.82rem] truncate transition-all ${
                            isSubActive
                              ? 'bg-gradient-to-br from-[#3B82F6] to-[#2563EB] text-white font-semibold shadow-[0_4px_12px_rgba(37,99,235,0.38)] border border-white/18'
                              : 'text-[#E2E8F0]/82 hover:bg-white/9 hover:text-white'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              isSubActive ? 'bg-white' : 'bg-[#93C5FD]/50'
                            }`}
                          />
                          <span className="truncate">{sub.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="mt-auto px-2.5 py-3 border-t border-white/12">
          <button
            type="button"
            onClick={() => {
              logoutUser();
              router.push('/login');
            }}
            aria-label="Sign Out"
            className={`w-full flex items-center min-h-[40px] px-2.5 py-2 rounded-[10px] text-[0.855rem] font-semibold text-red-200 hover:bg-red-500/20 hover:text-white cursor-pointer transition-colors ${
              isSidebarExpanded ? 'justify-start gap-3' : 'justify-center'
            }`}
          >
            <span className="wts-sq sq-red">
              <LogOut className="w-4 h-4" />
            </span>
            {isSidebarExpanded && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* RIGHT COLUMN: STICKY GLASS TOPBAR + WORKSPACE */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header
          id="panel-controller-bar"
          className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-3 shadow-[0_2px_10px_rgba(15,23,42,0.04)]"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined' && window.matchMedia('(max-width: 767.98px)').matches) {
                  setIsMobileSidebarOpen((prev) => !prev);
                } else {
                  toggleSidebarPinned();
                }
              }}
              aria-label="Toggle navigation"
              aria-expanded={isSidebarExpanded}
              className="w-9 h-9 rounded-[10px] border border-slate-200 bg-white text-slate-700 hover:border-[#2563EB] hover:text-[#2563EB] grid place-items-center cursor-pointer transition-colors shrink-0"
            >
              {isSidebarPinned || isMobileSidebarOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>

            <div className="hidden 2xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold">
              <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>{todayStr}</span>
            </div>

            {/* Role-Scoped Store Selector */}
            {accessProfile.roleTier === 'app_admin' && stores.length > 0 && (
              <div className="hidden lg:flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
                <Store className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <select
                  value={selectedStoreId ?? 'all'}
                  onChange={(e) => {
                    const v = e.target.value === 'all' ? null : Number(e.target.value);
                    setSelectedStoreId(v);
                    setSelectedOutletId(null);
                  }}
                  aria-label="Store selector"
                  className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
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
                className="hidden sm:inline-flex items-center gap-2 bg-blue-50/70 border border-blue-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#1E40AF]"
              >
                <Lock className="w-3 h-3 text-[#2563EB] shrink-0" />
                <span>
                  {outlets[0]
                    ? `${outlets[0].branchName} (${outlets[0].branchCode})`
                    : `Outlet #${accessProfile.branchId || 1}`}
                </span>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <select
                  value={selectedOutletId ?? 'all'}
                  onChange={(e) => handleOutletChange(e.target.value)}
                  aria-label="Current outlet selector"
                  className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer pr-1"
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
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Search SKU, barcode, product..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:border-[#2563EB] focus:bg-white rounded-full text-xs text-slate-900 focus:outline-none transition-all"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            {can('inventory.stock_in') ? (
              <Link
                href="/admin/inventory/stock-in"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl text-xs font-semibold transition-all shadow-[0_2px_6px_rgba(37,99,235,0.22)]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Stock In</span>
              </Link>
            ) : can('pos.billing') ? (
              <Link
                href="/admin/pos/billing"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl text-xs font-semibold transition-all shadow-[0_2px_6px_rgba(37,99,235,0.22)]"
              >
                <ReceiptText className="w-3.5 h-3.5" />
                <span>POS Billing</span>
              </Link>
            ) : null}

            {/* Notifications Dropdown */}
            {can('inventory.alerts') && (
              <div className="relative">
                <button
                  onClick={() => {
                    setIsNotifOpen((prev) => !prev);
                    setIsUserMenuOpen(false);
                  }}
                  aria-label="Stock notifications"
                  className="relative p-2 rounded-xl border border-slate-200 bg-white hover:border-[#2563EB] text-slate-700 cursor-pointer transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {lowOrOutAlerts.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#2563EB] text-white text-[9px] font-bold flex items-center justify-center">
                      {lowOrOutAlerts.length}
                    </span>
                  )}
                </button>

                {isNotifOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl p-3 space-y-2 z-50">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="text-xs font-bold text-slate-900">
                        Stock Alerts ({lowOrOutAlerts.length})
                      </span>
                      <Link
                        href="/admin/inventory/alerts"
                        onClick={() => setIsNotifOpen(false)}
                        className="text-[11px] font-semibold text-[#2563EB] hover:underline"
                      >
                        View All
                      </Link>
                    </div>
                    {lowOrOutAlerts.length === 0 ? (
                      <p className="text-xs text-slate-500 py-3 text-center">
                        All SKU stock levels are healthy.
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-56 overflow-y-auto">
                        {lowOrOutAlerts.slice(0, 5).map((p) => (
                          <Link
                            key={p.id}
                            href="/admin/inventory/alerts"
                            onClick={() => setIsNotifOpen(false)}
                            className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 text-xs"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              <span className="truncate font-medium text-slate-800">{p.name}</span>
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

            {/* User Profile Chip */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsUserMenuOpen((prev) => !prev);
                  setIsNotifOpen(false);
                }}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-slate-50 border border-slate-200 hover:border-[#2563EB] hover:shadow-[0_2px_10px_rgba(37,99,235,0.12)] cursor-pointer transition-all"
              >
                <div
                  className="w-[30px] h-[30px] rounded-full text-white text-xs font-extrabold flex items-center justify-center shrink-0"
                  style={{ background: 'linear-gradient(135deg, #102B6B, #2563EB)' }}
                >
                  {initials}
                </div>
                <div className="hidden md:block text-left leading-tight">
                  <p className="text-xs font-bold text-slate-900">{currentUser.name}</p>
                  <p className="text-[10px] text-slate-500">{accessProfile.roleName}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-[260px] bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-50 text-xs">
                  <div
                    className="p-4 text-white flex items-center gap-3"
                    style={{ background: 'linear-gradient(135deg, #0F2557 0%, #1D4ED8 100%)' }}
                  >
                    <div className="w-10 h-10 rounded-full bg-white/18 border border-white/38 flex items-center justify-center font-extrabold text-sm shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{currentUser.name}</p>
                      <span className="inline-flex items-center px-2 py-0.5 mt-1 rounded-full text-[10px] font-semibold bg-white/18 border border-white/30">
                        {accessProfile.roleName}
                      </span>
                    </div>
                  </div>
                  <div className="p-2 space-y-0.5">
                    {can('settings.store') && (
                      <Link
                        href="/admin/settings/restaurant"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] text-slate-700 font-semibold hover:bg-slate-100"
                      >
                        <User className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span>Store Profile</span>
                      </Link>
                    )}
                    {can('settings.users') && (
                      <Link
                        href="/admin/settings/users"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] text-slate-700 font-semibold hover:bg-slate-100"
                      >
                        <Settings className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span>User Access Control</span>
                      </Link>
                    )}
                    {(can('settings.store') || can('settings.users')) && (
                      <div className="my-1 border-t border-slate-100" />
                    )}
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        logoutUser();
                        router.push('/login');
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] text-red-600 hover:bg-red-50 font-semibold cursor-pointer text-left"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* WORKSPACE AREA + DIRECT ROUTE GUARD */}
        <main className="flex-grow p-4 sm:p-6 lg:p-7 max-w-[1760px] w-full mx-auto space-y-6">
          <Suspense fallback={<PageLoader theme="light" message="Loading retailer module..." />}>
            {routeAllowed ? (
              children
            ) : (
              <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4 mt-8">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <span className="inline-block rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-rose-700">
                    403 · Access Restricted
                  </span>
                  <h2 className="text-xl font-bold text-slate-950">
                    You don&apos;t have permission to access this page
                  </h2>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Signed in as <strong>{accessProfile.roleName}</strong>. Contact your App Admin
                    or Store Admin if you need access to this module.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => router.push(getDefaultHomeRoute(accessProfile))}
                    className="rounded-xl bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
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
