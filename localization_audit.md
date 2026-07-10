# Localization Audit

## Overview
This document evaluates the localization architecture and Arabic RTL support within the Copra Dashboard application. It validates the translation framework, layout orientations, and locale consistency across forms, tables, and reports.

---

## Translation System
Translation strings are maintained globally using Zustand in [langStore.ts](file:///d:/new-dashboard/store/langStore.ts) and the main dictionary file [i18n.js](file:///d:/new-dashboard/i18n.js).

### 1. Dictionary Mappings
- The dictionary contains key-value pairs mapping translation tokens to their respective Arabic (`ar`) and English (`en`) phrases.
- Core categories covered:
  - **Sidebar Menu**: `menu_dashboard`, `menu_sales`, `menu_purchases`, `menu_inventory`, `menu_finance`, `menu_accounting`, `menu_hr`, `menu_reports`.
  - **UI Shell Labels**: Language selection, settings, logout.
  - **Section Titles**: e.g., `invoices_title`, `products_title`, `employees_title`.

### 2. Implementation Pattern
Components load translation methods from the store and resolve text labels dynamically:
```typescript
const { t, lang } = useLangStore();

<h1>{t('menu_dashboard')}</h1>
```

---

## RTL Layout and Direction Support
RTL formatting is handled dynamically in the layout templates depending on the active language.

- **Dynamic Direction Styling**: 
  The root container elements apply `dir={lang === 'ar' ? 'rtl' : 'ltr'}`.
- **Bi-directional Layout Elements**:
  - CSS margins, paddings, absolute position classes, and text alignments adjust to the direction:
    ```typescript
    className={`pl-10 pr-4 ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'}`}
    ```
  - Icons that imply direction (such as arrow icons, search icons, back buttons) shift dynamically:
    ```typescript
    <Search className={`absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
    ```
  - Tables align column headers (`text-right` vs `text-left`) based on the active language to keep tabular data highly legible.

---

## Form & Validation Overlay Localization
All user-facing dialogs, warnings, and notifications are fully localized:

1. **SweetAlert2 Overlays**:
   Alert messages dynamically check the active language before presenting prompts:
   ```typescript
   Swal.fire({
     title: lang === 'ar' ? 'تم الحفظ!' : 'Saved!',
     text: lang === 'ar' ? 'تم حفظ التغييرات بنجاح.' : 'Changes saved successfully.',
     icon: 'success'
   });
   ```
2. **Inline Input Fields**:
   Form placeholders adjust dynamically based on the active locale, ensuring translation coverage during record creation (e.g. creating new invoices, products, or employees).
3. **Empty States**:
   Fallback empty messages (e.g., "No records found" / "لا توجد سجلات") display localized text, preventing empty tables from breaking visual consistency.
