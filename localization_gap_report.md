# Localization Gap Report

This document reports on the complete static code localization audit of the ERP portal, identifying all instances of hardcoded English strings and translation key gaps.

---

## 1. Identified Localization Gaps

### A. Core Layout & Routing
* **Sidebar Component**:
  - The brand text `"Copra ERP"` (line 160 of [Sidebar.tsx](file:///d:/new-dashboard/components/layout/Sidebar.tsx)) is statically written inside the brand header element.
* **Header Component**:
  - Hardcoded English text strings inside the notifications menu (e.g. static order reference format `#ORD-90210` on line 151 and mock user profile names like `"Omar Khaled"` on line 163).
  - Time intervals (e.g., `"2 mins ago"`, `"1 hour ago"`, `"5 hours ago"`) are localized inside conditional formatting logic but not extracted to the translation file.

### B. Authentication Portal
* **Login Component**:
  - The brand text `"Copra Dashboard"` (line 173 of [login/page.tsx](file:///d:/new-dashboard/app/login/page.tsx)) is hardcoded in English only, displaying regardless of active language state.
  - The mock user roles for quick fill buttons (e.g., `"Super Admin"`, `"Sales"`) are loaded from `MOCK_USERS` and rendered without translation mapping.
  - Hardcoded email domains (e.g. `@copra.com`) are static.

### C. System Pages
* **Finance Accounts Page**:
  - The type indicator headers like `Code: #` or `Liquid Balance:` are translated, but the account type status (e.g., `"Asset"`, `"Liability"`, `"Equity"`, `"Revenue"`, `"Expense"`) is loaded raw from data models and displayed directly without dynamic translations.
* **Inventory counting & Vouchers**:
  - Item suffixes like `"units"` (e.g. line 290 of [vouchers/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/inventory/vouchers/page.tsx)) are hardcoded in English only.

---

## 2. Recommendation Matrix for 100% Arabic Alignment

1. **Extract Suffixes & Types**:
   - Move status badges (`Asset`, `Liability`, `Received`, `Pending`) and dynamic suffixes (`units`, `SAR`, `times`) into `store/langStore.ts`.
2. **Dynamic Branding Header**:
   - Define a translation key for the brand name:
     - `en`: `"Apex ERP"`
     - `ar`: `"أبيكس ERP"`
   - Reference `{t('brand_name')}` in the header, sidebar, and layout.
