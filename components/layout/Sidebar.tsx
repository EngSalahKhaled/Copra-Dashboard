'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { 
  LayoutDashboard, 
  BarChart3, 
  DollarSign, 
  ChevronDown, 
  Package, 
  ShoppingBag, 
  Wallet, 
  BookOpen, 
  Users, 
  TrendingUp, 
  User, 
  Settings 
} from 'lucide-react';

export default function Sidebar() {
  const { t, lang } = useLangStore();
  const { user } = useAuthStore();
  const pathname = usePathname();
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);

  const toggleSubmenu = (menuName: string) => {
    setOpenSubmenu(prev => (prev === menuName ? null : menuName));
  };

  const getInitials = (name: string) => {
    return name ? name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() : 'SK';
  };

  const menuItems = [
    {
      category: t('sidebar_category_main') || 'Main Menu',
      items: [
        { to: '/dashboard', label: t('menu_dashboard'), icon: LayoutDashboard },
        { to: '/analytics', label: t('menu_analytics'), icon: BarChart3 }
      ]
    },
    {
      category: t('sidebar_category_modules') || 'Modules',
      items: [
        {
          name: 'sales',
          label: t('menu_sales'),
          icon: DollarSign,
          submenu: [
            { to: '/sales/invoices', label: t('menu_manage_invoices') },
            { to: '/sales/invoices/new', label: t('menu_create_invoice') },
            { to: '/sales/quotations', label: t('menu_manage_quotations') },
            { to: '/sales/quotations/new', label: t('menu_create_quotation') },
            { to: '/sales/credit-notes', label: t('menu_credit_notes') },
            { to: '/sales/returns', label: t('menu_returned_invoices') },
            { to: '/sales/recurring', label: t('menu_recurring_invoices') },
            { to: '/sales/payments', label: t('menu_client_payments') },
            { to: '/sales/settings', label: t('menu_sales_settings') }
          ]
        },
        {
          name: 'inventory',
          label: t('menu_products_services'),
          icon: Package,
          submenu: [
            { to: '/inventory/products', label: t('menu_products') },
            { to: '/inventory/vouchers', label: t('menu_inventory_vouchers') },
            { to: '/inventory/price-lists', label: t('menu_price_lists') },
            { to: '/inventory/warehouses', label: t('menu_warehouses') },
            { to: '/inventory/counting', label: t('menu_inventory_counting') },
            { to: '/inventory/settings', label: t('menu_inventory_settings') }
          ]
        },
        {
          name: 'purchases',
          label: t('menu_purchases'),
          icon: ShoppingBag,
          submenu: [
            { to: '/purchases/invoices', label: t('menu_purchase_invoices') },
            { to: '/purchases/returns', label: t('menu_purchase_returns') },
            { to: '/purchases/debit-notes', label: t('menu_debit_notes') },
            { to: '/purchases/vendors', label: t('menu_vendors') },
            { to: '/purchases/payments', label: t('menu_vendor_payments') },
            { to: '/purchases/settings', label: t('menu_purchase_settings') }
          ]
        },
        {
          name: 'finance',
          label: t('menu_finance'),
          icon: Wallet,
          submenu: [
            { to: '/finance/expenses', label: t('menu_expenses') },
            { to: '/finance/receipts', label: t('menu_receipt_vouchers') },
            { to: '/finance/accounts', label: t('menu_safes_accounts') },
            { to: '/finance/settings', label: t('menu_finance_settings') }
          ]
        },
        {
          name: 'accounting',
          label: t('menu_general_accounts'),
          icon: BookOpen,
          submenu: [
            { to: '/accounting/journal-entries', label: t('menu_journal_entries') },
            { to: '/accounting/journal-entries/new', label: t('menu_add_journal_entry') },
            { to: '/accounting/coa', label: t('menu_chart_of_accounts') },
            { to: '/accounting/cost-centers', label: t('menu_cost_centers') },
            { to: '/accounting/assets', label: t('menu_assets') },
            { to: '/accounting/settings', label: t('menu_general_accounts_settings') }
          ]
        },
        {
          name: 'hr',
          label: t('menu_employees'),
          icon: Users,
          submenu: [
            { to: '/hr/employees', label: t('menu_employees_manage') },
            { to: '/hr/roles', label: t('menu_employee_roles') },
            { to: '/hr/settings', label: t('menu_employees_settings') }
          ]
        },
        {
          name: 'reports',
          label: t('menu_reports'),
          icon: TrendingUp,
          submenu: [
            { to: '/reports/sales', label: t('menu_sales_reports') },
            { to: '/reports/purchases', label: t('menu_purchase_reports') },
            { to: '/reports/accounting', label: t('menu_general_accounts_reports') },
            { to: '/reports/customers', label: t('menu_customer_reports') },
            { to: '/reports/inventory', label: t('menu_inventory_reports') }
          ]
        }
      ]
    },
    {
      category: t('sidebar_category_system') || 'System',
      items: [
        { to: '/profile', label: t('menu_profile'), icon: User },
        { to: '/settings', label: t('menu_settings'), icon: Settings }
      ]
    }
  ];

  return (
    <aside className={`w-[270px] bg-sidebar border-r border-border h-screen sticky top-0 flex flex-col z-50 transition-colors duration-200 select-none ${lang === 'ar' ? 'border-l border-r-0' : 'border-r'}`}>
      {/* Brand Header */}
      <div className="h-[75px] px-7 flex items-center gap-2 border-b border-border flex-shrink-0">
        <img 
          src="/cobra_logo.png" 
          alt={t('brand_name')} 
          className="w-7 h-7 rounded-md object-cover border border-primary"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/28';
          }}
        />
        <span className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
          {t('brand_name')}
        </span>
      </div>

      {/* Navigation Scrollable */}
      <div className="flex-1 overflow-y-auto py-5 px-3 space-y-4">
        {menuItems.map((cat, catIdx) => (
          <div key={catIdx} className="space-y-1">
            <div className="text-[10px] font-extrabold text-sidebar-foreground uppercase tracking-widest px-4 py-2 opacity-50">
              {cat.category}
            </div>
            <ul className="space-y-0.5">
              {cat.items.map((item, itemIdx) => {
                if ('submenu' in item) {
                  const Icon = item.icon;
                  const isSubmenuOpen = openSubmenu === item.name;
                  return (
                    <li key={itemIdx} className="relative">
                      <button
                        onClick={() => toggleSubmenu(item.name)}
                        className={`w-full flex items-center justify-between px-4 py-2.5 text-sidebar-foreground font-semibold text-sm rounded-sm hover:text-foreground hover:bg-card/50 transition-all ${isSubmenuOpen ? 'text-primary' : ''}`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="w-[18px] h-[18px]" />
                          <span>{item.label}</span>
                        </div>
                        <ChevronDown className={`w-[14px] h-[14px] transition-transform duration-200 ${isSubmenuOpen ? 'rotate-180 text-foreground' : 'opacity-70'}`} />
                      </button>
                      
                      <div className={`overflow-hidden transition-all duration-300 ${isSubmenuOpen ? 'max-h-[500px] opacity-100 mt-1 mb-1' : 'max-h-0 opacity-0 pointer-events-none'}`}>
                        <ul className={`space-y-0.5 ${lang === 'ar' ? 'pr-9 pl-0' : 'pl-9'}`}>
                          {item.submenu.map((sub, subIdx) => {
                            const isSubActive = pathname === sub.to;
                            return (
                              <li key={subIdx}>
                                <Link
                                  href={sub.to}
                                  className={`block px-3 py-1.5 text-xs font-semibold rounded-sm transition-all ${isSubActive ? `text-primary bg-primary-soft ${lang === 'ar' ? 'border-r-2' : 'border-l-2'} border-primary dark:border-blue-400` : 'text-sidebar-foreground hover:text-foreground hover:bg-card/50'}`}
                                >
                                  {sub.label}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </li>
                  );
                } else {
                  const Icon = item.icon;
                  const isItemActive = pathname === item.to;
                  return (
                    <li key={itemIdx}>
                      <Link
                        href={item.to}
                        className={`flex items-center gap-3 px-4 py-2.5 text-sidebar-foreground font-semibold text-sm rounded-sm hover:text-foreground hover:bg-card/50 transition-all relative ${isItemActive ? `text-primary bg-primary-soft ${lang === 'ar' ? 'border-r-2' : 'border-l-2'} border-primary dark:border-blue-400` : ''}`}
                      >
                        <Icon className="w-[18px] h-[18px]" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                }
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* User card at bottom */}
      <div className="p-5 border-t border-border flex items-center gap-3 bg-sidebar flex-shrink-0">
        <div className="w-[38px] h-[38px] rounded-full bg-gradient-to-br from-blue-500 to-primary p-[1.5px] relative flex-shrink-0">
          <div className="w-full h-full rounded-full bg-card text-foreground flex items-center justify-center font-bold text-xs">
            {user?.avatar ? (
              <img src={user.avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
            ) : (
              getInitials(user?.name || 'Salah Khaled')
            )}
          </div>
          <span className="absolute bottom-0 right-0 w-[11px] h-[11px] bg-emerald-500 border-2 border-sidebar rounded-full"></span>
        </div>
        <div className="flex flex-col overflow-hidden text-start">
          <span className="text-xs font-bold text-foreground truncate max-w-[150px]">{user?.name || 'Salah Khaled'}</span>
          <span className="text-[10px] text-sidebar-foreground font-medium truncate max-w-[150px]">{user?.role === 'Super Admin' ? t('role_super_admin') : (user?.role === 'Sales' ? t('role_sales') : (user?.role || 'Super Admin'))}</span>
        </div>
      </div>
    </aside>
  );
}
