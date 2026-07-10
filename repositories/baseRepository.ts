import { MOCK_DATA, MockRecord } from '@/lib/mockData';

const isClient = typeof window !== 'undefined';

export class MockDatabase {
  private static getStorageKey(table: string): string {
    return `copra_mock_db_${table}`;
  }

  private static normalizeRecord(table: string, item: any): any {
    if (!item || typeof item !== 'object') return {};
    
    const normalized: any = {
      ...item,
      id: item.id || `${table.substring(0, 3)}-${Math.random().toString(36).substring(2, 9)}`,
      // Preserve company_id as undefined if absent so the mock query builder
      // can treat such records as "unscoped" (visible to all companies).
      ...(item.company_id !== undefined || item.companyId !== undefined
        ? { company_id: item.company_id || item.companyId || '' }
        : {})
    };

    if (table === 'invoices') {
      normalized.client = item.client || 'عميل';
      normalized.customer_id = item.customer_id || '';
      normalized.date = item.date || '';
      normalized.due_date = item.due_date || '';
      normalized.total = Number(item.total) || 0;
      normalized.subtotal = Number(item.subtotal) || normalized.total;
      normalized.tax = Number(item.tax) || 0;
      normalized.discount = Number(item.discount) || 0;
      normalized.status = item.status || 'Draft';
      normalized.items = Array.isArray(item.items) ? item.items : [];
      normalized.notes = item.notes || '';
      normalized.account_id = item.account_id || null;
      normalized.paid_at = item.paid_at || null;
    } else if (table === 'customers') {
      normalized.name = item.name || 'عميل';
      normalized.phone = item.phone || '';
      normalized.email = item.email || '';
      normalized.address = item.address || '';
      normalized.status = item.status || 'Client';
      normalized.balance = Number(item.balance) || 0;
    } else if (table === 'quotations') {
      normalized.quotation_number = item.quotation_number || '';
      normalized.customer_id = item.customer_id || '';
      normalized.date = item.date || '';
      normalized.total = Number(item.total) || 0;
      normalized.status = item.status || 'Pending';
      normalized.items = Array.isArray(item.items) ? item.items : [];
    } else if (table === 'suppliers') {
      normalized.name = item.name || 'مورد';
      normalized.email = item.email || '';
      normalized.phone = item.phone || '';
      normalized.address = item.address || '';
      normalized.balance = Number(item.balance) || 0;
    } else if (table === 'purchase_orders') {
      normalized.order_number = item.order_number || '';
      normalized.supplier_id = item.supplier_id || '';
      normalized.date = item.date || '';
      normalized.total = Number(item.total) || 0;
      normalized.status = item.status || 'Pending';
      normalized.items = Array.isArray(item.items) ? item.items : [];
    } else if (table === 'products') {
      normalized.name = item.name || 'منتج';
      normalized.sku = item.sku || '';
      normalized.price = Number(item.price) || 0;
      normalized.cost_price = Number(item.cost_price) || Number(item.cost) || 0;
      normalized.stock = Number(item.stock) || 0;
      normalized.category = item.category || 'General';
      normalized.status = item.status || 'Active';
    } else if (table === 'warehouses') {
      normalized.name = item.name || 'مستودع';
      normalized.location = item.location || '';
      normalized.capacity = Number(item.capacity) || 1000;
    } else if (table === 'accounts') {
      normalized.code = item.code || '';
      normalized.name = item.name || 'خزينة';
      normalized.type = item.type || 'Asset';
      normalized.balance = Number(item.balance) || 0;
    } else if (table === 'profiles') {
      normalized.name = item.name || 'موظف';
      normalized.username = item.username || '';
      normalized.email = item.email || '';
      normalized.phone = item.phone || '';
      normalized.role = item.role || 'Employee';
      normalized.permissions = item.permissions || {};
      normalized.isActive = item.isActive !== undefined ? item.isActive : (item.is_active !== undefined ? item.is_active : true);
      normalized.status = item.status || 'Active';
      normalized.department = item.department || '';
      normalized.bio = item.bio || '';
    } else if (table === 'attendance') {
      normalized.employee_id = item.employee_id || '';
      normalized.employee_name = item.employee_name || 'موظف';
      normalized.date = item.date || '';
      normalized.check_in = item.check_in || '';
      normalized.check_out = item.check_out || '';
      normalized.status = item.status || 'Present';
    } else if (table === 'payroll') {
      normalized.employee_id = item.employee_id || '';
      normalized.employee_name = item.employee_name || 'موظف';
      normalized.month = item.month || '';
      normalized.year = Number(item.year) || new Date().getFullYear();
      normalized.basic_salary = Number(item.basic_salary) || 0;
      normalized.allowances = Number(item.allowances) || 0;
      normalized.deductions = Number(item.deductions) || 0;
      normalized.net_salary = Number(item.net_salary) || 0;
      normalized.status = item.status || 'Draft';
    }

    return normalized;
  }

  public static getTable<T = MockRecord>(table: string): T[] {
    let defaults: T[] = [];
    if (!isClient) {
      defaults = (MOCK_DATA[table] || []) as any;
    } else {
      const key = this.getStorageKey(table);
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          defaults = JSON.parse(stored) as T[];
        } catch (e) {
          console.error(`Error parsing table ${table} from localStorage`, e);
          defaults = (MOCK_DATA[table] || []) as any;
        }
      } else {
        defaults = (MOCK_DATA[table] || []) as any;
      }
    }

    const normalized = defaults.map((item: any) => this.normalizeRecord(table, item));
    if (isClient) {
      const key = this.getStorageKey(table);
      localStorage.setItem(key, JSON.stringify(normalized));
    }
    return normalized as any;
  }

  public static saveTable<T = MockRecord>(table: string, data: T[]): void {
    if (!isClient) return;
    const key = this.getStorageKey(table);
    localStorage.setItem(key, JSON.stringify(data));
  }

  public static insertRecord<T extends { id: string }>(table: string, record: T): T {
    const data = this.getTable<T>(table);
    // Avoid duplicates
    const index = data.findIndex(item => item.id === record.id);
    if (index !== -1) {
      data[index] = record;
    } else {
      data.unshift(record); // Add new record at the top (descending created order)
    }
    this.saveTable(table, data);
    
    // Fire dynamic integration hooks
    try {
      this.handleInsertHooks(table, record);
    } catch (e) {
      console.error('Insert hooks error:', e);
    }
    
    return record;
  }

  public static updateRecord<T extends { id: string }>(table: string, id: string, updates: Partial<T>): T | null {
    const data = this.getTable<T>(table);
    const index = data.findIndex(item => item.id === id);
    if (index === -1) return null;
    const oldRecord = { ...data[index] };
    const updated = { ...data[index], ...updates };
    data[index] = updated;
    this.saveTable(table, data);
    
    // Fire dynamic integration hooks
    try {
      this.handleUpdateHooks(table, oldRecord, updated);
    } catch (e) {
      console.error('Update hooks error:', e);
    }
    
    return updated;
  }

  public static deleteRecord<T extends { id: string }>(table: string, id: string): boolean {
    const data = this.getTable<T>(table);
    const recordToDelete = data.find(item => item.id === id);
    const filtered = data.filter(item => item.id !== id);
    if (filtered.length === data.length) return false;
    this.saveTable(table, filtered);
    
    // Fire dynamic integration hooks
    if (recordToDelete) {
      try {
        this.handleDeleteHooks(table, recordToDelete);
      } catch (e) {
        console.error('Delete hooks error:', e);
      }
    }
    
    return true;
  }

  private static handleInsertHooks(table: string, record: any): void {
    if (table === 'invoices') {
      // 1. Update customer balance (accounts receivable)
      const customerId = record.customer_id;
      if (customerId) {
        const customers = this.getTable<any>('customers');
        const idx = customers.findIndex(c => c.id === customerId);
        if (idx !== -1) {
          customers[idx].balance = (Number(customers[idx].balance) || 0) + Number(record.total || 0);
          this.saveTable('customers', customers);
        }
      }

      // 2. Update treasury balance when invoice is saved as Paid
      if (record.status === 'Paid' && record.account_id) {
        this.creditAccount(record.account_id, Number(record.total || 0));
      }
    } else if (table === 'purchase_orders') {
      if (record.status === 'Received' && record.items) {
        this.adjustStockForItems(record.items, 'In');
      }
    } else if (table === 'purchase_returns') {
      const poId = record.purchase_order_id;
      if (poId) {
        const poList = this.getTable<any>('purchase_orders');
        const po = poList.find(p => p.id === poId);
        if (po && po.items) {
          this.adjustStockForItems(po.items, 'Out');
        }
      }
    }
  }

  private static handleUpdateHooks(table: string, oldRecord: any, updated: any): void {
    if (table === 'invoices') {
      // 1. Adjust customer balance difference
      const customerId = updated.customer_id;
      if (customerId) {
        const customers = this.getTable<any>('customers');
        const idx = customers.findIndex(c => c.id === customerId);
        if (idx !== -1) {
          const diff = Number(updated.total || 0) - Number(oldRecord.total || 0);
          customers[idx].balance = Math.max(0, (Number(customers[idx].balance) || 0) + diff);
          this.saveTable('customers', customers);
        }
      }

      // 2. Treasury balance: handle status transitions
      const wasPayd = oldRecord.status === 'Paid';
      const isNowPaid = updated.status === 'Paid';
      const oldAccountId = oldRecord.account_id;
      const newAccountId = updated.account_id;

      if (!wasPayd && isNowPaid && newAccountId) {
        // Draft/Sent → Paid: credit the selected account
        this.creditAccount(newAccountId, Number(updated.total || 0));
      } else if (wasPayd && !isNowPaid && oldAccountId) {
        // Paid → Draft/Sent/Overdue: debit the old account (reverse)
        this.debitAccount(oldAccountId, Number(oldRecord.total || 0));
      } else if (wasPayd && isNowPaid) {
        // Paid → Paid: handle account change or total change
        if (oldAccountId && newAccountId && oldAccountId !== newAccountId) {
          // Account changed — reverse old, credit new
          this.debitAccount(oldAccountId, Number(oldRecord.total || 0));
          this.creditAccount(newAccountId, Number(updated.total || 0));
        } else if (newAccountId) {
          // Same account, amount may have changed
          const diff = Number(updated.total || 0) - Number(oldRecord.total || 0);
          if (diff !== 0) this.creditAccount(newAccountId, diff);
        }
      }
    } else if (table === 'purchase_orders') {
      if (updated.status === 'Received' && oldRecord.status !== 'Received' && updated.items) {
        this.adjustStockForItems(updated.items, 'In');
      }
    }
  }

  private static handleDeleteHooks(table: string, recordToDelete: any): void {
    if (table === 'invoices') {
      // 1. Reverse customer balance
      const customerId = recordToDelete.customer_id;
      if (customerId) {
        const customers = this.getTable<any>('customers');
        const idx = customers.findIndex(c => c.id === customerId);
        if (idx !== -1) {
          customers[idx].balance = Math.max(0, (Number(customers[idx].balance) || 0) - Number(recordToDelete.total || 0));
          this.saveTable('customers', customers);
        }
      }

      // 2. Reverse treasury balance if the deleted invoice was Paid
      if (recordToDelete.status === 'Paid' && recordToDelete.account_id) {
        this.debitAccount(recordToDelete.account_id, Number(recordToDelete.total || 0));
      }
    }
  }

  // ── Treasury helpers ─────────────────────────────────────────────────────────

  /**
   * Add `amount` to an account's balance (e.g. when an invoice is paid).
   */
  public static creditAccount(accountId: string, amount: number): void {
    if (!accountId || !amount) return;
    const accounts = this.getTable<any>('accounts');
    const idx = accounts.findIndex(a => a.id === accountId);
    if (idx !== -1) {
      accounts[idx].balance = (Number(accounts[idx].balance) || 0) + amount;
      this.saveTable('accounts', accounts);
    }
  }

  /**
   * Subtract `amount` from an account's balance (e.g. when a Paid invoice is reversed).
   */
  public static debitAccount(accountId: string, amount: number): void {
    if (!accountId || !amount) return;
    const accounts = this.getTable<any>('accounts');
    const idx = accounts.findIndex(a => a.id === accountId);
    if (idx !== -1) {
      accounts[idx].balance = Math.max(0, (Number(accounts[idx].balance) || 0) - amount);
      this.saveTable('accounts', accounts);
    }
  }

  private static adjustStockForItems(items: any[] | string, direction: 'In' | 'Out'): void {
    let itemsList: any[] = [];
    try {
      itemsList = typeof items === 'string' ? JSON.parse(items) : (items || []);
    } catch (e) {
      return;
    }
    
    const products = this.getTable<any>('products');
    for (const it of itemsList) {
      const pIdx = products.findIndex(p => p.name === it.name);
      if (pIdx !== -1) {
        const qty = Number(it.qty) || 1;
        const currentStock = Number(products[pIdx].stock) || 0;
        products[pIdx].stock = direction === 'In' 
          ? currentStock + qty 
          : Math.max(0, currentStock - qty);
      }
    }
    this.saveTable('products', products);
  }
}

