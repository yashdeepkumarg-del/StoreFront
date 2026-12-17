export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description?: string;
  price: number;
  isVeg: boolean;
  isAvailable: boolean;
  imageUrl?: string;
  createdAt: string;
}

export interface MenuItemVariant {
  id: string;
  menuItemId: string;
  name: string;
  additionalPrice: number;
  isAvailable: boolean;
}

export interface MenuItemAddon {
  id: string;
  menuItemId?: string; // Nullable if global
  name: string;
  price: number;
  isAvailable: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  tableNumber?: string;
  orderType: 'Dine In' | 'Take Away' | 'Delivery';
  status: 'Received' | 'Preparing' | 'Ready' | 'Served' | 'Completed' | 'Cancelled';
  paymentStatus: 'Pending' | 'Paid' | 'Refunded';
  paymentMode?: 'Razorpay' | 'Cash' | 'Card' | 'UPI' | 'Cash on Delivery';
  subtotal: number;
  discount: number;
  taxAmount: number;
  total: number;
  couponCode?: string;
  createdBy?: string; // Employee UUID
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  variantId?: string;
  quantity: number;
  price: number; // Snapshot of price at order time
  notes?: string;
}

export interface OrderItemAddon {
  id: string;
  orderItemId: string;
  addonId: string;
  price: number; // Snapshot of addon price
}

export interface ReturnsRefunds {
  id: string;
  orderId: string;
  amount: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdBy?: string; // Employee ID
  createdAt: string;
}

export interface KitchenLog {
  id: string;
  orderItemId: string;
  staffId?: string; // Chef Employee ID
  startedAt: string;
  completedAt?: string;
}

export interface Table {
  id: string;
  tableNumber: string;
  capacity: number;
  floorZone: string; // 'Main Floor', 'Terrace', 'AC Cabin'
  status: 'Available' | 'Occupied' | 'Reserved';
  qrCodeUrl?: string;
}

export interface Reservation {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  tableId?: string;
  reservationDate: string; // YYYY-MM-DD
  reservationTime: string; // HH:MM
  numberOfGuests: number;
  status: 'Confirmed' | 'Cancelled' | 'Seated';
  createdAt: string;
}

export interface Ingredient {
  id: string;
  name: string;
  stock: number;
  minStock: number;
  unit: string; // 'kg', 'ltr', 'pcs'
  costPerUnit: number;
  supplierId?: string;
}

export interface Recipe {
  id: string;
  menuItemId: string;
  variantId?: string;
  ingredientId: string;
  quantityRequired: number;
}

export interface Supplier {
  id: string;
  name: string;
  contactName?: string;
  phone: string;
  email?: string;
  address?: string;
}

export interface Purchase {
  id: string;
  supplierId: string;
  status: 'Ordered' | 'Received' | 'Cancelled';
  totalCost: number;
  createdBy?: string;
  createdAt: string;
  receivedAt?: string;
}

export interface PurchaseItem {
  id: string;
  purchaseId: string;
  ingredientId: string;
  quantity: number;
  costPerUnit: number;
}

export interface StockAdjustment {
  id: string;
  ingredientId: string;
  adjustmentType: 'Addition' | 'Reduction' | 'Wastage' | 'Audit';
  quantity: number;
  reason: string;
  createdBy?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  loyaltyPoints: number;
  createdAt: string;
}

export interface CustomerReview {
  id: string;
  customerId?: string;
  rating: number; // 1-5
  comment: string;
  isApproved: boolean;
  createdAt: string;
}

export interface LoyaltyLog {
  id: string;
  customerId: string;
  orderId?: string;
  pointsDelta: number; // Positive or negative
  reason: string;
  createdAt: string;
}

export interface Role {
  id: string;
  name: string; // 'Admin', 'Chef', 'Waiter', 'Cashier'
  permissions: {
    canBill: boolean;
    canCook: boolean;
    canAdminSettings: boolean;
    [key: string]: boolean;
  };
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  roleId: string;
  salary: number;
  status: 'Active' | 'Inactive' | 'On Leave';
  hiredAt: string;
}

export interface Attendance {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  checkIn: string;
  checkOut?: string;
  status: 'Present' | 'Absent' | 'Late' | 'Half Day';
}

export interface ExpenseCategory {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  categoryId: string;
  amount: number;
  description?: string;
  vendor?: string;
  date: string;
  createdBy?: string;
  createdAt: string;
}

export interface PaymentTrans {
  id: string;
  orderId?: string;
  type: 'Inflow' | 'Outflow';
  paymentMode: string;
  amount: number;
  referenceId?: string;
  createdAt: string;
}

export interface RestaurantSettings {
  id: string;
  name: string;
  tagline?: string;
  logoUrl?: string;
  email?: string;
  phone?: string;
  address?: string;
  gstin?: string;
  gstRate: number;
  currency: string;
}

export interface BusinessHours {
  id: string;
  dayOfWeek: number; // 0 (Sun) - 6 (Sat)
  openingTime?: string; // HH:MM
  closingTime?: string; // HH:MM
  isClosed: boolean;
}
