import { MockDatabase } from './baseRepository';

class MockQueryBuilder<T = any> {
  private table: string;
  private data: T[] = [];
  private error: any = null;
  private mutation: 'insert' | 'update' | 'delete' | null = null;
  private mutationPayload: any = null;
  private executed = false;
  private result: { data: any; error: any; count?: number } | null = null;

  constructor(table: string) {
    this.table = table;
    try {
      this.data = MockDatabase.getTable<T>(table);
    } catch (err: any) {
      this.error = err;
    }
  }

  select(columns: string = '*'): this {
    // Auto-resolve relations for tables to prevent crashes in relational sub-queries
    if (this.table === 'expenses') {
      const accounts = MockDatabase.getTable<any>('accounts');
      this.data = this.data.map((item: any) => ({
        ...item,
        accounts: accounts.find(a => a.id === item.account_id) || { name: 'الخزينة الرئيسية' }
      }));
    } else if (this.table === 'revenues') {
      const accounts = MockDatabase.getTable<any>('accounts');
      this.data = this.data.map((item: any) => ({
        ...item,
        accounts: accounts.find(a => a.id === item.account_id) || { name: 'الخزينة الرئيسية' }
      }));
    } else if (this.table === 'journal_lines') {
      const accounts = MockDatabase.getTable<any>('accounts_coa');
      this.data = this.data.map((item: any) => ({
        ...item,
        accounts: accounts.find(a => a.id === item.account_id) || { name: 'حساب الأستاذ' }
      }));
    }
    return this;
  }

  eq(field: string, value: any): this {
    if (this.error) return this;
    if (value === undefined || value === null) return this;

    this.data = this.data.filter((item: any) => {
      // Resolve the actual stored value (camelCase or snake_case)
      let storedValue: any = undefined;
      if (item[field] !== undefined) {
        storedValue = item[field];
      } else {
        const snakeField = field.replace(/([A-Z])/g, '_$1').toLowerCase();
        if (item[snakeField] !== undefined) {
          storedValue = item[snakeField];
        }
      }

      // If the record has no value for this field (undefined or empty string for
      // company_id / company scoping fields), treat it as a wildcard so that mock
      // seed data — which has no company_id — is always visible.
      if (storedValue === undefined) return true;
      if ((field === 'company_id' || field === 'companyId') && storedValue === '') return true;

      return storedValue === value;
    });
    return this;
  }

  neq(field: string, value: any): this {
    if (this.error) return this;
    this.data = this.data.filter((item: any) => item[field] !== value);
    return this;
  }

  ilike(field: string, pattern: string): this {
    if (this.error) return this;
    const cleanPattern = pattern.replace(/%/g, '').toLowerCase();
    this.data = this.data.filter((item: any) => {
      const val = item[field];
      return val && String(val).toLowerCase().includes(cleanPattern);
    });
    return this;
  }

  or(expr: string): this {
    if (this.error) return this;
    const matches = expr.split(',');
    if (matches.length > 0) {
      this.data = this.data.filter((item: any) => {
        return matches.some(m => {
          const cleanExpr = m.trim();
          if (cleanExpr.includes('.ilike.')) {
            const parts = cleanExpr.split('.ilike.');
            const field = parts[0];
            const val = parts[1].replace(/%/g, '').toLowerCase();
            return item[field] && String(item[field]).toLowerCase().includes(val);
          } else if (cleanExpr.includes('.eq.')) {
            const parts = cleanExpr.split('.eq.');
            const field = parts[0];
            const val = parts[1];
            return item[field] && String(item[field]) === val;
          }
          return false;
        });
      });
    }
    return this;
  }

  order(field: string, { ascending = true } = {}): this {
    if (this.error) return this;
    this.data = [...this.data].sort((a: any, b: any) => {
      const valA = a[field] ?? '';
      const valB = b[field] ?? '';
      if (typeof valA === 'number' && typeof valB === 'number') {
        return ascending ? valA - valB : valB - valA;
      }
      return ascending 
        ? String(valA).localeCompare(String(valB)) 
        : String(valB).localeCompare(String(valA));
    });
    return this;
  }

  limit(count: number): this {
    if (this.error) return this;
    this.data = this.data.slice(0, count);
    return this;
  }

  range(from: number, to: number): this {
    if (this.error) return this;
    this.data = this.data.slice(from, to + 1);
    return this;
  }

  insert(record: any): this {
    this.mutation = 'insert';
    this.mutationPayload = record;
    return this;
  }

  update(updates: any): this {
    this.mutation = 'update';
    this.mutationPayload = updates;
    return this;
  }

  delete(): this {
    this.mutation = 'delete';
    return this;
  }

  private async executeQuery(): Promise<{ data: any; error: any; count: number }> {
    if (this.executed && this.result) {
      return this.result as any;
    }

    if (this.error) {
      this.result = { data: null, error: this.error, count: 0 };
      this.executed = true;
      return this.result as any;
    }

    try {
      if (this.mutation === 'insert') {
        const record = this.mutationPayload;
        const records = Array.isArray(record) ? record : [record];
        const inserted: any[] = [];
        for (const r of records) {
          if (!r.id) {
            r.id = `${this.table.substring(0, 3)}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
          }
          if (!r.created_at) {
            r.created_at = new Date().toISOString();
          }
          const ins = MockDatabase.insertRecord(this.table, r);
          inserted.push(ins);
        }
        this.data = Array.isArray(record) ? inserted : inserted[0];
      } else if (this.mutation === 'update') {
        const updates = this.mutationPayload;
        const updatedItems: any[] = [];
        for (const item of this.data) {
          const up = MockDatabase.updateRecord(this.table, (item as any).id, updates);
          if (up) updatedItems.push(up);
        }
        this.data = updatedItems;
      } else if (this.mutation === 'delete') {
        const deletedItems = [...this.data];
        for (const item of this.data) {
          MockDatabase.deleteRecord(this.table, (item as any).id);
        }
        this.data = deletedItems;
      }

      this.result = {
        data: this.data,
        error: null,
        count: Array.isArray(this.data) ? this.data.length : (this.data ? 1 : 0)
      };
    } catch (err: any) {
      this.result = { data: null, error: err, count: 0 };
    }

    this.executed = true;
    return this.result as any;
  }

  then<TResult1 = { data: any; error: any; count: number }, TResult2 = never>(
    onfulfilled?: ((value: { data: any; error: any; count: number }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.executeQuery().then(onfulfilled, onrejected);
  }

  async maybeSingle() {
    const res = await this.executeQuery();
    const data = Array.isArray(res.data) 
      ? (res.data.length > 0 ? res.data[0] : null) 
      : res.data;
    return {
      data,
      error: res.error
    };
  }

  async single() {
    const res = await this.executeQuery();
    const data = Array.isArray(res.data) 
      ? (res.data.length > 0 ? res.data[0] : null) 
      : res.data;
    return {
      data,
      error: data ? null : (res.error || new Error('No records found'))
    };
  }
}

export const db = {
  from: (table: string) => {
    return new MockQueryBuilder(table);
  }
};
