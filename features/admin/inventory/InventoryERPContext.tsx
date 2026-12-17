'use client';

import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { useRestaurant } from '@/context/RestaurantContext';
import {
  StockProduct,
  PurchaseOrder,
  POStatus,
  GRNRecord,
  StockMovement,
  StockTransfer,
  TransferStatus,
  StockAdjustmentRecord,
  StockAuditRecord,
  StockAuditLine,
  WAREHOUSES,
} from './types';

interface ProductMetadata {
  sku?: string;
  barcode?: string;
  category?: string;
  subcategory?: string;
  description?: string;
  imageUrl?: string;
  reservedStock?: number;
  maxStock?: number;
  reorderQuantity?: number;
  sellingPrice?: number;
  taxRate?: number;
  hsnCode?: string;
  warehouse?: string;
  supplier?: string;
  supplierRef?: string;
  batchNumber?: string;
  mfgDate?: string;
  expiryDate?: string;
  archived?: boolean;
}

interface InventoryERPContextType {
  activeWarehouse: string;
  setActiveWarehouse: (w: string) => void;
  products: StockProduct[];
  purchaseOrders: PurchaseOrder[];
  grnRecords: GRNRecord[];
  movements: StockMovement[];
  transfers: StockTransfer[];
  adjustments: StockAdjustmentRecord[];
  audits: StockAuditRecord[];
  toastMessage: string | null;
  notify: (msg: string) => void;

  saveProduct: (product: Omit<StockProduct, 'id'> & { id?: string }) => Promise<void>;
  restockProduct: (productId: string, qty: number, ref?: string) => Promise<void>;
  archiveProduct: (productId: string, archived: boolean) => void;

  createPurchaseOrder: (po: Omit<PurchaseOrder, 'id' | 'poNumber'>) => void;
  updatePurchaseOrderStatus: (poId: string, status: POStatus) => void;

  confirmGRN: (grn: Omit<GRNRecord, 'id' | 'grnNumber' | 'receivedDate'>) => Promise<void>;

  submitAdjustment: (
    adj: Omit<StockAdjustmentRecord, 'id' | 'adjustmentNo' | 'date' | 'previousQty' | 'newQty' | 'status'> & {
      autoApprove?: boolean;
    }
  ) => Promise<void>;
  approveAdjustment: (adjId: string) => Promise<void>;

  createTransfer: (t: Omit<StockTransfer, 'id' | 'transferNo' | 'requestedAt' | 'status'>) => void;
  advanceTransfer: (transferId: string, nextStatus: TransferStatus) => Promise<void>;

  submitAudit: (warehouse: string, auditedBy: string, lines: StockAuditLine[], reconcile: boolean) => Promise<void>;
}

const InventoryERPContext = createContext<InventoryERPContextType | undefined>(undefined);

const DEFAULT_META_BY_SKU: Record<string, Partial<ProductMetadata>> = {
  'SKU-1001': {
    barcode: '8901001000012',
    category: 'Electronics & Accessories',
    subcategory: 'Audio & Earbuds',
    sellingPrice: 1999,
    taxRate: 18,
    hsnCode: '851830',
    warehouse: WAREHOUSES[0],
    batchNumber: 'BAT-26A1',
    mfgDate: '2026-08-10',
    expiryDate: '',
    imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=200&q=80',
  },
  'SKU-1002': {
    barcode: '8901001000029',
    category: 'Electronics & Accessories',
    subcategory: 'Chargers & Power',
    sellingPrice: 1499,
    taxRate: 18,
    hsnCode: '850440',
    warehouse: WAREHOUSES[0],
    batchNumber: 'BAT-26A2',
    mfgDate: '2026-09-02',
    expiryDate: '',
    imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=200&q=80',
  },
  'SKU-1003': {
    barcode: '8901001000036',
    category: 'Electronics & Accessories',
    subcategory: 'Cables & Adapters',
    sellingPrice: 349,
    taxRate: 18,
    hsnCode: '854442',
    warehouse: WAREHOUSES[1],
    batchNumber: 'BAT-26B1',
    mfgDate: '2026-07-15',
    expiryDate: '',
    imageUrl: 'https://images.unsplash.com/photo-1615526675159-e248c3021d3f?auto=format&fit=crop&w=200&q=80',
  },
  'SKU-2001': {
    barcode: '8902001000018',
    category: 'Grocery & Pantry',
    subcategory: 'Cooking Oils',
    sellingPrice: 899,
    taxRate: 5,
    hsnCode: '150910',
    warehouse: WAREHOUSES[0],
    batchNumber: 'LOT-OL26',
    mfgDate: '2026-05-01',
    expiryDate: '2027-01-20',
    imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=200&q=80',
  },
  'SKU-2002': {
    barcode: '8902001000025',
    category: 'Grocery & Pantry',
    subcategory: 'Coffee & Tea',
    sellingPrice: 549,
    taxRate: 5,
    hsnCode: '090121',
    warehouse: WAREHOUSES[0],
    batchNumber: 'LOT-CF26',
    mfgDate: '2026-10-01',
    expiryDate: '2026-12-28',
    imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=200&q=80',
  },
  'SKU-3001': {
    barcode: '8903001000014',
    category: 'Home & Kitchen',
    subcategory: 'Drinkware',
    sellingPrice: 799,
    taxRate: 18,
    hsnCode: '732393',
    warehouse: WAREHOUSES[0],
    batchNumber: 'BAT-HK09',
    mfgDate: '2026-06-12',
    expiryDate: '',
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=200&q=80',
  },
  'SKU-5001': {
    barcode: '8905001000010',
    category: 'Stationery & Office',
    subcategory: 'Notebooks',
    sellingPrice: 349,
    taxRate: 12,
    hsnCode: '482010',
    warehouse: WAREHOUSES[2],
    batchNumber: 'BAT-ST04',
    mfgDate: '2026-04-18',
    expiryDate: '',
    imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=200&q=80',
  },
  'SKU-6001': {
    barcode: '8906001000017',
    category: 'Apparel & Basics',
    subcategory: 'T-Shirts',
    sellingPrice: 699,
    taxRate: 5,
    hsnCode: '610910',
    warehouse: WAREHOUSES[0],
    batchNumber: 'BAT-AP12',
    mfgDate: '2026-08-22',
    expiryDate: '',
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=200&q=80',
  },
};

const INITIAL_POS: PurchaseOrder[] = [
  {
    id: 'po-1',
    poNumber: 'PO-2026-101',
    supplierId: '1',
    supplierName: 'Apex Tech Distributors',
    warehouse: WAREHOUSES[0],
    orderDate: '2026-12-14',
    expectedDate: '2026-12-19',
    status: 'Approved',
    items: [
      {
        productId: '2',
        productName: '65W GaN Fast USB-C Charger',
        sku: 'SKU-1002',
        orderedQty: 30,
        receivedQty: 0,
        unitPrice: 950,
        taxRate: 18,
      },
      {
        productId: '3',
        productName: 'Braided USB-C to USB-C Cable',
        sku: 'SKU-1003',
        orderedQty: 50,
        receivedQty: 0,
        unitPrice: 180,
        taxRate: 18,
      },
    ],
    subtotal: 37500,
    taxAmount: 6750,
    totalAmount: 44250,
    notes: 'Urgent replenishment for low stock GaN chargers',
  },
  {
    id: 'po-2',
    poNumber: 'PO-2026-102',
    supplierId: '2',
    supplierName: 'GreenLeaf FMCG Wholesale',
    warehouse: WAREHOUSES[0],
    orderDate: '2026-12-15',
    expectedDate: '2026-12-20',
    status: 'Pending Approval',
    items: [
      {
        productId: '5',
        productName: 'Single-Origin Arabica Coffee Beans 500g',
        sku: 'SKU-2002',
        orderedQty: 40,
        receivedQty: 0,
        unitPrice: 360,
        taxRate: 5,
      },
    ],
    subtotal: 14400,
    taxAmount: 720,
    totalAmount: 15120,
    notes: 'Weekly coffee & pantry batch',
  },
  {
    id: 'po-3',
    poNumber: 'PO-2026-098',
    supplierId: '3',
    supplierName: 'Metro Homeware & Apparel Co.',
    warehouse: WAREHOUSES[1],
    orderDate: '2026-12-10',
    expectedDate: '2026-12-13',
    status: 'Received',
    items: [
      {
        productId: '6',
        productName: 'Insulated Stainless Steel Flask 1L',
        sku: 'SKU-3001',
        orderedQty: 25,
        receivedQty: 25,
        unitPrice: 490,
        taxRate: 18,
      },
    ],
    subtotal: 12250,
    taxAmount: 2205,
    totalAmount: 14455,
  },
];

const INITIAL_MOVEMENTS: StockMovement[] = [
  {
    id: 'mov-1',
    txnId: 'TXN-8801',
    timestamp: '2026-12-17 09:45',
    productId: '1',
    productName: 'Wireless Bluetooth Earbuds Pro',
    sku: 'SKU-1001',
    type: 'POS Sale',
    previousQty: 43,
    qtyChanged: -1,
    newQty: 42,
    referenceNo: 'SF-1001',
    performedBy: 'Store Admin',
    warehouse: WAREHOUSES[0],
    remarks: 'Counter POS Checkout',
  },
  {
    id: 'mov-2',
    txnId: 'TXN-8802',
    timestamp: '2026-12-16 16:20',
    productId: '6',
    productName: 'Insulated Stainless Steel Flask 1L',
    sku: 'SKU-3001',
    type: 'GRN Receipt',
    previousQty: 3,
    qtyChanged: 25,
    newQty: 28,
    referenceNo: 'GRN-2026-044',
    performedBy: 'Store Admin',
    warehouse: WAREHOUSES[1],
    remarks: 'Received against PO-2026-098',
  },
  {
    id: 'mov-3',
    txnId: 'TXN-8803',
    timestamp: '2026-12-15 14:10',
    productId: '2',
    productName: '65W GaN Fast USB-C Charger',
    sku: 'SKU-1002',
    type: 'Adjustment (-)',
    previousQty: 10,
    qtyChanged: -2,
    newQty: 8,
    referenceNo: 'ADJ-2026-019',
    performedBy: 'Store Admin',
    warehouse: WAREHOUSES[0],
    remarks: 'Damaged outer packaging during transit',
  },
];

const INITIAL_TRANSFERS: StockTransfer[] = [
  {
    id: 'tr-1',
    transferNo: 'TRF-2026-011',
    sourceWarehouse: WAREHOUSES[1],
    destinationWarehouse: WAREHOUSES[0],
    productId: '3',
    productName: 'Braided USB-C to USB-C Cable',
    sku: 'SKU-1003',
    quantity: 20,
    requestedBy: 'Store Admin',
    requestedAt: '2026-12-17 10:15',
    status: 'Pending Approval',
    notes: 'Replenish front-counter display rack',
  },
];

export const InventoryERPProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    ingredients,
    menuItems,
    currentUser,
    addIngredient,
    updateIngredient,
    updateIngredientStock,
    addMenuItem,
  } = useRestaurant();

  const [activeWarehouse, setActiveWarehouse] = useState<string>(WAREHOUSES[0]);
  const [productMeta, setProductMeta] = useState<Record<string, ProductMetadata>>({});
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(INITIAL_POS);
  const [grnRecords, setGrnRecords] = useState<GRNRecord[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>(INITIAL_MOVEMENTS);
  const [transfers, setTransfers] = useState<StockTransfer[]>(INITIAL_TRANSFERS);
  const [adjustments, setAdjustments] = useState<StockAdjustmentRecord[]>([]);
  const [audits, setAudits] = useState<StockAuditRecord[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Hydrate persisted ERP metadata from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('storefront_inventory_erp_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.productMeta) setProductMeta(parsed.productMeta);
        if (parsed.purchaseOrders) setPurchaseOrders(parsed.purchaseOrders);
        if (parsed.grnRecords) setGrnRecords(parsed.grnRecords);
        if (parsed.movements) setMovements(parsed.movements);
        if (parsed.transfers) setTransfers(parsed.transfers);
        if (parsed.adjustments) setAdjustments(parsed.adjustments);
        if (parsed.audits) setAudits(parsed.audits);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        'storefront_inventory_erp_v1',
        JSON.stringify({
          productMeta,
          purchaseOrders,
          grnRecords,
          movements,
          transfers,
          adjustments,
          audits,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [productMeta, purchaseOrders, grnRecords, movements, transfers, adjustments, audits]);

  const notify = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Merge live StoreDB ingredients + catalog menuItems + ERP metadata into rich StockProduct rows
  const products: StockProduct[] = useMemo(() => {
    return ingredients.map((ing, idx) => {
      const matchedCatalog = menuItems.find(
        (m) =>
          m.name.toLowerCase() === ing.name.toLowerCase() ||
          (m.itemCode && m.itemCode.toLowerCase() === `sku-100${idx + 1}`)
      );
      const fallbackSku = matchedCatalog?.itemCode || `SKU-${1001 + idx}`;
      const meta = {
        ...(DEFAULT_META_BY_SKU[fallbackSku] || {}),
        ...(productMeta[ing.name.toLowerCase()] || {}),
        ...(productMeta[ing.id] || {}),
      };
      const sku = meta.sku || fallbackSku;
      return {
        id: ing.id,
        name: ing.name,
        sku,
        barcode: meta.barcode || `890${String(1000000000 + idx * 137)}`,
        category: meta.category || matchedCatalog?.category || 'General Retail',
        subcategory: meta.subcategory || 'Standard',
        description: meta.description || matchedCatalog?.description || '',
        imageUrl:
          meta.imageUrl ||
          matchedCatalog?.image ||
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=80',
        availableStock: ing.stock,
        reservedStock: meta.reservedStock ?? 0,
        minStock: ing.minStock,
        maxStock: meta.maxStock ?? Math.max(ing.minStock * 6, 60),
        reorderQuantity: meta.reorderQuantity ?? Math.max(ing.minStock * 3, 25),
        unit: ing.unit || 'pcs',
        purchasePrice: ing.costPerUnit,
        sellingPrice: meta.sellingPrice ?? matchedCatalog?.price ?? Math.round(ing.costPerUnit * 1.4),
        taxRate: meta.taxRate ?? matchedCatalog?.taxPercentage ?? 18,
        hsnCode: meta.hsnCode || '850000',
        warehouse: meta.warehouse || WAREHOUSES[0],
        supplier:
          meta.supplier ||
          (ing.supplier && ing.supplier !== 'Apex Wholesale Distributors'
            ? ing.supplier
            : idx % 3 === 0
            ? 'Apex Tech Distributors'
            : idx % 3 === 1
            ? 'GreenLeaf FMCG Wholesale'
            : 'Metro Homeware & Apparel Co.'),
        supplierRef: meta.supplierRef || `SUP-${sku}`,
        batchNumber: meta.batchNumber || `BAT-26${idx + 1}`,
        mfgDate: meta.mfgDate || '2026-08-01',
        expiryDate: meta.expiryDate || '',
        archived: Boolean(meta.archived),
      };
    });
  }, [ingredients, menuItems, productMeta]);

  const appendMovement = (entry: Omit<StockMovement, 'id' | 'txnId' | 'timestamp'>) => {
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    const newMov: StockMovement = {
      id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      txnId: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: stamp,
      ...entry,
    };
    setMovements((prev) => [newMov, ...prev]);
  };

  const saveProduct = async (product: Omit<StockProduct, 'id'> & { id?: string }) => {
    const metaPayload: ProductMetadata = {
      sku: product.sku,
      barcode: product.barcode,
      category: product.category,
      subcategory: product.subcategory,
      description: product.description,
      imageUrl: product.imageUrl,
      reservedStock: product.reservedStock,
      maxStock: product.maxStock,
      reorderQuantity: product.reorderQuantity,
      sellingPrice: product.sellingPrice,
      taxRate: product.taxRate,
      hsnCode: product.hsnCode,
      warehouse: product.warehouse,
      supplier: product.supplier,
      supplierRef: product.supplierRef,
      batchNumber: product.batchNumber,
      mfgDate: product.mfgDate,
      expiryDate: product.expiryDate,
      archived: product.archived,
    };

    if (product.id) {
      const prevProd = products.find((p) => p.id === product.id);
      await updateIngredient({
        id: product.id,
        name: product.name,
        stock: product.availableStock,
        minStock: product.minStock,
        unit: product.unit,
        costPerUnit: product.purchasePrice,
        supplier: product.supplier,
      });
      setProductMeta((prev) => ({ ...prev, [product.id!]: metaPayload }));
      if (prevProd && prevProd.availableStock !== product.availableStock) {
        appendMovement({
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          type: product.availableStock >= prevProd.availableStock ? 'Adjustment (+)' : 'Adjustment (-)',
          previousQty: prevProd.availableStock,
          qtyChanged: product.availableStock - prevProd.availableStock,
          newQty: product.availableStock,
          referenceNo: `EDIT-${product.sku}`,
          performedBy: currentUser?.name || 'Store Admin',
          warehouse: product.warehouse,
          remarks: 'Updated via Product & SKU Editor',
        });
      }
      notify(`Updated "${product.name}" (${product.sku})`);
    } else {
      await addIngredient({
        name: product.name,
        stock: product.availableStock,
        minStock: product.minStock,
        unit: product.unit,
        costPerUnit: product.purchasePrice,
        supplier: product.supplier,
      });
      await addMenuItem({
        name: product.name,
        itemCode: product.sku,
        category: product.category,
        price: product.sellingPrice,
        taxPercentage: product.taxRate,
        image: product.imageUrl,
        isVeg: true,
        description: product.description || `${product.name} (${product.sku})`,
        isBestSeller: false,
        isDailySpecial: false,
        isAvailable: product.availableStock > 0,
        addons: [],
        variants: [],
      });
      const syntheticKey = product.name.toLowerCase();
      setProductMeta((prev) => ({ ...prev, [syntheticKey]: metaPayload }));
      appendMovement({
        productId: product.sku,
        productName: product.name,
        sku: product.sku,
        type: 'Adjustment (+)',
        previousQty: 0,
        qtyChanged: product.availableStock,
        newQty: product.availableStock,
        referenceNo: `OPEN-${product.sku}`,
        performedBy: currentUser?.name || 'Store Admin',
        warehouse: product.warehouse,
        remarks: 'Opening stock added on product creation',
      });
      notify(`Saved new product "${product.name}" (${product.sku})`);
    }
  };

  const restockProduct = async (productId: string, qty: number, ref: string = 'QUICK-RESTOCK') => {
    const prod = products.find((p) => p.id === productId);
    if (!prod || qty <= 0) return;
    const next = prod.availableStock + qty;
    await updateIngredientStock(productId, next);
    appendMovement({
      productId,
      productName: prod.name,
      sku: prod.sku,
      type: 'GRN Receipt',
      previousQty: prod.availableStock,
      qtyChanged: qty,
      newQty: next,
      referenceNo: ref,
      performedBy: currentUser?.name || 'Store Admin',
      warehouse: prod.warehouse,
      remarks: `Restocked +${qty} ${prod.unit}`,
    });
    notify(`Restocked ${prod.name} (+${qty} ${prod.unit})`);
  };

  const archiveProduct = (productId: string, archived: boolean) => {
    setProductMeta((prev) => ({
      ...prev,
      [productId]: { ...(prev[productId] || {}), archived },
    }));
    notify(archived ? 'Product archived from active table' : 'Product restored to active catalog');
  };

  const createPurchaseOrder = (po: Omit<PurchaseOrder, 'id' | 'poNumber'>) => {
    const nextNum = 103 + purchaseOrders.length;
    const created: PurchaseOrder = {
      ...po,
      id: `po-${Date.now()}`,
      poNumber: `PO-2026-${nextNum}`,
    };
    setPurchaseOrders((prev) => [created, ...prev]);
    notify(`Created ${created.poNumber} for ${created.supplierName}`);
  };

  const updatePurchaseOrderStatus = (poId: string, status: POStatus) => {
    setPurchaseOrders((prev) => prev.map((po) => (po.id === poId ? { ...po, status } : po)));
    notify(`Purchase order status updated to ${status}`);
  };

  const confirmGRN = async (grn: Omit<GRNRecord, 'id' | 'grnNumber' | 'receivedDate'>) => {
    const grnNumber = `GRN-2026-${String(45 + grnRecords.length).padStart(3, '0')}`;
    const record: GRNRecord = {
      ...grn,
      id: `grn-${Date.now()}`,
      grnNumber,
      receivedDate: new Date().toISOString().slice(0, 10),
    };
    setGrnRecords((prev) => [record, ...prev]);

    // Update stock for each accepted item
    for (const line of grn.items) {
      if (line.receivedQty > 0) {
        const prod = products.find((p) => p.id === line.productId || p.sku === line.sku);
        if (prod) {
          const next = prod.availableStock + line.receivedQty;
          await updateIngredientStock(prod.id, next);
          setProductMeta((prev) => ({
            ...prev,
            [prod.id]: {
              ...(prev[prod.id] || {}),
              batchNumber: line.batchNumber || prod.batchNumber,
              expiryDate: line.expiryDate || prod.expiryDate,
            },
          }));
          appendMovement({
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            type: 'GRN Receipt',
            previousQty: prod.availableStock,
            qtyChanged: line.receivedQty,
            newQty: next,
            referenceNo: grnNumber,
            performedBy: grn.receivedBy || currentUser?.name || 'Store Admin',
            warehouse: grn.warehouse,
            remarks: `GRN for ${grn.poNumber} (Invoice: ${grn.invoiceRef || 'N/A'})`,
          });
        }
      }
    }

    // Update PO line received quantities & overall PO status
    setPurchaseOrders((prev) =>
      prev.map((po) => {
        if (po.poNumber !== grn.poNumber) return po;
        const updatedItems = po.items.map((item) => {
          const grnLine = grn.items.find((g) => g.sku === item.sku || g.productId === item.productId);
          return grnLine
            ? { ...item, receivedQty: Math.min(item.orderedQty, item.receivedQty + grnLine.receivedQty) }
            : item;
        });
        const allComplete = updatedItems.every((i) => i.receivedQty >= i.orderedQty);
        const anyReceived = updatedItems.some((i) => i.receivedQty > 0);
        return {
          ...po,
          items: updatedItems,
          status: allComplete ? 'Received' : anyReceived ? 'Partially Received' : po.status,
        };
      })
    );

    notify(`Confirmed ${grnNumber} and updated live stock`);
  };

  const applyAdjustmentToStock = async (record: StockAdjustmentRecord) => {
    const prod = products.find((p) => p.id === record.productId);
    if (!prod) return;
    const delta = record.adjustmentType === 'Increase' ? record.quantity : -record.quantity;
    const next = Math.max(0, prod.availableStock + delta);
    await updateIngredientStock(prod.id, next);
    appendMovement({
      productId: prod.id,
      productName: prod.name,
      sku: prod.sku,
      type: record.adjustmentType === 'Increase' ? 'Adjustment (+)' : 'Adjustment (-)',
      previousQty: prod.availableStock,
      qtyChanged: next - prod.availableStock,
      newQty: next,
      referenceNo: record.adjustmentNo,
      performedBy: currentUser?.name || 'Store Admin',
      warehouse: prod.warehouse,
      remarks: `${record.reason}${record.remarks ? ` — ${record.remarks}` : ''}`,
    });
  };

  const submitAdjustment = async (
    adj: Omit<StockAdjustmentRecord, 'id' | 'adjustmentNo' | 'date' | 'previousQty' | 'newQty' | 'status'> & {
      autoApprove?: boolean;
    }
  ) => {
    const prod = products.find((p) => p.id === adj.productId);
    const prevQty = prod?.availableStock ?? 0;
    const delta = adj.adjustmentType === 'Increase' ? adj.quantity : -adj.quantity;
    const nextQty = Math.max(0, prevQty + delta);
    const rec: StockAdjustmentRecord = {
      id: `adj-${Date.now()}`,
      adjustmentNo: `ADJ-2026-${String(20 + adjustments.length).padStart(3, '0')}`,
      date: new Date().toISOString().slice(0, 10),
      productId: adj.productId,
      productName: adj.productName,
      sku: adj.sku,
      adjustmentType: adj.adjustmentType,
      previousQty: prevQty,
      quantity: adj.quantity,
      newQty: nextQty,
      reason: adj.reason,
      remarks: adj.remarks,
      attachmentName: adj.attachmentName,
      status: adj.autoApprove ? 'Approved' : 'Pending',
      approvedBy: adj.autoApprove ? currentUser?.name || 'Store Admin' : undefined,
    };
    setAdjustments((prev) => [rec, ...prev]);
    if (adj.autoApprove) {
      await applyAdjustmentToStock(rec);
      notify(`Adjustment ${rec.adjustmentNo} approved & stock updated`);
    } else {
      notify(`Adjustment ${rec.adjustmentNo} queued for approval`);
    }
  };

  const approveAdjustment = async (adjId: string) => {
    const target = adjustments.find((a) => a.id === adjId);
    if (!target || target.status === 'Approved') return;
    await applyAdjustmentToStock(target);
    setAdjustments((prev) =>
      prev.map((a) =>
        a.id === adjId ? { ...a, status: 'Approved', approvedBy: currentUser?.name || 'Store Admin' } : a
      )
    );
    notify(`Approved ${target.adjustmentNo} and updated stock`);
  };

  const createTransfer = (t: Omit<StockTransfer, 'id' | 'transferNo' | 'requestedAt' | 'status'>) => {
    const tr: StockTransfer = {
      ...t,
      id: `tr-${Date.now()}`,
      transferNo: `TRF-2026-${String(12 + transfers.length).padStart(3, '0')}`,
      requestedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'Pending Approval',
    };
    setTransfers((prev) => [tr, ...prev]);
    notify(`Transfer ${tr.transferNo} created`);
  };

  const advanceTransfer = async (transferId: string, nextStatus: TransferStatus) => {
    const tr = transfers.find((x) => x.id === transferId);
    if (!tr) return;
    setTransfers((prev) => prev.map((x) => (x.id === transferId ? { ...x, status: nextStatus } : x)));

    const prod = products.find((p) => p.id === tr.productId || p.sku === tr.sku);
    if (prod && (nextStatus === 'Dispatched' || nextStatus === 'Received')) {
      appendMovement({
        productId: prod.id,
        productName: prod.name,
        sku: prod.sku,
        type: nextStatus === 'Dispatched' ? 'Transfer Out' : 'Transfer In',
        previousQty: prod.availableStock,
        qtyChanged: nextStatus === 'Dispatched' ? -tr.quantity : tr.quantity,
        newQty: prod.availableStock,
        referenceNo: tr.transferNo,
        performedBy: currentUser?.name || 'Store Admin',
        warehouse: nextStatus === 'Dispatched' ? tr.sourceWarehouse : tr.destinationWarehouse,
        remarks: `${tr.sourceWarehouse} → ${tr.destinationWarehouse}`,
      });
    }
    notify(`Transfer ${tr.transferNo} marked ${nextStatus}`);
  };

  const submitAudit = async (warehouse: string, auditedBy: string, lines: StockAuditLine[], reconcile: boolean) => {
    const totalVarianceUnits = lines.reduce((sum, l) => sum + Math.abs(l.variance), 0);
    const audit: StockAuditRecord = {
      id: `aud-${Date.now()}`,
      auditNo: `AUD-2026-${String(1 + audits.length).padStart(3, '0')}`,
      date: new Date().toISOString().slice(0, 10),
      warehouse,
      auditedBy,
      status: reconcile ? 'Reconciled' : 'Completed',
      totalVarianceUnits,
      lines,
    };
    setAudits((prev) => [audit, ...prev]);

    if (reconcile) {
      for (const line of lines) {
        if (line.variance !== 0) {
          await updateIngredientStock(line.productId, line.countedQty);
          appendMovement({
            productId: line.productId,
            productName: line.productName,
            sku: line.sku,
            type: 'Audit Reconciliation',
            previousQty: line.systemQty,
            qtyChanged: line.variance,
            newQty: line.countedQty,
            referenceNo: audit.auditNo,
            performedBy: auditedBy,
            warehouse,
            remarks: `Physical count reconciled (${line.systemQty} → ${line.countedQty})`,
          });
        }
      }
    }
    notify(`Stock Audit ${audit.auditNo} ${reconcile ? 'reconciled to live stock' : 'saved'}`);
  };

  return (
    <InventoryERPContext.Provider
      value={{
        activeWarehouse,
        setActiveWarehouse,
        products,
        purchaseOrders,
        grnRecords,
        movements,
        transfers,
        adjustments,
        audits,
        toastMessage,
        notify,
        saveProduct,
        restockProduct,
        archiveProduct,
        createPurchaseOrder,
        updatePurchaseOrderStatus,
        confirmGRN,
        submitAdjustment,
        approveAdjustment,
        createTransfer,
        advanceTransfer,
        submitAudit,
      }}
    >
      {children}
    </InventoryERPContext.Provider>
  );
};

export function useInventoryERP() {
  const ctx = useContext(InventoryERPContext);
  if (!ctx) throw new Error('useInventoryERP must be used within InventoryERPProvider');
  return ctx;
}
