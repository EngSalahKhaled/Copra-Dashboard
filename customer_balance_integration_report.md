# Customer Balance Integration Report

This report documents the implementation of the customer balance update logic upon invoice operations in the mock database.

---

## 1. Implementation Details

We implemented database-level lifecycle hook integrations inside the mock database utility class [MockDatabase](file:///d:/new-dashboard/repositories/baseRepository.ts). This ensures that any operations on the `invoices` table (creation, modification, or deletion) automatically cascade to the related customer balance.

### Code Evidence

```typescript
private static handleInsertHooks(table: string, record: any): void {
  if (table === 'invoices') {
    const customerId = record.customer_id;
    if (customerId) {
      const customers = this.getTable<any>('customers');
      const idx = customers.findIndex(c => c.id === customerId);
      if (idx !== -1) {
        customers[idx].balance = (Number(customers[idx].balance) || 0) + Number(record.total || 0);
        this.saveTable('customers', customers);
      }
    }
  }
  // ...
}

private static handleUpdateHooks(table: string, oldRecord: any, updated: any): void {
  if (table === 'invoices') {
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
  }
}

private static handleDeleteHooks(table: string, recordToDelete: any): void {
  if (table === 'invoices') {
    const customerId = recordToDelete.customer_id;
    if (customerId) {
      const customers = this.getTable<any>('customers');
      const idx = customers.findIndex(c => c.id === customerId);
      if (idx !== -1) {
        customers[idx].balance = Math.max(0, (Number(customers[idx].balance) || 0) - Number(recordToDelete.total || 0));
        this.saveTable('customers', customers);
      }
    }
  }
}
```

---

## 2. Integrated Workflows

1. **Invoice Creation**:
   - `Customer Balance += Invoice Total`
   - Triggered dynamically when a new client invoice is saved inside [invoices/new/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/sales/invoices/new/page.tsx).
2. **Invoice Modification**:
   - Evaluates the difference (`updated.total - oldRecord.total`) and applies the delta to the customer's balance.
3. **Invoice Deletion**:
   - `Customer Balance -= Invoice Total`
   - Prevents negative balances by wrapping the subtraction inside `Math.max(0, balance - total)`.
