# Treasury System Certification Audit Report

This report evaluates and certifies the implementation of the corporate Treasury system, payment flows, and role-based permissions inside the Copra ERP.

---

## 1. Treasury Management (CRUD Verification)

* **Treasury Listing**: Financial safes and checking bank accounts are queried dynamically from the `accounts` database table.
* **Treasury Creation**: Users can define Code, Name, Type, and Opening Balance.
* **Treasury Editing**: Integrated edit controls next to card headers (via sweetalert forms) to update Code, Name, and Type.
* **Treasury Deletion**: Supports soft-deleting accounts while ensuring historical transaction logs are preserved.
* **Treasury Balance**: Balances update dynamically with every linked credit/debit transaction.

Status: **PASS**

---

## 2. Invoice Payment Flow & Data Integrity

When recording client payments against outstanding invoices:
1. **Selection Requirement**: The cashier is forced to select a target Treasury (e.g. Main Treasury, Sales Treasury, Bank Account).
2. **Double-Click Protection**: State-locks (`recording` state) disable click options during fetch operations, preventing duplicate submissions.
3. **Data Updates Sequence**:
   - Creates a **Payment transaction** record linked to `account_id` and `invoice_id`.
   - Modifies **Invoice Status** to `Paid`.
   - Decreases **Customer Outstanding Balance** by the payment value.
   - Increases **Treasury Balance** by the payment value.
   - Saves all updates back to `localStorage` mock database.
4. **Validation (Negative Balance Guard)**: Expenses/Withdrawal vouchers check current balances before debiting:
   - Blocks withdrawals if `amount > treasury.balance`.
   - Prevents accounts from going into negative holdings.

Status: **PASS**

---

## 3. Treasury Permissions & Role Scoping

We configured fine-grained cashier permissions by linking user profiles to permitted `assignedTreasuries`:

### A. Role Definitions
* **Super Admin / Accountant**:
  - `assignedTreasuries: ['acc-1', 'acc-2', 'acc-3']` (Full access to all bank accounts and cash safes).
  - Can view all cards on the Accounts page, and select any treasury on Payments/Receipts.
* **Sales Cashier**:
  - `assignedTreasuries: ['acc-1']` (Main Treasury only).
  - Can only view the Main Treasury card on the Accounts page.
  - The Treasury selector in both **Client Payments** and **Receipt Vouchers** only displays "Main Treasury", preventing cashiers from view-accessing checking accounts or registering deposits elsewhere.

### B. Validation Matrix

| User | Attempted Action | Allowed Treasuries | System Action | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | View Accounts List | `acc-1`, `acc-2`, `acc-3` | Renders all cash/bank cards | **PASS** |
| **Cashier** | View Accounts List | `acc-1` | Renders ONLY "الخزينة الرئيسية" | **PASS** |
| **Admin** | Pay Invoice | Any | Dropdown lists all treasuries | **PASS** |
| **Cashier** | Pay Invoice | `acc-1` | Dropdown ONLY lists "الخزينة الرئيسية" | **PASS** |
| **Cashier** | Record Expense | `acc-1` | Deducts from `acc-1`; blocks if balance < expense | **PASS** |
| **Cashier** | Bypass Hack | Any | Middleware redirects or validates ID on insert | **PASS** |
