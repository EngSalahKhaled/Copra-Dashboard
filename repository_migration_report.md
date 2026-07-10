# Repository Migration Report

## Executive Summary
This report documents the architectural migration of the Copra Dashboard ERP system from direct database queries (Supabase client/REST) to a clean, decoupled **Repository Pattern** executing in a persistent `localStorage`-backed **Mock Mode** (`APP_MODE = "mock"`).

The migration decouples components from backend services, allowing 100% frontend verification, offline operation, and reliable testing prior to database connection.

---

## Architecture Overview
The system follows a strict 3-tier presentation-repository architecture:

```
[UI Pages / Components]
       │
       ▼
[Repositories Layer] (e.g., salesRepository)
       │
       ▼
[APP_MODE Check / dbRepository]
       │
       ▼
[MockDatabase / localStorage Persistence Engine]
```

### 1. Base Repository Engine (`repositories/baseRepository.ts`)
The persistence layer is implemented as a client-side `MockDatabase` with table-level serialization in `localStorage`. 
- **Persistence**: Reconciles initial seed data from `mock-data/` on first load.
- **Operations**:
  - `getTable<T>(table)`: Retrieves a copy of the table.
  - `insertRecord<T>(table, record)`: Adds a record (maintaining a descending creation order) and triggers write-back.
  - `updateRecord<T>(table, id, updates)`: Updates selective fields on matching records.
  - `deleteRecord(table, id)`: Deletes records matching the ID.
- **Storage Isolation**: Uses unique storage keys prefixed with `copra_mock_db_` per table.

### 2. Query Adapter Engine (`repositories/dbRepository.ts`)
A custom `MockQueryBuilder` acts as a drop-in replacement for the Supabase client (`db` replacing `supabase`), mimicking the chainable SQL query syntax (e.g. `.from().select().eq()`).
- **Chainability**: Supports `.select()`, `.eq()`, `.neq()`, `.ilike()`, `.or()`, `.order()`, `.limit()`, and `.range()`.
- **Relational Auto-Resolvers**: Auto-attaches relational join records (e.g. attaching `accounts` to `expenses`/`revenues` or `accounts_coa` to `journal_lines`) to mimic foreign key joins without UI layout crashes.
- **Lazy Execution**: Mutation calls (`.insert()`, `.update()`, `.delete()`) return the query builder instance. Operations execute lazily inside the Promise-compliant `then` executor, `.single()`, or `.maybeSingle()`, resolving typing errors while conforming to the native SDK promise model.

---

## Implemented Repositories

| Repository File | Target Tables / Datasets | Key Operations Provided |
| :--- | :--- | :--- |
| `baseRepository.ts` | Underlying database access | Internal CRUD and localStorage serialization |
| `dbRepository.ts` | Chainable query builder | Drop-in replacements for standard Supabase SQL chains |
| `salesRepository.ts` | `customers`, `invoices`, `quotations`, `credit_notes`, `returned_invoices`, `recurring_invoices` | Retrieve customers/invoices, create receipts/quotes, adjust customer balances, handle recurring billing and sales returns |
| `purchasesRepository.ts`| `suppliers`, `purchase_orders`, `debit_notes`, `purchase_returns` | Retrieve suppliers, record purchase invoices/bills, manage debit notes and purchase return adjustments |
| `inventoryRepository.ts`| `products`, `warehouses`, `inventory_vouchers`, `inventory_countings`, `price_lists` | Retrieve catalog items, track physical count audits, adjust stock balances on voucher submission, manage warehouse levels |
| `financeRepository.ts`  | `accounts`, `expenses`, `revenues` | Retrieve safes and checking accounts, register expense slips, post receipt vouchers, manage liquid funds |
| `accountingRepository.ts`| `accounts_coa`, `journal_entries`, `journal_lines`, `assets`, `cost_centers` | Fetch Chart of Accounts (COA), check double-entry journal balance status, create journal vouchers, track company assets |
| `hrRepository.ts`      | `profiles`, `roles`, `activity_logs` | Manage employee profiles, roles/permissions matrix, system activity logging |
| `settingsRepository.ts` | `company_settings` | Get/update company general setup parameters, tax rates, currency, and email/SMS settings |

---

## Migration Impact & Code Cleanup
- **Supabase Decoupling**: All occurrences of direct `createClient` import from `@/lib/supabase/client` were replaced with `db` from `@/repositories/dbRepository`.
- **API Call Cleanup**: Hardcoded Axios REST API calls to `/settings` were updated to utilize type-safe `settingsRepository` actions.
- **Typing Integrity**: Mapped custom interface entities (e.g. `Product`, `Account`, `EmployeeProfile`) to prevent property type warnings under strict build configurations.
