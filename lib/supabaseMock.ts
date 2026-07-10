'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { createClient } from '@/lib/supabase/client';
import { isMockMode, getMockData, MockRecord } from '@/lib/mockData';

interface Expense {
  id: string;
  amount: number;
  date: string;
  category: string;
  account_name: string;
}

// ── Re-export the updated expenses page (already fixed above) ─────────────────
export { default } from '@/app/(dashboard)/finance/expenses/page';
