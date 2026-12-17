# 📊 BhojanFlow Relational Database Schema Design (PostgreSQL)

This document provides a highly structured and complete relational database schema layout for **BhojanFlow**, designed to support a scalable, enterprise-ready Restaurant & POS Management platform.

---

## 📌 Database Overview
- **Database Engine:** PostgreSQL (15+)
- **Primary Keys:** UUID (v4) for distributed scalability
- **Naming Conventions:** `snake_case` for tables and columns
- **Timezones:** All timestamps are `TIMESTAMP WITH TIME ZONE` (UTC)

---

## 🗺️ Entity-Relationship Summary

```
                      [roles] <-----------------------+
                         |                            |
                         v                            |
                    [employees] <---+                 |
                     /    \         |                 |
                    /      \        |                 |
            [attendance]  [expenses] |                 |
                                    |                 |
   [categories]               [users]                 |
        |                        |                    |
        v                        v                    |
   [menu_items] <---------- [order_items] <------- [orders] <--- [customers]
     /      \                    |                    |              |
    v        v                   v                    v              v
[variants] [addons]     [order_addons]            [payments]   [loyalty_logs]
    |        |                                        |
    +---+----+                                        v
        |                                     [refunds/returns]
        v
    [recipes] ---> [ingredients] <--- [purchase_items] <--- [purchases] <--- [suppliers]
```

---

## 🍕 1. Menu Module (`menu_items`, `categories`, `variants`, `addons`)

### `categories`
Stores the menu categories (e.g., Starters, Mains, Desserts, Beverages).
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `name` | `VARCHAR(100)` | `NOT NULL`, `UNIQUE` | e.g., 'Starters', 'Biryani' |
| `slug` | `VARCHAR(100)` | `NOT NULL`, `UNIQUE` | URL friendly slug |
| `description`| `TEXT` | | Optional short summary |
| `image_url` | `VARCHAR(255)` | | Category illustration |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Active status |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Audit timestamp |

### `menu_items`
Core catalog items.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `category_id`| `UUID` | `NOT NULL REFERENCES categories(id) ON DELETE RESTRICT` | Link to category |
| `name` | `VARCHAR(150)` | `NOT NULL` | Dish name |
| `description`| `TEXT` | | Dish descriptions, ingredients, allergens |
| `price` | `NUMERIC(10, 2)`| `NOT NULL CHECK (price >= 0.00)` | Base price |
| `is_veg` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Vegetarian flag |
| `is_available`| `BOOLEAN`| `NOT NULL DEFAULT TRUE` | Availability flag (e.g., 86'ed items) |
| `image_url` | `VARCHAR(255)` | | Dish image |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Audit timestamp |

### `menu_item_variants`
Different portion sizes or options (e.g., Small, Medium, Large, Half, Full).
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `menu_item_id`| `UUID` | `NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE` | Main item |
| `name` | `VARCHAR(100)` | `NOT NULL` | e.g., 'Medium', 'Full Plate' |
| `additional_price` | `NUMERIC(10, 2)`| `NOT NULL DEFAULT 0.00 CHECK (additional_price >= 0.00)` | Surcharge on base price |
| `is_available`| `BOOLEAN`| `NOT NULL DEFAULT TRUE` | Variant availability status |

### `menu_item_addons`
Extra additions/modifiers (e.g., Extra Cheese, Wheat Base, Ice Cream Scoop).
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `menu_item_id`| `UUID` | `REFERENCES menu_items(id) ON DELETE CASCADE` | Item-specific addon (NULL if global) |
| `name` | `VARCHAR(100)` | `NOT NULL` | Add-on description |
| `price` | `NUMERIC(10, 2)`| `NOT NULL CHECK (price >= 0.00)` | Addon price |
| `is_available`| `BOOLEAN`| `NOT NULL DEFAULT TRUE` | Availability |

---

## 🧾 2. POS Billing & Orders Module (`orders`, `order_items`, `order_item_addons`, `refunds`)

### `orders`
Stores cashier, table, dine-in, and online delivery food orders.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `order_number`| `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | Human-friendly order tag (e.g. BHOJAN-1025) |
| `customer_name`| `VARCHAR(150)`| `NOT NULL DEFAULT 'Walk-In Guest'` | Customer identification |
| `customer_phone`| `VARCHAR(20)` | | Phone number for contact |
| `customer_address`| `TEXT` | | Delivery address (if Delivery) |
| `table_number`| `VARCHAR(20)` | | Table placement (if Dine In) |
| `order_type` | `VARCHAR(30)` | `NOT NULL CHECK (order_type IN ('Dine In', 'Take Away', 'Delivery'))` | Order type |
| `status` | `VARCHAR(30)` | `NOT NULL CHECK (status IN ('Received', 'Preparing', 'Ready', 'Served', 'Completed', 'Cancelled'))` | Order lifecycle |
| `payment_status`| `VARCHAR(30)`| `NOT NULL DEFAULT 'Pending' CHECK (payment_status IN ('Pending', 'Paid', 'Refunded'))` | Payment status |
| `payment_mode`| `VARCHAR(30)` | `CHECK (payment_mode IN ('Razorpay', 'Cash', 'Card', 'UPI', 'Cash on Delivery'))` | Payment method |
| `subtotal` | `NUMERIC(10, 2)`| `NOT NULL CHECK (subtotal >= 0.00)` | Pre-tax, pre-discount amount |
| `discount` | `NUMERIC(10, 2)`| `NOT NULL DEFAULT 0.00 CHECK (discount >= 0.00)` | Applied discount |
| `tax_amount` | `NUMERIC(10, 2)`| `NOT NULL CHECK (tax_amount >= 0.00)` | Calculated GST |
| `total` | `NUMERIC(10, 2)`| `NOT NULL CHECK (total >= 0.00)` | Final net total |
| `coupon_code` | `VARCHAR(50)` | | Promo coupon code |
| `created_by` | `UUID` | `REFERENCES employees(id) ON DELETE SET NULL` | Taking staff (null if online customer) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Date of order |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last update |

### `order_items`
Lines on each order.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `order_id` | `UUID` | `NOT NULL REFERENCES orders(id) ON DELETE CASCADE` | Belonging order |
| `menu_item_id`| `UUID` | `NOT NULL REFERENCES menu_items(id) ON DELETE RESTRICT` | Ordered menu item |
| `variant_id` | `UUID` | `REFERENCES menu_item_variants(id) ON DELETE RESTRICT` | Selected variant (optional) |
| `quantity` | `INTEGER` | `NOT NULL CHECK (quantity > 0)` | Quantity ordered |
| `price` | `NUMERIC(10, 2)`| `NOT NULL CHECK (price >= 0.00)` | Price of single item (with variant) |
| `notes` | `TEXT` | | Chef customization notes |

### `order_item_addons`
The addons selected for a specific order line item.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `order_item_id`| `UUID` | `NOT NULL REFERENCES order_items(id) ON DELETE CASCADE` | Parent order item line |
| `addon_id` | `UUID` | `NOT NULL REFERENCES menu_item_addons(id) ON DELETE RESTRICT` | Addon chosen |
| `price` | `NUMERIC(10, 2)`| `NOT NULL CHECK (price >= 0.00)` | Addon price at ordering |

### `returns_refunds`
Tracking cancelled order item returns and payment refunds.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `order_id` | `UUID` | `NOT NULL REFERENCES orders(id) ON DELETE RESTRICT` | Parent order |
| `amount` | `NUMERIC(10, 2)`| `NOT NULL CHECK (amount >= 0.00)` | Refunded amount |
| `reason` | `TEXT` | `NOT NULL` | e.g. 'Order cancelled', 'Late delivery' |
| `status` | `VARCHAR(30)` | `NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected'))` | Refund workflow |
| `created_by` | `UUID` | `REFERENCES employees(id) ON DELETE SET NULL` | Staff authorizing the return |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Date of action |

---

## 🍽️ 3. Kitchen Operations (`kitchen_logs`)

### `kitchen_logs`
Tracks prep and preparation durations in kitchen display monitors.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `order_item_id`| `UUID` | `NOT NULL REFERENCES order_items(id) ON DELETE CASCADE` | Prep item line |
| `staff_id` | `UUID` | `REFERENCES employees(id) ON DELETE SET NULL` | Assignee kitchen chef |
| `started_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Cooking start time |
| `completed_at`| `TIMESTAMPTZ` | | Cooking finish time |

---

## 🪑 4. Dining Area (`tables`, `reservations`)

### `tables`
Layout and seating configurations.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `table_number`| `VARCHAR(20)` | `NOT NULL`, `UNIQUE` | e.g., '101', 'T-05' |
| `capacity` | `INTEGER` | `NOT NULL CHECK (capacity > 0)` | Maximum seats |
| `floor_zone` | `VARCHAR(50)` | `NOT NULL DEFAULT 'Main Floor'` | Location: e.g., 'Main Floor', 'Terrace', 'AC Cabin' |
| `status` | `VARCHAR(30)` | `NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Occupied', 'Reserved'))` | Table status |
| `qr_code_url` | `VARCHAR(255)` | | Direct web QR menu link |

### `reservations`
Table booking and walk-in reservation rosters.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `customer_name`| `VARCHAR(150)`| `NOT NULL` | Booking name |
| `customer_phone`| `VARCHAR(20)` | `NOT NULL` | Booking contact |
| `customer_email`| `VARCHAR(100)`| | Booking email |
| `table_id` | `UUID` | `REFERENCES tables(id) ON DELETE SET NULL` | Assigned table (optional) |
| `reservation_date`| `DATE` | `NOT NULL` | Scheduled date |
| `reservation_time`| `TIME` | `NOT NULL` | Scheduled time |
| `number_of_guests`| `INTEGER` | `NOT NULL CHECK (number_of_guests > 0)`| Party size |
| `status` | `VARCHAR(30)` | `NOT NULL DEFAULT 'Confirmed' CHECK (status IN ('Confirmed', 'Cancelled', 'Seated'))` | Reservation status |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Date booked |

---

## 📦 5. Inventory Module (`ingredients`, `recipes`, `suppliers`, `purchases`, `purchase_items`, `stock_adjustments`)

### `ingredients`
Raw materials inventory tracking.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `name` | `VARCHAR(150)` | `NOT NULL`, `UNIQUE` | e.g., 'Rice', 'Paneer', 'Cooking Oil' |
| `stock` | `NUMERIC(12, 4)`| `NOT NULL DEFAULT 0.0000 CHECK (stock >= 0.0000)`| Available quantity in storage |
| `min_stock` | `NUMERIC(12, 4)`| `NOT NULL DEFAULT 1.0000 CHECK (min_stock >= 0.0000)`| Low-stock threshold |
| `unit` | `VARCHAR(20)` | `NOT NULL` | Unit of measure: 'kg', 'ltr', 'pcs' |
| `cost_per_unit`| `NUMERIC(10, 2)`| `NOT NULL CHECK (cost_per_unit >= 0.00)` | Supplier cost |
| `supplier_id` | `UUID` | `REFERENCES suppliers(id) ON DELETE SET NULL` | Preferred supplier |

### `recipes`
BOM (Bill of Materials) mapping menu items to ingredients for automatic stock subtraction upon sales.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `menu_item_id`| `UUID` | `NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE` | Associated Menu Item |
| `variant_id` | `UUID` | `REFERENCES menu_item_variants(id) ON DELETE CASCADE` | Specific Variant (optional) |
| `ingredient_id`| `UUID` | `NOT NULL REFERENCES ingredients(id) ON DELETE RESTRICT` | Required raw ingredient |
| `quantity_required`| `NUMERIC(12, 4)`| `NOT NULL CHECK (quantity_required > 0.0000)` | e.g., '0.1500' (150g) |

### `suppliers`
Vendor catalog.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `name` | `VARCHAR(150)` | `NOT NULL` | Company / Supplier Name |
| `contact_name`| `VARCHAR(100)` | | Representative name |
| `phone` | `VARCHAR(20)` | `NOT NULL` | Business phone |
| `email` | `VARCHAR(100)` | | Contact email |
| `address` | `TEXT` | | Supplier billing/shipping address |

### `purchases`
Inventory supplier procurement orders.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `supplier_id` | `UUID` | `NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT` | Vendor |
| `status` | `VARCHAR(30)` | `NOT NULL DEFAULT 'Ordered' CHECK (status IN ('Ordered', 'Received', 'Cancelled'))` | Procurement status |
| `total_cost` | `NUMERIC(12, 2)`| `NOT NULL CHECK (total_cost >= 0.00)` | Procurement cost |
| `created_by` | `UUID` | `REFERENCES employees(id) ON DELETE SET NULL` | Manager purchasing |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Timestamp of draft |
| `received_at` | `TIMESTAMPTZ` | | Arrival verification time |

### `purchase_items`
Purchase order list.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `purchase_id` | `UUID` | `NOT NULL REFERENCES purchases(id) ON DELETE CASCADE` | Parent invoice |
| `ingredient_id`| `UUID` | `NOT NULL REFERENCES ingredients(id) ON DELETE RESTRICT`| Bought raw material |
| `quantity` | `NUMERIC(12, 4)`| `NOT NULL CHECK (quantity > 0.0000)` | Raw quantity ordered |
| `cost_per_unit`| `NUMERIC(10, 2)`| `NOT NULL CHECK (cost_per_unit >= 0.00)` | Agreed price per unit |

### `stock_adjustments`
Inventory audit logs (shrinkage, spoils, wastage, corrections).
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `ingredient_id`| `UUID` | `NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE`| Target raw material |
| `adjustment_type`| `VARCHAR(30)`| `NOT NULL CHECK (adjustment_type IN ('Addition', 'Reduction', 'Wastage', 'Audit'))` | Adjustment vector |
| `quantity` | `NUMERIC(12, 4)`| `NOT NULL CHECK (quantity > 0.0000)` | Delta amount |
| `reason` | `TEXT` | `NOT NULL` | Description: 'paneer spoiled', 'audit check' |
| `created_by` | `UUID` | `REFERENCES employees(id) ON DELETE SET NULL` | Responsible auditor |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Date executed |

---

## 👥 6. Customers & Reviews (`customers`, `customer_reviews`, `loyalty_logs`)

### `customers`
Registered customers.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `name` | `VARCHAR(150)` | `NOT NULL` | Customer name |
| `phone` | `VARCHAR(20)` | `UNIQUE` | Key search identifier (contact) |
| `email` | `VARCHAR(100)` | | Customer email |
| `address` | `TEXT` | | Primary saved location |
| `loyalty_points`| `INTEGER` | `NOT NULL DEFAULT 0 CHECK (loyalty_points >= 0)` | Earned loyalty points |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Date registered |

### `customer_reviews`
Public feedback.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `customer_id` | `UUID` | `REFERENCES customers(id) ON DELETE SET NULL` | Author (NULL if guest feedback) |
| `rating` | `INTEGER` | `NOT NULL CHECK (rating BETWEEN 1 AND 5)` | Stars given (1-5) |
| `comment` | `TEXT` | `NOT NULL` | Content |
| `is_approved` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Spam block active |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Review timestamp |

### `loyalty_logs`
Points accrual/redemption history.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `customer_id` | `UUID` | `NOT NULL REFERENCES customers(id) ON DELETE CASCADE` | Associated customer |
| `order_id` | `UUID` | `REFERENCES orders(id) ON DELETE SET NULL` | Triggering invoice |
| `points_delta`| `INTEGER` | `NOT NULL CHECK (points_delta <> 0)` | Accrued (positive) or Redeemed (negative) |
| `reason` | `VARCHAR(150)` | `NOT NULL` | e.g. 'Order BHOJAN-2101 earnings', 'Points redemption' |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Action time |

---

## 👨🍳 7. Human Resources & Staff (`employees`, `attendance`, `roles`)

### `roles`
System access control levels and visual dashboard configurations.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `name` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | e.g., 'Admin', 'Chef', 'Waiter', 'Cashier' |
| `permissions` | `JSONB` | `NOT NULL DEFAULT '{}'` | Permissions list keys: `['can_bill', 'can_cook', 'can_admin_settings']` |

### `employees`
Kitchen, cashier, and management workforce directory.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `name` | `VARCHAR(150)` | `NOT NULL` | Employee full name |
| `email` | `VARCHAR(100)` | `NOT NULL`, `UNIQUE` | Employee email |
| `phone` | `VARCHAR(20)` | `NOT NULL` | Employee phone |
| `role_id` | `UUID` | `NOT NULL REFERENCES roles(id) ON DELETE RESTRICT` | Job authorization role |
| `salary` | `NUMERIC(10, 2)`| `NOT NULL CHECK (salary >= 0.00)` | Base monthly/hourly salary |
| `status` | `VARCHAR(30)` | `NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'On Leave'))` | Current work status |
| `hired_at` | `DATE` | `NOT NULL DEFAULT CURRENT_DATE` | Date joined |

### `attendance`
Shift attendance logs.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `employee_id` | `UUID` | `NOT NULL REFERENCES employees(id) ON DELETE CASCADE`| Target employee |
| `date` | `DATE` | `NOT NULL DEFAULT CURRENT_DATE` | Shift date |
| `check_in` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Clock in time |
| `check_out` | `TIMESTAMPTZ` | | Clock out time |
| `status` | `VARCHAR(30)` | `NOT NULL DEFAULT 'Present' CHECK (status IN ('Present', 'Absent', 'Late', 'Half Day'))` | Attendance descriptor |

---

## 💰 8. Finances & Expenses (`expenses`, `expense_categories`, `payments`)

### `expense_categories`
Groupings for financial accounting.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `name` | `VARCHAR(100)` | `NOT NULL`, `UNIQUE` | e.g., 'Salaries', 'Rent', 'Utilities', 'Raw Ingredients', 'Marketing' |

### `expenses`
Operational outflows.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `category_id`| `UUID` | `NOT NULL REFERENCES expense_categories(id) ON DELETE RESTRICT`| Group category |
| `amount` | `NUMERIC(10, 2)`| `NOT NULL CHECK (amount > 0.00)` | Amount spent |
| `description`| `TEXT` | | Purpose description |
| `vendor` | `VARCHAR(150)` | | Recipient business name |
| `date` | `DATE` | `NOT NULL DEFAULT CURRENT_DATE` | Expense booking date |
| `created_by` | `UUID` | `REFERENCES employees(id) ON DELETE SET NULL` | Logging authority |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Booking timestamp |

### `payments`
Cashflow ledger tracking cash, card, and digital transfers.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `order_id` | `UUID` | `REFERENCES orders(id) ON DELETE SET NULL` | Triggering order (NULL if general transaction) |
| `type` | `VARCHAR(20)` | `NOT NULL CHECK (type IN ('Inflow', 'Outflow'))`| Inflow (Revenue) or Outflow (Expenses, Refund) |
| `payment_mode`| `VARCHAR(30)` | `NOT NULL` | e.g. 'UPI', 'Razorpay Gateway', 'Cash', 'Bank Transfer' |
| `amount` | `NUMERIC(12, 2)`| `NOT NULL CHECK (amount > 0.00)` | Transfer size |
| `reference_id`| `VARCHAR(100)`| | Gateway tx hash or receipt id |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Date of transfer |

---

## ⚙️ 9. Settings (`restaurant_settings`, `business_hours`)

### `restaurant_settings`
Global configurations.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `name` | `VARCHAR(150)` | `NOT NULL` | Restaurant branding name |
| `tagline` | `VARCHAR(255)` | | Slogan |
| `logo_url` | `VARCHAR(255)` | | Logo asset link |
| `email` | `VARCHAR(100)` | | Public email |
| `phone` | `VARCHAR(20)` | | Public phone |
| `address` | `TEXT` | | Main location address |
| `gstin` | `VARCHAR(30)` | | Tax Registration ID (GSTIN) |
| `gst_rate` | `NUMERIC(5, 2)` | `NOT NULL DEFAULT 5.00 CHECK (gst_rate >= 0.00)`| Current tax tier (percentage) |
| `currency` | `VARCHAR(10)` | `NOT NULL DEFAULT 'INR'` | Base pricing currency |

### `business_hours`
Weekly operating timeline.
| Column Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier |
| `day_of_week` | `INTEGER` | `NOT NULL CHECK (day_of_week BETWEEN 0 AND 6)`| Sunday (0) to Saturday (6) |
| `opening_time`| `TIME` | | Business begins |
| `closing_time`| `TIME` | | Business finishes |
| `is_closed` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Flag for holiday closing |

---

## 📊 Recommended Performance Indexes (SQL DDL)

To ensure sub-second response times on dashboard charts, cashier POS panels, and kitchen monitors, apply the following b-tree indexes:

```sql
-- Speed up category-based menu queries and menu items lookups
CREATE INDEX idx_menu_items_category ON menu_items(category_id);
CREATE INDEX idx_menu_items_available ON menu_items(is_available);

-- Optimise POS billing status filters, reporting aggregates, and tracking
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- Speed up inventory warning reports and automatic ingredient calculations
CREATE INDEX idx_ingredients_low_stock ON ingredients(stock, min_stock);
CREATE INDEX idx_recipes_menu_item ON recipes(menu_item_id);

-- Optimise HR roster lookups
CREATE INDEX idx_attendance_employee_date ON attendance(employee_id, date);

-- Optimise financial calculations
CREATE INDEX idx_expenses_date ON expenses(date DESC);
CREATE INDEX idx_payments_created_at ON payments(created_at DESC);
```
