# Performance Audit

## Overview
This document evaluates the runtime and compile-time performance of the Copra Dashboard application under the persistent client-side mock architecture. It outlines current patterns, identifies bottleneck areas, and documents optimization techniques.

---

## State Management & Re-renders

### 1. Zustand Auth Store (`store/authStore.ts`)
- **Initialization**: Auth states are initialized to `null` on the server and rehydrated from `localStorage` only on the client (`rehydrateAuth`), preventing **hydration mismatches** between server-rendered skeletons and client state.
- **Selectivity**: Components import the auth store selectively to avoid unnecessary re-renders:
  ```typescript
  // Good Practice
  const user = useAuthStore(state => state.user);
  ```
  This limits component updates only to when `user` changes, rather than when token rotation or other unrelated auth properties update.

### 2. Zustand Language Store (`store/langStore.ts`)
- The language store controls the active locale (`ar` | `en`) and translation helpers.
- Because localization changes apply to the entire UI, global consumption of `useLangStore` is expected. However, text content remains lightweight.

---

## Cache Management & TanStack Query
- **Current Mock Routing**: In mock mode, data-fetching is handled via the Repository Pattern which returns resolved values immediately from the `localStorage` database, resulting in near-instantaneous load times (< 50ms).
- **Stale Time Optimization**: When Supabase is re-enabled, TanStack Query hooks should be configured with a non-zero `staleTime` (e.g. `5 * 60 * 1000` or 5 minutes) to prevent redundant network fetches on route change.
- **Pagination & Search Filtering**: 
  - Searches are processed client-side by applying inline regex/substring filters to the fetched list. This keeps interfaces extremely fast and responsive.
  - Large datasets (like invoice tables or product lists) should be paginated at the database layer once live data is re-enabled, using standard TanStack Query `keepPreviousData` configs to ensure layout smoothness.

---

## Webpack/Bundler & Static Page Generation

During the build process, Next.js successfully compiles 56 paths into optimized static and dynamic routes.

### 1. Static Site Generation (SSG)
- The majority of administrative sub-pages (`/accounting/assets`, `/sales/invoices`, `/inventory/products`, etc.) are pre-rendered as static HTML files (`○` route status).
- **Performance Impact**: SSG routes load almost instantly from CDN layers with a minimal First Load JS footprint (~135 kB).

### 2. Server/Dynamic Routes (`ƒ` status)
- Dynamic routes include parameterized routes (`/[...slug]`, `/api/users/[id]`).
- Next.js successfully bundles the dynamic middleware router with a minimal bundle size of `34.4 kB`.

---

## Recommendations & Best Practices

1. **Memoization in Relational Lists**:
   In pages displaying complex lists (such as `COA` or `Journal Vouchers`), wrap item mapping loops in `useMemo` hooks to prevent list recalculation on unrelated text searches.
2. **Debounced Search Inputs**:
   Debounce the table search input fields by 250ms to prevent rapid state updates and DOM re-renders as the user types.
3. **Lazy-Load Modals**:
   Modals containing large forms (like the Add/Edit Product or Create Voucher modals) should be split out into separate dynamically-imported components (`next/dynamic` with `ssr: false`) so they are only loaded and parsed when the modal is opened.
