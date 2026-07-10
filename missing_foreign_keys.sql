-- FOREIGN KEY CONSTRAINTS FOR NEW & ALTERED ERP TABLES

-- Existing Tables - Add created_by REFERENCES auth.users(id)
ALTER TABLE public.profiles 
  DROP CONSTRAINT IF EXISTS fk_profiles_created_by,
  ADD CONSTRAINT fk_profiles_created_by FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.customers 
  DROP CONSTRAINT IF EXISTS fk_customers_created_by,
  ADD CONSTRAINT fk_customers_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE public.products 
  DROP CONSTRAINT IF EXISTS fk_products_created_by,
  ADD CONSTRAINT fk_products_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE public.orders 
  DROP CONSTRAINT IF EXISTS fk_orders_created_by,
  ADD CONSTRAINT fk_orders_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE public.invoices 
  DROP CONSTRAINT IF EXISTS fk_invoices_created_by,
  ADD CONSTRAINT fk_invoices_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE public.coupons 
  DROP CONSTRAINT IF EXISTS fk_coupons_created_by,
  ADD CONSTRAINT fk_coupons_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;


-- 1. Suppliers
ALTER TABLE public.suppliers 
  DROP CONSTRAINT IF EXISTS fk_suppliers_created_by,
  ADD CONSTRAINT fk_suppliers_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 2. Warehouses
ALTER TABLE public.warehouses 
  DROP CONSTRAINT IF EXISTS fk_warehouses_created_by,
  ADD CONSTRAINT fk_warehouses_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 3. Quotations
ALTER TABLE public.quotations 
  DROP CONSTRAINT IF EXISTS fk_quotations_customer,
  DROP CONSTRAINT IF EXISTS fk_quotations_created_by,
  ADD CONSTRAINT fk_quotations_customer FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_quotations_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 4. Credit Notes
ALTER TABLE public.credit_notes 
  DROP CONSTRAINT IF EXISTS fk_credit_notes_invoice,
  DROP CONSTRAINT IF EXISTS fk_credit_notes_created_by,
  ADD CONSTRAINT fk_credit_notes_invoice FOREIGN KEY (invoice_id) REFERENCES public.invoices(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_credit_notes_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 5. Returned Invoices
ALTER TABLE public.returned_invoices 
  DROP CONSTRAINT IF EXISTS fk_returned_invoices_invoice,
  DROP CONSTRAINT IF EXISTS fk_returned_invoices_created_by,
  ADD CONSTRAINT fk_returned_invoices_invoice FOREIGN KEY (invoice_id) REFERENCES public.invoices(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_returned_invoices_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 6. Recurring Invoices
ALTER TABLE public.recurring_invoices 
  DROP CONSTRAINT IF EXISTS fk_recurring_invoices_customer,
  DROP CONSTRAINT IF EXISTS fk_recurring_invoices_created_by,
  ADD CONSTRAINT fk_recurring_invoices_customer FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_recurring_invoices_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 7. Client Payments
ALTER TABLE public.payments 
  DROP CONSTRAINT IF EXISTS fk_payments_customer,
  DROP CONSTRAINT IF EXISTS fk_payments_invoice,
  DROP CONSTRAINT IF EXISTS fk_payments_created_by,
  ADD CONSTRAINT fk_payments_customer FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_payments_invoice FOREIGN KEY (invoice_id) REFERENCES public.invoices(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_payments_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 8. Purchase Orders
ALTER TABLE public.purchase_orders 
  DROP CONSTRAINT IF EXISTS fk_purchase_orders_supplier,
  DROP CONSTRAINT IF EXISTS fk_purchase_orders_created_by,
  ADD CONSTRAINT fk_purchase_orders_supplier FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_purchase_orders_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 9. Purchase Returns
ALTER TABLE public.purchase_returns 
  DROP CONSTRAINT IF EXISTS fk_purchase_returns_po,
  DROP CONSTRAINT IF EXISTS fk_purchase_returns_created_by,
  ADD CONSTRAINT fk_purchase_returns_po FOREIGN KEY (purchase_order_id) REFERENCES public.purchase_orders(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_purchase_returns_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 10. Debit Notes
ALTER TABLE public.debit_notes 
  DROP CONSTRAINT IF EXISTS fk_debit_notes_po,
  DROP CONSTRAINT IF EXISTS fk_debit_notes_created_by,
  ADD CONSTRAINT fk_debit_notes_po FOREIGN KEY (purchase_order_id) REFERENCES public.purchase_orders(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_debit_notes_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 11. Vendor Payments
ALTER TABLE public.supplier_payments 
  DROP CONSTRAINT IF EXISTS fk_supplier_payments_supplier,
  DROP CONSTRAINT IF EXISTS fk_supplier_payments_po,
  DROP CONSTRAINT IF EXISTS fk_supplier_payments_created_by,
  ADD CONSTRAINT fk_supplier_payments_supplier FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_supplier_payments_po FOREIGN KEY (purchase_order_id) REFERENCES public.purchase_orders(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_supplier_payments_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 12. Inventory Vouchers
ALTER TABLE public.inventory_vouchers 
  DROP CONSTRAINT IF EXISTS fk_inventory_vouchers_wh,
  DROP CONSTRAINT IF EXISTS fk_inventory_vouchers_dest_wh,
  DROP CONSTRAINT IF EXISTS fk_inventory_vouchers_created_by,
  ADD CONSTRAINT fk_inventory_vouchers_wh FOREIGN KEY (warehouse_id) REFERENCES public.warehouses(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_inventory_vouchers_dest_wh FOREIGN KEY (dest_warehouse_id) REFERENCES public.warehouses(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_inventory_vouchers_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 13. Inventory Counting
ALTER TABLE public.inventory_countings 
  DROP CONSTRAINT IF EXISTS fk_inventory_countings_wh,
  DROP CONSTRAINT IF EXISTS fk_inventory_countings_created_by,
  ADD CONSTRAINT fk_inventory_countings_wh FOREIGN KEY (warehouse_id) REFERENCES public.warehouses(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_inventory_countings_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 14. Accounts (Chart of Accounts)
ALTER TABLE public.accounts 
  DROP CONSTRAINT IF EXISTS fk_accounts_parent,
  DROP CONSTRAINT IF EXISTS fk_accounts_created_by,
  ADD CONSTRAINT fk_accounts_parent FOREIGN KEY (parent_id) REFERENCES public.accounts(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_accounts_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 15. Journal Entries
ALTER TABLE public.journal_entries 
  DROP CONSTRAINT IF EXISTS fk_journal_entries_created_by,
  ADD CONSTRAINT fk_journal_entries_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 16. Journal Lines
ALTER TABLE public.journal_lines 
  DROP CONSTRAINT IF EXISTS fk_journal_lines_entry,
  DROP CONSTRAINT IF EXISTS fk_journal_lines_account,
  DROP CONSTRAINT IF EXISTS fk_journal_lines_created_by,
  ADD CONSTRAINT fk_journal_lines_entry FOREIGN KEY (entry_id) REFERENCES public.journal_entries(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_journal_lines_account FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE RESTRICT,
  ADD CONSTRAINT fk_journal_lines_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 17. Cost Centers
ALTER TABLE public.cost_centers 
  DROP CONSTRAINT IF EXISTS fk_cost_centers_created_by,
  ADD CONSTRAINT fk_cost_centers_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 18. Assets
ALTER TABLE public.assets 
  DROP CONSTRAINT IF EXISTS fk_assets_created_by,
  ADD CONSTRAINT fk_assets_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 19. Expenses
ALTER TABLE public.expenses 
  DROP CONSTRAINT IF EXISTS fk_expenses_account,
  DROP CONSTRAINT IF EXISTS fk_expenses_created_by,
  ADD CONSTRAINT fk_expenses_account FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE RESTRICT,
  ADD CONSTRAINT fk_expenses_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 20. Revenues
ALTER TABLE public.revenues 
  DROP CONSTRAINT IF EXISTS fk_revenues_account,
  DROP CONSTRAINT IF EXISTS fk_revenues_created_by,
  ADD CONSTRAINT fk_revenues_account FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE RESTRICT,
  ADD CONSTRAINT fk_revenues_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 21. Departments
ALTER TABLE public.departments 
  DROP CONSTRAINT IF EXISTS fk_departments_created_by,
  ADD CONSTRAINT fk_departments_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 22. Employees
ALTER TABLE public.employees 
  DROP CONSTRAINT IF EXISTS fk_employees_dept,
  DROP CONSTRAINT IF EXISTS fk_employees_created_by,
  ADD CONSTRAINT fk_employees_dept FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_employees_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 23. Attendance
ALTER TABLE public.attendance 
  DROP CONSTRAINT IF EXISTS fk_attendance_employee,
  DROP CONSTRAINT IF EXISTS fk_attendance_created_by,
  ADD CONSTRAINT fk_attendance_employee FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_attendance_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 24. Leaves
ALTER TABLE public.leaves 
  DROP CONSTRAINT IF EXISTS fk_leaves_employee,
  DROP CONSTRAINT IF EXISTS fk_leaves_created_by,
  ADD CONSTRAINT fk_leaves_employee FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_leaves_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 25. Payrolls
ALTER TABLE public.payrolls 
  DROP CONSTRAINT IF EXISTS fk_payrolls_employee,
  DROP CONSTRAINT IF EXISTS fk_payrolls_created_by,
  ADD CONSTRAINT fk_payrolls_employee FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_payrolls_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 26. CRM Leads
ALTER TABLE public.leads 
  DROP CONSTRAINT IF EXISTS fk_leads_customer,
  DROP CONSTRAINT IF EXISTS fk_leads_created_by,
  ADD CONSTRAINT fk_leads_customer FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_leads_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 27. CRM Opportunities
ALTER TABLE public.opportunities 
  DROP CONSTRAINT IF EXISTS fk_opportunities_lead,
  DROP CONSTRAINT IF EXISTS fk_opportunities_created_by,
  ADD CONSTRAINT fk_opportunities_lead FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_opportunities_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 28. CRM Activities
ALTER TABLE public.activities 
  DROP CONSTRAINT IF EXISTS fk_activities_user,
  DROP CONSTRAINT IF EXISTS fk_activities_created_by,
  ADD CONSTRAINT fk_activities_user FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_activities_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 29. Company Settings
ALTER TABLE public.company_settings 
  DROP CONSTRAINT IF EXISTS fk_company_settings_created_by,
  ADD CONSTRAINT fk_company_settings_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 30. Activity Logs
ALTER TABLE public.activity_logs 
  DROP CONSTRAINT IF EXISTS fk_activity_logs_user,
  DROP CONSTRAINT IF EXISTS fk_activity_logs_created_by,
  ADD CONSTRAINT fk_activity_logs_user FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_activity_logs_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- 31. Price Lists
ALTER TABLE public.price_lists
  DROP CONSTRAINT IF EXISTS fk_price_lists_created_by,
  ADD CONSTRAINT fk_price_lists_created_by FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

