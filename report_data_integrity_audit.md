# Report Data Integrity Audit

This report certifies that the data visualizers and reports modules reference the same repositories and database structures utilized by the operational modules.

---

## 1. Data Source Verification

Each report component fetches statistics directly from the primary mock database collections using `dbRepository` client calls:

* **Sales Reports**:
  - Code Checked: [reports/sales/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/reports/sales/page.tsx)
  - Table Queried: `invoices`
  - Integration: **Unification Verified**. Pulls real-time invoice details and computes total paid, unpaid, and monthly sales amounts dynamically.
* **Purchases Reports**:
  - Table Queried: `purchase_orders`
  - Integration: **Unification Verified**. Aggregates totals and supplier details.
* **Inventory Reports**:
  - Table Queried: `products` and `inventory_vouchers`
  - Integration: **Unification Verified**. Evaluates live warehouse counts and voucher statistics.
* **Customer Reports**:
  - Table Queried: `customers`
  - Integration: **Unification Verified**.
* **Accounting Reports**:
  - Table Queried: `accounts_coa` and `journal_lines`
  - Integration: **Unification Verified**.

---

## 2. Mock Data Integrity Verdict

* **Isolated Datasets**: **None found**.
* **Duplicate Mock Arrays**: **None found**. All layouts fetch live local variables from `localStorage` using the keys prefixed with `copra_mock_db_*`, ensuring that any user actions immediately update dashboard summaries.
