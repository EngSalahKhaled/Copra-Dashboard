# Purchase → Inventory Integration Report

This report documents the implementation of the stock update logic upon purchase invoice completion and return voucher generation.

---

## 1. Implementation Details

We implemented repository-level transaction triggers inside [MockDatabase](file:///d:/new-dashboard/repositories/baseRepository.ts) to connect purchase bills to inventory warehouse levels:

1. **Purchase Orders**:
   - When a purchase bill is logged with status `Received` (or modified to `Received`), the database adjusts the `stock` quantity of corresponding inventory items matching the purchase lines.
2. **Purchase Returns**:
   - Creating a purchase return voucher decreases the matching product stock quantities by the original quantities ordered on the PO.

### Code Evidence

```typescript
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
```

---

## 2. Integrated Workflows

1. **Purchase Completion (Received)**:
   - `Warehouse Stock += Purchased Quantity`
   - Triggered when saving new purchase bills with status `Received` inside [purchases/invoices/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/purchases/invoices/page.tsx).
2. **Purchase Return**:
   - `Warehouse Stock -= Returned Quantity`
   - Triggered when creating return logs in [purchases/returns/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/purchases/returns/page.tsx).
