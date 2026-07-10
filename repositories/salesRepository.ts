import { MockDatabase } from './baseRepository';
import { Invoice, InvoiceItem } from '@/mock-data/invoices';
import { Quotation } from '@/mock-data/quotations';
import { Customer } from '@/mock-data/customers';

export interface CreditNote {
  id: string;
  number: string;
  customer_name: string;
  invoice_number: string;
  amount: number;
  date: string;
  reason: string;
}

export interface Payment {
  id: string;
  payment_number: string;
  customer_name: string;
  invoice_number: string;
  amount: number;
  date: string;
  method: string;
  status: string;
}

export interface ReturnedInvoice {
  id: string;
  number: string;
  customer_name: string;
  invoice_number: string;
  total: number;
  date: string;
  reason: string;
}

export interface RecurringInvoice {
  id: string;
  customer_name: string;
  amount: number;
  frequency: string;
  next_date: string;
  status: string;
}

export const salesRepository = {
  // ─── CUSTOMERS ──────────────────────────────────────────────────────────────
  getCustomers: async (companyId?: string | null): Promise<Customer[]> => {
    return MockDatabase.getTable<Customer>('customers');
  },

  getCustomerById: async (id: string): Promise<Customer | null> => {
    const list = MockDatabase.getTable<Customer>('customers');
    return list.find(item => item.id === id) || null;
  },

  createCustomer: async (customer: Omit<Customer, 'id' | 'created_at'>): Promise<Customer> => {
    const newCustomer: Customer = {
      ...customer,
      id: `cus-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<Customer>('customers', newCustomer);
  },

  updateCustomer: async (id: string, updates: Partial<Customer>): Promise<Customer | null> => {
    return MockDatabase.updateRecord<Customer>('customers', id, updates);
  },

  deleteCustomer: async (id: string): Promise<boolean> => {
    return MockDatabase.deleteRecord<Customer>('customers', id);
  },

  // ─── INVOICES ───────────────────────────────────────────────────────────────
  getInvoices: async (companyId?: string | null): Promise<Invoice[]> => {
    return MockDatabase.getTable<Invoice>('invoices');
  },

  getInvoiceById: async (id: string): Promise<Invoice | null> => {
    const list = MockDatabase.getTable<Invoice>('invoices');
    return list.find(item => item.id === id) || null;
  },

  createInvoice: async (invoice: Omit<Invoice, 'id' | 'created_at'>): Promise<Invoice> => {
    const newInvoice: Invoice = {
      ...invoice,
      id: `inv-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<Invoice>('invoices', newInvoice);
  },

  updateInvoice: async (id: string, updates: Partial<Invoice>): Promise<Invoice | null> => {
    return MockDatabase.updateRecord<Invoice>('invoices', id, updates);
  },

  deleteInvoice: async (id: string): Promise<boolean> => {
    return MockDatabase.deleteRecord<Invoice>('invoices', id);
  },

  // ─── QUOTATIONS ─────────────────────────────────────────────────────────────
  getQuotations: async (companyId?: string | null): Promise<Quotation[]> => {
    return MockDatabase.getTable<Quotation>('quotations');
  },

  getQuotationById: async (id: string): Promise<Quotation | null> => {
    const list = MockDatabase.getTable<Quotation>('quotations');
    return list.find(item => item.id === id) || null;
  },

  createQuotation: async (quotation: Omit<Quotation, 'id' | 'created_at'>): Promise<Quotation> => {
    const newQuotation: Quotation = {
      ...quotation,
      id: `quo-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<Quotation>('quotations', newQuotation);
  },

  updateQuotation: async (id: string, updates: Partial<Quotation>): Promise<Quotation | null> => {
    return MockDatabase.updateRecord<Quotation>('quotations', id, updates);
  },

  deleteQuotation: async (id: string): Promise<boolean> => {
    return MockDatabase.deleteRecord<Quotation>('quotations', id);
  },

  // ─── CREDIT NOTES ───────────────────────────────────────────────────────────
  getCreditNotes: async (companyId?: string | null): Promise<CreditNote[]> => {
    return MockDatabase.getTable<CreditNote>('credit_notes');
  },

  createCreditNote: async (note: Omit<CreditNote, 'id'>): Promise<CreditNote> => {
    const newNote: CreditNote = {
      ...note,
      id: `cn-${Date.now()}`
    };
    return MockDatabase.insertRecord<CreditNote>('credit_notes', newNote);
  },

  // ─── PAYMENTS ───────────────────────────────────────────────────────────────
  getPayments: async (companyId?: string | null): Promise<Payment[]> => {
    return MockDatabase.getTable<Payment>('payments');
  },

  createPayment: async (payment: Omit<Payment, 'id'>): Promise<Payment> => {
    const newPayment: Payment = {
      ...payment,
      id: `pay-${Date.now()}`
    };
    return MockDatabase.insertRecord<Payment>('payments', newPayment);
  },

  // ─── RECURRING INVOICES ──────────────────────────────────────────────────────
  getRecurringInvoices: async (companyId?: string | null): Promise<RecurringInvoice[]> => {
    return MockDatabase.getTable<RecurringInvoice>('recurring_invoices');
  },

  createRecurringInvoice: async (invoice: Omit<RecurringInvoice, 'id'>): Promise<RecurringInvoice> => {
    const newInvoice: RecurringInvoice = {
      ...invoice,
      id: `rec-${Date.now()}`
    };
    return MockDatabase.insertRecord<RecurringInvoice>('recurring_invoices', newInvoice);
  },

  updateRecurringInvoice: async (id: string, updates: Partial<RecurringInvoice>): Promise<RecurringInvoice | null> => {
    return MockDatabase.updateRecord<RecurringInvoice>('recurring_invoices', id, updates);
  },

  deleteRecurringInvoice: async (id: string): Promise<boolean> => {
    return MockDatabase.deleteRecord<RecurringInvoice>('recurring_invoices', id);
  },

  // ─── RETURNS ────────────────────────────────────────────────────────────────
  getReturns: async (companyId?: string | null): Promise<ReturnedInvoice[]> => {
    return MockDatabase.getTable<ReturnedInvoice>('returned_invoices');
  },

  createReturn: async (ret: Omit<ReturnedInvoice, 'id'>): Promise<ReturnedInvoice> => {
    const newReturn: ReturnedInvoice = {
      ...ret,
      id: `ri-${Date.now()}`
    };
    return MockDatabase.insertRecord<ReturnedInvoice>('returned_invoices', newReturn);
  }
};
