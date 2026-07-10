// ─── App Mode Configuration ────────────────────────────────────────────────
// Change to 'supabase' when ready to connect the real database.
// ALL data access goes through Repositories — never call Supabase directly in pages.

export type AppMode = 'mock' | 'supabase';

export const APP_MODE: AppMode = 'mock';
export const IS_MOCK = APP_MODE === 'mock';

// ─── Currency Config ────────────────────────────────────────────────────────

export const CURRENCIES = [
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal',     nameAr: 'ريال سعودي'  },
  { code: 'USD', symbol: '$', name: 'US Dollar',        nameAr: 'دولار أمريكي' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham',    nameAr: 'درهم إماراتي' },
  { code: 'EUR', symbol: '€', name: 'Euro',             nameAr: 'يورو'         },
  { code: 'EGP', symbol: 'ج.م', name: 'Egyptian Pound', nameAr: 'جنيه مصري'   },
] as const;

export type CurrencyCode = typeof CURRENCIES[number]['code'];
export const DEFAULT_CURRENCY: CurrencyCode = 'SAR';

// ─── Pagination Config ──────────────────────────────────────────────────────

export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;
export type PageSizeOption = typeof PAGE_SIZE_OPTIONS[number];
export const DEFAULT_PAGE_SIZE: PageSizeOption = 10;

// ─── Invoice Numbering ──────────────────────────────────────────────────────

export function generateInvoiceNumber(prefix: string, sequence: number): string {
  const year = new Date().getFullYear();
  const seq  = String(sequence).padStart(4, '0');
  return `${prefix}-${year}-${seq}`;
}
