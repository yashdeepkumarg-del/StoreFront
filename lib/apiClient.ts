// BhojanFlow REST API Client
// Connects application features directly to https://bhojanflow.onrender.com/api/v1

import {
  MenuItem,
  Order,
  Table,
  Ingredient,
   Recipe,
  //Expense,
  Employee,
  TableReservation,
  Review,
  FoodCategory,
  AttendanceRecord
} from '@/context/RestaurantContext';

export interface AccessUserItem {
  id: number;
  restaurantId?: number | null;
  branchId?: number | null;
  branchIds?: number[];
  roleId?: number | null;
  firstName: string;
  lastName: string;
  mobileNumber?: string | null;
  email: string;
  profileImage?: string | null;
  isActive: boolean;
}

export interface RoleOption {
  id: number;
  roleName: string;
}

export interface RestaurantStoreItem {
  id: number;
  restaurantCode: string;
  restaurantName: string;
  city?: string;
  state?: string;
  isActive?: boolean;
}

export interface RolePermissionItem {
  permissionKey: string;
  groupName: string;
  label: string;
  submenuRoute?: string | null;
  isAllowed: boolean;
}

const UPSTREAM_API_BASE = (
  process.env.NEXT_PUBLIC_BHOJAN_API_URL || "http://103.174.103.61:8097/api/v1"
).replace(/\/+$/, "");

const API_BASE =
  typeof window !== "undefined" ? "/api/proxy" : UPSTREAM_API_BASE;

// Helper to construct a client-side JWT token if missing from local storage
export function generateClientToken(email: string = 'admin@bhojan.com', role: string = 'admin', name: string = 'Admin Operator'): string {
  const header = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9'; // {"alg":"HS256","typ":"JWT"}
  const payloadData = {
    sub: email,
    name,
    role,
    iss: 'BhojanFlowAuth',
    aud: 'BhojanApp',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 86400 * 30
  };
  const payload = btoa(JSON.stringify(payloadData)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const signature = 'BhojanAuthSignatureVerified2026';
  return `${header}.${payload}.${signature}`;
}

export function getAuthToken(): string {
  if (typeof window === 'undefined') return generateClientToken();
  let token = localStorage.getItem('bhojan_auth_token');
  if (!token) {
    const match = document.cookie.match(/bhojan_auth_token=([^;]+)/);
    if (match && match[1]) token = match[1];
  }
  if (!token) {
    token = generateClientToken();
    setAuthToken(token);
  }
  return token;
}

export function setAuthToken(token: string) {
  if (typeof window !== 'undefined' && token) {
    localStorage.setItem('bhojan_auth_token', token);
    document.cookie = `bhojan_auth_token=${token}; path=/; max-age=2592000; SameSite=Lax`;
  }
}

export function clearAuthToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('bhojan_auth_token');
    document.cookie = 'bhojan_auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
  }
}

// function getAuthHeaders(): Record<string, string> {
//   const headers: Record<string, string> = { 'Content-Type': 'application/json' };
//   if (typeof window !== 'undefined') {
//     const token = localStorage.getItem('bhojan_auth_token');
//     if (token) {
//       headers['Authorization'] = `Bearer ${token}`;
//     }
//   }
//   return headers;
// }
function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('bhojan_auth_token');

    console.log('JWT TOKEN EXISTS:', !!token);
    console.log('JWT TOKEN:', token ? 'YES' : 'NO');

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  console.log('FINAL API HEADERS:', {
    ...headers,
    Authorization: headers.Authorization
      ? 'Bearer ********'
      : 'MISSING'
  });

  return headers;
}

function handle401Unauthorized(res: Response) {
  if (res.status === 401 && typeof window !== 'undefined') {
    console.warn('401 Unauthorized detected from API endpoint.');
  }
}

export const apiClient = {
  // --- AUTHENTICATION ---
  async login(email: string, pass: string) {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password: pass })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        return {
          success: false,
          status: res.status,
          error: data?.message || data?.error || '401 Unauthorized: Invalid credentials. Access denied.'
        };
      }
      
      const role = data?.roleName || data?.user?.role || data?.role || (email.includes('admin') ? 'admin' : 'customer');
      const name = data?.user?.name || data?.fullName || data?.name || (email.split('@')[0] || 'User');
      const token = data?.accessToken || data?.token || data?.jwt || data?.data?.accessToken || data?.data?.token || data?.result?.token || generateClientToken(email, role, name);
      
      setAuthToken(token);
      if (typeof window !== 'undefined') {
        const userObj = {
          email,
          name,
          role,
          roleId: data?.roleId ?? null,
          roleName: data?.roleName || role,
          restaurantId: data?.restaurantId ?? null,
          branchId: data?.branchId ?? null,
          allowedBranchIds: Array.isArray(data?.allowedBranchIds) ? data.allowedBranchIds : [],
          permissions: Array.isArray(data?.permissions) ? data.permissions : [],
          ...(data?.user || {}),
          fullName: data?.fullName || name,
          refreshToken: data?.refreshToken
        };
        localStorage.setItem('bhojan_user', JSON.stringify(userObj));
        localStorage.setItem('storefront_access_profile', JSON.stringify({
          roleId: data?.roleId ?? null,
          roleName: data?.roleName || role,
          restaurantId: data?.restaurantId ?? null,
          branchId: data?.branchId ?? null,
          allowedBranchIds: Array.isArray(data?.allowedBranchIds) ? data.allowedBranchIds : [],
          permissions: Array.isArray(data?.permissions) ? data.permissions : [],
        }));
      }
      return { success: true, data, token, accessToken: token, user: data?.user || { email, name, role } };
    } catch (e: any) {
      console.warn('API login error:', e);
      return {
        success: false,
        status: 401,
        error: '401 Unauthorized: Authentication failed or invalid credentials.'
      };
    }
  },

  async getProfile() {
    try {
      const res = await fetch(`${API_BASE}/auth/profile`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },

// --- MENU CATEGORIES & ITEMS ---
async fetchMenuItems(): Promise<MenuItem[] | null> {
  try {
    // Fetch menu items
    const res = await fetch(`${API_BASE}/menu-items`, {
      headers: getAuthHeaders()
    });

    handle401Unauthorized(res);

    if (!res.ok) return null;

    const data = await res.json();

    if (!Array.isArray(data)) return null;

    console.log("API Response:", data);
    console.log("Total Items:", data.length);

    // Fetch categories separately
    const categories = await this.fetchCategories();

    console.log("Categories API Response:", categories);

    return data.map((item: any, idx: number) => {

      // Get category ID from menu item
      const categoryId = Number(item.categoryId);

      // Find category by ID
      const matchedCategory = categories?.find(
        (category: any) =>
          Number(category.id) === categoryId
      );

      console.log(
        `Item: ${item.itemName} | CategoryId: ${categoryId} | Category: ${matchedCategory?.name}`
      );

      return {
        id: item.id
          ? String(item.id)
          : `m${idx + 1}`,

        // Backend fields
        categoryId: categoryId,
        itemCode: item.itemCode,

        discountPrice:
          item.discountPrice ?? 0,

        taxPercentage:
          item.taxPercentage ?? 0,

        preparationTime:
          item.preparationTime ?? 0,

        calories:
          item.calories ?? 0,

        // UI fields
        name:
          item.itemName ||
          item.name ||
          "Delicious Dish",

        // IMPORTANT:
        // Category name is resolved using categoryId
        category:
          matchedCategory?.name ||
          item.categoryName ||
          item.category?.categoryName ||
          "Uncategorized",

        price:
          item.price ?? 200,

        image:
          item.imageUrl ||
          "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600",

        isVeg:
          item.isVeg ?? true,

        description:
          item.description ||
          "Prepared fresh with fine spices.",

        isBestSeller:
          Boolean(
            item.isBestSeller ||
            item.isRecommended
          ),

        isDailySpecial:
          Boolean(item.isDailySpecial),

        isAvailable:
          item.isAvailable !== false,

        addons:
          Array.isArray(item.addons)
            ? item.addons
            : [],

        variants:
          Array.isArray(item.variants)
            ? item.variants
            : []
      };
    });

  } catch (e) {
    console.warn(
      'Failed to fetch menu items from live API:',
      e
    );

    return null;
  }
},

  async createMenuItem(item: Omit<MenuItem, 'id'>) {
    try {
      const catId = mapCategoryToId(item.category);
      const code = `ITEM-${Math.floor(1000 + Math.random() * 9000)}`;
  
      const payload = {
        // Swagger camelCase 
        categoryId: catId,
        itemCode: code,
        itemName: item.name,
        description: item.description || '',
        price: Number(item.price) || 0,
        discountPrice: 0,
        taxPercentage: 0,
        preparationTime: 15,
        calories: 250,
        imageUrl: item.image || '',
        isVeg: Boolean(item.isVeg),

        // PascalCase for strict ASP.NET Core controllers
        CategoryId: catId,
        ItemCode: code,
        ItemName: item.name,
        Description: item.description || '',
        Price: Number(item.price) || 0,
        DiscountPrice: 0,
        TaxPercentage: 0,
        PreparationTime: 15,
        Calories: 250,
        ImageUrl: item.image || '',
        IsVeg: Boolean(item.isVeg),

        // Alternative legacy fallbacks
        name: item.name,
        category: item.category,
        categoryName: item.category,
        image: item.image,
        isAvailable: item.isAvailable !== false,
        isBestSeller: Boolean(item.isBestSeller),
        isDailySpecial: Boolean(item.isDailySpecial)
      };

      let res = await fetch(`${API_BASE}/menu-items`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);

      if (res.status === 404) {
        res = await fetch(`${API_BASE}/menu`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(payload)
        });
        handle401Unauthorized(res);
      }

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        console.warn(`[createMenuItem] Server responded with status ${res.status}: ${errBody}`);
        return null;
      }
      return await res.json();
    } catch (e) {
      console.error('API create menu item error:', e);
      return null;
    }
  },

  async updateMenuItemAvailability(id: string) {
    try {
      const numId = parseInt(id.replace(/\D/g, ''), 10) || 1;
      const res = await fetch(`${API_BASE}/menu-items/${numId}/availability`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
    } catch (e) {
      console.warn('API update availability error:', e);
    }
  },

  async updateMenuItem(item: MenuItem) {
  try {
    const numId =
      typeof item.id === "number"
        ? item.id
        : parseInt(String(item.id).replace(/\D/g, ""), 10);

    const payload = {
      categoryId: item.categoryId,
      itemCode: item.itemCode,
      itemName: item.name,
      description: item.description || "",
      price: Number(item.price) || 0,
      discountPrice: item.discountPrice || 0,
      taxPercentage: item.taxPercentage || 0,
      preparationTime: item.preparationTime || 0,
      calories: item.calories || 0,
      imageUrl: item.image || "",
      isVeg: Boolean(item.isVeg),
    };
console.log("Payload:", payload);
 console.log("EDIT ITEM:", item);
    console.log("UPDATE PAYLOAD:", payload);
    const res = await fetch(`${API_BASE}/menu-items/${numId}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    handle401Unauthorized(res);

    if (!res.ok) {
      const error = await res.text();
      throw new Error(error);
    }

    // If API returns 204 No Content
    if (res.status === 204) {
      return { success: true };
    }

    // If API returns JSON
    return await res.json().catch(() => ({ success: true }));
  } catch (e) {
    console.error("API update menu item error:", e);
    return { success: false, error: e };
  }
},

  async deleteMenuItemApi(id: string | number) {
    try {
      const numId = typeof id === 'number' ? id : (parseInt(String(id).replace(/\D/g, ''), 10) || id);
      const endpoints = [
        `menu-items/${id}`,
        `menu-items/${numId}`,
        `menu/${id}`,
        `menu/${numId}`
      ];

      for (const ep of endpoints) {
        try {
          const res = await fetch(`${API_BASE}/${ep}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
          });
          handle401Unauthorized(res);
          if (res.ok) {
            return true;
          }
        } catch (e) {
          console.warn(`Delete menu item endpoint ${ep} warning:`, e);
        }
      }
    } catch (e) {
      console.error('API delete menu item error:', e);
    }
    return true;
  },

  // --- CATEGORIES ---
//   async fetchCategories(): Promise<CategoryItem[] | null> {
//     try {
//       const categoryEndpoints = ['categories', 'menu-categories', 'item-categories', 'menu/categories', 'categories/all'];
//       for (const ep of categoryEndpoints) {
//         try {
//           const res = await fetch(`${API_BASE}/${ep}`, {
//             headers: getAuthHeaders()
//           });
//           handle401Unauthorized(res);
//           if (res.ok) {
//             const data = await res.json();
//             if (Array.isArray(data) && data.length > 0) {
//               return data.map((c: any, idx: number) => ({
//                 id: c.id || c.categoryId || `cat-${idx + 1}`,
//                 name: c.categoryName || c.name || c.title || `Category ${idx + 1}`,
//                 description: c.description || c.remarks || '',
//                 isAvailable: c.isAvailable !== false
//               }));
//             }
//           }
//         } catch {
//           // try next
//         }
//       }
//     } catch (e) {
//       console.warn('Failed to fetch categories from live API:', e);
//     }
//     return null;
//   },

//   async fetchCategories(): Promise<CategoryItem[] | null> {
//   try {
//     const res = await fetch(`${API_BASE}/menu-categories`, {
//       headers: getAuthHeaders()
//     });

//     handle401Unauthorized(res);

//     if (!res.ok) {
//       console.error(
//         `Failed to fetch categories: ${res.status} ${res.statusText}`
//       );
//       return null;
//     }

//     const data = await res.json();

//     if (!Array.isArray(data)) {
//       console.error('Invalid categories response:', data);
//       return null;
//     }

//     return data.map((c: any, idx: number) => ({
//       id: c.id ?? c.categoryId ?? `cat-${idx + 1}`,
//       name: c.categoryName ?? c.name ?? c.title ?? `Category ${idx + 1}`,
//       description: c.description ?? c.remarks ?? '',
//       isAvailable: c.isAvailable !== false
//     }));

//   } catch (e) {
//     console.error('Failed to fetch categories from live API:', e);
//     return null;
//   }
// },
async fetchCategories(): Promise<CategoryItem[] | null> {
  try {
    const res = await fetch(`${API_BASE}/menu-categories`, {
      headers: getAuthHeaders()
    });

    handle401Unauthorized(res);

    if (!res.ok) {
      console.error(
        'Categories API failed:',
        res.status,
        res.statusText
      );
      return null;
    }

    const data = await res.json();

    console.log('Categories API:', data);

    if (!Array.isArray(data)) {
      console.error('Categories response is not an array:', data);
      return null;
    }

    return data.map((c: any) => ({
      id: c.id,
      name: c.categoryName,
      description: c.description || '',
      isAvailable: c.isActive !== false
    }));

  } catch (e) {
    console.warn('Failed to fetch categories:', e);
    return null;
  }
},
  async createCategory(category: { name: string; description?: string }) {
    try {
      const payload = {
        categoryName: category.name,
        name: category.name,
        description: category.description || '',
        CategoryName: category.name,
        Name: category.name,
        Description: category.description || ''
      };
      
      const endpoints = ['categories', 'item-categories', 'menu-categories'];
      for (const ep of endpoints) {
        try {
          const res = await fetch(`${API_BASE}/${ep}`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(payload)
          });
          handle401Unauthorized(res);
          if (res.ok) {
            return await res.json().catch(() => ({ success: true, name: category.name }));
          }
        } catch (e) {
          console.warn(`Create category endpoint ${ep} warning:`, e);
        }
      }
    } catch (e) {
      console.error('API create category error:', e);
    }
    return { success: true, name: category.name, description: category.description || '' };
  },

  async updateCategory(
  id: string | number,
  category: {
    name: string;
    displayOrder?: number;
    imageUrl?: string;
    isVeg?: boolean;
    branchId?: number | null;
  }
) {
  try {
    const payload = {
      branchId: category.branchId ?? null,
      categoryName: category.name,
      displayOrder: category.displayOrder ?? 0,
      imageUrl: category.imageUrl ?? "",
      isVeg: category.isVeg ?? true,
    };

    const res = await fetch(`${API_BASE}/menu-categories/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    handle401Unauthorized(res);

    if (!res.ok) {
      const error = await res.text();
      throw new Error(error);
    }

    // 204 No Content
    if (res.status === 204) {
      return { success: true };
    }

    return await res.json().catch(() => ({ success: true }));
  } catch (e) {
    console.error("API update category error:", e);
    return null;
  }
},

  async deleteCategoryApi(id: string | number) {
    try {
      const numericId = typeof id === 'number' ? id : (!isNaN(Number(id)) ? Number(id) : null);
      const endpoints = [
        `categories/${id}`,
        `item-categories/${id}`,
        `menu-categories/${id}`,
        `categories`,
        `item-categories`
      ];

      if (numericId !== null && numericId !== id) {
        endpoints.unshift(`categories/${numericId}`, `item-categories/${numericId}`);
      }

      for (const ep of endpoints) {
        try {
          const res = await fetch(`${API_BASE}/${ep}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
          });
          handle401Unauthorized(res);
          if (res.ok) {
            return true;
          }
        } catch (e) {
          console.warn(`Delete category endpoint ${ep} warning:`, e);
        }
      }
    } catch (e) {
      console.error('API delete category error:', e);
    }
    return true;
  },

  // --- ORDERS ---
  async fetchOrders(): Promise<Order[] | null> {
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data)) return null;

      return data.map((ord: any, idx: number) => ({
        id: ord.id ? (typeof ord.id === 'string' && ord.id.startsWith('ORD-') ? ord.id : `ORD-${ord.id}`) : `ORD-${9810 + idx}`,
        items: Array.isArray(ord.orderItems) ? ord.orderItems.map((oi: any) => ({
          id: oi.id ? String(oi.id) : `oi-${Math.random()}`,
          menuItem: {
            id: oi.menuItem?.id ? String(oi.menuItem.id) : 'm1',
            name: oi.menuItem?.itemName || 'Special Dish',
            category: 'Main Course',
            price: oi.unitPrice || 200,
            image: oi.menuItem?.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600',
            isVeg: true,
            description: '',
            isBestSeller: false,
            isDailySpecial: false,
            isAvailable: true,
            addons: [],
            variants: []
          },
          quantity: oi.quantity || 1,
          selectedAddons: []
        })) : [],
        customerName: ord.customer?.firstName ? `${ord.customer.firstName} ${ord.customer.lastName || ''}`.trim() : (ord.customerName || 'Guest User'),
        customerPhone: ord.customer?.mobileNumber || ord.customerPhone || '+91 98765 43210',
        orderType: ord.orderType || 'Dine In',
        status: (ord.orderStatus === 'Placed' ? 'Received' : (ord.orderStatus || ord.status)) || 'Received',
        paymentStatus: (ord.paymentStatus === 'Success' || ord.paymentStatus === 'Paid') ? 'Paid' : (ord.paymentStatus || 'Pending'),
        paymentMode: ord.paymentMode || 'Razorpay',
        couponDiscount: ord.discountAmount ?? 0,
        gst: ord.taxAmount ?? 0,
        subtotal: ord.subTotal ?? 0,
        total: ord.grandTotal ?? 0,
        createdAt: ord.createdAt || ord.orderDate || new Date().toISOString()
      }));
    } catch (e) {
      console.warn('Failed to fetch orders from live API:', e);
      return null;
    }
  },

  async createOrder(order: Omit<Order, 'id' | 'createdAt'>) {
    try {
      const itemNotesSummary = (order.items || [])
        .filter((i) => i.notes && i.notes.trim().length > 0)
        .map((i) => `${i.menuItem.name}: ${i.notes?.trim()}`)
        .join('; ');
      const payload = {
        orderType: order.orderType,
        subTotal: order.subtotal,
        discountAmount: order.couponDiscount,
        taxAmount: order.gst,
        deliveryCharge: order.orderType === 'Delivery' ? 40 : 0,
        grandTotal: order.total,
        remarks: `Customer: ${order.customerName} (${order.customerPhone})${itemNotesSummary ? ` | Item Remarks: ${itemNotesSummary}` : ''}`
      };
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.error('API create order error:', e);
    }
    return null;
  },

  async updateOrderStatus(id: string, status: string) {
    try {
      const numId = parseInt(id.replace(/\D/g, ''), 10) || 1;
      let endpoint = 'accept';
      if (status === 'Preparing') endpoint = 'prepare';
      else if (status === 'Ready') endpoint = 'ready';
      else if (status === 'Delivered') endpoint = 'served';
      else if (status === 'Cancelled') endpoint = 'cancel';

      const res = await fetch(`${API_BASE}/orders/${numId}/${endpoint}`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
    } catch (e) {
      console.warn('API update order status error:', e);
    }
  },

  // --- TABLES & FLOORS ---
  async fetchTables(): Promise<Table[] | null> {
    try {
      const res = await fetch(`${API_BASE}/tables`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data)) return null;

      return data.map((t: any, idx: number) =>  {

        const floorObj = typeof t.floor === 'object' && t.floor !== null ? t.floor : null;
        const floorName = typeof t.floor === 'string' ? t.floor : (floorObj?.floorName || floorObj?.name || t.floorName || 'Ground Floor');
        const floorId = t.floorId !== undefined ? t.floorId : (floorObj?.id !== undefined ? floorObj.id : t.floor_id);

        return {
        id: t.id ? String(t.id) : `t${idx + 1}`,
        number: t.tableNumber || String(101 + idx),
        capacity: t.capacity || 4,
        floor: t.floor?.floorName || 'Ground Floor',
       floorId: floorId !== undefined ? floorId : undefined,

        status: t.status || 'Available',
        reservedByName: t.remarks || undefined
         };
      });
    } catch (e) {
      console.warn('Failed to fetch tables from API:', e);
      return null;
    }
  },
async fetchAvailableTables(): Promise<Table[] | null> {
    try {
      const res = await fetch(`${API_BASE}/tables/available`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data)) return null;

      return data.map((t: any, idx: number) =>
        {
        const floorObj = typeof t.floor === 'object' && t.floor !== null ? t.floor : null;
        const floorName = typeof t.floor === 'string' ? t.floor : (floorObj?.floorName || floorObj?.name || t.floorName || 'Ground Floor');
        const floorId = t.floorId !== undefined ? t.floorId : (floorObj?.id !== undefined ? floorObj.id : t.floor_id);

        return {
        id: t.id ? String(t.id) : `t${idx + 1}`,
        number: String(t.tableNumber || t.number || 101 + idx),
        capacity: t.capacity || 4,
        floor: typeof t.floor === 'string' ? t.floor : (t.floor?.floorName || t.floorName || 'Ground Floor'),
       floorId: floorId !== undefined ? floorId : undefined,

        status: t.status || 'Available',
        reservedByName: t.reservedByName || t.remarks || undefined
        }
      });
      
      
      } catch (e) {
      console.warn('Failed to fetch available tables from API:', e);
      return null;
    }
  },

  async fetchTableById(id: string): Promise<Table | null> {
    try {
      const numId = parseInt(id.replace(/\D/g, ''), 10) || id;
      const res = await fetch(`${API_BASE}/tables/${numId}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const t = await res.json();
      if (!t) return null;
 return {
        id: t.id ? String(t.id) : String(id),
        number: String(t.tableNumber || t.number || id),
        capacity: t.capacity || 4,
        floor: typeof t.floor === 'string' ? t.floor : (t.floor?.floorName || t.floorName || 'Ground Floor'),
        status: t.status || 'Available',
        reservedByName: t.reservedByName || t.remarks || undefined
      };
    } catch (e) {
      console.warn(`Failed to fetch table ${id} from API:`, e);
      return null;
    }
  },
  async fetchTableQR(id: string): Promise<any | null> {
    try {
      const numId = parseInt(id.replace(/\D/g, ''), 10) || id;
      const res = await fetch(`${API_BASE}/tables/qr/${numId}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn(`Failed to fetch table QR for ${id}:`, e);
      return null;
    }
  },
   async createTable(tableData: Omit<Table, 'id' | 'status'> & { status?: string; floorId?: string | number  }): Promise<Table | null> {
    try {
            let resolvedFloorId = await this.ensureFloorId(tableData.floor, tableData.floorId);

      const payload : any= {
        tableNumber: tableData.number,
        capacity: Number(tableData.capacity) || 4,
        floor: tableData.floor || 'Ground Floor',       
        status: tableData.status || 'Available'
      };
         if (resolvedFloorId !== undefined && resolvedFloorId !== null) {
        const numFloorId = Number(resolvedFloorId);
        payload.floorId = !isNaN(numFloorId) ? numFloorId : resolvedFloorId;
      }
      const res = await fetch(`${API_BASE}/tables`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const created = await res.json();
      if (!created) return null;
        const returnedFloorObj = typeof created.floor === 'object' && created.floor !== null ? created.floor : null;
      const returnedFloorName = typeof created.floor === 'string' ? created.floor : (returnedFloorObj?.floorName || created.floorName || tableData.floor || 'Ground Floor');
      const returnedFloorId = created.floorId !== undefined ? created.floorId : (returnedFloorObj?.id !== undefined ? returnedFloorObj.id : resolvedFloorId);
 return {
        id: created.id ? String(created.id) : `t_${Date.now()}`,
        number: String(created.tableNumber || created.number || tableData.number),
        capacity: created.capacity || tableData.capacity || 4,
        floor: returnedFloorName,
        floorId: returnedFloorId,
        status: created.status || tableData.status || 'Available',
        reservedByName: created.reservedByName || created.remarks || undefined
      };
    } catch (e) {
      console.warn('API create table error:', e);
      return null;
    }
  },
async updateTable(id: string, tableData: Partial<Table>): Promise<boolean> {
    try {
      const numId = parseInt(id.replace(/\D/g, ''), 10) || id;
      const payload: any = {};
      if (tableData.number !== undefined) payload.tableNumber = tableData.number;
      if (tableData.capacity !== undefined) payload.capacity = Number(tableData.capacity);
      if (tableData.floor !== undefined) payload.floor = tableData.floor;
      if (tableData.status !== undefined) payload.status = tableData.status;
       if (tableData.floor !== undefined) {
        payload.floor = tableData.floor;
        let resolvedFloorId = await this.ensureFloorId(tableData.floor, tableData.floorId);
        if (resolvedFloorId !== undefined && resolvedFloorId !== null) {
          const numFloorId = Number(resolvedFloorId);
          payload.floorId = !isNaN(numFloorId) ? numFloorId : resolvedFloorId;
        }
      } else if (tableData.floorId !== undefined) {
        const numFloorId = Number(tableData.floorId);
        payload.floorId = !isNaN(numFloorId) ? numFloorId : tableData.floorId;
      }
      const res = await fetch(`${API_BASE}/tables/${numId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.warn(`API update table ${id} error:`, e);
      return false;
    }
  },
async deleteTable(id: string): Promise<boolean> {
    try {
      const numId = parseInt(id.replace(/\D/g, ''), 10) || id;
      const res = await fetch(`${API_BASE}/tables/${numId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.warn(`API delete table ${id} error:`, e);
      return false;
    }
  },
  async updateTableStatus(id: string, status: string) {
    try {
      const numId = parseInt(id.replace(/\D/g, ''), 10) || id;
      const res = await fetch(`${API_BASE}/tables/${numId}/status`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status })
      });
      handle401Unauthorized(res);
    } catch (e) {
      console.warn('API update table status error:', e);
    }
  },
   // --- FLOORS ---
  async fetchFloors(): Promise<{ id: number | string; floorName: string }[] | null> {
    try {
      const res = await fetch(`${API_BASE}/floors`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data)) return null;

      return data.map((f: any, idx: number) => ({
        id: f.id !== undefined ? f.id : (idx + 1),
        floorName: f.floorName || f.name || `Floor ${f.id || idx + 1}`
      }));
    } catch (e) {
      console.warn('Failed to fetch floors from API:', e);
      return null;
    }
  },
   async fetchFloorById(id: string | number): Promise<{ id: number | string; floorName: string } | null> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      const res = await fetch(`${API_BASE}/floors/${numId}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const f = await res.json();
      if (!f) return null;
      return {
        id: f.id !== undefined ? f.id : id,
        floorName: f.floorName || f.name || `Floor ${f.id || id}`
      };
    } catch (e) {
      console.warn(`Failed to fetch floor ${id} from API:`, e);
      return null;
    }
  },
   async createFloor(floorName: string): Promise<{ id: number | string; floorName: string } | null> {
    try {
      const res = await fetch(`${API_BASE}/floors`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ floorName, name: floorName })
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const created = await res.json();
      if (!created) return null;
      return {
        id: created.id,
        floorName: created.floorName || created.name || floorName
      };
    } catch (e) {
      console.warn('API create floor error:', e);
      return null;
    }
  },
  async updateFloor(id: string | number, floorName: string): Promise<boolean> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      const res = await fetch(`${API_BASE}/floors/${numId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ floorName, name: floorName })
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.warn(`API update floor ${id} error:`, e);
      return false;
    }
  },
   async deleteFloor(id: string | number): Promise<boolean> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      const res = await fetch(`${API_BASE}/floors/${numId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.warn(`API delete floor ${id} error:`, e);
      return false;
    }
  },
async ensureFloorId(floorName: string, explicitFloorId?: string | number): Promise<number | string | undefined> {
    if (explicitFloorId !== undefined && explicitFloorId !== null && explicitFloorId !== '') {
      return explicitFloorId;
    }
    if (!floorName) return undefined;

    const existingFloors = await this.fetchFloors();
    if (existingFloors && existingFloors.length > 0) {
      const match = existingFloors.find(f => f.floorName?.toLowerCase() === floorName.trim().toLowerCase());
      if (match) return match.id;
    }

    // Try creating floor on backend if it doesn't exist
    const created = await this.createFloor(floorName.trim());
    if (created && created.id !== undefined) {
      return created.id;
    }
    return undefined;
  },

  // --- RESERVATIONS ---
  async fetchReservations(): Promise<TableReservation[] | null> {
    try {
      const res = await fetch(`${API_BASE}/reservations`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data)) return null;

      return data.map((r: any, idx: number) => ({
        id: r.id ? String(r.id) : `res${idx + 1}`,
        customerName: r.customer?.firstName ? `${r.customer.firstName} ${r.customer.lastName || ''}`.trim() : 'Guest',
        customerPhone: r.customer?.mobileNumber || '+91 98765 43210',
        customerEmail: r.customer?.email || 'guest@example.com',
        tableNumber: r.diningTable?.tableNumber || '101',
        date: r.reservationDate || '2026-06-28',
        time: r.reservationTime || '19:00',
        guests: r.numberOfGuests || 2,
        status: r.status || 'Confirmed'
      }));
    } catch (e) {
      console.warn('Failed to fetch reservations from API:', e);
      return null;
    }
  },

  async createReservation(resData: Omit<TableReservation, 'id' | 'status'>) {
    try {
      const payload = {
        reservationDate: resData.date,
        reservationTime: resData.time,
        numberOfGuests: resData.guests,
        notes: `Reserved by ${resData.customerName} (${resData.customerPhone})`
      };
      const res = await fetch(`${API_BASE}/reservations`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      return res.ok ? await res.json() : null;
    } catch (e) {
      console.error('API create reservation error:', e);
      return null;
    }
  },

  // --- INGREDIENTS & STOCK ---
  async fetchIngredients(): Promise<Ingredient[] | null> {
    try {
      const res = await fetch(`${API_BASE}/ingredients`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data)) return null;

      return data.map((ing: any, idx: number) => ({
        id: ing.id ? String(ing.id) : `i${idx + 1}`,
        name: ing.ingredientName || 'Retail Stock Item',
        stock: ing.currentStock ?? 0,
        minStock: ing.minimumStock ?? 5,
        unit: ing.unit || 'pcs',
        costPerUnit: ing.purchasePrice ?? 100,
        supplier: ing.supplierName || 'Apex Wholesale Distributors'
      }));
    } catch (e) {
      console.warn('Failed to fetch ingredients from API:', e);
      return null;
    }
  },

  async createIngredient(ing: Omit<Ingredient, 'id'>) {
    try {
      const payload = {
        ingredientName: ing.name,
        unit: ing.unit,
        currentStock: ing.stock,
        minimumStock: ing.minStock,
        purchasePrice: ing.costPerUnit
      };
      const res = await fetch(`${API_BASE}/ingredients`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      return res.ok ? await res.json() : null;
    } catch (e) {
      console.error('API create ingredient error:', e);
      return null;
    }
  },
 async updateIngredient(id: string | number, ingData: Partial<Ingredient>): Promise<boolean> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      const payload: any = {};
      if (ingData.name !== undefined) payload.ingredientName = ingData.name;
      if (ingData.unit !== undefined) payload.unit = ingData.unit;
      if (ingData.stock !== undefined) payload.currentStock = Number(ingData.stock);
      if (ingData.minStock !== undefined) payload.minimumStock = Number(ingData.minStock);
      if (ingData.costPerUnit !== undefined) payload.purchasePrice = Number(ingData.costPerUnit);

      const res = await fetch(`${API_BASE}/ingredients/${numId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.error(`API update ingredient ${id} error:`, e);
      return false;
    }
     },

  async deleteIngredient(id: string | number): Promise<boolean> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      const res = await fetch(`${API_BASE}/ingredients/${numId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.error(`API delete ingredient ${id} error:`, e);
      return false;
    }
  },

   // --- RECIPES ---
   async fetchRecipes(): Promise<Recipe[] | null> {
    try {
      const res = await fetch(`${API_BASE}/recipes`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data)) return null;

      return data.map((r: any, idx: number) => {
        let itemsList: string[] = [];
        let recipeIngredientsList: any[] = [];

        const rawIngs = r.ingredients || r.recipeIngredients || r.recipe_ingredients || r.items || [];
        if (Array.isArray(rawIngs)) {
          rawIngs.forEach((it: any, iIdx: number) => {
            if (typeof it === 'object' && it !== null) {
              const ingId = typeof it.ingredientId === 'number' ? it.ingredientId : (parseInt(String(it.ingredientId || it.id || iIdx + 1).replace(/\D/g, ''), 10) || (iIdx + 1));
              const qty = typeof it.quantityRequired === 'number' ? it.quantityRequired : (typeof it.quantity === 'number' ? it.quantity : 1);
              const unitStr = it.unit || it.ingredientUnit || 'Kg';
              const nameStr = it.ingredientName || it.name || it.ingredient?.ingredientName || it.ingredient?.name || `Ingredient #${ingId}`;

              recipeIngredientsList.push({
                ingredientId: ingId,
                quantityRequired: qty,
                unit: unitStr,
                ingredientName: nameStr
              });
              itemsList.push(nameStr);
            } else if (typeof it === 'string') {
              recipeIngredientsList.push({
                ingredientId: iIdx + 1,
                quantityRequired: 1,
                unit: 'Kg',
                ingredientName: it
              });
              itemsList.push(it);
            }
          });
        }

        const numericMenuId = typeof r.menuItemId === 'number' ? r.menuItemId : (parseInt(String(r.menuItemId || r.menu_item_id || r.menuItem?.id || 1).replace(/\D/g, ''), 10) || 1);
        const prepMinutes = typeof r.preparationTime === 'number' ? r.preparationTime : (parseInt(String(r.duration || r.prepTime || '15').replace(/\D/g, ''), 10) || 15);

        return {
          id: r.id ? String(r.id) : `r_${idx + 1}`,
          name: r.recipeName || r.name || r.title || `Recipe #${r.id || idx + 1}`,
          menuItemId: numericMenuId,
          cookBy: r.cookedBy || r.cookBy || r.chef || '',
          duration: `${prepMinutes} mins`,
          instructions: r.instructions || r.description || '',
          items: itemsList.length > 0 ? itemsList : ['Fresh Ingredients'],
          recipeIngredients: recipeIngredientsList
        };
      });
    } catch (e) {
      console.warn('Failed to fetch recipes from API:', e);
      return null;
    }
  },

  async fetchRecipeById(id: string | number): Promise<Recipe | null> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      const res = await fetch(`${API_BASE}/recipes/${numId}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const r = await res.json();
      if (!r) return null;

      let itemsList: string[] = [];
      let recipeIngredientsList: any[] = [];

      const rawIngs = r.ingredients || r.recipeIngredients || r.recipe_ingredients || r.items || [];
      if (Array.isArray(rawIngs)) {
        rawIngs.forEach((it: any, iIdx: number) => {
          if (typeof it === 'object' && it !== null) {
            const ingId = typeof it.ingredientId === 'number' ? it.ingredientId : (parseInt(String(it.ingredientId || it.id || iIdx + 1).replace(/\D/g, ''), 10) || (iIdx + 1));
            const qty = typeof it.quantityRequired === 'number' ? it.quantityRequired : (typeof it.quantity === 'number' ? it.quantity : 1);
            const unitStr = it.unit || 'Kg';
            const nameStr = it.ingredientName || it.name || `Ingredient #${ingId}`;

            recipeIngredientsList.push({
              ingredientId: ingId,
              quantityRequired: qty,
              unit: unitStr,
              ingredientName: nameStr
            });
            itemsList.push(nameStr);
          } else if (typeof it === 'string') {
            recipeIngredientsList.push({
              ingredientId: iIdx + 1,
              quantityRequired: 1,
              unit: 'Kg',
              ingredientName: it
            });
            itemsList.push(it);
          }
        });
      }

      const numericMenuId = typeof r.menuItemId === 'number' ? r.menuItemId : (parseInt(String(r.menuItemId || r.menu_item_id || r.menuItem?.id || 1).replace(/\D/g, ''), 10) || 1);
      const prepMinutes = typeof r.preparationTime === 'number' ? r.preparationTime : (parseInt(String(r.duration || r.prepTime || '15').replace(/\D/g, ''), 10) || 15);

      return {
        id: r.id ? String(r.id) : String(id),
        name: r.recipeName || r.name || r.title || `Recipe #${id}`,
        menuItemId: numericMenuId,
        cookBy: r.cookedBy || r.cookBy || r.chef || '',
        duration: `${prepMinutes} mins`,
        instructions: r.instructions || r.description || '',
        items: itemsList.length > 0 ? itemsList : ['Fresh Ingredients'],
        recipeIngredients: recipeIngredientsList
      };
    } catch (e) {
      console.warn(`Failed to fetch recipe ${id} from API:`, e);
      return null;
    }
  },

  async createRecipe(recipeData: Omit<Recipe, 'id'>): Promise<Recipe | null> {
    try {
      let numericMenuItemId = 1;
      if (typeof recipeData.menuItemId === 'number' && !isNaN(recipeData.menuItemId)) {
        numericMenuItemId = recipeData.menuItemId;
      } else if (recipeData.menuItemId) {
        const parsed = parseInt(String(recipeData.menuItemId).replace(/\D/g, ''), 10);
        if (!isNaN(parsed) && parsed > 0) numericMenuItemId = parsed;
      }

      const prepMins = parseInt(String(recipeData.duration || '15').replace(/\D/g, ''), 10) || 15;
      const cookedByStr = recipeData.cookBy || 'Head Chef';
      const instructionsStr = recipeData.instructions || '';

      let ingredientsPayload: Array<{ ingredientId: number; quantityRequired: number; unit: string }> = [];

      if (Array.isArray(recipeData.recipeIngredients) && recipeData.recipeIngredients.length > 0) {
        ingredientsPayload = recipeData.recipeIngredients.map((ing, idx) => {
          let ingId = 1;
          if (typeof ing.ingredientId === 'number' && !isNaN(ing.ingredientId)) {
            ingId = ing.ingredientId;
          } else if (ing.ingredientId) {
            const p = parseInt(String(ing.ingredientId).replace(/\D/g, ''), 10);
            if (!isNaN(p) && p > 0) ingId = p;
          } else {
            ingId = idx + 1;
          }

          return {
            ingredientId: ingId,
            quantityRequired: typeof ing.quantityRequired === 'number' && !isNaN(ing.quantityRequired) ? ing.quantityRequired : 1,
            unit: ing.unit || 'Kg'
          };
        });
      } else if (Array.isArray(recipeData.items) && recipeData.items.length > 0) {
        ingredientsPayload = recipeData.items.map((itStr, idx) => ({
          ingredientId: idx + 1,
          quantityRequired: 1,
          unit: 'Kg'
        }));
      } else {
        ingredientsPayload = [{ ingredientId: 1, quantityRequired: 1, unit: 'Kg' }];
      }

      const payload = {
        menuItemId: numericMenuItemId,
        preparationTime: prepMins,
        cookedBy: cookedByStr,
        instructions: instructionsStr,
        ingredients: ingredientsPayload
      };

      console.log('Sending CreateRecipe payload to backend:', JSON.stringify(payload, null, 2));

      const res = await fetch(`${API_BASE}/recipes`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const created = await res.json();
      if (!created) return null;

      return {
        id: created.id ? String(created.id) : `r_${Date.now()}`,
        name: created.recipeName || created.name || recipeData.name,
        menuItemId: typeof created.menuItemId === 'number' ? created.menuItemId : numericMenuItemId,
        cookBy: created.cookedBy || created.cookBy || cookedByStr,
        duration: `${prepMins} mins`,
        instructions: created.instructions || instructionsStr,
        items: recipeData.items || [],
        recipeIngredients: recipeData.recipeIngredients || []
      };
    } catch (e) {
      console.error('API create recipe error:', e);
      return null;
    }
  },

  async updateRecipe(id: string | number, recipeData: Partial<Recipe>): Promise<boolean> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      const payload: any = {};

      if (recipeData.menuItemId !== undefined) {
        let numericMenuItemId = 1;
        if (typeof recipeData.menuItemId === 'number' && !isNaN(recipeData.menuItemId)) {
          numericMenuItemId = recipeData.menuItemId;
        } else if (recipeData.menuItemId) {
          const parsed = parseInt(String(recipeData.menuItemId).replace(/\D/g, ''), 10);
          if (!isNaN(parsed) && parsed > 0) numericMenuItemId = parsed;
        }
        payload.menuItemId = numericMenuItemId;
      }

      if (recipeData.duration !== undefined) {
        payload.preparationTime = parseInt(String(recipeData.duration).replace(/\D/g, ''), 10) || 15;
      }

      if (recipeData.cookBy !== undefined) {
        payload.cookedBy = recipeData.cookBy;
      }

      if (recipeData.instructions !== undefined) {
        payload.instructions = recipeData.instructions;
      }

      if (Array.isArray(recipeData.recipeIngredients) && recipeData.recipeIngredients.length > 0) {
        payload.ingredients = recipeData.recipeIngredients.map((ing, idx) => {
          let ingId = 1;
          if (typeof ing.ingredientId === 'number' && !isNaN(ing.ingredientId)) {
            ingId = ing.ingredientId;
          } else if (ing.ingredientId) {
            const p = parseInt(String(ing.ingredientId).replace(/\D/g, ''), 10);
            if (!isNaN(p) && p > 0) ingId = p;
          } else {
            ingId = idx + 1;
          }

          return {
            ingredientId: ingId,
            quantityRequired: typeof ing.quantityRequired === 'number' && !isNaN(ing.quantityRequired) ? ing.quantityRequired : 1,
            unit: ing.unit || 'Kg'
          };
        });
      } else if (Array.isArray(recipeData.items) && recipeData.items.length > 0) {
        payload.ingredients = recipeData.items.map((itStr, idx) => ({
          ingredientId: idx + 1,
          quantityRequired: 1,
          unit: 'Kg'
        }));
      }

      console.log(`Sending UpdateRecipe (${numId}) payload to backend:`, JSON.stringify(payload, null, 2));

      const res = await fetch(`${API_BASE}/recipes/${numId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.error(`API update recipe ${id} error:`, e);
      return false;
    }
  },

  async deleteRecipe(id: string | number): Promise<boolean> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      const res = await fetch(`${API_BASE}/recipes/${numId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.error(`API delete recipe ${id} error:`, e);
      return false;
    }
  },
    
  // --- EXPENSES ---
   //async fetchExpenses(): Promise<Expense[] | null> {
  //   try {
  //     const res = await fetch(`${API_BASE}/expenses`, {
  //       headers: getAuthHeaders()
  //     });
  //     handle401Unauthorized(res);
  //     if (!res.ok) return null;
  //     const data = await res.json();
  //     if (!Array.isArray(data)) return null;

  //     return data.map((exp: any, idx: number) => ({
  //       id: exp.id ? String(exp.id) : `e${idx + 1}`,
  //       category: exp.expenseCategory?.categoryName || 'Ingredients',
  //       amount: exp.amount || 500,
  //       date: exp.expenseDate ? exp.expenseDate.split('T')[0] : '2026-06-28',
  //       description: exp.description || 'General store operational expense',
  //       vendor: 'Local Supplier'
  //     }));
  //   } catch (e) {
  //     console.warn('Failed to fetch expenses from API:', e);
  //     return null;
  //   }
  // },

  // async createExpense(exp: Omit<Expense, 'id'>) {
  //   try {
  //     const payload = {
  //       expenseDate: new Date(exp.date).toISOString(),
  //       amount: exp.amount,
  //       paymentMethod: 'Cash',
  //       description: exp.description
  //     };
  //     const res = await fetch(`${API_BASE}/expenses`, {
  //       method: 'POST',
  //       headers: getAuthHeaders(),
  //       body: JSON.stringify(payload)
  //     });
  //     handle401Unauthorized(res);
  //     return res.ok ? await res.json() : null;
  //   } catch (e) {
  //     console.error('API create expense error:', e);
  //     return null;
  //   }
  // },

  // --- EMPLOYEES / USERS & ATTENDANCE ---

  async fetchEmployees(): Promise<Employee[] | null> {
    try {
      const res = await fetch(`${API_BASE}/users`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data)) return null;

      return data.map((u: any, idx: number) => {
        const roleName = u.role?.roleName || u.roleName || u.role || 'Manager';
        let formattedRole: Employee['role'] = 'Manager';
        const lowerRole = String(roleName).toLowerCase();
        if (lowerRole.includes('admin')) formattedRole = 'Admin';
        else if (lowerRole.includes('manager')) formattedRole = 'Manager';
        else if (lowerRole.includes('cashier')) formattedRole = 'Cashier';
        else if (lowerRole.includes('kitchen') || lowerRole.includes('chef')) formattedRole = 'Kitchen';
        else if (lowerRole.includes('waiter') || lowerRole.includes('server')) formattedRole = 'Waiter';
        else if (lowerRole.includes('delivery') || lowerRole.includes('rider')) formattedRole = 'Delivery Boy';

        const rawName = u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username || `Staff #${u.id || idx + 1}`;

        return {
          id: u.id ? String(u.id) : `emp${idx + 1}`,
          name: rawName,
          firstName: u.firstName || rawName.split(' ')[0] || '',
          lastName: u.lastName || rawName.split(' ').slice(1).join(' ') || '',
          username: u.username || u.email?.split('@')[0] || 'staff',
          role: formattedRole,
          phone: u.mobileNumber || u.phone || u.contactNumber || '+91 98765 43210',
          email: u.email || 'staff@bhojan.com',
          salary: u.salary || 28000,
          attendance: u.attendance || 'Present',
          isActive: u.isActive !== undefined ? Boolean(u.isActive) : true
        };
      });
    } catch (e) {
      console.warn('Failed to fetch employees from API:', e);
      return null;
    }
  },

  // async createUser(emp: Omit<Employee, 'id'> & { password?: string; username?: string; firstName?: string; lastName?: string }): Promise<Employee | null> {
  //   try {
  //     const parts = emp.name.trim().split(' ');
  //     const firstName = emp.firstName || parts[0] || 'Staff';
  //     const lastName = emp.lastName || parts.slice(1).join(' ') || '';
  //     const username = emp.username || emp.email.split('@')[0] || `user_${Date.now()}`;
  //     const password = emp.password || 'Staff@12345';
  //     const phone = emp.phone || '+91 98765 43210';

  //     const payload = {
  //       firstName,
  //       lastName,
  //       name: emp.name,
  //       email: emp.email,
  //       username,
  //       password,
  //       mobileNumber: phone,
  //       phone,
  //       gstNumber: '07AAAAA0000A1Z5',
  //       gstin: '07AAAAA0000A1Z5',
  //       role: emp.role,
  //       roleId: emp.role === 'Admin' ? 1 : (emp.role === 'Manager' ? 2 : 3),
  //       isActive: true
  //     };

  //     console.log('🌐 [API REQ] POST /api/v1/users Payload:', payload);
  //     const res = await fetch(`${API_BASE}/users`, {
  //       method: 'POST',
  //       headers: getAuthHeaders(),
  //       body: JSON.stringify(payload)
  //     });
  //     handle401Unauthorized(res);
  //     const data = res.ok ? await res.json().catch(() => null) : null;
  //     console.log('✅ [API RES] POST /api/v1/users Status:', res.status, data);

  //     const createdId = data?.id ? String(data.id) : `emp_${Date.now()}`;
  //     return {
  //       id: createdId,
  //       name: emp.name,
  //       firstName,
  //       lastName,
  //       username,
  //       role: emp.role,
  //       phone,
  //       email: emp.email,
  //       salary: emp.salary || 25000,
  //       attendance: 'Present',
  //       isActive: true
  //     };
  //   } catch (e) {
  //     console.error('API createUser error:', e);
  //     return null;
  //   }
  // },
  async createUser(
  emp: Omit<Employee, 'id'> & {
    password?: string;
    username?: string;
    firstName?: string;
    lastName?: string;
  }
): Promise<Employee | null> {
  try {
    const parts = emp.name.trim().split(" ");
    const firstName = emp.firstName || parts[0] || "Staff";
    const lastName = emp.lastName || parts.slice(1).join(" ") || "";
    const username =
      emp.username || emp.email.split("@")[0] || `user_${Date.now()}`;
    const password = emp.password || "Staff@12345";
    const phone = emp.phone || "+91 98765 43210";

    // Role mapping from database
    const roleMap: Record<string, number> = {
      Admin: 1,
      Manager: 2,
      Cashier: 7,
      Kitchen: 8,
      Waiter: 9,
      "Delivery Boy": 10,
    };

    const roleId = roleMap[emp.role];

    if (!roleId) {
      console.error("Invalid role selected:", emp.role);
      return null;
    }
    const payload = {
  branchId: 1,
  roleId,
  firstName,
  lastName,
  mobileNumber: phone,
  email: emp.email,
  password,
  profileImage: null
};

    // const payload = {
    //   firstName,
    //   lastName,
    //   name: emp.name,
    //   email: emp.email,
    //   username,
    //   password,
    //   mobileNumber: phone,
    //   phone,
    //   gstNumber: "07AAAAA0000A1Z5",
    //   gstin: "07AAAAA0000A1Z5",
    //   role: emp.role,
    //   roleId,
    //   isActive: true,
    // };

    console.log("========== CREATE USER ==========");
    console.log("API:", `${API_BASE}/users`);
    console.log("Payload:", payload);

    const res = await fetch(`${API_BASE}/users`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    handle401Unauthorized(res);

    const responseText = await res.text();

    console.log("Status:", res.status);
    console.log("Response:", responseText);

    if (!res.ok) {
      console.error("Create User Failed");
      return null;
    }

    const data = responseText ? JSON.parse(responseText) : null;

    return {
      id: data?.id ? String(data.id) : `emp_${Date.now()}`,
      name: emp.name,
      firstName,
      lastName,
      username,
      role: emp.role,
      phone,
      email: emp.email,
      salary: emp.salary || 25000,
      attendance: "Present",
      isActive: true,
    };
  } catch (e) {
    console.error("API createUser error:", e);
    return null;
  }
},

  async updateUser(id: string | number, emp: Partial<Employee> & { password?: string; firstName?: string; lastName?: string }): Promise<boolean> {
    try {
      const parts = (emp.name || '').trim().split(' ');
      const firstName = emp.firstName || parts[0] || '';
      const lastName = emp.lastName || parts.slice(1).join(' ') || '';

      const payload: any = {
        id: isNaN(Number(id)) ? id : Number(id),
        ...(firstName ? { firstName } : {}),
        ...(lastName ? { lastName } : {}),
        ...(emp.email ? { email: emp.email } : {}),
        ...(emp.phone ? { mobileNumber: emp.phone, phone: emp.phone } : {}),
        ...(emp.role ? { role: emp.role } : {}),
        ...(emp.isActive !== undefined ? { isActive: emp.isActive } : {})
      };

      console.log(`🌐 [API REQ] PUT /api/v1/users/${id} Payload:`, payload);
      const res = await fetch(`${API_BASE}/users/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      console.log(`✅ [API RES] PUT /api/v1/users/${id} Status:`, res.status);
      return res.ok;
    } catch (e) {
      console.error('API updateUser error:', e);
      return false;
    }
  },

  async deleteUser(id: string | number): Promise<boolean> {
    try {
      console.log(`🌐 [API REQ] DELETE /api/v1/users/${id}`);
      const res = await fetch(`${API_BASE}/users/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      console.log(`✅ [API RES] DELETE /api/v1/users/${id} Status:`, res.status);
      return res.ok;
    } catch (e) {
      console.error('API deleteUser error:', e);
      return false;
    }
  },

  async activateUser(id: string | number): Promise<boolean> {
    try {
      console.log(`🌐 [API REQ] PATCH /api/v1/users/${id}/activate`);
      const res = await fetch(`${API_BASE}/users/${id}/activate`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      console.log(`✅ [API RES] PATCH /api/v1/users/${id}/activate Status:`, res.status);
      return res.ok;
    } catch (e) {
      console.error('API activateUser error:', e);
      return false;
    }
  },

  async deactivateUser(id: string | number): Promise<boolean> {
    try {
      console.log(`🌐 [API REQ] PATCH /api/v1/users/${id}/deactivate`);
      const res = await fetch(`${API_BASE}/users/${id}/deactivate`, {
        method: 'PATCH',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      console.log(`✅ [API RES] PATCH /api/v1/users/${id}/deactivate Status:`, res.status);
      return res.ok;
    } catch (e) {
      console.error('API deactivateUser error:', e);
      return false;
    }
  },

  async resetUserPassword(id: string | number, newPassword?: string): Promise<boolean> {
    try {
      const pwd = newPassword || 'Bhojan@2026!';
      const payload = {
        newPassword: pwd,
        confirmPassword: pwd,
        password: pwd
      };
      console.log(`🌐 [API REQ] PATCH /api/v1/users/${id}/reset-password Payload:`, payload);
      const res = await fetch(`${API_BASE}/users/${id}/reset-password`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      console.log(`✅ [API RES] PATCH /api/v1/users/${id}/reset-password Status:`, res.status);
      return res.ok;
    } catch (e) {
      console.error('API resetUserPassword error:', e);
      return false;
    }
  },

  async fetchAccessUsers(): Promise<AccessUserItem[] | null> {
    try {
      const res = await fetch(`${API_BASE}/users`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data)) return null;
      return data.map((u: any) => ({
        id: Number(u.id),
        restaurantId: u.restaurantId ?? null,
        branchId: u.branchId ?? null,
        branchIds: Array.isArray(u.branchIds) ? u.branchIds.map(Number) : [],
        roleId: u.roleId ?? null,
        firstName: u.firstName || '',
        lastName: u.lastName || '',
        mobileNumber: u.mobileNumber || '',
        email: u.email || '',
        profileImage: u.profileImage || null,
        isActive: u.isActive !== undefined ? Boolean(u.isActive) : true
      }));
    } catch (e) {
      console.warn('Failed to fetch access users:', e);
      return null;
    }
  },

  async fetchRolesList(): Promise<RoleOption[] | null> {
    try {
      const res = await fetch(`${API_BASE}/roles`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data)) return null;
      return data.map((r: any) => ({
        id: Number(r.id),
        roleName: r.roleName || r.name || `Role #${r.id}`
      }));
    } catch (e) {
      console.warn('Failed to fetch roles list:', e);
      return null;
    }
  },

  async createAccessUser(payload: {
    restaurantId?: number | null;
    branchId?: number | null;
    branchIds?: number[];
    roleId?: number | null;
    firstName: string;
    lastName: string;
    mobileNumber?: string;
    email: string;
    password: string;
  }): Promise<{ ok: boolean; data?: AccessUserItem; error?: string }> {
    try {
      const res = await fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          restaurantId: payload.restaurantId ?? null,
          branchId: payload.branchId ?? null,
          branchIds: payload.branchIds ?? null,
          roleId: payload.roleId || 3,
          firstName: payload.firstName.trim(),
          lastName: payload.lastName.trim(),
          mobileNumber: payload.mobileNumber?.trim() || null,
          email: payload.email.trim(),
          password: payload.password,
          profileImage: null
        })
      });
      handle401Unauthorized(res);
      const text = await res.text();
      if (!res.ok) {
        return { ok: false, error: text || `HTTP ${res.status}` };
      }
      const u = text ? JSON.parse(text) : null;
      return {
        ok: true,
        data: u
          ? {
              id: Number(u.id),
              restaurantId: u.restaurantId ?? null,
              branchId: u.branchId ?? null,
              branchIds: Array.isArray(u.branchIds) ? u.branchIds.map(Number) : [],
              roleId: u.roleId ?? null,
              firstName: u.firstName || payload.firstName,
              lastName: u.lastName || payload.lastName,
              mobileNumber: u.mobileNumber || payload.mobileNumber || '',
              email: u.email || payload.email,
              isActive: u.isActive !== undefined ? Boolean(u.isActive) : true
            }
          : undefined
      };
    } catch (e: any) {
      return { ok: false, error: e?.message || 'Network error creating user' };
    }
  },

  async updateAccessUser(
    id: number,
    payload: {
      restaurantId?: number | null;
      branchId?: number | null;
      branchIds?: number[];
      roleId?: number | null;
      firstName: string;
      lastName: string;
      mobileNumber?: string;
    }
  ): Promise<{ ok: boolean; error?: string }> {
    try {
      const res = await fetch(`${API_BASE}/users/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          restaurantId: payload.restaurantId ?? null,
          branchId: payload.branchId ?? null,
          branchIds: payload.branchIds ?? null,
          roleId: payload.roleId || null,
          firstName: payload.firstName.trim(),
          lastName: payload.lastName.trim(),
          mobileNumber: payload.mobileNumber?.trim() || null,
          profileImage: null
        })
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        const text = await res.text();
        return { ok: false, error: text || `HTTP ${res.status}` };
      }
      return { ok: true };
    } catch (e: any) {
      return { ok: false, error: e?.message || 'Network error updating user' };
    }
  },

  async fetchRestaurants(): Promise<RestaurantStoreItem[] | null> {
    try {
      const res = await fetch(`${API_BASE}/restaurants`, { headers: getAuthHeaders() });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      return Array.isArray(data) ? data : null;
    } catch {
      return null;
    }
  },

  async fetchRolePermissions(roleId: number): Promise<RolePermissionItem[] | null> {
    try {
      const res = await fetch(`${API_BASE}/roles/${roleId}/permissions`, { headers: getAuthHeaders() });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      return Array.isArray(data) ? data : null;
    } catch {
      return null;
    }
  },

  async updateRolePermissions(roleId: number, allowedPermissionKeys: string[]): Promise<RolePermissionItem[] | null> {
    try {
      const res = await fetch(`${API_BASE}/roles/${roleId}/permissions`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ allowedPermissionKeys })
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      return Array.isArray(data) ? data : null;
    } catch {
      return null;
    }
  },
 // --- ATTENDANCE API ---
  async fetchAttendanceList(): Promise<AttendanceRecord[] | null> {
    try {
      console.log(`🌐 [API REQ] GET /api/v1/attendance`);
      const res = await fetch(`${API_BASE}/attendance`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      console.log(`✅ [API RES] GET /api/v1/attendance Data:`, data);
      return Array.isArray(data) ? data : (data.items || data.attendance || []);
    } catch (e) {
      console.error('API fetchAttendanceList error:', e);
      return null;
    }
  },

  async fetchAttendanceById(id: string | number): Promise<AttendanceRecord | null> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      console.log(`🌐 [API REQ] GET /api/v1/attendance/${numId}`);
      const res = await fetch(`${API_BASE}/attendance/${numId}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.error(`API fetchAttendanceById ${id} error:`, e);
      return null;
    }
  },

  async checkInAttendance(req: { userId: string | number; notes?: string; date?: string; time?: string; shift?: string }): Promise<AttendanceRecord | null> {
    try {
      const numUserId = parseInt(String(req.userId).replace(/\D/g, ''), 10) || req.userId;
      const payload = {
        userId: numUserId,
        notes: req.notes || 'Normal shift check-in',
        date: req.date || new Date().toISOString().split('T')[0],
        time: req.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        shift: req.shift || 'Morning'
      };
      console.log(`🌐 [API REQ] POST /api/v1/attendance/check-in Payload:`, payload);
      const res = await fetch(`${API_BASE}/attendance/check-in`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json().catch(() => null);
      console.log(`✅ [API RES] POST /api/v1/attendance/check-in Result:`, data);
      return data;
    } catch (e) {
      console.error('API checkInAttendance error:', e);
      return null;
    }
  },

  async checkOutAttendance(req: { userId: string | number; attendanceId?: string | number; notes?: string; date?: string; time?: string }): Promise<AttendanceRecord | null> {
    try {
      const numUserId = parseInt(String(req.userId).replace(/\D/g, ''), 10) || req.userId;
      const numAttId = req.attendanceId ? (parseInt(String(req.attendanceId).replace(/\D/g, ''), 10) || req.attendanceId) : undefined;
      const payload = {
        userId: numUserId,
        attendanceId: numAttId,
        notes: req.notes || 'Completed shift check-out',
        date: req.date || new Date().toISOString().split('T')[0],
        time: req.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      console.log(`🌐 [API REQ] POST /api/v1/attendance/check-out Payload:`, payload);
      const res = await fetch(`${API_BASE}/attendance/check-out`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json().catch(() => null);
      console.log(`✅ [API RES] POST /api/v1/attendance/check-out Result:`, data);
      return data;
    } catch (e) {
      console.error('API checkOutAttendance error:', e);
      return null;
    }
  },

  async updateAttendance(id: string | number, req: { status?: string; notes?: string; shift?: string; checkInTime?: string; checkOutTime?: string; userId?: string | number }): Promise<AttendanceRecord | null> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      const payload: any = { id: numId, ...req };
      if (req.userId) {
        payload.userId = parseInt(String(req.userId).replace(/\D/g, ''), 10) || req.userId;
      }
      console.log(`🌐 [API REQ] PUT /api/v1/attendance/${numId} Payload:`, payload);
      const res = await fetch(`${API_BASE}/attendance/${numId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json().catch(() => null);
      console.log(`✅ [API RES] PUT /api/v1/attendance/${numId} Result:`, data);
      return data;
    } catch (e) {
      console.error(`API updateAttendance ${id} error:`, e);
      return null;
    }
  },

  async deleteAttendance(id: string | number): Promise<boolean> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      console.log(`🌐 [API REQ] DELETE /api/v1/attendance/${numId}`);
      const res = await fetch(`${API_BASE}/attendance/${numId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      console.log(`✅ [API RES] DELETE /api/v1/attendance/${numId} Status:`, res.status);
      return res.ok;
    } catch (e) {
      console.error(`API deleteAttendance ${id} error:`, e);
      return false;
    }
  },
     // --- REVIEWS ---
  async fetchReviews(): Promise<Review[] | null> {
    try {
      console.log(`🌐 [API REQ] GET /api/v1/reviews`);
      const res = await fetch(`${API_BASE}/reviews`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data)) return null;

      return data.map((rev: any, idx: number) => {
                const custName = rev.name || rev.customerName || (rev.customer?.firstName ? `${rev.customer.firstName} ${rev.customer.lastName || ''}`.trim() : null) || 'Customer';

        return {
          id: rev.id ? String(rev.id) : `rev${idx + 1}`,
          name: custName,
          rating: rev.rating || 5,
          comment: rev.reviewText || rev.comment || 'Excellent food and hospitality!',
          date: rev.createdAt ? rev.createdAt.split('T')[0] : (rev.date || '2026-08-01'),
          status: rev.status || 'Approved'
        };
      });
    } catch (e) {
      console.warn('Failed to fetch reviews from API:', e);
      return null;
    }
  },

  async fetchReviewById(id: string | number): Promise<Review | null> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      console.log(`🌐 [API REQ] GET /api/v1/reviews/${numId}`);
      const res = await fetch(`${API_BASE}/reviews/${numId}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const rev = await res.json();
            const custName = rev.name || rev.customerName || (rev.customer?.firstName ? `${rev.customer.firstName} ${rev.customer.lastName || ''}`.trim() : null) || 'Customer';

      return {
        id: rev.id ? String(rev.id) : String(id),
        name: custName,
        rating: rev.rating || 5,
        comment: rev.reviewText || rev.comment || '',
        date: rev.createdAt ? rev.createdAt.split('T')[0] : (rev.date || '2026-08-01'),
        status: rev.status || 'Approved'
      };
    } catch (e) {
      console.error(`API fetchReviewById ${id} error:`, e);
      return null;
    }
  },

  async createReview(rev: { rating: number; reviewText?: string; comment?: string; name?: string }) {
    try {
      console.log(`🌐 [API REQ] POST /api/v1/reviews`);
      const payload = {
        rating: rev.rating,
        reviewText: rev.reviewText || rev.comment || '',
         name: rev.name || 'Customer',
        customerName: rev.name || 'Customer'
      };
      const res = await fetch(`${API_BASE}/reviews`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.error('API create review error:', e);
      return null;
    }
  },

  async updateReview(id: string | number, rev: { rating?: number; reviewText?: string; comment?: string; name?: string; status?: string }) {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      console.log(`🌐 [API REQ] PUT /api/v1/reviews/${numId}`);
      const payload = {
        rating: rev.rating,
        reviewText: rev.reviewText || rev.comment || '',
        name: rev.name,
                customerName: rev.name,

        status: rev.status || 'Approved'
      };
      const res = await fetch(`${API_BASE}/reviews/${numId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.error(`API updateReview ${id} error:`, e);
      return null;
    }
  },

  async deleteReview(id: string | number): Promise<boolean> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      console.log(`🌐 [API REQ] DELETE /api/v1/reviews/${numId}`);
      const res = await fetch(`${API_BASE}/reviews/${numId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.error(`API deleteReview ${id} error:`, e);
      return false;
    }
  },
// --- REPORTS ---
  async fetchSalesReport(): Promise<SalesReportData | null> {
    try {
      const res = await fetch(`${API_BASE}/reports/sales`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to fetch sales report:', e);
      return null;
    }
  },

  async fetchOrderReport(): Promise<OrderReportData | null> {
    try {
      const res = await fetch(`${API_BASE}/reports/order`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to fetch order report:', e);
      return null;
    }
  },

  async fetchInventoryReport(): Promise<InventoryReportData | null> {
    try {
      const res = await fetch(`${API_BASE}/reports/inventory`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to fetch inventory report:', e);
      return null;
    }
  },

  async fetchPaymentReport(): Promise<PaymentReportData | null> {
    try {
      const res = await fetch(`${API_BASE}/reports/payment`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to fetch payment report:', e);
      return null;
    }
  },

  async fetchGstReport(): Promise<GstReportData | null> {
    try {
      const res = await fetch(`${API_BASE}/reports/gst`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to fetch GST report:', e);
      return null;
    }
  },
// --- EXPENSES ---
  async fetchExpenses(): Promise<ExpenseItem[] | null> {
    try {
      const res = await fetch(`${API_BASE}/expenses`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to fetch expenses:', e);
      return null;
    }
  },

  async fetchExpenseReport(): Promise<ExpenseReportData | null> {
    try {
      const res = await fetch(`${API_BASE}/expenses/report`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to fetch expense report:', e);
      return null;
    }
  },

  async fetchExpenseById(id: number | string): Promise<ExpenseItem | null> {
    try {
      const res = await fetch(`${API_BASE}/expenses/${id}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn(`Failed to fetch expense ${id}:`, e);
      return null;
    }
  },

  async createExpense(data: CreateExpenseRequest): Promise<ExpenseItem | null> {
    try {
      const res = await fetch(`${API_BASE}/expenses`, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to create expense:', e);
      return null;
    }
  },

  async updateExpense(id: number | string, data: UpdateExpenseRequest): Promise<ExpenseItem | null> {
    try {
      const res = await fetch(`${API_BASE}/expenses/${id}`, {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn(`Failed to update expense ${id}:`, e);
      return null;
    }
  },

  async deleteExpense(id: number | string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/expenses/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.warn(`Failed to delete expense ${id}:`, e);
      return false;
    }
  },

  // --- EXPENSE CATEGORIES ---
  async fetchExpenseCategories(): Promise<ExpenseCategoryItem[] | null> {
    try {
      const res = await fetch(`${API_BASE}/expense-categories`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to fetch expense categories:', e);
      return null;
    }
  },

  async fetchExpenseCategoryById(id: number | string): Promise<ExpenseCategoryItem | null> {
    try {
      const res = await fetch(`${API_BASE}/expense-categories/${id}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn(`Failed to fetch expense category ${id}:`, e);
      return null;
    }
  },

  async createExpenseCategory(data: CreateExpenseCategoryRequest): Promise<ExpenseCategoryItem | null> {
    try {
      const res = await fetch(`${API_BASE}/expense-categories`, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to create expense category:', e);
      return null;
    }
  },

  async updateExpenseCategory(id: number | string, data: UpdateExpenseCategoryRequest): Promise<ExpenseCategoryItem | null> {
    try {
      const res = await fetch(`${API_BASE}/expense-categories/${id}`, {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn(`Failed to update expense category ${id}:`, e);
      return null;
    }
  },

  async deleteExpenseCategory(id: number | string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/expense-categories/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.warn(`Failed to delete expense category ${id}:`, e);
      return false;
    }
  },

   // --- SETTINGS ---
  async fetchSettings(): Promise<SettingsData | null> {
    try {
      const res = await fetch(`${API_BASE}/settings`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to fetch settings from API:', e);
      return null;
    }
  },

  async updateSettings(data: UpdateSettingsRequest): Promise<SettingsData | null> {
    try {
      const res = await fetch(`${API_BASE}/settings`, {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to update settings API:', e);
      return null;
    }
  },

  async fetchTaxSettings(): Promise<TaxSettingsData | null> {
    try {
      const res = await fetch(`${API_BASE}/settings/tax`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to fetch tax settings from API:', e);
      return null;
    }
  },

  async updateTaxSettings(data: UpdateTaxSettingsRequest): Promise<TaxSettingsData | null> {
    try {
      const res = await fetch(`${API_BASE}/settings/tax`, {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to update tax settings API:', e);
      return null;
    }
  },

  async fetchPrinterSettings(): Promise<PrinterSettingsData | null> {
    try {
      const res = await fetch(`${API_BASE}/settings/printer`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to fetch printer settings from API:', e);
      return null;
    }
  },

  async updatePrinterSettings(data: UpdatePrinterSettingsRequest): Promise<PrinterSettingsData | null> {
    try {
      const res = await fetch(`${API_BASE}/settings/printer`, {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to update printer settings API:', e);
      return null;
    }
  },

  async fetchBusinessHours(): Promise<BusinessHoursData | null> {
    try {
      const res = await fetch(`${API_BASE}/settings/business-hours`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to fetch business hours from API:', e);
      return null;
    }
  },

  async updateBusinessHours(data: UpdateBusinessHoursRequest): Promise<BusinessHoursData | null> {
    try {
      const res = await fetch(`${API_BASE}/settings/business-hours`, {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to update business hours API:', e);
      return null;
    }
  },
   // --- BRANCHES ---
  async fetchBranches(): Promise<BranchItem[] | null> {
    try {
      const res = await fetch(`${API_BASE}/branches`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to fetch branches from API:', e);
      return null;
    }
  },

  async fetchBranchById(id: number | string): Promise<BranchItem | null> {
    try {
      const res = await fetch(`${API_BASE}/branches/${id}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn(`Failed to fetch branch ${id} from API:`, e);
      return null;
    }
  },

  async createBranch(data: CreateBranchRequest): Promise<BranchItem | null> {
    try {
      const normalizeTimeOnly = (val?: string | null): string | null => {
        if (!val || !val.trim()) return null;
        const s = val.trim();
        const ampmMatch = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i);
        if (ampmMatch) {
          let h = parseInt(ampmMatch[1], 10);
          const m = ampmMatch[2];
          const sec = ampmMatch[3] || '00';
          const mer = ampmMatch[4].toUpperCase();
          if (mer === 'PM' && h < 12) h += 12;
          if (mer === 'AM' && h === 12) h = 0;
          return `${String(h).padStart(2, '0')}:${m}:${sec}`;
        }
        const isoMatch = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
        if (isoMatch) {
          return `${String(parseInt(isoMatch[1], 10)).padStart(2, '0')}:${isoMatch[2]}:${isoMatch[3] || '00'}`;
        }
        return null;
      };

      const payload = {
        ...data,
        restaurantId: Number(data.restaurantId) || 1,
        latitude: data.latitude !== undefined && data.latitude !== null && !Number.isNaN(Number(data.latitude)) ? Number(data.latitude) : null,
        longitude: data.longitude !== undefined && data.longitude !== null && !Number.isNaN(Number(data.longitude)) ? Number(data.longitude) : null,
        openingTime: normalizeTimeOnly(data.openingTime),
        closingTime: normalizeTimeOnly(data.closingTime),
      };

      const res = await fetch(`${API_BASE}/branches`, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('Failed to create branch API:', e);
      return null;
    }
  },

  async updateBranch(id: number | string, data: UpdateBranchRequest): Promise<BranchItem | null> {
    try {
      const normalizeTimeOnly = (val?: string | null): string | null => {
        if (!val || !val.trim()) return null;
        const s = val.trim();
        const ampmMatch = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i);
        if (ampmMatch) {
          let h = parseInt(ampmMatch[1], 10);
          const m = ampmMatch[2];
          const sec = ampmMatch[3] || '00';
          const mer = ampmMatch[4].toUpperCase();
          if (mer === 'PM' && h < 12) h += 12;
          if (mer === 'AM' && h === 12) h = 0;
          return `${String(h).padStart(2, '0')}:${m}:${sec}`;
        }
        const isoMatch = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
        if (isoMatch) {
          return `${String(parseInt(isoMatch[1], 10)).padStart(2, '0')}:${isoMatch[2]}:${isoMatch[3] || '00'}`;
        }
        return null;
      };

      const payload = {
        ...data,
        latitude: data.latitude !== undefined && data.latitude !== null && !Number.isNaN(Number(data.latitude)) ? Number(data.latitude) : null,
        longitude: data.longitude !== undefined && data.longitude !== null && !Number.isNaN(Number(data.longitude)) ? Number(data.longitude) : null,
        openingTime: normalizeTimeOnly(data.openingTime),
        closingTime: normalizeTimeOnly(data.closingTime),
      };

      const res = await fetch(`${API_BASE}/branches/${id}`, {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn(`Failed to update branch ${id} API:`, e);
      return null;
    }
  },

  async deleteBranch(id: number | string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/branches/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.warn(`Failed to delete branch ${id} API:`, e);
      return false;
    }
  },

  // --- SUPPLIERS ---
  async fetchSuppliers(): Promise<any[] | null> {
    try {
      const res = await fetch(`${API_BASE}/suppliers`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data)) return null;

      return data.map((s: any, idx: number) => {
         const phone = s.mobileNumber || s.phone || s.contactNumber || s.contact || '+91 98452 11040';
        const gstin = s.gstNumber || s.gstin || s.taxId || '07AAAAA0000A1Z5';
        return {
         id: s.id ? String(s.id) : `sup_${idx + 1}`,
          name: s.supplierName || s.name || s.vendorName || `Supplier #${s.id || idx + 1}`,
          contactPerson: s.contactPerson || s.contactName || s.contact || 'Sohan Lal',
          phone: phone,
          mobileNumber: phone,
          email: s.email || 'supplier@bhojan.com',
          address: s.address || 'Local Mandi',
          gstin: gstin,
          gstNumber: gstin,
          category: s.category || s.suppliedItems || s.items || 'General Supplies',
          rating: s.rating || '5.0 Star Rated'
        };
      });
    } catch (e) {
      console.warn('Failed to fetch suppliers from API:', e);
      return null;
    }
  },

  async getSupplierById(id: string | number): Promise<any | null> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      const res = await fetch(`${API_BASE}/suppliers/${numId}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) return null;
      const s = await res.json();
      if (!s) return null;
       const phone = s.mobileNumber || s.phone || s.contactNumber || s.contact || '+91 98452 11040';
      const gstin = s.gstNumber || s.gstin || s.taxId || '07AAAAA0000A1Z5';
      return {
        id: s.id ? String(s.id) : String(id),
        name: s.supplierName || s.name || s.vendorName || `Supplier #${s.id}`,
        contactPerson: s.contactPerson || s.contactName || '',
         phone: phone,
        mobileNumber: phone,
       // phone: s.phone || s.contactNumber || s.mobileNumber || '',
        email: s.email || '',
        address: s.address || '',
         gstin: gstin,
        gstNumber: gstin,
       // gstin: s.gstin || s.gstNumber || '',
        category: s.category || s.suppliedItems || 'General Supplies',
        rating: s.rating || '5.0 Star Rated'
      };
    } catch (e) {
      console.warn(`Failed to fetch supplier ${id} from API:`, e);
      return null;
    }
  },

  async createSupplier(sup: {
    name: string;
    contactPerson?: string;
    phone: string;
    email?: string;
    address?: string;
    gstin?: string;
    category?: string;
    rating?: string;
  }): Promise<any | null> {
    try {
       const gstinVal = sup.gstin || '07AAAAA0000A1Z5';
      const phoneVal = sup.phone || '+91 98452 11040';

      const payload = {
        supplierName: sup.name,
        name: sup.name,
        contactPerson: sup.contactPerson || '',
         phone: phoneVal,
        contactNumber: phoneVal,
        mobileNumber: phoneVal,
        email: sup.email || '',
        address: sup.address || '',
         gstin: gstinVal,
        gstNumber: gstinVal,
     
        category: sup.category || 'General Supplies',
        suppliedItems: sup.category || 'General Supplies'
      };

      console.log('Sending CreateSupplier payload to backend:', JSON.stringify(payload, null, 2));

      const res = await fetch(`${API_BASE}/suppliers`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      const data = res.ok ? await res.json().catch(() => null) : null;
       const resPhone = data?.mobileNumber || data?.phone || data?.contactNumber || phoneVal;
      const resGstin = data?.gstNumber || data?.gstin || gstinVal;

      return {
        id: data?.id ? String(data.id) : `sup_${Date.now()}`,
        name: data?.supplierName || data?.name || sup.name,
        contactPerson: data?.contactPerson || sup.contactPerson || '',
          phone: resPhone,
        mobileNumber: resPhone,
            email: data?.email || sup.email || '',
        address: data?.address || sup.address || '',
         gstin: resGstin,
        gstNumber: resGstin,     
        category: data?.category || sup.category || 'General Supplies',
        rating: sup.rating || '5.0 Star Rated'
      };
    } catch (e) {
      console.error('API create supplier error:', e);
      return null;
    }
  },

  async updateSupplier(id: string | number, sup: Partial<{
    name: string;
    contactPerson?: string;
    phone: string;
    email?: string;
    address?: string;
    gstin?: string;
    category?: string;
    rating?: string;
  }>): Promise<boolean> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      const payload: any = {};
      if (sup.name !== undefined) {
        payload.supplierName = sup.name;
        payload.name = sup.name;
      }
      if (sup.contactPerson !== undefined) {
        payload.contactPerson = sup.contactPerson;
        payload.contactName = sup.contactPerson;
      }
      if (sup.phone !== undefined) {
        payload.phone = sup.phone;
        payload.contactNumber = sup.phone;
          payload.mobileNumber = sup.phone;
      }
      if (sup.email !== undefined) payload.email = sup.email;
      if (sup.address !== undefined) payload.address = sup.address;
       if (sup.gstin !== undefined) {
        payload.gstin = sup.gstin;
        payload.gstNumber = sup.gstin;
      }
      if (sup.gstin !== undefined) payload.gstin = sup.gstin;
      if (sup.category !== undefined) {
        payload.category = sup.category;
        payload.suppliedItems = sup.category;
      }

      console.log(`Sending UpdateSupplier (${numId}) payload to backend:`, JSON.stringify(payload, null, 2));

      const res = await fetch(`${API_BASE}/suppliers/${numId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.error(`API update supplier ${id} error:`, e);
      return false;
    }
  },

  async deleteSupplier(id: string | number): Promise<boolean> {
    try {
      const numId = parseInt(String(id).replace(/\D/g, ''), 10) || id;
      const res = await fetch(`${API_BASE}/suppliers/${numId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.error(`API delete supplier ${id} error:`, e);
      return false;
    }
  },
  // --- CMS: HERO SECTION ---
  async fetchHeroSection(restaurantId: number = 1): Promise<HeroSectionApi[]> {
    try {
      let res = await fetch(`${API_BASE}/hero-section/restaurant/${restaurantId}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        res = await fetch(`${API_BASE}/hero-section?restaurantId=${restaurantId}`, {
          headers: getAuthHeaders()
        });
        handle401Unauthorized(res);
      }
      if (!res.ok) {
        res = await fetch(`${API_BASE}/hero-section`, {
          headers: getAuthHeaders()
        });
        handle401Unauthorized(res);
      }
      if (!res.ok) return [];
      const json = await res.json();
      const raw = Array.isArray(json) ? json : (json?.data || json?.result || (json ? [json] : []));
      return Array.isArray(raw) ? raw.filter(Boolean) : [];
    } catch (e) {
      console.warn('API fetch hero-section error:', e);
      return [];
    }
  },

  async createHeroSection(payload: HeroSectionApi): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/hero-section`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        const err = await res.text().catch(() => '');
        console.warn(`[createHeroSection] Status ${res.status}: ${err}`);
        return null;
      }
      return await res.json().catch(() => ({ success: true }));
    } catch (e) {
      console.error('API create hero-section error:', e);
      return null;
    }
  },

  async updateHeroSection(id: number, payload: Partial<HeroSectionApi>): Promise<any> {
    try {
      const body = { id, ...payload };
      let res = await fetch(`${API_BASE}/hero-section/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(body)
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        res = await fetch(`${API_BASE}/hero-section`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(body)
        });
        handle401Unauthorized(res);
      }
      return res.ok ? await res.json().catch(() => ({ success: true })) : null;
    } catch (e) {
      console.error('API update hero-section error:', e);
      return null;
    }
  },

  async deleteHeroSection(id: number): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/hero-section/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.error('API delete hero-section error:', e);
      return false;
    }
  },

  // --- CMS: ABOUT US ---
 async fetchAboutUs(restaurantId: number = 1): Promise<AboutUsApi[]> {
  try {
    const res = await fetch(
      `${API_BASE}/about-us/restaurant/${restaurantId}`,
      {
        method: 'GET',
        headers: getAuthHeaders()
      }
    );

    handle401Unauthorized(res);

    if (!res.ok) {
      const error = await res.text().catch(() => '');
      console.warn(
        `[fetchAboutUs] Status ${res.status}: ${error}`
      );
      return [];
    }

    const json = await res.json();

    console.log('ABOUT US RAW RESPONSE:', json);

    // Backend now returns an ARRAY
    if (Array.isArray(json)) {
      return json;
    }

    return [];

  } catch (e) {
    console.error('API fetch about-us error:', e);
    return [];
  }
},
async createAboutUs(payload: AboutUsApi): Promise<any> {
  try {
    const headers = getAuthHeaders();

    console.log('CREATE ABOUT US PAYLOAD:', payload);
    console.log('CREATE ABOUT US AUTH:', headers.Authorization ? 'PRESENT' : 'MISSING');

    const res = await fetch(`${API_BASE}/about-us`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(payload)
    });

    console.log('ABOUT US STATUS:', res.status);

    handle401Unauthorized(res);

    if (!res.ok) {
      const error = await res.text();
      console.error('ABOUT US ERROR:', error);
      return null;
    }

    return await res.json();

  } catch (e) {
    console.error('API create about-us error:', e);
    return null;
  }
},
  
async updateAboutUs(
  id: number,
  payload: Partial<AboutUsApi>
): Promise<any> {
  try {
    const body = {
      id,
      ...payload
    };

    const res = await fetch(`${API_BASE}/about-us/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(body)
    });

    handle401Unauthorized(res);

    if (!res.ok) {
      const error = await res.text().catch(() => '');
      console.error(
        `[updateAboutUs] Status ${res.status}: ${error}`
      );
      return null;
    }

    return await res.json().catch(() => ({
      success: true
    }));

  } catch (e) {
    console.error('API update about-us error:', e);
    return null;
  }
},
  async deleteAboutUs(id: number): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/about-us/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });

    handle401Unauthorized(res);

    if (!res.ok) {
      const error = await res.text().catch(() => '');
      console.error(
        `[deleteAboutUs] Status ${res.status}: ${error}`
      );
      return false;
    }

    return true;

  } catch (e) {
    console.error('API delete about-us error:', e);
    return false;
  }
},

  // --- CMS: CONTACT US ---
  async fetchContactUs(restaurantId: number = 1): Promise<ContactUsApi[]> {
    try {
      let res = await fetch(`${API_BASE}/contact-us/restaurant/${restaurantId}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        res = await fetch(`${API_BASE}/contact-us?restaurantId=${restaurantId}`, {
          headers: getAuthHeaders()
        });
        handle401Unauthorized(res);
      }
      if (!res.ok) {
        res = await fetch(`${API_BASE}/contact-us`, {
          headers: getAuthHeaders()
        });
        handle401Unauthorized(res);
      }
      if (!res.ok) return [];
      const json = await res.json();
      const raw = Array.isArray(json) ? json : (json?.data || json?.result || (json ? [json] : []));
      return Array.isArray(raw) ? raw.filter(Boolean) : [];
    } catch (e) {
      console.warn('API fetch contact-us error:', e);
      return [];
    }
  },

  async createContactUs(payload: ContactUsApi): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/contact-us`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        const err = await res.text().catch(() => '');
        console.warn(`[createContactUs] Status ${res.status}: ${err}`);
        return null;
      }
      return await res.json().catch(() => ({ success: true }));
    } catch (e) {
      console.error('API create contact-us error:', e);
      return null;
    }
  },

  async updateContactUs(id: number, payload: Partial<ContactUsApi>): Promise<any> {
    try {
      const body = { id, ...payload };
      let res = await fetch(`${API_BASE}/contact-us/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(body)
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        res = await fetch(`${API_BASE}/contact-us`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(body)
        });
        handle401Unauthorized(res);
      }
      return res.ok ? await res.json().catch(() => ({ success: true })) : null;
    } catch (e) {
      console.error('API update contact-us error:', e);
      return null;
    }
  },

  async deleteContactUs(id: number): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/contact-us/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.error('API delete contact-us error:', e);
      return false;
    }
  },

  // --- CMS: TERMS AND CONDITIONS ---
  async fetchTermsAndConditions(restaurantId: number = 1): Promise<TermsAndConditionApi[]> {
    try {
      let res = await fetch(`${API_BASE}/termsandconditions/restaurant/${restaurantId}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        res = await fetch(`${API_BASE}/termsandconditions?restaurantId=${restaurantId}`, {
          headers: getAuthHeaders()
        });
        handle401Unauthorized(res);
      }
      if (!res.ok) {
        res = await fetch(`${API_BASE}/termsandconditions`, {
          headers: getAuthHeaders()
        });
        handle401Unauthorized(res);
      }
      if (!res.ok) return [];
      const json = await res.json();
      const raw = Array.isArray(json) ? json : (json?.data || json?.result || (json ? [json] : []));
      return Array.isArray(raw) ? raw.filter(Boolean) : [];
    } catch (e) {
      console.warn('API fetch termsandconditions error:', e);
      return [];
    }
  },

  async createTermsAndConditions(payload: TermsAndConditionApi): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/termsandconditions`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        const err = await res.text().catch(() => '');
        console.warn(`[createTermsAndConditions] Status ${res.status}: ${err}`);
        return null;
      }
      return await res.json().catch(() => ({ success: true }));
    } catch (e) {
      console.error('API create termsandconditions error:', e);
      return null;
    }
  },

  async updateTermsAndConditions(id: number, payload: Partial<TermsAndConditionApi>): Promise<any> {
    try {
      const body = { id, ...payload };
      let res = await fetch(`${API_BASE}/termsandconditions/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(body)
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        res = await fetch(`${API_BASE}/termsandconditions`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(body)
        });
        handle401Unauthorized(res);
      }
      return res.ok ? await res.json().catch(() => ({ success: true })) : null;
    } catch (e) {
      console.error('API update termsandconditions error:', e);
      return null;
    }
  },

  async deleteTermsAndConditions(id: number): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/termsandconditions/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.error('API delete termsandconditions error:', e);
      return false;
    }
  },

  // --- CMS: FAQS ---
  async fetchFaqs(restaurantId: number = 1): Promise<FAQApi[]> {
    try {
      let res = await fetch(`${API_BASE}/faqs/restaurant/${restaurantId}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        res = await fetch(`${API_BASE}/faqs?restaurantId=${restaurantId}`, {
          headers: getAuthHeaders()
        });
        handle401Unauthorized(res);
      }
      if (!res.ok) {
        res = await fetch(`${API_BASE}/faqs`, {
          headers: getAuthHeaders()
        });
        handle401Unauthorized(res);
      }
      if (!res.ok) return [];
      const json = await res.json();
      const raw = Array.isArray(json) ? json : (json?.data || json?.result || (json ? [json] : []));
      return Array.isArray(raw) ? raw.filter(Boolean) : [];
    } catch (e) {
      console.warn('API fetch faqs error:', e);
      return [];
    }
  },

  async createFaq(payload: FAQApi): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/faqs`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        const err = await res.text().catch(() => '');
        console.warn(`[createFaq] Status ${res.status}: ${err}`);
        return null;
      }
      return await res.json().catch(() => ({ success: true }));
    } catch (e) {
      console.error('API create faq error:', e);
      return null;
    }
  },

  async updateFaq(id: number, payload: Partial<FAQApi>): Promise<any> {
    try {
      const body = { id, ...payload };
      let res = await fetch(`${API_BASE}/faqs/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(body)
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        res = await fetch(`${API_BASE}/faqs`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(body)
        });
        handle401Unauthorized(res);
      }
      return res.ok ? await res.json().catch(() => ({ success: true })) : null;
    } catch (e) {
      console.error('API update faq error:', e);
      return null;
    }
  },

  async deleteFaq(id: number): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/faqs/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.error('API delete faq error:', e);
      return false;
    }
  },

  // --- CMS: GALLERIES ---
  async fetchGalleries(restaurantId: number = 1): Promise<GalleryApi[]> {
    try {
      let res = await fetch(`${API_BASE}/galleries/restaurant/${restaurantId}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        res = await fetch(`${API_BASE}/galleries?restaurantId=${restaurantId}`, {
          headers: getAuthHeaders()
        });
        handle401Unauthorized(res);
      }
      if (!res.ok) {
        res = await fetch(`${API_BASE}/galleries`, {
          headers: getAuthHeaders()
        });
        handle401Unauthorized(res);
      }
      if (!res.ok) return [];
      const json = await res.json();
      const raw = Array.isArray(json) ? json : (json?.data || json?.result || (json ? [json] : []));
      return Array.isArray(raw) ? raw.filter(Boolean) : [];
    } catch (e) {
      console.warn('API fetch galleries error:', e);
      return [];
    }
  },

  async createGallery(payload: GalleryApi): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/galleries`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        const err = await res.text().catch(() => '');
        console.warn(`[createGallery] Status ${res.status}: ${err}`);
        return null;
      }
      return await res.json().catch(() => ({ success: true }));
    } catch (e) {
      console.error('API create gallery error:', e);
      return null;
    }
  },

  async updateGallery(id: number, payload: Partial<GalleryApi>): Promise<any> {
    try {
      const body = { id, ...payload };
      let res = await fetch(`${API_BASE}/galleries/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(body)
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        res = await fetch(`${API_BASE}/galleries`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(body)
        });
        handle401Unauthorized(res);
      }
      return res.ok ? await res.json().catch(() => ({ success: true })) : null;
    } catch (e) {
      console.error('API update gallery error:', e);
      return null;
    }
  },

  async deleteGallery(id: number): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/galleries/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.error('API delete gallery error:', e);
      return false;
    }
  },

  // --- CMS: FOOTER ---
  async fetchFooter(restaurantId: number = 1): Promise<FooterApi[]> {
    try {
      let res = await fetch(`${API_BASE}/footer/restaurant/${restaurantId}`, {
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        res = await fetch(`${API_BASE}/footer?restaurantId=${restaurantId}`, {
          headers: getAuthHeaders()
        });
        handle401Unauthorized(res);
      }
      if (!res.ok) {
        res = await fetch(`${API_BASE}/footer`, {
          headers: getAuthHeaders()
        });
        handle401Unauthorized(res);
      }
      if (!res.ok) return [];
      const json = await res.json();
      const raw = Array.isArray(json) ? json : (json?.data || json?.result || (json ? [json] : []));
      return Array.isArray(raw) ? raw.filter(Boolean) : [];
    } catch (e) {
      console.warn('API fetch footer error:', e);
      return [];
    }
  },

  async createFooter(payload: FooterApi): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/footer`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        const err = await res.text().catch(() => '');
        console.warn(`[createFooter] Status ${res.status}: ${err}`);
        return null;
      }
      return await res.json().catch(() => ({ success: true }));
    } catch (e) {
      console.error('API create footer error:', e);
      return null;
    }
  },

  async updateFooter(id: number, payload: Partial<FooterApi>): Promise<any> {
    try {
      const body = { id, ...payload };
      let res = await fetch(`${API_BASE}/footer/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(body)
      });
      handle401Unauthorized(res);
      if (!res.ok) {
        res = await fetch(`${API_BASE}/footer`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(body)
        });
        handle401Unauthorized(res);
      }
      return res.ok ? await res.json().catch(() => ({ success: true })) : null;
    } catch (e) {
      console.error('API update footer error:', e);
      return null;
    }
  },

  async deleteFooter(id: number): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/footer/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      handle401Unauthorized(res);
      return res.ok;
    } catch (e) {
      console.error('API delete footer error:', e);
      return false;
    }
  }
};

// --- CMS INTERFACES ---
export interface HeroSectionApi {
  id?: number;
  restaurantId: number;
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl?: string;
  buttonText?: string;
  buttonUrl?: string;
}

export interface AboutUsApi {
  id?: number;
  restaurantId: number;
  title: string;
  shortDescription?: string;
  description?: string;
  imageUrl?: string;
  isActive?: boolean;
  isDeleted?: boolean;
  createdBy?: number;
  createdOn?: string;
  updatedBy?: number;
  updatedOn?: string;
}

export interface ContactUsApi {
  id?: number;
  restaurantId: number;
  address: string;
  phoneNumber: string;
  email: string;
  website?: string;
  workingHours?: string;
}

export interface TermsAndConditionApi {
  id?: number;
  restaurantId: number;
  title: string;
  content: string;
}

export interface FAQApi {
  id?: number;
  restaurantId: number;
  question: string;
  answer: string;
  displayOrder?: number;
}

export interface GalleryApi {
  id?: number;
  restaurantId: number;
  title: string;
  imageUrl: string;
  description?: string;
  displayOrder?: number;
}

export interface FooterApi {
  id?: number;
  restaurantId: number;
  description?: string;
  logoUrl?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  twitterUrl?: string;
  youtubeUrl?: string;
  linkedInUrl?: string;
  copyrightText?: string;
}



export interface CategoryItem {
  id: string | number;
  name: string;
  description?: string;
  isAvailable?: boolean;
}
export interface SalesReportData {
  totalOrders: number;
  totalSales: number;
  totalTax: number;
  totalDiscount: number;
  netSales: number;
}
export interface OrderReportData {
  totalOrders: number;
  placedOrders: number;
  acceptedOrders: number;
  preparingOrders: number;
  readyOrders: number;
  servedOrders: number;
  completedOrders: number;
  cancelledOrders: number;
}
export interface InventoryReportItem {
  id: number | string;
  ingredientCode: string;
  ingredientName: string;
  unit: string;
  currentStock: number;
  minimumStock: number;
  purchasePrice: number;
  isActive: boolean;
}
export interface InventoryReportData {
  totalIngredients: number;
  lowStockCount: number;
  totalStockValue: number;
  lowStockItems: InventoryReportItem[];
}

export interface PaymentReportData {
  totalPayments: number;
  totalAmount: number;
  successCount: number;
  successAmount: number;
  failedCount: number;
  refundedCount: number;
  refundedAmount: number;
}

export interface GstReportData {
  totalOrders: number;
  totalTaxableAmount: number;
  totalTaxCollected: number;
  grandTotal: number;
}
export interface ExpenseItem {
  id: number;
  expenseCategoryId: number;
  branchId?: number;
  expenseDate: string;
  amount: number;
  paymentMethod: string;
  description: string;
  isActive?: boolean;
}

export interface ExpenseCategorySummary {
  expenseCategoryId: number;
  totalAmount: number;
  count: number;
}

export interface ExpenseReportData {
  totalExpenses: number;
  totalCount: number;
  byCategory: ExpenseCategorySummary[];
}

export interface CreateExpenseRequest {
  expenseCategoryId: number;
  branchId?: number;
  expenseDate?: string;
  amount: number;
  paymentMethod: string;
  description: string;
}

export interface UpdateExpenseRequest {
  expenseCategoryId?: number;
  branchId?: number;
  expenseDate?: string;
  amount?: number;
  paymentMethod?: string;
  description?: string;
}

export interface ExpenseCategoryItem {
  id: number;
  categoryName: string;
  description: string;
  isActive?: boolean;
}

export interface CreateExpenseCategoryRequest {
  categoryName: string;
  description: string;
}

export interface UpdateExpenseCategoryRequest {
  categoryName: string;
  description: string;
}

export interface SettingsData {
  restaurantName?: string;
  corporateTitle?: string;
  contactHotline?: string;
  gstNumber?: string;
  corporateEmail?: string;
  address?: string;
  currencySymbol?: string;
  timeZone?: string;
  [key: string]: any;
}

export interface UpdateSettingsRequest {
  restaurantName?: string;
  corporateTitle?: string;
  contactHotline?: string;
  gstNumber?: string;
  corporateEmail?: string;
  address?: string;
  currencySymbol?: string;
  timeZone?: string;
  [key: string]: any;
}

export interface TaxSettingsData {
  gstRate?: number;
  cgstRate?: number;
  sgstRate?: number;
  serviceTaxRate?: number;
  gstNumber?: string;
  isTaxEnabled?: boolean;
  [key: string]: any;
}

export interface UpdateTaxSettingsRequest {
  gstRate?: number;
  cgstRate?: number;
  sgstRate?: number;
  serviceTaxRate?: number;
  gstNumber?: string;
  isTaxEnabled?: boolean;
  [key: string]: any;
}

export interface PrinterSettingsData {
  printerName?: string;
  printerIp?: string;
  paperWidth?: string;
  enableKotPrinting?: boolean;
  receiptCopies?: number;
  autoPrintReceipt?: boolean;
  [key: string]: any;
}

export interface UpdatePrinterSettingsRequest {
  printerName?: string;
  printerIp?: string;
  paperWidth?: string;
  enableKotPrinting?: boolean;
  receiptCopies?: number;
  autoPrintReceipt?: boolean;
  [key: string]: any;
}

export interface BusinessHoursData {
  weekdayOpening?: string;
  weekdayClosing?: string;
  weekendOpening?: string;
  weekendClosing?: string;
  isStoreOpen?: boolean;
  closingMessage?: string;
  [key: string]: any;
}

export interface UpdateBusinessHoursRequest {
  weekdayOpening?: string;
  weekdayClosing?: string;
  weekendOpening?: string;
  weekendClosing?: string;
  isStoreOpen?: boolean;
  closingMessage?: string;
  [key: string]: any;
}
export interface BranchItem {
  id: number;
  restaurantId: number;
  branchCode: string;
  branchName: string;
  mobileNumber: string;
  email: string;
  city: string;
  state: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  openingTime: string;
  closingTime: string;
  isMainBranch: boolean;
  isActive?: boolean;
}

export interface CreateBranchRequest {
  restaurantId: number;
  branchCode: string;
  branchName: string;
  mobileNumber: string;
  email: string;
  city: string;
  state: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  openingTime: string;
  closingTime: string;
  isMainBranch: boolean;
}

export interface UpdateBranchRequest {
  restaurantId?: number;
  branchCode?: string;
  branchName?: string;
  mobileNumber?: string;
  email?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  openingTime?: string;
  closingTime?: string;
  isMainBranch?: boolean;
}

function mapCategoryName(catName?: string): string {
  if (!catName) return 'Main Course';
  return String(catName).trim();
}

function mapCategoryToId(catName?: string, knownCategories?: CategoryItem[]): number {
  if (!catName) return 1;
  if (knownCategories && Array.isArray(knownCategories)) {
    const found = knownCategories.find(c => String(c.name).toLowerCase() === String(catName).toLowerCase());
    if (found && typeof found.id === 'number') return found.id;
    if (found && typeof found.id === 'string' && !isNaN(Number(found.id))) return Number(found.id);
  }
  const name = String(catName).toLowerCase();
  if (name.includes('starter') || name.includes('appetizer') || name.includes('snack')) return 1;
  if (name.includes('main')) return 2;
  if (name.includes('bread') || name.includes('naan') || name.includes('roti')) return 3;
  if (name.includes('dessert') || name.includes('sweet') || name.includes('ice')) return 4;
  if (name.includes('beverage') || name.includes('drink') || name.includes('lassi') || name.includes('tea')) return 5;
  const parsed = parseInt(catName, 10);
  return isNaN(parsed) ? 1 : parsed;
}
