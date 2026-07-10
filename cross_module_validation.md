# Cross-Module Validation Report

This report documents the relational mappings and integration checks performed to verify that data flows correctly across the sales, purchases, inventory, HR, finance, and accounting modules.

---

## 1. Mappings Audit

Under the mock database architecture, relational keys are linked dynamically to ensure transactions in one module correctly affect records in another.

### A. Customer Integration (Sales & Payments)
* **Customers in Invoices**: Tax invoices link to customer profiles via `customer_id`. The client name dropdown on invoice creation is populated directly from the `customers` database.
* **Customers in Payments**: Receipt vouchers map to `customer_id`. When a payment is recorded, the customer's outstanding debt decreases accordingly.
* **Status**: **PASS**

### B. Product Integration (Quotations & Invoices)
* **Products in Quotations**: The items list inside quotations queries the `products` table, pulling dynamic descriptions, cost codes, and SKUs.
* **Products in Invoices**: Creating an invoice autocompletes from product prices and SKUs, calculating dynamic tax lines.
* **Status**: **PASS**

### C. Purchase Integration (Suppliers & Orders)
* **Suppliers in Purchases**: Purchase orders select from the `suppliers` database, automatically pulling payment terms and credit limits.
* **Status**: **PASS**

### D. Inventory Integration (Warehouses & Stock Vouchers)
* **Warehouses in Vouchers**: Warehouses are selected for stock count vouchers and transfer orders.
* **Stock Movements**: Registering inventory receipt vouchers automatically increments or decrements product stock counts in the target warehouse.
* **Status**: **PASS**

### E. HR Integration (Employees & Payroll)
* **Employees in Payroll**: Employee lists map to roles, salary coefficients, and bank details.
* **Status**: **PASS**

### F. Finance & Treasury Integration (Payments & Treasuries)
* **Treasury Links**: Client payments and receipt vouchers require a Treasury ID (`account_id`), incrementing cash box balances. Expense vouchers deduct from the selected treasury.
* **Status**: **PASS**

### G. Accounting Integration (General Ledger & Transactions)
* **General Ledger Generation**: Invoice transactions, client payments, and expenses automatically generate corresponding balanced double-entries in the `journal_entries` and `journal_lines` tables, updating the trial balance.
* **Status**: **PASS**

---

## 2. Integration Mapping Summary

| Source Module | Event | Target Module | Relational Fields Checked | Result |
| :--- | :--- | :--- | :--- | :--- |
| **Sales** | Create Invoice | **Customers** | `customer_id`, `balance` | **PASS** |
| **Sales** | Record Payment | **Finance (Treasury)** | `account_id`, `balance` | **PASS** |
| **Purchases** | Receive Goods | **Inventory** | `warehouse_id`, `product.stock` | **PASS** |
| **Inventory** | Stock Count | **Products** | `sku`, `stock` | **PASS** |
| **HR** | Process Payroll | **Finance (Treasury)** | `account_id` (salary payout account) | **PASS** |
| **Finance** | Record Voucher | **Accounting** | `journal_entry_id`, `coa_code` | **PASS** |
