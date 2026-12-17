export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export interface StockProduct {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  subcategory: string;
  description: string;
  imageUrl: string;
  availableStock: number;
  reservedStock: number;
  minStock: number;
  maxStock: number;
  reorderQuantity: number;
  unit: string;
  purchasePrice: number;
  sellingPrice: number;
  taxRate: number;
  hsnCode: string;
  warehouse: string;
  supplier: string;
  supplierRef: string;
  batchNumber: string;
  mfgDate: string;
  expiryDate: string;
  archived: boolean;
}

export type POStatus =
  | 'Draft'
  | 'Pending Approval'
  | 'Approved'
  | 'Partially Received'
  | 'Received'
  | 'Cancelled';

export interface PurchaseOrderLine {
  productId: string;
  productName: string;
  sku: string;
  orderedQty: number;
  receivedQty: number;
  unitPrice: number;
  taxRate: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  warehouse: string;
  orderDate: string;
  expectedDate: string;
  status: POStatus;
  items: PurchaseOrderLine[];
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  notes?: string;
}

export interface GRNLine {
  productId: string;
  productName: string;
  sku: string;
  orderedQty: number;
  previouslyReceivedQty: number;
  receivedQty: number;
  damagedQty: number;
  rejectedQty: number;
  batchNumber: string;
  expiryDate: string;
}

export interface GRNRecord {
  id: string;
  grnNumber: string;
  poNumber: string;
  supplierName: string;
  invoiceRef: string;
  receivedDate: string;
  receivedBy: string;
  warehouse: string;
  items: GRNLine[];
}

export type MovementType =
  | 'GRN Receipt'
  | 'POS Sale'
  | 'Adjustment (+)'
  | 'Adjustment (-)'
  | 'Transfer Out'
  | 'Transfer In'
  | 'Audit Reconciliation'
  | 'Return Restock';

export interface StockMovement {
  id: string;
  txnId: string;
  timestamp: string;
  productId: string;
  productName: string;
  sku: string;
  type: MovementType;
  previousQty: number;
  qtyChanged: number;
  newQty: number;
  referenceNo: string;
  performedBy: string;
  warehouse: string;
  remarks: string;
}

export type TransferStatus = 'Pending Approval' | 'Approved' | 'Dispatched' | 'Received';

export interface StockTransfer {
  id: string;
  transferNo: string;
  sourceWarehouse: string;
  destinationWarehouse: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  requestedBy: string;
  requestedAt: string;
  status: TransferStatus;
  notes?: string;
}

export interface StockAdjustmentRecord {
  id: string;
  adjustmentNo: string;
  date: string;
  productId: string;
  productName: string;
  sku: string;
  adjustmentType: 'Increase' | 'Decrease';
  previousQty: number;
  quantity: number;
  newQty: number;
  reason: string;
  remarks: string;
  attachmentName?: string;
  status: 'Pending' | 'Approved';
  approvedBy?: string;
}

export interface StockAuditLine {
  productId: string;
  productName: string;
  sku: string;
  systemQty: number;
  countedQty: number;
  variance: number;
}

export interface StockAuditRecord {
  id: string;
  auditNo: string;
  date: string;
  warehouse: string;
  auditedBy: string;
  status: 'Completed' | 'Reconciled';
  totalVarianceUnits: number;
  lines: StockAuditLine[];
}

export const WAREHOUSES = [
  'Green Park Flagship Store (SF-MAIN)',
  'Okhla Central Warehouse (WH-02)',
  'South Delhi Express Outlet (SF-02)',
];

export function getStockStatus(available: number, minStock: number): StockStatus {
  if (available <= 0) return 'Out of Stock';
  if (available <= minStock) return 'Low Stock';
  return 'In Stock';
}

export function exportCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
