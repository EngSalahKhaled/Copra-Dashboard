import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Login from './pages/Auth/Login';
import Dashboard from './pages/Dashboard';
import Logs from './pages/Analytics/Logs';
import Profile from './pages/System/Profile';
import Settings from './pages/System/Settings';
import Employees from './pages/HR/Employees';
import Roles from './pages/HR/Roles';

// Simple fallback component for other routes to ensure router doesn't crash before their phases are implemented.
function UnderConstruction({ title }: { title: string }) {
  return (
    <div className="bg-card border border-border p-8 rounded-lg shadow-sm text-start animate-fade-in">
      <h2 className="text-xl font-bold text-foreground mb-2">{title} Page</h2>
      <p className="text-xs text-sidebar-foreground mb-4">
        This section is being migrated to the new React stack. Select another item from the sidebar to view fully functional modules.
      </p>
      <div className="w-full h-[300px] border border-dashed border-border rounded-sm flex items-center justify-center text-xs text-sidebar-foreground">
        Dynamic Data Table Loader (Phase Integration Pending)
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Login />} />

        {/* Private Dashboard Shell */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="analytics" element={<Logs />} />

          {/* Sales Module */}
          <Route path="sales/invoices" element={<UnderConstruction title="Manage Invoices" />} />
          <Route path="sales/invoices/new" element={<UnderConstruction title="Create Invoice" />} />
          <Route path="sales/quotations" element={<UnderConstruction title="Manage Quotations" />} />
          <Route path="sales/quotations/new" element={<UnderConstruction title="Create Quotation" />} />
          <Route path="sales/credit-notes" element={<UnderConstruction title="Credit Notes" />} />
          <Route path="sales/returns" element={<UnderConstruction title="Returned Invoices" />} />
          <Route path="sales/recurring" element={<UnderConstruction title="Recurring Invoices" />} />
          <Route path="sales/payments" element={<UnderConstruction title="Client Payments" />} />
          <Route path="sales/settings" element={<UnderConstruction title="Sales Settings" />} />

          {/* Products & Inventory */}
          <Route path="inventory/products" element={<UnderConstruction title="Products List" />} />
          <Route path="inventory/vouchers" element={<UnderConstruction title="Inventory Vouchers" />} />
          <Route path="inventory/price-lists" element={<UnderConstruction title="Price Lists" />} />
          <Route path="inventory/warehouses" element={<UnderConstruction title="Warehouses" />} />
          <Route path="inventory/counting" element={<UnderConstruction title="Inventory Counting" />} />
          <Route path="inventory/settings" element={<UnderConstruction title="Inventory Settings" />} />

          {/* Purchases Module */}
          <Route path="purchases/invoices" element={<UnderConstruction title="Purchase Invoices" />} />
          <Route path="purchases/returns" element={<UnderConstruction title="Purchase Returns" />} />
          <Route path="purchases/debit-notes" element={<UnderConstruction title="Debit Notes" />} />
          <Route path="purchases/vendors" element={<UnderConstruction title="Vendors" />} />
          <Route path="purchases/payments" element={<UnderConstruction title="Vendor Payments" />} />
          <Route path="purchases/settings" element={<UnderConstruction title="Purchase Settings" />} />

          {/* Finance Module */}
          <Route path="finance/expenses" element={<UnderConstruction title="Expenses" />} />
          <Route path="finance/receipts" element={<UnderConstruction title="Receipt Vouchers" />} />
          <Route path="finance/accounts" element={<UnderConstruction title="Safes & Accounts" />} />
          <Route path="finance/settings" element={<UnderConstruction title="Finance Settings" />} />

          {/* Accounting Module */}
          <Route path="accounting/journal-entries" element={<UnderConstruction title="Journal Entries" />} />
          <Route path="accounting/journal-entries/new" element={<UnderConstruction title="Add Journal Entry" />} />
          <Route path="accounting/coa" element={<UnderConstruction title="Chart of Accounts" />} />
          <Route path="accounting/cost-centers" element={<UnderConstruction title="Cost Centers" />} />
          <Route path="accounting/assets" element={<UnderConstruction title="Assets" />} />
          <Route path="accounting/settings" element={<UnderConstruction title="Accounts Settings" />} />

          {/* HR Module */}
          <Route path="hr/employees" element={<Employees />} />
          <Route path="hr/roles" element={<Roles />} />
          <Route path="hr/settings" element={<UnderConstruction title="HR Settings" />} />

          {/* Reports Module */}
          <Route path="reports/sales" element={<UnderConstruction title="Sales Reports" />} />
          <Route path="reports/purchases" element={<UnderConstruction title="Purchase Reports" />} />
          <Route path="reports/accounting" element={<UnderConstruction title="General Accounts Reports" />} />
          <Route path="reports/customers" element={<UnderConstruction title="Customer Reports" />} />
          <Route path="reports/inventory" element={<UnderConstruction title="Inventory Reports" />} />

          {/* System */}
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Fallback Catch-All */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
