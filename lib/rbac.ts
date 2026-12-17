export type RoleTier = 'app_admin' | 'store_admin' | 'cashier';

export interface AccessProfile {
  roleId?: number | null;
  roleName?: string;
  roleTier: RoleTier;
  restaurantId?: number | null;
  branchId?: number | null;
  allowedBranchIds: number[];
  permissions: string[];
}

export const DEFAULT_PERMISSIONS_BY_TIER: Record<RoleTier, string[]> = {
  app_admin: [
    'dashboard.view',
    'pos.billing',
    'pos.orders',
    'pos.history',
    'pos.returns',
    'catalog.view',
    'catalog.manage',
    'inventory.overview',
    'inventory.products',
    'inventory.stock_in',
    'inventory.adjustments',
    'inventory.movements',
    'inventory.alerts',
    'inventory.suppliers',
    'staff.view',
    'staff.manage',
    'attendance.self',
    'customers.view',
    'customers.loyalty',
    'customers.reviews',
    'reports.view',
    'finance.manage',
    'settings.store',
    'settings.branches',
    'settings.hours',
    'settings.users',
    'settings.printers',
    'settings.tax',
    'settings.roles',
  ],
  store_admin: [
    'dashboard.view',
    'pos.billing',
    'pos.orders',
    'pos.history',
    'pos.returns',
    'catalog.view',
    'catalog.manage',
    'inventory.overview',
    'inventory.products',
    'inventory.stock_in',
    'inventory.adjustments',
    'inventory.movements',
    'inventory.alerts',
    'inventory.suppliers',
    'staff.view',
    'staff.manage',
    'attendance.self',
    'customers.view',
    'customers.loyalty',
    'customers.reviews',
    'reports.view',
    'finance.manage',
    'settings.store',
    'settings.branches',
    'settings.hours',
    'settings.users',
    'settings.printers',
    'settings.tax',
  ],
  cashier: [
    'dashboard.view',
    'pos.billing',
    'pos.orders',
    'pos.history',
    'pos.returns',
    'catalog.view',
    'customers.view',
    'attendance.self',
  ],
};

export function normalizeRoleTier(roleId?: number | null, roleName?: string | null): RoleTier {
  const lower = (roleName || '').toLowerCase();
  if (roleId === 1 || lower.includes('app admin') || lower.includes('super')) return 'app_admin';
  if (roleId === 2 || lower.includes('store admin') || lower.includes('manager')) return 'store_admin';
  if (roleId === 3 || lower.includes('cashier')) return 'cashier';
  return 'cashier';
}

export const ROUTE_PERMISSION_RULES: Array<{ prefix: string; permissions: string[] }> = [
  { prefix: '/admin/dashboard', permissions: ['dashboard.view'] },
  { prefix: '/admin/pos/billing', permissions: ['pos.billing'] },
  { prefix: '/admin/pos/orders', permissions: ['pos.orders'] },
  { prefix: '/admin/pos/order-history', permissions: ['pos.history'] },
  { prefix: '/admin/pos/returns', permissions: ['pos.returns'] },
  { prefix: '/admin/menu/items', permissions: ['catalog.view', 'catalog.manage'] },
  { prefix: '/admin/menu/categories', permissions: ['catalog.manage'] },
  { prefix: '/admin/menu/variants', permissions: ['catalog.manage'] },
  { prefix: '/admin/menu/addons', permissions: ['catalog.manage'] },
  { prefix: '/admin/inventory/overview', permissions: ['inventory.overview'] },
  { prefix: '/admin/inventory/products', permissions: ['inventory.products'] },
  { prefix: '/admin/inventory/ingredients', permissions: ['inventory.products'] },
  { prefix: '/admin/inventory/stock-in', permissions: ['inventory.stock_in'] },
  { prefix: '/admin/inventory/purchases', permissions: ['inventory.stock_in'] },
  { prefix: '/admin/inventory/stock-adjustments', permissions: ['inventory.adjustments'] },
  { prefix: '/admin/inventory/movements', permissions: ['inventory.movements'] },
  { prefix: '/admin/inventory/alerts', permissions: ['inventory.alerts'] },
  { prefix: '/admin/inventory/suppliers', permissions: ['inventory.suppliers'] },
  { prefix: '/admin/inventory', permissions: ['inventory.overview'] },
  { prefix: '/admin/staff/employees', permissions: ['staff.view', 'staff.manage'] },
  { prefix: '/admin/staff/roles', permissions: ['staff.view', 'staff.manage'] },
  { prefix: '/admin/staff/attendance', permissions: ['attendance.self', 'staff.manage'] },
  { prefix: '/admin/customers/list', permissions: ['customers.view'] },
  { prefix: '/admin/customers/loyalty', permissions: ['customers.loyalty'] },
  { prefix: '/admin/customers/reviews', permissions: ['customers.reviews'] },
  { prefix: '/admin/reports', permissions: ['reports.view'] },
  { prefix: '/admin/finance', permissions: ['finance.manage'] },
  { prefix: '/admin/settings/restaurant', permissions: ['settings.store'] },
  { prefix: '/admin/settings/branch', permissions: ['settings.branches'] },
  { prefix: '/admin/settings/business-hours', permissions: ['settings.hours'] },
  { prefix: '/admin/settings/users', permissions: ['settings.users'] },
  { prefix: '/admin/settings/printers', permissions: ['settings.printers'] },
  { prefix: '/admin/settings/tax', permissions: ['settings.tax'] },
  { prefix: '/admin/settings/roles', permissions: ['settings.roles'] },
  { prefix: '/admin/settings', permissions: ['settings.store'] },
];

export function hasAnyPermission(profile: AccessProfile | null | undefined, required: string[]): boolean {
  if (!profile) return false;
  if (profile.roleTier === 'app_admin') return true;
  if (!required || required.length === 0) return true;
  const set = new Set((profile.permissions || []).map((p) => p.toLowerCase()));
  return required.some((r) => set.has(r.toLowerCase()));
}

export function canAccessRoute(profile: AccessProfile | null | undefined, pathname: string): boolean {
  if (!profile) return false;
  if (profile.roleTier === 'app_admin') return true;
  const clean = pathname.split('?')[0];
  const rule = ROUTE_PERMISSION_RULES.find((r) => clean === r.prefix || clean.startsWith(`${r.prefix}/`));
  if (!rule) return true;
  return hasAnyPermission(profile, rule.permissions);
}

export function getDefaultHomeRoute(profile: AccessProfile | null | undefined): string {
  if (!profile) return '/login';
  if (profile.roleTier === 'cashier') {
    if (hasAnyPermission(profile, ['pos.billing'])) return '/admin/pos/billing';
    if (hasAnyPermission(profile, ['dashboard.view'])) return '/admin/dashboard';
  }
  return '/admin/dashboard';
}

export function decodeJwtAccessProfile(token?: string | null): Partial<AccessProfile> | null {
  if (!token || typeof window === 'undefined') return null;
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(atob(base64));
    const roleId = json.roleId ? Number(json.roleId) : undefined;
    const roleName = json.roleName || json['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || undefined;
    const roleTier = normalizeRoleTier(roleId, roleName);
    const restaurantId = json.restaurantId ? Number(json.restaurantId) : null;
    const branchId = json.branchId ? Number(json.branchId) : null;
    const allowedBranchIds = typeof json.allowedBranchIds === 'string' && json.allowedBranchIds.trim()
      ? json.allowedBranchIds
          .split(',')
          .map((s: string) => Number(s.trim()))
          .filter((n: number) => !isNaN(n) && n > 0)
      : branchId
      ? [branchId]
      : [];
    const permsRaw = json.perm;
    const permissions = Array.isArray(permsRaw)
      ? permsRaw.map(String)
      : typeof permsRaw === 'string'
      ? [permsRaw]
      : DEFAULT_PERMISSIONS_BY_TIER[roleTier];

    return {
      roleId,
      roleName,
      roleTier,
      restaurantId,
      branchId,
      allowedBranchIds,
      permissions,
    };
  } catch {
    return null;
  }
}
