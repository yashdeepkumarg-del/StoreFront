'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient, getAuthToken, setAuthToken, clearAuthToken, generateClientToken, CategoryItem, RestaurantStoreItem, BranchItem } from '@/lib/apiClient';
import {
  AccessProfile,
  DEFAULT_PERMISSIONS_BY_TIER,
  normalizeRoleTier,
  hasAnyPermission,
  canAccessRoute,
  decodeJwtAccessProfile,
} from '@/lib/rbac';

export type FoodCategory = string;
export type { CategoryItem };

export interface MenuItem {
  id: string;

  categoryId?: number;
  itemCode?: string;
  discountPrice?: number;
  taxPercentage?: number;
  preparationTime?: number;
  calories?: number;

  name: string;
  category: FoodCategory;
  price: number;
  image: string;
  isVeg: boolean;
  description: string;
  isBestSeller: boolean;
  isDailySpecial: boolean;
  isAvailable: boolean;
  addons: { name: string; price: number }[];
  variants: { name: string; price: number }[];
}


export type OrderType = 'Dine In' | 'Take Away' | 'Delivery';
export type OrderStatus = 'Received' | 'Preparing' | 'Ready' | 'Delivered' | 'Cancelled';
export type PaymentStatus = 'Paid' | 'Pending';
export type PaymentMode = 'Razorpay' | 'Cash on Delivery' | 'Card' | 'UPI';

export interface OrderItem {
  id: string;
  menuItem: MenuItem;
  quantity: number;
  selectedVariant?: { name: string; price: number };
  selectedAddons: { name: string; price: number }[];
  notes?: string;
}

export interface Order {
  id: string;
  items: OrderItem[];
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
  tableNumber?: string;
  orderType: OrderType;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMode: PaymentMode;
  couponCode?: string;
  couponDiscount: number;
  gst: number;
  subtotal: number;
  total: number;
  createdAt: string;
}

export interface Table {
  id: string;
  number: string;
  capacity: number;
  floor: string;
  floorId?: string | number;
  status: 'Available' | 'Occupied' | 'Reserved';
  reservedByName?: string;
  reservedTime?: string;
}

export interface Ingredient {
  id: string;
  name: string;
  stock: number; // in unit
  minStock: number; // for alert
  unit: string; // kg, L, bags, etc.
  costPerUnit: number;
  supplier: string;
}

// export interface RecipeItem {
//   ingredientId?: string | number;
//   ingredientName: string;
//   quantity?: number;
//   unit?: string;
// }
// export interface RecipeIngredient {
//   ingredientId: number;
//   quantityRequired: number;
//   unit: string;
// }
export interface RecipeIngredient {
  ingredientId: number;
  quantityRequired: number;
  unit: string;
  ingredientName?: string;
}

export type RecipeItem = RecipeIngredient;

export interface Recipe {
  id: string;
  name: string;
  menuItemId?: number;
  cookBy?: string;
  duration: string;
  instructions?: string;
  items?: string[];
  recipeIngredients?: RecipeIngredient[];
}
export interface Expense {
  id: string;
  category: 'Ingredients' | 'Salary' | 'Rent' | 'Utilities' | 'Wastage' | 'Other';
  amount: number;
  date: string;
  description: string;
  vendor?: string;
}
export interface AttendanceRecord {
  id: string | number;
  userId: string | number;
  userName?: string;
  role?: string;
  date: string;
  checkInTime?: string;
  checkOutTime?: string;
  shift?: 'Morning' | 'Evening' | 'Night' | 'Full Day' | string;
  status: 'Present' | 'Absent' | 'Leave' | 'Late' | 'Completed' | 'Checked Out' | string;
  notes?: string;
  wageCost?: number;
}
export interface Employee {
  id: string;
  name: string;
   firstName?: string;
  lastName?: string;
  username?: string;
  role: 'Admin' | 'Manager' | 'Cashier' | 'Kitchen' | 'Waiter' | 'Delivery Boy';
  phone: string;
  email: string;
  salary: number;
  attendance: 'Present' | 'Absent' | 'Leave';
  isActive?: boolean;
}

export interface TableReservation {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  tableNumber: string;
  date: string;
  time: string;
  guests: number;
  status: 'Confirmed' | 'Completed' | 'Cancelled';
}

export interface Review {

 id: string | number;
name: string;
  rating: number;
  comment: string;
  date: string;
   status?: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  phone: string;
  email?: string;
  address?: string;
  gstin?: string;
  category?: string;
  rating?: string;
}
// Coupons
export interface Coupon {
  code: string;
  discountType: 'percentage' | 'flat';
  value: number;
  minOrderValue: number;
  description: string;
}

// Main Context State
interface RestaurantContextType {
  categories: CategoryItem[];
  addCategory: (cat: { name: string; description?: string }) => Promise<void>;
  updateCategory: (id: string | number, cat: { name: string; description?: string }) => Promise<void>;
  deleteCategory: (id: string | number) => Promise<void>;
  menuItems: MenuItem[];
  orders: Order[];
  tables: Table[];
  ingredients: Ingredient[];
  recipes: Recipe[];
  suppliers: Supplier[];
  expenses: Expense[];
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  reservations: TableReservation[];
  reviews: Review[];
  coupons: Coupon[];
  addCoupon: (coupon: Coupon) => void;
  deleteCoupon: (code: string) => void;
   firstTimeDiscountPercent: number;
  isFirstTimeCustomer: (emailOrPhone?: string) => boolean;
  currentUser: { name: string; email: string; phone: string; address: string; isLoggedIn: boolean } | null;
  accessProfile: AccessProfile;
  stores: RestaurantStoreItem[];
  outlets: BranchItem[];
  selectedStoreId: number | null;
  setSelectedStoreId: (id: number | null) => void;
  selectedOutletId: number | null;
  setSelectedOutletId: (id: number | null) => void;
  can: (permissionKey: string) => boolean;
  canVisitRoute: (pathname: string) => boolean;
  refreshScopeData: () => Promise<void>;
  gstRate: number; // e.g. 5 for 5%
  setGstRate: (rate: number) => void;
  cart: OrderItem[];
  
  // App switcher
  activeRole: 'customer' | 'admin';
  setActiveRole: (role: 'customer' | 'admin') => void;

  // UI States
  isCartOpen: boolean;
  setIsCartOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isReserveModalOpen: boolean;
  setIsReserveModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  selectedMenuItem: MenuItem | null;
  setSelectedMenuItem: React.Dispatch<React.SetStateAction<MenuItem | null>>;
  trackingOrderId: string | null;
  setTrackingOrderId: React.Dispatch<React.SetStateAction<string | null>>;
  wishlist: string[];
  setWishlist: React.Dispatch<React.SetStateAction<string[]>>;
  
  // State Setters / Mutations
  updateMenuItemStatus: (id: string, isAvailable: boolean) => void;
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (item: MenuItem) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>;
  
  addOrder: (order: Omit<Order, 'id' | 'createdAt'>) => Order;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  updatePaymentStatus: (id: string, status: PaymentStatus) => void;
  
  addTable: (table: Omit<Table, 'id' | 'status'> & { status?: Table['status'] }) => void;
  updateTable: (table: Table) => void;
  deleteTable: (id: string) => void;
  updateTableStatus: (id: string, status: Table['status'], name?: string, time?: string) => void;
  addReservation: (res: Omit<TableReservation, 'id' | 'status'>) => void;
  updateReservationStatus: (id: string, status: TableReservation['status']) => void;
  
  updateIngredientStock: (id: string, amount: number) => void;
  addIngredient: (ing: Omit<Ingredient, 'id'>) => void;
  updateIngredient: (ing: Ingredient) => void;
  deleteIngredient: (id: string) => void;
   addRecipe: (recipe: Omit<Recipe, 'id'>) => Promise<void>;
  updateRecipe: (recipe: Recipe) => Promise<void>;
  deleteRecipe: (id: string) => Promise<void>;
   addSupplier: (sup: Omit<Supplier, 'id'>) => Promise<void>;
  updateSupplier: (sup: Supplier) => Promise<void>;
  deleteSupplier: (id: string | number) => Promise<void>;
  addExpense: (exp: Omit<Expense, 'id'>) => void;
  
  updateEmployeeAttendance: (id: string, attendance: Employee['attendance']) => void;
  checkInStaff: (userId: string | number, shift?: string, notes?: string) => Promise<AttendanceRecord | null>;
  checkOutStaff: (userId: string | number, attendanceId?: string | number, notes?: string) => Promise<AttendanceRecord | null>;
  updateAttendanceRecord: (id: string | number, updates: Partial<AttendanceRecord>) => Promise<boolean>;
  deleteAttendanceRecord: (id: string | number) => Promise<boolean>;
  fetchAttendanceRecords: () => Promise<void>;
  addEmployee: (emp: Omit<Employee, 'id'> & { password?: string }) => Promise<void>;
  updateEmployee: (emp: Employee) => Promise<void>;
  deleteEmployee: (id: string | number) => Promise<void>;
  activateEmployee: (id: string | number) => Promise<void>;
  deactivateEmployee: (id: string | number) => Promise<void>;
  resetEmployeePassword: (id: string | number, newPassword?: string) => Promise<void>;
  
  // Cart operations
  addToCart: (item: MenuItem, quantity: number, variant?: MenuItem['variants'][0], addons?: MenuItem['addons']) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Auth management
  loginUser: (email: string, phone: string, name: string, token?: string) => void;
  logoutUser: () => void;
  updateProfile: (name: string, phone: string, address: string) => void;
   addReview: (review: Omit<Review, 'id' | 'date'>) => Promise<void>;
  updateReview: (id: string | number, review: Partial<Review>) => Promise<void>;
  deleteReview: (id: string | number) => Promise<void>;
  fetchReviewsList: () => Promise<void>;
}

const initialMenuItems: MenuItem[] = [
  {
    id: '1',
    itemCode: 'SKU-1001',
    name: 'Wireless Bluetooth Earbuds Pro',
    category: 'Electronics & Accessories',
    price: 1999,
    discountPrice: 2499,
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=600',
    isVeg: true,
    description: 'Active noise cancellation TWS earbuds with 30h charging case and USB-C fast charge.',
    isBestSeller: true,
    isDailySpecial: false,
    isAvailable: true,
    addons: [{ name: '1-Year Extended Replacement Plan', price: 299 }],
    variants: [{ name: 'Matte Black', price: 0 }, { name: 'Arctic White', price: 100 }]
  },
  {
    id: '2',
    itemCode: 'SKU-1002',
    name: '65W GaN Fast USB-C Charger',
    category: 'Electronics & Accessories',
    price: 1499,
    discountPrice: 1899,
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&q=80&w=600',
    isVeg: true,
    description: 'Compact dual-port GaN wall adapter compatible with laptops, tablets, and smartphones.',
    isBestSeller: true,
    isDailySpecial: false,
    isAvailable: true,
    addons: [],
    variants: []
  },
  {
    id: '4',
    itemCode: 'SKU-2001',
    name: 'Cold-Pressed Virgin Olive Oil 1L',
    category: 'Grocery & Pantry',
    price: 899,
    discountPrice: 1050,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=600',
    isVeg: true,
    description: 'First cold-pressed extra virgin olive oil in UV-protected glass bottle.',
    isBestSeller: true,
    isDailySpecial: false,
    isAvailable: true,
    addons: [],
    variants: []
  },
  {
    id: '7',
    itemCode: 'SKU-3001',
    name: 'Insulated Stainless Steel Flask 1L',
    category: 'Home & Kitchen',
    price: 799,
    discountPrice: 999,
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=600',
    isVeg: true,
    description: 'Double-wall vacuum insulated bottle keeping beverages hot or cold for 24 hours.',
    isBestSeller: true,
    isDailySpecial: false,
    isAvailable: true,
    addons: [{ name: 'Gift Box Packaging', price: 79 }],
    variants: []
  }
];

const initialTables: Table[] = [];

const initialIngredients: Ingredient[] = [
  { id: '1', name: 'Wireless Bluetooth Earbuds Pro', stock: 42, minStock: 10, unit: 'pcs', costPerUnit: 1350, supplier: 'Apex Tech Distributors' },
  { id: '2', name: '65W GaN Fast USB-C Charger', stock: 8, minStock: 12, unit: 'pcs', costPerUnit: 950, supplier: 'Apex Tech Distributors' },
  { id: '3', name: 'Braided USB-C to USB-C Cable', stock: 120, minStock: 25, unit: 'pcs', costPerUnit: 180, supplier: 'Apex Tech Distributors' },
  { id: '4', name: 'Cold-Pressed Virgin Olive Oil 1L', stock: 34, minStock: 10, unit: 'bottles', costPerUnit: 620, supplier: 'GreenLeaf FMCG Wholesale' }
];
const initialRecipes: Recipe[] = [];

const initialExpenses: Expense[] = [
  { id: 'e1', category: 'Rent', amount: 35000, date: '2026-06-25', description: 'Monthly Flagship Store Lease & Electricity', vendor: 'Property Owners' },
  { id: 'e2', category: 'Other', amount: 2400, date: '2026-06-26', description: '80mm Thermal Paper Rolls & Barcode Labels', vendor: 'Metro Supplies' }
];

const initialEmployees: Employee[] = [
  { id: 'emp1', name: 'Rohan Sharma', role: 'Admin', phone: '+91 98765 43210', email: 'admin@storefront.local', salary: 65000, attendance: 'Present' },
  { id: 'emp2', name: 'Priya Patel', role: 'Manager', phone: '+91 98223 11445', email: 'priya@storefront.local', salary: 45000, attendance: 'Present' },
  { id: 'emp3', name: 'Amit Kumar', role: 'Cashier', phone: '+91 88764 22319', email: 'amit@storefront.local', salary: 28000, attendance: 'Present' },
  { id: 'emp4', name: 'Vikram Verma', role: 'Kitchen', phone: '+91 77651 88990', email: 'vikram@storefront.local', salary: 32000, attendance: 'Present' }
];

const initialAttendanceRecords: AttendanceRecord[] = [
  { id: 101, userId: 1, userName: 'Rohan Sharma', role: 'Admin', date: '2026-08-05', checkInTime: '09:30 AM', checkOutTime: '06:30 PM', shift: 'Morning', status: 'Present', notes: 'Store opening shift', wageCost: 1200 },
  { id: 102, userId: 2, userName: 'Priya Patel', role: 'Manager', date: '2026-08-05', checkInTime: '09:45 AM', checkOutTime: '06:45 PM', shift: 'Morning', status: 'Present', notes: 'Floor & inventory supervision', wageCost: 1500 },
  { id: 103, userId: 3, userName: 'Amit Kumar', role: 'Cashier', date: '2026-08-05', checkInTime: '10:00 AM', checkOutTime: '', shift: 'Morning', status: 'Present', notes: 'POS Counter Duty', wageCost: 900 }
];

const initialReservations: TableReservation[] = [];

const initialReviews: Review[] = [
  { id: 'rev1', name: 'Ananya Roy', rating: 5, comment: 'Great product quality and super fast checkout. My order was packed neatly for pickup within 20 minutes!', date: '2026-06-27' },
  { id: 'rev2', name: 'Kabir Malhotra', rating: 4, comment: 'Excellent prompt customer service and transparent GST billing. Will definitely shop again.', date: '2026-06-26' }
];

const initialCoupons: Coupon[] = [
  { code: 'FIRST10', discountType: 'percentage', value: 10, minOrderValue: 0, description: '10% First-Time Shopper Welcome Discount (Auto Applied)' },
  { code: 'STORE10', discountType: 'percentage', value: 10, minOrderValue: 300, description: 'Get 10% off on retail store orders above ₹300' },
  { code: 'FLAT100', discountType: 'flat', value: 100, minOrderValue: 800, description: 'Get flat ₹100 discount on store orders above ₹800' }
];

const initialOrders: Order[] = [
  {
    id: 'SF-1001',
    items: [
      { id: 'ci1', menuItem: initialMenuItems[0], quantity: 1, selectedVariant: initialMenuItems[0].variants[0], selectedAddons: [] }
    ],
    customerName: 'Ananya Verma',
    customerPhone: '+91 98112 34567',
    customerEmail: 'ananya.verma@example.com',
    orderType: 'Dine In',
    status: 'Delivered',
    paymentStatus: 'Paid',
    paymentMode: 'UPI',
    couponCode: 'STORE10',
    couponDiscount: 0,
    gst: 359.82,
    subtotal: 1999,
    total: 2358.82,
    createdAt: '2026-06-28T04:20:00.000Z'
  }
];
const initialSuppliers: Supplier[] = [
  { id: '1', name: 'Apex Tech Distributors', contactPerson: 'Rohan Mehta', category: 'Electronics & Accessories', phone: '+91 98100 44551', email: 'orders@apextech.in', address: 'Nehru Place, New Delhi', gstin: '07AABCA1122K1Z9', rating: '5.0 Star Rated' },
  { id: '2', name: 'GreenLeaf FMCG Wholesale', contactPerson: 'Priya Nair', category: 'Grocery & Personal Care', phone: '+91 98200 77882', email: 'supply@greenleaffmcg.in', address: 'Bhiwandi Logistics Park, Mumbai', gstin: '27AABCG5544M1Z2', rating: '4.8 Star Rated' },
  { id: '3', name: 'Metro Homeware & Apparel Co.', contactPerson: 'Vikram Kapoor', category: 'Home, Kitchen & Apparel', phone: '+91 98111 33445', email: 'b2b@metrohomeware.in', address: 'Okhla Industrial Area, New Delhi', gstin: '07AABCM9988N1Z4', rating: '4.9 Star Rated' }
];

const initialCategories: CategoryItem[] = [
  { id: 1, name: 'Electronics & Accessories', description: 'Audio, chargers, cables, and smart gadgets' },
  { id: 2, name: 'Grocery & Pantry', description: 'Cold-pressed oils, coffee, honey, and daily pantry staples' },
  { id: 3, name: 'Home & Kitchen', description: 'Flasks, glassware, and home essentials' },
  { id: 4, name: 'Personal Care', description: 'Skincare, grooming, and eco-friendly care products' },
  { id: 5, name: 'Stationery & Office', description: 'Notebooks, pens, and desk organizers' },
  { id: 6, name: 'Apparel & Basics', description: 'Everyday cotton essentials and basics' }
];

const RestaurantContext = createContext<RestaurantContextType | undefined>(undefined);

export const RestaurantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeRole, setActiveRole] = useState<'customer' | 'admin'>('admin');
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(initialMenuItems);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [tables, setTables] = useState<Table[]>(initialTables);
  const [ingredients, setIngredients] = useState<Ingredient[]>(initialIngredients);
    const [recipes, setRecipes] = useState<Recipe[]>(initialRecipes);
    const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
    const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(initialAttendanceRecords);
  const [reservations, setReservations] = useState<TableReservation[]>(initialReservations);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [coupons, setCoupons] = useState<Coupon[]>(initialCoupons);

  const addCoupon = (coupon: Coupon) => {
    setCoupons(prev => {
      const normalized = coupon.code.trim().toUpperCase();
      return [...prev.filter(c => c.code !== normalized), { ...coupon, code: normalized }];
    });
  };

  const deleteCoupon = (code: string) => {
    setCoupons(prev => prev.filter(c => c.code !== code));
  };
  const [gstRate, setGstRate] = useState<number>(5); // 5% standard restaurant tax in India
  
  // Cart state
  const [cart, setCart] = useState<OrderItem[]>([]);

  // UI States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  
  // Client authenticated user state
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; phone: string; address: string; isLoggedIn: boolean } | null>(null);
  const [accessProfile, setAccessProfile] = useState<AccessProfile>({
    roleId: 1,
    roleName: 'App Admin',
    roleTier: 'app_admin',
    restaurantId: null,
    branchId: null,
    allowedBranchIds: [],
    permissions: DEFAULT_PERMISSIONS_BY_TIER.app_admin,
  });
  const [stores, setStores] = useState<RestaurantStoreItem[]>([]);
  const [outlets, setOutlets] = useState<BranchItem[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<number | null>(null);
  const [selectedOutletId, setSelectedOutletId] = useState<number | null>(null);

  const hydrateScopeFromStorageOrToken = (token?: string | null) => {
    if (typeof window === 'undefined') return;
    let parsed: Partial<AccessProfile> | null = null;
    try {
      const raw = localStorage.getItem('storefront_access_profile');
      if (raw) parsed = JSON.parse(raw);
    } catch {
      // ignore
    }
    const jwtDecoded = decodeJwtAccessProfile(token || getAuthToken());
    const merged = { ...(parsed || {}), ...(jwtDecoded || {}) };
    if (merged.roleTier || merged.roleId || merged.roleName) {
      const roleTier = merged.roleTier || normalizeRoleTier(merged.roleId, merged.roleName);
      const nextProfile: AccessProfile = {
        roleId: merged.roleId ?? (roleTier === 'app_admin' ? 1 : roleTier === 'store_admin' ? 2 : 3),
        roleName: merged.roleName || (roleTier === 'app_admin' ? 'App Admin' : roleTier === 'store_admin' ? 'Store Admin' : 'Cashier'),
        roleTier,
        restaurantId: merged.restaurantId ?? null,
        branchId: merged.branchId ?? null,
        allowedBranchIds: Array.isArray(merged.allowedBranchIds) ? merged.allowedBranchIds : [],
        permissions: Array.isArray(merged.permissions) && merged.permissions.length > 0
          ? merged.permissions
          : DEFAULT_PERMISSIONS_BY_TIER[roleTier],
      };
      setAccessProfile(nextProfile);
      if (roleTier !== 'app_admin') {
        setSelectedStoreId(nextProfile.restaurantId ?? null);
        setSelectedOutletId(nextProfile.branchId ?? nextProfile.allowedBranchIds[0] ?? null);
      }
    }
  };

  const refreshScopeData = async () => {
    const token = getAuthToken();
    if (!token) return;
    const [restList, branchList] = await Promise.all([
      apiClient.fetchRestaurants(),
      apiClient.fetchBranches(),
    ]);
    if (restList) setStores(restList);
    if (branchList) {
      setOutlets(branchList);
      if (accessProfile.roleTier !== 'app_admin' && branchList.length > 0 && !selectedOutletId) {
        setSelectedOutletId(branchList[0].id);
      }
    }
  };

  // Helper to merge categories from initial, API, and menu items
  const mergeCategories = (existing: CategoryItem[], apiCats?: CategoryItem[] | null, items?: MenuItem[]) => {
    const map = new Map<string, CategoryItem>();
    existing.forEach(c => map.set(c.name.toLowerCase(), c));
    if (apiCats) {
      apiCats.forEach(c => {
        if (c.name && !map.has(c.name.toLowerCase())) {
          map.set(c.name.toLowerCase(), c);
        }
      });
    }
    if (items) {
      items.forEach(i => {
        if (i.category && !map.has(i.category.toLowerCase())) {
          map.set(i.category.toLowerCase(), { id: `cat-${map.size + 1}`, name: i.category });
        }
      });
    }
    return Array.from(map.values());
  };

  // Load database from localStorage & sync live API on mount
  useEffect(() => {
    const loadData = async () => {
      // 1. First load from localStorage for instant offline/initial rendering
      const storedCategories = localStorage.getItem('bhojan_categories');
      const storedMenu = localStorage.getItem('bhojan_menu');
      const storedOrders = localStorage.getItem('bhojan_orders');
      const storedTables = localStorage.getItem('bhojan_tables');
      const storedIngredients = localStorage.getItem('bhojan_ingredients');
     const storedRecipes = localStorage.getItem('bhojan_recipes');
      const storedSuppliers = localStorage.getItem('bhojan_suppliers');
      const storedExpenses = localStorage.getItem('bhojan_expenses');
      const storedEmployees = localStorage.getItem('bhojan_employees');
            const storedAttendance = localStorage.getItem('bhojan_attendance');

      const storedReservations = localStorage.getItem('bhojan_reservations');
      const storedUser = localStorage.getItem('bhojan_user');
      const storedReviews = localStorage.getItem('bhojan_reviews');
      
      let currentCategories = initialCategories;
      if (storedCategories) {
        try {
          currentCategories = JSON.parse(storedCategories);
          setCategories(currentCategories);
        } catch {
          // ignore
        }
      }
      
      let loadedMenuItems = initialMenuItems;
      if (storedMenu) {
        try {
          loadedMenuItems = JSON.parse(storedMenu);
          setMenuItems(loadedMenuItems);
        } catch {
          // ignore
        }
      }
      if (storedOrders) setOrders(JSON.parse(storedOrders));
      if (storedTables) setTables(JSON.parse(storedTables));
      if (storedIngredients) setIngredients(JSON.parse(storedIngredients));
      if (storedRecipes) setRecipes(JSON.parse(storedRecipes));
       if (storedSuppliers) setSuppliers(JSON.parse(storedSuppliers));
      if (storedExpenses) setExpenses(JSON.parse(storedExpenses));
      if (storedEmployees) setEmployees(JSON.parse(storedEmployees));
       if (storedAttendance) setAttendanceRecords(JSON.parse(storedAttendance));
      if (storedReservations) setReservations(JSON.parse(storedReservations));
      if (storedReviews) setReviews(JSON.parse(storedReviews));
      if (storedUser) setCurrentUser(JSON.parse(storedUser));
      
      // Synchronize and ensure auth token is present in localStorage and cookies
      const activeTok = getAuthToken();
      hydrateScopeFromStorageOrToken(activeTok);
      if (activeTok) {
        await refreshScopeData();
      }

      // 2. Fetch live data from backend
      try {
        const [apiCats, apiMenu, apiOrders, apiTables, apiRes, apiIng, apiRec, apiSup, apiExp, apiEmp, apiRev, apiAtt] = await Promise.allSettled([
          apiClient.fetchCategories(),
          apiClient.fetchMenuItems(),
          apiClient.fetchOrders(),
          apiClient.fetchTables(),
          apiClient.fetchReservations(),
          apiClient.fetchIngredients(),
          apiClient.fetchRecipes(),
           apiClient.fetchSuppliers(),
          apiClient.fetchExpenses(),
          apiClient.fetchEmployees(),
          apiClient.fetchReviews(),
         apiClient.fetchAttendanceList()

        ]);

        const fetchedCats = apiCats.status === 'fulfilled' ? apiCats.value : null;
        const fetchedMenu = apiMenu.status === 'fulfilled' ? apiMenu.value : null;

        if (fetchedMenu && fetchedMenu.length > 0) {
          setMenuItems(fetchedMenu);
          localStorage.setItem('bhojan_menu', JSON.stringify(fetchedMenu));
          loadedMenuItems = fetchedMenu;
        }

        const mergedCats = mergeCategories(currentCategories, fetchedCats, loadedMenuItems);
        setCategories(mergedCats);
        localStorage.setItem('bhojan_categories', JSON.stringify(mergedCats));

        if (apiOrders.status === 'fulfilled' && apiOrders.value && apiOrders.value.length > 0) {
          setOrders(apiOrders.value);
          localStorage.setItem('bhojan_orders', JSON.stringify(apiOrders.value));
        }
        if (apiTables.status === 'fulfilled' && apiTables.value && apiTables.value.length > 0) {
          setTables(apiTables.value);
          localStorage.setItem('bhojan_tables', JSON.stringify(apiTables.value));
        }
        if (apiRes.status === 'fulfilled' && apiRes.value && apiRes.value.length > 0) {
          setReservations(apiRes.value);
          localStorage.setItem('bhojan_reservations', JSON.stringify(apiRes.value));
        }
        if (apiIng.status === 'fulfilled' && apiIng.value && apiIng.value.length > 0) {
          setIngredients(apiIng.value);
          localStorage.setItem('bhojan_ingredients', JSON.stringify(apiIng.value));
        }
         if (apiRec.status === 'fulfilled' && apiRec.value && apiRec.value.length > 0) {
          setRecipes(apiRec.value);
          localStorage.setItem('bhojan_recipes', JSON.stringify(apiRec.value));
        }
         if (apiSup.status === 'fulfilled' && apiSup.value && apiSup.value.length > 0) {
          setSuppliers(apiSup.value);
          localStorage.setItem('bhojan_suppliers', JSON.stringify(apiSup.value));
        }
        // if (apiExp.status === 'fulfilled' && apiExp.value && apiExp.value.length > 0) {
        //   setExpenses(apiExp.value);
        //   localStorage.setItem('bhojan_expenses', JSON.stringify(apiExp.value));
        // }
        if (
  apiExp.status === 'fulfilled' &&
  apiExp.value &&
  apiExp.value.length > 0
) {
  const mappedExpenses: Expense[] = apiExp.value.map(exp => ({
    id: String(exp.id),
    category: 'Other',
    amount: exp.amount,
    date: exp.expenseDate
      ? exp.expenseDate.split('T')[0]
      : '',
    description: exp.description,
    vendor: exp.paymentMethod
  }));

  setExpenses(mappedExpenses);
  localStorage.setItem(
    'bhojan_expenses',
    JSON.stringify(mappedExpenses)
  );
}
        if (apiEmp.status === 'fulfilled' && apiEmp.value && apiEmp.value.length > 0) {
          setEmployees(apiEmp.value);
          localStorage.setItem('bhojan_employees', JSON.stringify(apiEmp.value));
        }
        if (apiAtt.status === 'fulfilled' && apiAtt.value && apiAtt.value.length > 0) {
          setAttendanceRecords(apiAtt.value);
          localStorage.setItem('bhojan_attendance', JSON.stringify(apiAtt.value));
        }
        if (apiRev.status === 'fulfilled' && apiRev.value && apiRev.value.length > 0) {
          setReviews(apiRev.value);
          localStorage.setItem('bhojan_reviews', JSON.stringify(apiRev.value));
        }
      } catch (e) {
        console.warn('Backend API connection warning, operating with stored/fallback state:', e);
      }
    };

    if (typeof window !== 'undefined') {
      loadData();
    }
  }, []);

  const addCategory = async (cat: { name: string; description?: string }) => {
    const trimmed = cat.name.trim();
    if (!trimmed) return;
    const catTimestamp = String(new Date().getTime());
    const newCat: CategoryItem = {
      id: `cat-${catTimestamp}`,
      name: trimmed,
      description: cat.description || ''
    };
    setCategories(prev => {
      if (prev.some(c => c.name.toLowerCase() === trimmed.toLowerCase())) return prev;
      const updated = [...prev, newCat];
      saveToStorage('bhojan_categories', updated);
      return updated;
    });

    // Try posting to database backend API
    const apiRes = await apiClient.createCategory({ name: trimmed, description: cat.description });
    if (apiRes) {
      const freshCats = await apiClient.fetchCategories();
      if (freshCats && freshCats.length > 0) {
        setCategories(prev => {
          const merged = mergeCategories(prev, freshCats, menuItems);
          saveToStorage('bhojan_categories', merged);
          return merged;
        });
      }
    }
  };

  const updateCategory = async (
  id: string | number,
  cat: { name: string; description?: string }
) => {
  const trimmed = cat.name.trim();
  if (!trimmed) return;

  let oldName = '';

  setCategories(prev => {
    const existing = prev.find(c => c.id === id);

    if (existing) {
      oldName = existing.name;
    }

    const updated = prev.map(c =>
      c.id === id
        ? {
            ...c,
            name: trimmed,
            description: cat.description || ''
          }
        : c
    );

    saveToStorage('bhojan_categories', updated);
    return updated;
  });

  // Update menu items if category name changed
  if (oldName && oldName.toLowerCase() !== trimmed.toLowerCase()) {
    setMenuItems(prev => {
      const updated = prev.map(item =>
        item.category.toLowerCase() === oldName.toLowerCase()
          ? { ...item, category: trimmed }
          : item
      );

      saveToStorage('bhojan_menu', updated);
      return updated;
    });
  }

  // Backend does not support description
  await apiClient.updateCategory(id, {
    name: trimmed
  });
};  // <-- THIS WAS MISSING


const deleteCategory = async (id: string | number) => {
  setCategories(prev => {
    const updated = prev.filter(c => c.id !== id);
    saveToStorage('bhojan_categories', updated);
    return updated;
  });

  await apiClient.deleteCategoryApi(id);
};


// Save to localStorage whenever state changes
const saveToStorage = (key: string, data: any) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
  }
};

  // State Mutators
  const updateMenuItemStatus = (id: string, isAvailable: boolean) => {
    setMenuItems(prev => {
      const updated = prev.map(item => item.id === id ? { ...item, isAvailable } : item);
      saveToStorage('bhojan_menu', updated);
      return updated;
    });
    apiClient.updateMenuItemAvailability(id);
  };

  const addMenuItem = async (item: Omit<MenuItem, 'id'>) => {
    const tempId = `m${Date.now()}`;
    const tempItem: MenuItem = { ...item, id: tempId };
    setMenuItems(prev => {
      const updated = [...prev, tempItem];
      saveToStorage('bhojan_menu', updated);
      return updated;
    });

    const res = await apiClient.createMenuItem(item);
    if (res) {
      const serverId = res.id ? String(res.id) : tempId;
      const createdItem: MenuItem = {
        ...tempItem,
        id: serverId,
        name: res.itemName || res.name || tempItem.name,
        price: res.price || tempItem.price
      };
      setMenuItems(prev => {
        const updated = prev.map(m => m.id === tempId ? createdItem : m);
        saveToStorage('bhojan_menu', updated);
        return updated;
      });
    }
  };

  // const updateMenuItem = async (item: MenuItem) => {
  //   setMenuItems(prev => {
  //     const updated = prev.map(m => m.id === item.id ? item : m);
  //     saveToStorage('bhojan_menu', updated);
  //     return updated;
  //   });
  //   await apiClient.updateMenuItem(item);
const updateMenuItem = async (item: MenuItem) => {
  try {
    console.log("IMAGE BEFORE UPDATE:", item.image);

    const result = await apiClient.updateMenuItem(item);

    console.log("UPDATE API RESULT:", result);

    if (!result?.success) {
      console.error("Failed to update menu item");
      return;
    }

    const freshItems = await apiClient.fetchMenuItems();

    console.log(
      "FRESH IMAGE:",
      freshItems?.find(x => x.id === item.id)?.image
    );

    if (freshItems) {
      setMenuItems(freshItems);
      saveToStorage("bhojan_menu", freshItems);
    }

  } catch (error) {
    console.error("Update menu item error:", error);
  }
};

  const deleteMenuItem = async (id: string) => {
    setMenuItems(prev => {
      const updated = prev.filter(m => m.id !== id);
      saveToStorage('bhojan_menu', updated);
      return updated;
    });
    await apiClient.deleteMenuItemApi(id);
  };

  // Recipe-inventory deduction simulation when order status changes to "Preparing" or order is created
  const deductInventoryForOrder = (orderItems: OrderItem[]) => {
    setIngredients(prevIngs => {
      const updated = prevIngs.map(ing => {
        let deductQty = 0;
        orderItems.forEach(item => {
          const name = item.menuItem.name.toLowerCase();
          const qty = item.quantity;
          
          if (name.includes('paneer') && ing.name.includes('Paneer')) {
            deductQty += 0.15 * qty; // 150g per Paneer order
          }
          if (name.includes('butter') && ing.name.includes('Butter')) {
            deductQty += 0.05 * qty; // 50g butter per order
          }
          if (name.includes('naan') && ing.name.includes('Maida')) {
            deductQty += 0.12 * qty; // 120g maida per naan
          }
          if (name.includes('roti') && ing.name.includes('Maida')) {
            deductQty += 0.08 * qty; // 80g
          }
          if (name.includes('chicken') && ing.name.includes('Chicken')) {
            deductQty += 0.2 * qty; // 200g chicken
          }
          if (name.includes('dal') && ing.name.includes('Cream')) {
            deductQty += 0.03 * qty; // 30ml cream
          }
          if (name.includes('lassi') && ing.name.includes('Cream')) {
            deductQty += 0.1 * qty; // cream/milk deduction
          }
        });
        
        if (deductQty > 0) {
          return { ...ing, stock: Math.max(0, parseFloat((ing.stock - deductQty).toFixed(2))) };
        }
        return ing;
      });
      saveToStorage('bhojan_ingredients', updated);
      return updated;
    });
    
  };

  const addOrder = (orderData: Omit<Order, 'id' | 'createdAt'>) => {
    const nextIdNum = orders.length > 0 
      ? Math.max(...orders.map(o => parseInt(o.id.split('-')[1]) || 9812)) + 1 
      : 9815;
    const newOrder: Order = {
      ...orderData,
      id: `ORD-${nextIdNum}`,
      createdAt: new Date().toISOString()
    };

    setOrders(prev => {
      const updated = [newOrder, ...prev];
      saveToStorage('bhojan_orders', updated);
      return updated;
    });

    // Sync order creation to live API
    apiClient.createOrder(orderData);

    // Deduct inventory ingredients on placement
    deductInventoryForOrder(orderData.items);

    return newOrder;
  };

  const updateOrderStatus = (id: string, status: OrderStatus) => {
    setOrders(prev => {
      const updated = prev.map(o => o.id === id ? { ...o, status } : o);
      saveToStorage('bhojan_orders', updated);
      return updated;
    });
    apiClient.updateOrderStatus(id, status);
  };

  const updatePaymentStatus = (id: string, paymentStatus: PaymentStatus) => {
    setOrders(prev => {
      const updated = prev.map(o => o.id === id ? { ...o, paymentStatus } : o);
      saveToStorage('bhojan_orders', updated);
      return updated;
    });
  };

  const addTable = async (tableData: Omit<Table, 'id' | 'status'> & { status?: Table['status'] }) => {
    const tempId = `t_${Date.now()}`;
    const newTable: Table = {
      ...tableData,
      id: tempId,
      status: tableData.status || 'Available'
    };
    
    setTables(prev => {
      const updated = [...prev, newTable];
      saveToStorage('bhojan_tables', updated);
      return updated;
    });

    const apiCreated = await apiClient.createTable(tableData);
    if (apiCreated) {
      setTables(prev => {
        const updated = prev.map(t => t.id === tempId ? { ...apiCreated, reservedByName: tableData.reservedByName } : t);
        saveToStorage('bhojan_tables', updated);
        return updated;
      });
    }
  };
  const updateTable = async (updatedTable: Table) => {
    setTables(prev => {
      const updated = prev.map(t => t.id === updatedTable.id ? updatedTable : t);
      saveToStorage('bhojan_tables', updated);
      return updated;
    });

    await apiClient.updateTable(updatedTable.id, {
      number: updatedTable.number,
      capacity: updatedTable.capacity,
      floor: updatedTable.floor,
        floorId: updatedTable.floorId,
      status: updatedTable.status
    });
  };

  const deleteTable = async (id: string) => {
    setTables(prev => {
      const updated = prev.filter(t => t.id !== id);
      saveToStorage('bhojan_tables', updated);
      return updated;
    });

    await apiClient.deleteTable(id);
  };
  const updateTableStatus = (id: string, status: Table['status'], name?: string, time?: string) => {
    setTables(prev => {
      const updated = prev.map(t => 
        t.id === id 
          ? { 
              ...t, 
              status, 
              reservedByName: name || (status === 'Available' ? undefined : t.reservedByName),
              reservedTime: time || (status === 'Available' ? undefined : t.reservedTime)
            } 
          : t
      );
      saveToStorage('bhojan_tables', updated);
      return updated;
    });
    apiClient.updateTableStatus(id, status);
  };

  const addReservation = (resData: Omit<TableReservation, 'id' | 'status'>) => {
    setReservations(prev => {
      const newRes: TableReservation = {
        ...resData,
        id: `res${prev.length + 1}`,
        status: 'Confirmed'
      };
      const updated = [newRes, ...prev];
      saveToStorage('bhojan_reservations', updated);
      
      // Auto-update table status to Reserved
      const matchingTable = tables.find(t => t.number === resData.tableNumber);
      if (matchingTable) {
        updateTableStatus(matchingTable.id, 'Reserved', resData.customerName, resData.time);
      }

      return updated;
    });
    apiClient.createReservation(resData);
  };

  const updateReservationStatus = (id: string, status: TableReservation['status']) => {
    setReservations(prev => {
      const updated = prev.map(r => r.id === id ? { ...r, status } : r);
      saveToStorage('bhojan_reservations', updated);
      
      // If completed or cancelled, free up the table
      const res = prev.find(r => r.id === id);
      if (res && (status === 'Completed' || status === 'Cancelled')) {
        const table = tables.find(t => t.number === res.tableNumber);
        if (table) {
          updateTableStatus(table.id, 'Available');
        }
      }
      return updated;
    });
  };

  const updateIngredientStock = (id: string, stock: number) => {
    const existing = ingredients.find(ing => ing.id === id);
    setIngredients(prev => {
      const updated = prev.map(ing => ing.id === id ? { ...ing, stock } : ing);
      saveToStorage('bhojan_ingredients', updated);
      return updated;
    });
    apiClient.updateIngredient(id, {
      name: existing?.name || 'Retail Product',
      unit: existing?.unit || 'pcs',
      minStock: existing?.minStock ?? 5,
      costPerUnit: existing?.costPerUnit ?? 0,
      stock,
    });
  };

  const addIngredient = (ing: Omit<Ingredient, 'id'>) => {
    setIngredients(prev => {
      const newItem = { ...ing, id: `i${prev.length + 1}` };
      const updated = [...prev, newItem];
      saveToStorage('bhojan_ingredients', updated);
      return updated;
    });
    apiClient.createIngredient(ing);
  };
    const updateIngredient = async (updatedIng: Ingredient) => {
    setIngredients(prev => {
      const updated = prev.map(ing => ing.id === updatedIng.id ? updatedIng : ing);
      saveToStorage('bhojan_ingredients', updated);
      return updated;
    });
    await apiClient.updateIngredient(updatedIng.id, updatedIng);
  };

  const deleteIngredient = async (id: string) => {
    setIngredients(prev => {
      const updated = prev.filter(ing => ing.id !== id);
      saveToStorage('bhojan_ingredients', updated);
      return updated;
    });
    await apiClient.deleteIngredient(id);
  };
const addRecipe = async (recipe: Omit<Recipe, 'id'>) => {
    const created = await apiClient.createRecipe(recipe);
    const newRecipe: Recipe = created || {
      ...recipe,
      id: `r_${Date.now()}`
    };
    setRecipes(prev => {
      const updated = [newRecipe, ...prev];
      saveToStorage('bhojan_recipes', updated);
      return updated;
    });
  };
   const updateRecipe = async (updatedRecipe: Recipe) => {
    setRecipes(prev => {
      const updated = prev.map(r => r.id === updatedRecipe.id ? updatedRecipe : r);
      saveToStorage('bhojan_recipes', updated);
      return updated;
    });
    await apiClient.updateRecipe(updatedRecipe.id, updatedRecipe);
  };

  const deleteRecipe = async (id: string) => {
    setRecipes(prev => {
      const updated = prev.filter(r => r.id !== id);
      saveToStorage('bhojan_recipes', updated);
      return updated;
    });
    await apiClient.deleteRecipe(id);
  };
 const addSupplier = async (sup: Omit<Supplier, 'id'>) => {
    const tempId = `sup_${Date.now()}`;
    const newSupObj: Supplier = {
      ...sup,
      id: tempId
    };
    setSuppliers(prev => {
      const updated = [newSupObj, ...prev];
      saveToStorage('bhojan_suppliers', updated);
      return updated;
    });

    const created = await apiClient.createSupplier(sup);
    if (created && created.id) {
      setSuppliers(prev => {
        const updated = prev.map(s => s.id === tempId ? created : s);
        saveToStorage('bhojan_suppliers', updated);
        return updated;
      });
    }
  };
  const updateSupplier = async (sup: Supplier) => {
    setSuppliers(prev => {
      const updated = prev.map(s => s.id === sup.id ? sup : s);
      saveToStorage('bhojan_suppliers', updated);
      return updated;
    });

    await apiClient.updateSupplier(sup.id, sup);
  };
 const deleteSupplier = async (id: string | number) => {
    setSuppliers(prev => {
      const updated = prev.filter(s => String(s.id) !== String(id));
      saveToStorage('bhojan_suppliers', updated);
      return updated;
    });

    await apiClient.deleteSupplier(id);
  };
  // const addExpense = (exp: Omit<Expense, 'id'>) => {
  //   setExpenses(prev => {
  //     const newItem = { ...exp, id: `e${prev.length + 1}` };
  //     const updated = [newItem, ...prev];
  //     saveToStorage('bhojan_expenses', updated);
  //     return updated;
  //   });
  //   apiClient.createExpense(exp);
  // };
  const addExpense = (exp: Omit<Expense, 'id'>) => {
  setExpenses(prev => {
    const newItem: Expense = {
      ...exp,
      id: `e${prev.length + 1}`
    };

    const updated = [newItem, ...prev];

    saveToStorage('bhojan_expenses', updated);

    return updated;
  });

  apiClient.createExpense({
    expenseCategoryId: 0,
    expenseDate: exp.date,
    amount: exp.amount,
    paymentMethod: 'Cash',
    description: exp.description
  });
};


  const updateEmployeeAttendance = (id: string, attendance: Employee['attendance']) => {
    setEmployees(prev => {
      const updated = prev.map(emp => String(emp.id) === String(id) ? { ...emp, attendance } : emp);
      saveToStorage('bhojan_employees', updated);
      return updated;
    });
  };
   const fetchAttendanceRecords = async () => {
    const list = await apiClient.fetchAttendanceList();
    if (list && list.length > 0) {
      setAttendanceRecords(list as AttendanceRecord[]);
      saveToStorage('bhojan_attendance', list);
    }
  };
   const checkInStaff = async (userId: string | number, shift = 'Morning', notes?: string) => {
    const targetEmp = employees.find(e => String(e.id) === String(userId));
    const empName = targetEmp ? targetEmp.name : 'Staff Member';
    const result = await apiClient.checkInAttendance({ userId, shift, notes });
    const now = new Date();
    const newRecord: AttendanceRecord = {
      id: result?.id || Date.now(),
      userId,
      userName: result?.userName || empName,
      role: targetEmp?.role || 'Staff',
      date: result?.date || now.toISOString().split('T')[0],
      checkInTime: result?.checkInTime || now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      shift: result?.shift || shift,
      status: 'Present',
      notes: notes || result?.notes || 'Normal shift check-in',
      wageCost: targetEmp ? Math.round(targetEmp.salary / 30) : 800
    };
     setAttendanceRecords(prev => {
      const filtered = prev.filter(a => !(String(a.userId) === String(userId) && a.date === newRecord.date));
      const updated = [newRecord, ...filtered];
      saveToStorage('bhojan_attendance', updated);
      return updated;
    });

    updateEmployeeAttendance(String(userId), 'Present');
    return newRecord;
  };
 const checkOutStaff = async (userId: string | number, attendanceId?: string | number, notes?: string) => {
    const result = await apiClient.checkOutAttendance({ userId, attendanceId, notes });
    const now = new Date();
    const nowTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    let updatedRecord: AttendanceRecord | null = null;
    setAttendanceRecords(prev => {
      const updated = prev.map(rec => {
        if ((attendanceId && String(rec.id) === String(attendanceId)) || (String(rec.userId) === String(userId) && (!rec.checkOutTime || rec.checkOutTime === ''))) {
          const recUpdated: AttendanceRecord = {
            ...rec,
            checkOutTime: result?.checkOutTime || nowTime,
            status: 'Completed',
            notes: notes || result?.notes || rec.notes || 'Completed shift check-out'
          };
          updatedRecord = recUpdated;
          return recUpdated;
        }
          return rec;
      });
      saveToStorage('bhojan_attendance', updated);
      return updated;
    });
    return updatedRecord || result;
  };

  const updateAttendanceRecord = async (id: string | number, updates: Partial<AttendanceRecord>) => {
    setAttendanceRecords(prev => {
      const updated = prev.map(rec => String(rec.id) === String(id) ? { ...rec, ...updates } : rec);
      saveToStorage('bhojan_attendance', updated);
      return updated;
    });
    await apiClient.updateAttendance(id, updates);
    return true;
  };
   const deleteAttendanceRecord = async (id: string | number) => {
    setAttendanceRecords(prev => {
      const updated = prev.filter(rec => String(rec.id) !== String(id));
      saveToStorage('bhojan_attendance', updated);
      return updated;
    });
    await apiClient.deleteAttendance(id);
    return true;
  };

  const addEmployee = async (emp: Omit<Employee, 'id'> & { password?: string }) => {
    const tempId = `emp_${Date.now()}`;
    const newEmpObj: Employee = {
      ...emp,
      id: tempId,
      isActive: emp.isActive !== undefined ? emp.isActive : true
    };
     setEmployees(prev => {
      const updated = [...prev, newEmpObj];
      saveToStorage('bhojan_employees', updated);
      return updated;
    });
    
    const created = await apiClient.createUser(emp);
    if (created && created.id) {
      setEmployees(prev => {
        const updated = prev.map(e => e.id === tempId ? created : e);
        saveToStorage('bhojan_employees', updated);
        return updated;
      });
    }
  };
  const updateEmployee = async (emp: Employee) => {
    setEmployees(prev => {
      const updated = prev.map(e => String(e.id) === String(emp.id) ? emp : e);
      saveToStorage('bhojan_employees', updated);
      return updated;
    });

    await apiClient.updateUser(emp.id, emp);
  };

  const deleteEmployee = async (id: string | number) => {
    setEmployees(prev => {
      const updated = prev.filter(e => String(e.id) !== String(id));
      saveToStorage('bhojan_employees', updated);
      return updated;
    });

    await apiClient.deleteUser(id);
  };
 const activateEmployee = async (id: string | number) => {
    setEmployees(prev => {
      const updated = prev.map(e => String(e.id) === String(id) ? { ...e, isActive: true } : e);
      saveToStorage('bhojan_employees', updated);
      return updated;
    });

    await apiClient.activateUser(id);
  };
 const deactivateEmployee = async (id: string | number) => {
    setEmployees(prev => {
      const updated = prev.map(e => String(e.id) === String(id) ? { ...e, isActive: false } : e);
      saveToStorage('bhojan_employees', updated);
      return updated;
    });

    await apiClient.deactivateUser(id);
  };

  const resetEmployeePassword = async (id: string | number, newPassword?: string) => {
    await apiClient.resetUserPassword(id, newPassword);
  };



  // Cart operations implementation
  const addToCart = (item: MenuItem, quantity: number, variant?: MenuItem['variants'][0], addons?: MenuItem['addons']) => {
    setCart(prev => {
      // Form unique cart item id
      const addonsKey = addons ? addons.map(a => a.name).sort().join(',') : '';
      const variantKey = variant ? variant.name : '';
      const cartItemId = `${item.id}-${variantKey}-${addonsKey}`;

      const existingIndex = prev.findIndex(ci => ci.id === cartItemId);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        const newCartItem: OrderItem = {
          id: cartItemId,
          menuItem: item,
          quantity,
          selectedVariant: variant,
          selectedAddons: addons || []
        };
        return [...prev, newCartItem];
      }
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(prev => prev.filter(item => item.id !== cartItemId));
  };

  const updateCartQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart(prev => prev.map(item => item.id === cartItemId ? { ...item, quantity } : item));
  };

  const clearCart = () => setCart([]);

  // Auth Management
  const loginUser = (email: string, phone: string, name: string, token?: string) => {
    const user = { name, email, phone, address: '', isLoggedIn: true };
    setCurrentUser(user);
    saveToStorage('bhojan_user', user);

    const role = email.includes('admin') ? 'admin' : 'customer';
    const authToken = token || generateClientToken(email, role, name);
    setAuthToken(authToken);
    hydrateScopeFromStorageOrToken(authToken);
    refreshScopeData();
  };

  const logoutUser = () => {
    setCurrentUser(null);
    setSelectedStoreId(null);
    setSelectedOutletId(null);
    setStores([]);
    setOutlets([]);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('bhojan_user');
      localStorage.removeItem('storefront_access_profile');
      clearAuthToken();
    }
  };

  const updateProfile = (name: string, phone: string, address: string) => {
    if (currentUser) {
      const updated = { ...currentUser, name, phone, address };
      setCurrentUser(updated);
      saveToStorage('bhojan_user', updated);
    }
  };
  
  const firstTimeDiscountPercent = 10;

  const isFirstTimeCustomer = (emailOrPhone?: string): boolean => {
    const target = (emailOrPhone || currentUser?.phone || currentUser?.email || '').trim().toLowerCase();
    if (!target) return true; // Brand new anonymous guest
    const targetCleanPhone = target.replace(/\D/g, '');
    const hasPriorOrder = orders.some(o => {
      const oPhone = (o.customerPhone || '').trim().toLowerCase();
      const oCleanPhone = oPhone.replace(/\D/g, '');
      const oEmail = (o.customerEmail || '').trim().toLowerCase();
      if (target.includes('@') && oEmail === target) return true;
      if (targetCleanPhone && targetCleanPhone.length >= 8 && oCleanPhone === targetCleanPhone) return true;
      if (oPhone && oPhone === target) return true;
      return false;
    });
    return !hasPriorOrder;
  };


 const fetchReviewsList = async () => {
    try {
      const apiRevs = await apiClient.fetchReviews();
      if (apiRevs && Array.isArray(apiRevs) && apiRevs.length > 0) {
        setReviews(apiRevs);
        saveToStorage('bhojan_reviews', apiRevs);
      }
    } catch (e) {
      console.warn('Could not fetch reviews list from API', e);
    }
  };
   const addReview = async (reviewData: Omit<Review, 'id' | 'date'>) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newId = `rev_${Date.now()}`;
    const newReview: Review = {
      ...reviewData,
      id: newId,
      date: todayStr,
      status: 'Approved'
    };
    setReviews(prev => {
      const updated = [newReview, ...prev];
      saveToStorage('bhojan_reviews', updated);
      return updated;
    });

    await apiClient.createReview({
      rating: reviewData.rating,
      comment: reviewData.comment,
      reviewText: reviewData.comment,
      name: reviewData.name
    });
  };
const updateReview = async (id: string | number, reviewData: Partial<Review>) => {
    setReviews(prev => {
      const updated = prev.map(r => String(r.id) === String(id) ? { ...r, ...reviewData } : r);
      saveToStorage('bhojan_reviews', updated);
      return updated;
    });

    await apiClient.updateReview(id, {
      rating: reviewData.rating,
      comment: reviewData.comment,
      reviewText: reviewData.comment,
      name: reviewData.name,
      status: reviewData.status
    });
  };
   const deleteReview = async (id: string | number) => {
    setReviews(prev => {
      const updated = prev.filter(r => String(r.id) !== String(id));
      saveToStorage('bhojan_reviews', updated);
      return updated;
    });

    await apiClient.deleteReview(id);
  };


  return (
    <RestaurantContext.Provider value={{
      categories,
      addCategory,
      updateCategory,
      deleteCategory,
      menuItems,
      orders,
      tables,
      ingredients,
     recipes,
      expenses,
      employees,
      reservations,
      firstTimeDiscountPercent,
      isFirstTimeCustomer,
      suppliers,
       attendanceRecords,
      reviews,
      coupons,
      addCoupon,
      deleteCoupon,
      currentUser,
      accessProfile,
      stores,
      outlets,
      selectedStoreId,
      setSelectedStoreId,
      selectedOutletId,
      setSelectedOutletId,
      can: (permissionKey: string) => hasAnyPermission(accessProfile, [permissionKey]),
      canVisitRoute: (path: string) => canAccessRoute(accessProfile, path),
      refreshScopeData,
      gstRate,
      setGstRate,
      cart,
      activeRole,
      setActiveRole,
      updateMenuItemStatus,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      addOrder,
      updateOrderStatus,
      updatePaymentStatus,
      addTable,
      updateTable,
      deleteTable,
      updateTableStatus,
      addReservation,
      updateReservationStatus,
      updateIngredientStock,
      addIngredient,
       updateIngredient,
      deleteIngredient,
       addRecipe,
      updateRecipe,
      deleteRecipe,
       addSupplier,
      updateSupplier,
      deleteSupplier,
      addExpense,
      updateEmployeeAttendance,
      checkInStaff,
      checkOutStaff,
      updateAttendanceRecord,
      deleteAttendanceRecord,
      fetchAttendanceRecords,
      addEmployee,
       updateEmployee,
      deleteEmployee,
      activateEmployee,
      deactivateEmployee,
      resetEmployeePassword,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      loginUser,
      logoutUser,
      updateProfile,
      isCartOpen,
      setIsCartOpen,
      isReserveModalOpen,
      setIsReserveModalOpen,
      isAuthModalOpen,
      setIsAuthModalOpen,
      selectedMenuItem,
      setSelectedMenuItem,
      trackingOrderId,
      setTrackingOrderId,
      wishlist,
      setWishlist,
      addReview,
       updateReview,
      deleteReview,
      fetchReviewsList
    }}>
      {children}
    </RestaurantContext.Provider>
  );
};

export const useRestaurant = () => {
  const context = useContext(RestaurantContext);

  if (!context) {
    throw new Error(
      'useRestaurant must be used within a RestaurantProvider'
    );
  }

  return context;
};


// export const useRestaurant = () => {
//   const context = useContext(RestaurantContext);
//   if (!context) throw new Error('useRestaurant must be used within a RestaurantProvider');
//   return context;
// };
