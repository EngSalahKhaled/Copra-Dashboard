# UI Consistency Code Audit

This document summarizes the static UI audit of styles, themes, and layouts in the Next.js application codebase.

---

## 1. Component Style Audit

### A. Sidebar Component
* **Code Inspected**: [Sidebar.tsx](file:///d:/new-dashboard/components/layout/Sidebar.tsx)
* **Theme Styling**: Uses CSS variables such as `bg-sidebar`, `border-border`, and `text-sidebar-foreground`.
* **Dark/Light Mode Classes**: Employs classes like `dark:border-blue-400` on lines 197 and 215.
* **Hardcoded Brand Elements**:
  - Line 160: Brand name `"Copra ERP"` is hardcoded rather than localized or config-driven.
  - Line 152: Brand logo image path `/cobra_logo.png` is hardcoded.

### B. Header Component
* **Code Inspected**: [Header.tsx](file:///d:/new-dashboard/components/layout/Header.tsx)
* **Theme Styling**:
  - Uses CSS variable `bg-card/75` with `backdrop-blur-md` for a premium translucent navbar effect.
  - Uses dynamic theme sync class lists: `.dark` is added or removed from `document.documentElement` dynamically (lines 45–55).
* **Hardcoded Styling Elements**:
  - Line 197 and 216: Gradient overlay classes: `from-blue-500 to-primary`.
  - Hardcoded notification timestamps (e.g. `"2 mins ago"` and `"1 hour ago"`) are localized inside condition branches but not stored in `langStore.ts`.

### C. Cards and Indicators
* **Layout Structure**:
  - Layout pages use Tailwind flex grids like `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` or `lg:grid-cols-4`.
* **Hardcoded Color Usage**:
  - Stats panels and cards frequently use static background colors for icons: `bg-primary/10`, `text-primary`.
  - Safe balance status fields hardcode positive/negative colors: `text-emerald-500` (positive) vs `text-rose-500` (negative) (e.g. line 305 of [accounts/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/finance/accounts/page.tsx)).

### D. Data Tables & Pagination
* **Styling Analysis**:
  - Consistent layout: `<table className="w-full border-collapse text-start text-sm">`.
  - Header styling: `border-b border-border bg-background/50 font-bold text-sidebar-foreground`.
  - Hover states: `hover:bg-background/30 transition-colors` applied on all rows.
  - Consistent layout spacing, but pagination UI controls are not uniformly implemented across the tables.

### E. Forms & SweetAlert Dialogs
* **Layout Structure**:
  - Inputs use standard tailwind styling wrapper elements: `bg-background border border-border focus:border-primary rounded-sm`.
  - Dialog modal overlays (via Swal) use custom inline strings for styling input heights, alignment, and widths (e.g. `style="text-align: start; display: flex; flex-direction: column; gap: 10px;"` in [receipts/page.tsx](file:///d:/new-dashboard/app/%28dashboard%29/finance/receipts/page.tsx#L114-L124)).

---

## 2. Inconsistencies & Style Gaps

1. **Legacy Style Classes**:
   - Class name prefix tags like `bg-primary-soft` or custom selectors (`swal2-input` styles) rely on pre-existing global stylesheets, which can create styling deviations if custom stylesheet imports are missing.
2. **Theme Accent Overrides**:
   - Highlight colors such as `text-emerald-500` and `text-rose-500` are hardcoded rather than using dynamic theme tokens (e.g., `text-success` or `text-danger`).
