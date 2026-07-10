import { MockDatabase } from './baseRepository';

export interface LedgerAccount {
  id: string;
  company_id: string;
  code: string;
  name: string;
  type: string;
  parent_id?: string | null;
  balance: number;
}

export interface JournalEntry {
  id: string;
  company_id: string;
  entry_number: string;
  date: string;
  description: string;
  total_debit: number;
  total_credit: number;
  status: 'Draft' | 'Posted';
}

export interface CostCenter {
  id: string;
  company_id: string;
  code: string;
  name: string;
  budget: number;
  spent: number;
  status: 'Active' | 'Inactive';
}

export interface CorporateAsset {
  id: string;
  company_id: string;
  name: string;
  purchase_date: string;
  cost: number;
  current_value: number;
  depreciation_rate: number;
  status: 'Active' | 'Retired';
}

export const accountingRepository = {
  // ─── CHART OF ACCOUNTS (LEDGER ACCOUNTS) ──────────────────────────────────
  getLedgerAccounts: async (companyId?: string | null): Promise<LedgerAccount[]> => {
    return MockDatabase.getTable<LedgerAccount>('accounts_coa');
  },

  createLedgerAccount: async (acc: Omit<LedgerAccount, 'id'>): Promise<LedgerAccount> => {
    const newAcc: LedgerAccount = {
      ...acc,
      id: `coa-${Date.now()}`
    };
    return MockDatabase.insertRecord<LedgerAccount>('accounts_coa', newAcc);
  },

  updateLedgerAccount: async (id: string, updates: Partial<LedgerAccount>): Promise<LedgerAccount | null> => {
    return MockDatabase.updateRecord<LedgerAccount>('accounts_coa', id, updates);
  },

  deleteLedgerAccount: async (id: string): Promise<boolean> => {
    return MockDatabase.deleteRecord<LedgerAccount>('accounts_coa', id);
  },

  // ─── JOURNAL ENTRIES ──────────────────────────────────────────────────────
  getJournalEntries: async (companyId?: string | null): Promise<JournalEntry[]> => {
    return MockDatabase.getTable<JournalEntry>('journal_entries');
  },

  createJournalEntry: async (entry: Omit<JournalEntry, 'id'>): Promise<JournalEntry> => {
    const newEntry: JournalEntry = {
      ...entry,
      id: `je-${Date.now()}`
    };
    return MockDatabase.insertRecord<JournalEntry>('journal_entries', newEntry);
  },

  // ─── COST CENTERS ─────────────────────────────────────────────────────────
  getCostCenters: async (companyId?: string | null): Promise<CostCenter[]> => {
    return MockDatabase.getTable<CostCenter>('cost_centers');
  },

  createCostCenter: async (cc: Omit<CostCenter, 'id'>): Promise<CostCenter> => {
    const newCC: CostCenter = {
      ...cc,
      id: `cc-${Date.now()}`
    };
    return MockDatabase.insertRecord<CostCenter>('cost_centers', newCC);
  },

  updateCostCenter: async (id: string, updates: Partial<CostCenter>): Promise<CostCenter | null> => {
    return MockDatabase.updateRecord<CostCenter>('cost_centers', id, updates);
  },

  deleteCostCenter: async (id: string): Promise<boolean> => {
    return MockDatabase.deleteRecord<CostCenter>('cost_centers', id);
  },

  // ─── CORPORATE ASSETS ─────────────────────────────────────────────────────
  getAssets: async (companyId?: string | null): Promise<CorporateAsset[]> => {
    return MockDatabase.getTable<CorporateAsset>('assets');
  },

  createAsset: async (asset: Omit<CorporateAsset, 'id'>): Promise<CorporateAsset> => {
    const newAsset: CorporateAsset = {
      ...asset,
      id: `ast-${Date.now()}`
    };
    return MockDatabase.insertRecord<CorporateAsset>('assets', newAsset);
  },

  updateAsset: async (id: string, updates: Partial<CorporateAsset>): Promise<CorporateAsset | null> => {
    return MockDatabase.updateRecord<CorporateAsset>('assets', id, updates);
  },

  deleteAsset: async (id: string): Promise<boolean> => {
    return MockDatabase.deleteRecord<CorporateAsset>('assets', id);
  }
};
