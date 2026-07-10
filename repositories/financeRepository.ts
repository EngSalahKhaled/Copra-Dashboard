import { MockDatabase } from './baseRepository';
import { Account, Expense, Revenue } from '@/mock-data/accounts';

export const financeRepository = {
  // ─── ACCOUNTS ──────────────────────────────────────────────────────────────
  getAccounts: async (companyId?: string | null): Promise<Account[]> => {
    return MockDatabase.getTable<Account>('accounts');
  },

  getAccountById: async (id: string): Promise<Account | null> => {
    const list = MockDatabase.getTable<Account>('accounts');
    return list.find(item => item.id === id) || null;
  },

  createAccount: async (account: Omit<Account, 'id' | 'created_at'>): Promise<Account> => {
    const newAccount: Account = {
      ...account,
      id: `acc-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<Account>('accounts', newAccount);
  },

  updateAccount: async (id: string, updates: Partial<Account>): Promise<Account | null> => {
    return MockDatabase.updateRecord<Account>('accounts', id, updates);
  },

  deleteAccount: async (id: string): Promise<boolean> => {
    return MockDatabase.deleteRecord<Account>('accounts', id);
  },

  // ─── EXPENSES ──────────────────────────────────────────────────────────────
  getExpenses: async (companyId?: string | null): Promise<Expense[]> => {
    return MockDatabase.getTable<Expense>('expenses');
  },

  createExpense: async (expense: Omit<Expense, 'id' | 'created_at'>): Promise<Expense> => {
    const newExpense: Expense = {
      ...expense,
      id: `exp-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<Expense>('expenses', newExpense);
  },

  // ─── REVENUES ──────────────────────────────────────────────────────────────
  getRevenues: async (companyId?: string | null): Promise<Revenue[]> => {
    return MockDatabase.getTable<Revenue>('revenues');
  },

  createRevenue: async (revenue: Omit<Revenue, 'id' | 'created_at'>): Promise<Revenue> => {
    const newRevenue: Revenue = {
      ...revenue,
      id: `rev-${Date.now()}`,
      created_at: new Date().toISOString().split('T')[0]
    };
    return MockDatabase.insertRecord<Revenue>('revenues', newRevenue);
  }
};
