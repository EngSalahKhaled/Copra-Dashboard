import { MockDatabase } from './baseRepository';
import { Supplier } from '@/mock-data/suppliers';
import { PurchaseOrder, PurchaseReturn, DebitNote, SupplierPayment } from '@/mock-data/purchases';

export const purchasesRepository = {
  // ─── SUPPLIERS (VENDORS) ──────────────────────────────────────────────────
  getSuppliers: async (companyId?: string | null): Promise<Supplier[]> => {
    return MockDatabase.getTable<Supplier>('suppliers');
  },

  getSupplierById: async (id: string): Promise<Supplier | null> => {
    const list = MockDatabase.getTable<Supplier>('suppliers');
    return list.find(item => item.id === id) || null;
  },

  createSupplier: async (supplier: Omit<Supplier, 'id' | 'created_at'>): Promise<Supplier> => {
    const newSupplier: Supplier = {
      ...supplier,
      id: `sup-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<Supplier>('suppliers', newSupplier);
  },

  updateSupplier: async (id: string, updates: Partial<Supplier>): Promise<Supplier | null> => {
    return MockDatabase.updateRecord<Supplier>('suppliers', id, updates);
  },

  deleteSupplier: async (id: string): Promise<boolean> => {
    return MockDatabase.deleteRecord<Supplier>('suppliers', id);
  },

  // ─── PURCHASE ORDERS ──────────────────────────────────────────────────────
  getPurchaseOrders: async (companyId?: string | null): Promise<PurchaseOrder[]> => {
    return MockDatabase.getTable<PurchaseOrder>('purchase_orders');
  },

  getPurchaseOrderById: async (id: string): Promise<PurchaseOrder | null> => {
    const list = MockDatabase.getTable<PurchaseOrder>('purchase_orders');
    return list.find(item => item.id === id) || null;
  },

  createPurchaseOrder: async (order: Omit<PurchaseOrder, 'id' | 'created_at'>): Promise<PurchaseOrder> => {
    const newOrder: PurchaseOrder = {
      ...order,
      id: `po-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<PurchaseOrder>('purchase_orders', newOrder);
  },

  updatePurchaseOrder: async (id: string, updates: Partial<PurchaseOrder>): Promise<PurchaseOrder | null> => {
    return MockDatabase.updateRecord<PurchaseOrder>('purchase_orders', id, updates);
  },

  deletePurchaseOrder: async (id: string): Promise<boolean> => {
    return MockDatabase.deleteRecord<PurchaseOrder>('purchase_orders', id);
  },

  // ─── PAYMENTS (SUPPLIER PAYMENTS) ─────────────────────────────────────────
  getSupplierPayments: async (companyId?: string | null): Promise<SupplierPayment[]> => {
    return MockDatabase.getTable<SupplierPayment>('supplier_payments');
  },

  createSupplierPayment: async (payment: Omit<SupplierPayment, 'id' | 'created_at'>): Promise<SupplierPayment> => {
    const newPayment: SupplierPayment = {
      ...payment,
      id: `sp-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<SupplierPayment>('supplier_payments', newPayment);
  },

  // ─── DEBIT NOTES ──────────────────────────────────────────────────────────
  getDebitNotes: async (companyId?: string | null): Promise<DebitNote[]> => {
    return MockDatabase.getTable<DebitNote>('debit_notes');
  },

  createDebitNote: async (note: Omit<DebitNote, 'id' | 'created_at'>): Promise<DebitNote> => {
    const newNote: DebitNote = {
      ...note,
      id: `dn-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<DebitNote>('debit_notes', newNote);
  },

  // ─── RETURNS (PURCHASE RETURNS) ───────────────────────────────────────────
  getPurchaseReturns: async (companyId?: string | null): Promise<PurchaseReturn[]> => {
    return MockDatabase.getTable<PurchaseReturn>('purchase_returns');
  },

  createPurchaseReturn: async (ret: Omit<PurchaseReturn, 'id' | 'created_at'>): Promise<PurchaseReturn> => {
    const newReturn: PurchaseReturn = {
      ...ret,
      id: `pr-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<PurchaseReturn>('purchase_returns', newReturn);
  }
};
