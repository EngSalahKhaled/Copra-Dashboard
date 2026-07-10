-- ROW LEVEL SECURITY (RLS) POLICIES FOR MULTI-TENANT ISOLATION

-- Helper function to retrieve the logged-in user's company_id.
-- This function runs with SECURITY DEFINER to bypass RLS recursion on the profiles table.
CREATE OR REPLACE FUNCTION public.get_user_company_id()
RETURNS uuid AS $$
  SELECT company_id FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- 1. PROFILES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow users to view profiles of the same company" ON public.profiles;
CREATE POLICY "Allow users to view profiles of the same company" ON public.profiles
  FOR SELECT TO authenticated USING (company_id = public.get_user_company_id());

DROP POLICY IF EXISTS "Allow users to update own profile" ON public.profiles;
CREATE POLICY "Allow users to update own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "Allow users to insert own profile" ON public.profiles;
CREATE POLICY "Allow users to insert own profile" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (id = auth.uid());

-- Helper macro/loop pattern for other tables
-- For each table, we enable RLS, drop existing policies, and add a tenant-isolated policy.

-- 2. CUSTOMERS
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for customers" ON public.customers;
CREATE POLICY "Tenant isolation for customers" ON public.customers
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 3. PRODUCTS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for products" ON public.products;
CREATE POLICY "Tenant isolation for products" ON public.products
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 4. ORDERS
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for orders" ON public.orders;
CREATE POLICY "Tenant isolation for orders" ON public.orders
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 5. INVOICES
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for invoices" ON public.invoices;
CREATE POLICY "Tenant isolation for invoices" ON public.invoices
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 6. COUPONS
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for coupons" ON public.coupons;
CREATE POLICY "Tenant isolation for coupons" ON public.coupons
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 7. SUPPLIERS
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for suppliers" ON public.suppliers;
CREATE POLICY "Tenant isolation for suppliers" ON public.suppliers
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 8. WAREHOUSES
ALTER TABLE public.warehouses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for warehouses" ON public.warehouses;
CREATE POLICY "Tenant isolation for warehouses" ON public.warehouses
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 9. QUOTATIONS
ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for quotations" ON public.quotations;
CREATE POLICY "Tenant isolation for quotations" ON public.quotations
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 10. CREDIT NOTES
ALTER TABLE public.credit_notes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for credit_notes" ON public.credit_notes;
CREATE POLICY "Tenant isolation for credit_notes" ON public.credit_notes
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 11. RETURNED INVOICES
ALTER TABLE public.returned_invoices ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for returned_invoices" ON public.returned_invoices;
CREATE POLICY "Tenant isolation for returned_invoices" ON public.returned_invoices
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 12. RECURRING INVOICES
ALTER TABLE public.recurring_invoices ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for recurring_invoices" ON public.recurring_invoices;
CREATE POLICY "Tenant isolation for recurring_invoices" ON public.recurring_invoices
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 13. PAYMENTS (CLIENT)
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for payments" ON public.payments;
CREATE POLICY "Tenant isolation for payments" ON public.payments
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 14. PURCHASE ORDERS
ALTER TABLE public.purchase_orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for purchase_orders" ON public.purchase_orders;
CREATE POLICY "Tenant isolation for purchase_orders" ON public.purchase_orders
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 15. PURCHASE RETURNS
ALTER TABLE public.purchase_returns ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for purchase_returns" ON public.purchase_returns;
CREATE POLICY "Tenant isolation for purchase_returns" ON public.purchase_returns
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 16. DEBIT NOTES
ALTER TABLE public.debit_notes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for debit_notes" ON public.debit_notes;
CREATE POLICY "Tenant isolation for debit_notes" ON public.debit_notes
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 17. SUPPLIER PAYMENTS
ALTER TABLE public.supplier_payments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for supplier_payments" ON public.supplier_payments;
CREATE POLICY "Tenant isolation for supplier_payments" ON public.supplier_payments
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 18. INVENTORY VOUCHERS
ALTER TABLE public.inventory_vouchers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for inventory_vouchers" ON public.inventory_vouchers;
CREATE POLICY "Tenant isolation for inventory_vouchers" ON public.inventory_vouchers
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 19. INVENTORY COUNTING
ALTER TABLE public.inventory_countings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for inventory_countings" ON public.inventory_countings;
CREATE POLICY "Tenant isolation for inventory_countings" ON public.inventory_countings
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 20. ACCOUNTS
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for accounts" ON public.accounts;
CREATE POLICY "Tenant isolation for accounts" ON public.accounts
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 21. JOURNAL ENTRIES
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for journal_entries" ON public.journal_entries;
CREATE POLICY "Tenant isolation for journal_entries" ON public.journal_entries
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 22. JOURNAL LINES
ALTER TABLE public.journal_lines ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for journal_lines" ON public.journal_lines;
CREATE POLICY "Tenant isolation for journal_lines" ON public.journal_lines
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 23. COST CENTERS
ALTER TABLE public.cost_centers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for cost_centers" ON public.cost_centers;
CREATE POLICY "Tenant isolation for cost_centers" ON public.cost_centers
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 24. ASSETS
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for assets" ON public.assets;
CREATE POLICY "Tenant isolation for assets" ON public.assets
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 25. EXPENSES
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for expenses" ON public.expenses;
CREATE POLICY "Tenant isolation for expenses" ON public.expenses
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 26. REVENUES
ALTER TABLE public.revenues ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for revenues" ON public.revenues;
CREATE POLICY "Tenant isolation for revenues" ON public.revenues
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 27. DEPARTMENTS
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for departments" ON public.departments;
CREATE POLICY "Tenant isolation for departments" ON public.departments
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 28. EMPLOYEES
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for employees" ON public.employees;
CREATE POLICY "Tenant isolation for employees" ON public.employees
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 29. ATTENDANCE
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for attendance" ON public.attendance;
CREATE POLICY "Tenant isolation for attendance" ON public.attendance
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 30. LEAVES
ALTER TABLE public.leaves ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for leaves" ON public.leaves;
CREATE POLICY "Tenant isolation for leaves" ON public.leaves
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 31. PAYROLLS
ALTER TABLE public.payrolls ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for payrolls" ON public.payrolls;
CREATE POLICY "Tenant isolation for payrolls" ON public.payrolls
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 32. LEADS
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for leads" ON public.leads;
CREATE POLICY "Tenant isolation for leads" ON public.leads
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 33. OPPORTUNITIES
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for opportunities" ON public.opportunities;
CREATE POLICY "Tenant isolation for opportunities" ON public.opportunities
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 34. ACTIVITIES
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for activities" ON public.activities;
CREATE POLICY "Tenant isolation for activities" ON public.activities
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 35. COMPANY SETTINGS
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for company_settings" ON public.company_settings;
CREATE POLICY "Tenant isolation for company_settings" ON public.company_settings
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 36. ACTIVITY LOGS
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for activity_logs" ON public.activity_logs;
CREATE POLICY "Tenant isolation for activity_logs" ON public.activity_logs
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- 37. PRICE LISTS
ALTER TABLE public.price_lists ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Tenant isolation for price_lists" ON public.price_lists;
CREATE POLICY "Tenant isolation for price_lists" ON public.price_lists
  FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

