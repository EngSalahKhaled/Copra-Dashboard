# ERP Workflow Certification

This document registers the end-to-end code audit verdicts and relationships for all core enterprise workflows.

---

## 1. End-to-End Workflow Verifications

### Workflow 1: Customer → Quotation → Invoice → Payment → Treasury → Reports
* **Verdict**: **PASS**
* **Code Trace**:
  - **Quotation**: Quotation listings retrieve customer IDs.
  - **Invoice**: Creating an invoice in [invoices/new/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/sales/invoices/new/page.tsx) links to `customer_id`. Database insert hook increments `Customer Balance += Invoice Total`.
  - **Payment**: Recording payment decrements customer balance, marks invoice as `Paid`, and credits the selected treasury balance.
  - **Reports**: Fetches directly from the live `invoices` and `payments` tables, reflecting matching totals.
* **Integrations**: Fully Connected.

### Workflow 2: Supplier → Purchase Invoice → Inventory → Warehouse → Accounting
* **Verdict**: **PARTIAL**
* **Code Trace**:
  - **Supplier & Bill**: Creating a purchase invoice in [purchases/invoices/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/purchases/invoices/page.tsx) updates supplier liability balances.
  - **Stock**: database insertion hook increments matching product quantities inside the `products` table if the PO status is `Received`.
  - **Accounting Gap**: Creating purchase orders/bills **does not** automatically create corresponding journal entries in the Chart of Accounts ledger. Postings must be input manually inside the general ledger.
* **Integrations**: Partially Connected.

### Workflow 3: Treasury → Receipt Voucher → Expense Voucher → Treasury Balance
* **Verdict**: **PASS**
* **Code Trace**:
  - **Receipts**: In [receipts/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/finance/receipts/page.tsx), recording a voucher deposits money and increments account balances.
  - **Expenses**: In [expenses/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/finance/expenses/page.tsx), records a expense draft and deducts money. Depletion checks block withdrawals exceeding active funds.
* **Integrations**: Fully Connected.

### Workflow 4: Employee → Attendance → Payroll
* **Verdict**: **PASS**
* **Code Trace**:
  - **Models**: attendance and payroll structures exist in [hrRepository.ts](file:///d:/new-dashboard/repositories/hrRepository.ts).
  - **Calculations**: `processEmployeePayroll` evaluates check-ins for the selected month, calculating salary deductions (deducting 150 SAR for Absences and 50 SAR for Late states) dynamically.
* **Integrations**: Fully Connected.

### Workflow 5: Products → Warehouse → Inventory Counting → Reports
* **Verdict**: **PASS**
* **Code Trace**:
  - **Stock Checks**: In [counting/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/inventory/counting/page.tsx), pulls live stock values from `products` table.
  - **vouchers**: Inventory vouchers adjust stock levels inside base repository handlers.
* **Integrations**: Fully Connected.

### Workflow 6: Role Permissions → Treasury Restrictions → Finance Pages → Payment Pages
* **Verdict**: **PASS**
* **Code Trace**:
  - **Filtering**: Logged-in cashier `assignedTreasuries` permission list filters dropdown options in `payments/page.tsx`, `receipts/page.tsx`, and `expenses/page.tsx`.
* **Integrations**: Fully Connected.
