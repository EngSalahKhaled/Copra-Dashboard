# Routing Audit

## Overview
This document audits the routing structure of the Next.js App Router within the Copra Dashboard ERP system. It covers path layout structures, navigation sidebar matching, middleware protection, and catch-all fallbacks.

---

## Layout and Folder Structure
Next.js routes are organized in the `app/` folder using grouping brackets to isolate layout boundaries.

### 1. Root Layout (`app/layout.tsx`)
- Configures general document elements (`<html>`, `<body>`), imports global stylesheet `app/globals.css`, and loads Google Fonts (e.g. Inter/Outfit) for custom typography.

### 2. Dashboard Group Layout (`app/(dashboard)/layout.tsx`)
- Wraps all administrative ERP sections in a consistent structure containing:
  - Sidebar (Navigation)
  - Topbar (System status, language picker, user profile menu)
  - Main scrollable content view container
- Includes layout direction support (`dir="rtl"` when `lang === 'ar'`) to align page grids dynamically.

---

## Navigation & Sidebar Matching
Sidebar navigation is defined in [Sidebar.tsx](file:///d:/new-dashboard/components/layout/Sidebar.tsx).

- **Route Detection**: Uses `usePathname()` from `next/navigation` to detect current active paths and highlight sidebar items.
- **Paths Cataloged**:
  - Dashboard: `/dashboard`
  - Sales: `/sales/invoices`, `/sales/quotations`, `/sales/payments`, `/sales/recurring`, `/sales/returns`, `/sales/credit-notes`, `/sales/settings`
  - Purchases: `/purchases/invoices`, `/purchases/vendors`, `/purchases/payments`, `/purchases/returns`, `/purchases/debit-notes`, `/purchases/settings`
  - Inventory: `/inventory/products`, `/inventory/warehouses`, `/inventory/vouchers`, `/inventory/counting`, `/inventory/price-lists`, `/inventory/settings`
  - Finance: `/finance/accounts`, `/finance/expenses`, `/finance/receipts`, `/finance/settings`
  - Accounting: `/accounting/coa`, `/accounting/journal-entries`, `/accounting/assets`, `/accounting/cost-centers`, `/accounting/settings`
  - HR: `/hr/employees`, `/hr/roles`, `/hr/settings`
  - Reports: `/reports/sales`, `/reports/purchases`, `/reports/inventory`, `/reports/accounting`, `/reports/customers`
  - Personal: `/profile`, `/settings`

---

## Middleware & Authentication Guards
Protected routes and login redirection are managed in [middleware.ts](file:///d:/new-dashboard/middleware.ts).

### 1. Protected Folders
The middleware guards the following prefix directories against anonymous access:
`/(dashboard)`, `/analytics`, `/sales`, `/inventory`, `/purchases`, `/finance`, `/accounting`, `/hr`, `/reports`, `/profile`, `/settings`.

### 2. Authentication Flow
- **Cookie Check**: Reads the cookie `mock_auth` to check the login state (`mock_auth === '1'`).
- **Redirects**:
  - Unauthorized visits to protected paths redirect to `/login` (appending the origin path in a `next` query parameter).
  - Authenticated visits to `/login` or `/register` redirect automatically to `/dashboard`.

---

## Catch-All & Fallback Route
Dynamic errors and missing pages are resolved by a fallback catch-all route at [app/(dashboard)/[...slug]/page.tsx](file:///d:/new-dashboard/app/(dashboard)/[...slug]/page.tsx).

- **Role**: Catches any undefined sub-paths within the authenticated shell (e.g. `/sales/invalid-page`).
- **Behavior**: Displays an inline 404 alert styled with the ERP's design system (red/rose warning banner, search icon) rather than breaking the layout or crashing with a blank screen. It provides a quick link button to return users safely to the main `/dashboard`.
