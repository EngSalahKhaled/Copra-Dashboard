-- INDEXES FOR MULTI-TENANT ISOLATION (ON company_id)

-- Existing Tables Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_company ON public.profiles(company_id);
CREATE INDEX IF NOT EXISTS idx_customers_company ON public.customers(company_id);
CREATE INDEX IF NOT EXISTS idx_products_company ON public.products(company_id);
CREATE INDEX IF NOT EXISTS idx_orders_company ON public.orders(company_id);
CREATE INDEX IF NOT EXISTS idx_invoices_company ON public.invoices(company_id);
CREATE INDEX IF NOT EXISTS idx_coupons_company ON public.coupons(company_id);

-- New Tables Indexes (company_id)
CREATE INDEX IF NOT EXISTS idx_suppliers_company ON public.suppliers(company_id);
CREATE INDEX IF NOT EXISTS idx_warehouses_company ON public.warehouses(company_id);
CREATE INDEX IF NOT EXISTS idx_quotations_company ON public.quotations(company_id);
CREATE INDEX IF NOT EXISTS idx_credit_notes_company ON public.credit_notes(company_id);
CREATE INDEX IF NOT EXISTS idx_returned_invoices_company ON public.returned_invoices(company_id);
CREATE INDEX IF NOT EXISTS idx_recurring_invoices_company ON public.recurring_invoices(company_id);
CREATE INDEX IF NOT EXISTS idx_payments_company ON public.payments(company_id);
CREATE INDEX IF NOT EXISTS idx_purchase_orders_company ON public.purchase_orders(company_id);
CREATE INDEX IF NOT EXISTS idx_purchase_returns_company ON public.purchase_returns(company_id);
CREATE INDEX IF NOT EXISTS idx_debit_notes_company ON public.debit_notes(company_id);
CREATE INDEX IF NOT EXISTS idx_supplier_payments_company ON public.supplier_payments(company_id);
CREATE INDEX IF NOT EXISTS idx_inventory_vouchers_company ON public.inventory_vouchers(company_id);
CREATE INDEX IF NOT EXISTS idx_inventory_countings_company ON public.inventory_countings(company_id);
CREATE INDEX IF NOT EXISTS idx_accounts_company ON public.accounts(company_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_company ON public.journal_entries(company_id);
CREATE INDEX IF NOT EXISTS idx_journal_lines_company ON public.journal_lines(company_id);
CREATE INDEX IF NOT EXISTS idx_cost_centers_company ON public.cost_centers(company_id);
CREATE INDEX IF NOT EXISTS idx_assets_company ON public.assets(company_id);
CREATE INDEX IF NOT EXISTS idx_expenses_company ON public.expenses(company_id);
CREATE INDEX IF NOT EXISTS idx_revenues_company ON public.revenues(company_id);
CREATE INDEX IF NOT EXISTS idx_departments_company ON public.departments(company_id);
CREATE INDEX IF NOT EXISTS idx_employees_company ON public.employees(company_id);
CREATE INDEX IF NOT EXISTS idx_attendance_company ON public.attendance(company_id);
CREATE INDEX IF NOT EXISTS idx_leaves_company ON public.leaves(company_id);
CREATE INDEX IF NOT EXISTS idx_payrolls_company ON public.payrolls(company_id);
CREATE INDEX IF NOT EXISTS idx_leads_company ON public.leads(company_id);
CREATE INDEX IF NOT EXISTS idx_opportunities_company ON public.opportunities(company_id);
CREATE INDEX IF NOT EXISTS idx_activities_company ON public.activities(company_id);
CREATE INDEX IF NOT EXISTS idx_company_settings_company ON public.company_settings(company_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_company ON public.activity_logs(company_id);


-- PERFORMANCE INDEXES ON FOREIGN KEYS & COMMON LOOKUPS

-- Invoices & Orders Foreign Keys
CREATE INDEX IF NOT EXISTS idx_invoices_customer ON public.invoices(customer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_order ON public.invoices(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON public.orders(customer_id);

-- Sales & Purchases Relations
CREATE INDEX IF NOT EXISTS idx_quotations_customer ON public.quotations(customer_id);
CREATE INDEX IF NOT EXISTS idx_credit_notes_invoice ON public.credit_notes(invoice_id);
CREATE INDEX IF NOT EXISTS idx_returned_invoices_invoice ON public.returned_invoices(invoice_id);
CREATE INDEX IF NOT EXISTS idx_recurring_invoices_customer ON public.recurring_invoices(customer_id);
CREATE INDEX IF NOT EXISTS idx_payments_invoice ON public.payments(invoice_id);
CREATE INDEX IF NOT EXISTS idx_purchase_orders_supplier ON public.purchase_orders(supplier_id);
CREATE INDEX IF NOT EXISTS idx_purchase_returns_po ON public.purchase_returns(purchase_order_id);
CREATE INDEX IF NOT EXISTS idx_debit_notes_po ON public.debit_notes(purchase_order_id);
CREATE INDEX IF NOT EXISTS idx_supplier_payments_supplier ON public.supplier_payments(supplier_id);

-- Inventory Relations
CREATE INDEX IF NOT EXISTS idx_inventory_vouchers_wh ON public.inventory_vouchers(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_inventory_vouchers_dest ON public.inventory_vouchers(dest_warehouse_id);
CREATE INDEX IF NOT EXISTS idx_inventory_countings_wh ON public.inventory_countings(warehouse_id);

-- Accounting Relations
CREATE INDEX IF NOT EXISTS idx_accounts_parent ON public.accounts(parent_id);
CREATE INDEX IF NOT EXISTS idx_journal_lines_entry ON public.journal_lines(entry_id);
CREATE INDEX IF NOT EXISTS idx_journal_lines_account ON public.journal_lines(account_id);
CREATE INDEX IF NOT EXISTS idx_expenses_account ON public.expenses(account_id);
CREATE INDEX IF NOT EXISTS idx_revenues_account ON public.revenues(account_id);

-- HR Relations
CREATE INDEX IF NOT EXISTS idx_employees_department ON public.employees(department_id);
CREATE INDEX IF NOT EXISTS idx_attendance_employee ON public.attendance(employee_id);
CREATE INDEX IF NOT EXISTS idx_leaves_employee ON public.leaves(employee_id);
CREATE INDEX IF NOT EXISTS idx_payrolls_employee ON public.payrolls(employee_id);

-- CRM Relations
CREATE INDEX IF NOT EXISTS idx_leads_customer ON public.leads(customer_id);
CREATE INDEX IF NOT EXISTS idx_opportunities_lead ON public.opportunities(lead_id);
CREATE INDEX IF NOT EXISTS idx_activities_user ON public.activities(user_id);

-- 31. Price Lists Indexes
CREATE INDEX IF NOT EXISTS idx_price_lists_company ON public.price_lists(company_id);

