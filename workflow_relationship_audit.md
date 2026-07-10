# ERP Workflow Relationship Audit

This document traces the data and code relationships across the Copra ERP platform to verify integration consistency.

---

## 1. Trace Matrix

| Workflow | Status | Code Relationships & Files Checked |
| :--- | :--- | :--- |
| **Customer → Quotation → Invoice → Payment → Treasury** | **Connected** | - **Quotation**: In [quotations/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/sales/quotations/page.tsx) quotations reference customers.<br>- **Invoice**: Creating an invoice in [invoices/new/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/sales/invoices/new/page.tsx) automatically links or registers a client under the `customers` database table.<br>- **Payment & Treasury**: In [payments/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/sales/payments/page.tsx) client payment submission links the client invoice, decrements customer outstanding balance, and increments the selected bank/safe balance. |
| **Supplier → Purchase Invoice → Inventory** | **Partially Connected** | - **Invoice**: Creating a purchase invoice in [purchases/invoices/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/purchases/invoices/page.tsx) automatically updates the supplier's outstanding trade balance (`suppliers` table).<br>- **Inventory Gap**: Stock counts or product quantities are **not** updated when recording purchase invoices. Supplier transactions are isolated to the supplier sub-ledger. |
| **Product → Warehouse → Stock** | **Connected** | - **Voucher**: In [inventory/vouchers/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/inventory/vouchers/page.tsx), creating an Inventory Voucher (In/Out) automatically increments or decrements the corresponding product stock levels in the database (`products` table). |
| **Employee → Attendance → Payroll** | **Missing Integration** | - **Status**: HR section contains employee tables, roles, and settings, but has **no code references** or pages linking attendance records or payroll adjustments. |
| **Invoice → Accounting** | **Partially Connected** | - **Invoicing**: Invoices are stored in the database but **do not** automatically append double-entry lines into the Chart of Accounts ledger or the `journal_entries` table. Journals must be added manually in [journal-entries/new/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/accounting/journal-entries/new/page.tsx). |
| **Treasury → Finance** | **Connected** | - **Integration**: All cash accounts/safes (`accounts` table) serve as the underlying transaction registry for expenses (`expenses/page.tsx`) and revenues (`receipts/page.tsx`). |
| **Reports → All modules** | **Connected** | - **Analytical Logs**: Report modules fetch and aggregate figures across `sales`, `purchases`, `inventory_vouchers`, and general ledgers. |

---

## 2. Gaps and Reconciliations

1. **Invoicing vs. Customer Balance**:
   - Creating a client invoice inserts the record but does not update the customer's outstanding balance sheet. The decrement only happens when recording a payment receipt.
2. **Purchases vs. Inventory Levels**:
   - Supplier bills credit the supplier's liabilities balance but do not adjust inventory quantities. Quantities must be modified manually via an inventory voucher.
3. **HR Module Isolation**:
   - The employees section is a flat registry of names, emails, and roles. There is no active logic to process monthly attendance records or generate payroll sheets.
