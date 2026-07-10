/**
 * useSupabaseQuery — a lightweight hook that transparently switches between
 * mock data and real Supabase queries based on the current auth mode.
 *
 * Usage:
 *   const { data, loading, refetch } = useSupabaseQuery('expenses');
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { createClient } from '@/lib/supabase/client';
import { isMockMode, getMockData, MockRecord } from '@/lib/mockData';

interface UseSupabaseQueryOptions {
  /** Supabase table name — also used as the mock data key */
  table: string;
  /** Extra .select() columns string. Defaults to '*' */
  select?: string;
  /** Additional filters as key-value pairs (all use .eq()) */
  filters?: Record<string, string>;
  /** Order column. Defaults to 'created_at' */
  orderBy?: string;
  orderAscending?: boolean;
  /** Transform the raw Supabase row into your desired shape */
  transform?: (row: any) => any;
  /** Transform mock data rows (defaults to identity) */
  mockTransform?: (row: MockRecord) => any;
  /** Delay before first fetch in ms (useful to wait for auth rehydration) */
  delay?: number;
}

export function useSupabaseQuery<T = any>({
  table,
  select = '*',
  filters = {},
  orderBy = 'created_at',
  orderAscending = false,
  transform,
  mockTransform,
  delay = 80,
}: UseSupabaseQueryOptions) {
  const { user } = useAuthStore();
  const [data,    setData]    = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // ── Mock mode ─────────────────────────────────────────────────────────
      if (isMockMode(user?.companyId)) {
        const rows = getMockData(table);
        const mapped = mockTransform ? rows.map(mockTransform) : rows;
        setData(mapped as T[]);
        return;
      }

      // ── Real Supabase ─────────────────────────────────────────────────────
      if (!user?.companyId) {
        setData([]);
        return;
      }

      const supabase = createClient();
      let query = supabase
        .from(table)
        .select(select)
        .eq('company_id', user.companyId);

      for (const [key, val] of Object.entries(filters)) {
        query = query.eq(key, val);
      }

      query = query.order(orderBy, { ascending: orderAscending });

      const { data: rows, error: sbError } = await query;

      if (sbError) {
        setError(sbError.message);
        setData([]);
      } else {
        const mapped = transform ? (rows || []).map(transform) : (rows || []);
        setData(mapped as T[]);
      }
    } catch (e: any) {
      setError(e?.message || 'Unknown error');
      setData([]);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.companyId, table]);

  useEffect(() => {
    const timer = setTimeout(fetch, delay);
    return () => clearTimeout(timer);
  }, [fetch, delay]);

  return { data, loading, error, refetch: fetch };
}
