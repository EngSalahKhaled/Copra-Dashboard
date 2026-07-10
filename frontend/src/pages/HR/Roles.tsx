import { useState, useEffect } from 'react';
import { useLangStore } from '../../store/langStore';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import Swal from 'sweetalert2';
import { Shield, ShieldAlert, Key, Check, Users } from 'lucide-react';

interface RolePermissionsMap {
  [roleName: string]: {
    [permissionKey: string]: boolean;
  };
}

export default function Roles() {
  const { t } = useLangStore();
  const { user: currentUser } = useAuthStore();
  const isSuperAdmin = currentUser?.role === 'Super Admin';

  const [rolesList, setRolesList] = useState<string[]>([
    'Super Admin',
    'Manager',
    'Accountant',
    'HR',
    'CRM',
    'User'
  ]);

  const [selectedRole, setSelectedRole] = useState('Manager');
  const [loading, setLoading] = useState(false);

  // Grouped system permissions
  const permissionGroups = [
    {
      group: 'Sales Permissions',
      permissions: [
        { key: 'can_view_invoices', label: 'View Invoices' },
        { key: 'can_create_invoices', label: 'Create/Edit Invoices' },
        { key: 'can_delete_invoices', label: 'Delete Invoices' },
        { key: 'can_view_quotes', label: 'View Quotations' },
        { key: 'can_create_quotes', label: 'Create/Edit Quotations' }
      ]
    },
    {
      group: 'Inventory & Purchases',
      permissions: [
        { key: 'can_manage_products', label: 'Manage Products List' },
        { key: 'can_manage_warehouses', label: 'Manage Warehouses' },
        { key: 'can_manage_vendors', label: 'Manage Suppliers/Vendors' },
        { key: 'can_manage_purchase_orders', label: 'Manage Purchase Orders' }
      ]
    },
    {
      group: 'Financial & General Ledger',
      permissions: [
        { key: 'can_view_accounting', label: 'View Journal & General Ledger' },
        { key: 'can_create_journal_entry', label: 'Add Journal Entries' },
        { key: 'can_manage_coa', label: 'Edit Chart of Accounts' }
      ]
    },
    {
      group: 'HR & Settings Config',
      permissions: [
        { key: 'can_manage_employees', label: 'Manage Employees & Payroll' },
        { key: 'can_edit_settings', label: 'Configure Company Settings' }
      ]
    }
  ];

  // Selected permissions state
  const [perms, setPerms] = useState<Record<string, boolean>>({});

  // Sync / load permissions for the selected role
  useEffect(() => {
    async function loadRolePermissions() {
      setLoading(true);
      try {
        // Fetch users to find first user with this role, or mock fetch
        const response = await api.get('/users', { params: { role: selectedRole, limit: 1 } });
        if (response.data.success && response.data.users.length > 0) {
          const user = response.data.users[0];
          setPerms(user.permissions || {});
        } else {
          // If no user exists with this role, default to empty
          setPerms({});
        }
      } catch (err) {
        console.error('Failed to load role permissions:', err);
      } finally {
        setLoading(false);
      }
    }
    
    if (selectedRole === 'Super Admin') {
      // Super Admin has all permissions automatically
      const all: Record<string, boolean> = {};
      permissionGroups.forEach(g => {
        g.permissions.forEach(p => {
          all[p.key] = true;
        });
      });
      setPerms(all);
      setLoading(false);
    } else {
      loadRolePermissions();
    }
  }, [selectedRole]);

  const handlePermissionToggle = (key: string) => {
    if (selectedRole === 'Super Admin' || !isSuperAdmin) return;
    setPerms(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSavePermissions = async () => {
    if (!isSuperAdmin) return;
    setLoading(true);
    try {
      // Find all users of this role and update their permissions
      const response = await api.get('/users', { params: { role: selectedRole, limit: 100 } });
      if (response.data.success) {
        const usersToUpdate = response.data.users;
        
        await Promise.all(usersToUpdate.map((u: any) => 
          api.put(`/users/${u.id}`, {
            name: u.name,
            role: u.role,
            isActive: u.isActive,
            permissions: perms
          })
        ));

        Swal.fire({
          title: 'Updated!',
          text: `Permissions updated successfully for all ${selectedRole} users.`,
          icon: 'success',
          confirmButtonColor: '#2563eb'
        });
      }
    } catch (err: any) {
      Swal.fire('Error', err.response?.data?.error || 'Failed to save permissions', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up">
      <div className="flex flex-col gap-1 text-start">
        <h1 className="font-display font-extrabold text-3xl text-foreground">Roles & Permissions Management</h1>
        <p className="text-sm text-sidebar-foreground">Define roles access privileges, configure functional permissions, and restrict operations access.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Roles List Column */}
        <div className="bg-card border border-border p-4 rounded-lg shadow-sm h-fit">
          <div className="text-xs font-extrabold text-sidebar-foreground uppercase tracking-wider mb-3 px-1 text-start">
            User Roles
          </div>
          <div className="flex flex-col gap-1.5">
            {rolesList.map((r) => (
              <button 
                key={r}
                onClick={() => setSelectedRole(r)}
                className={`flex items-center justify-between px-4 py-3 rounded-sm font-semibold text-xs transition-all text-start cursor-pointer ${selectedRole === r ? 'bg-primary text-white' : 'text-sidebar-foreground hover:bg-background'}`}
              >
                <div className="flex items-center gap-2.5">
                  <Shield className="w-4 h-4" />
                  <span>{r}</span>
                </div>
                {r === 'Super Admin' && <ShieldAlert className="w-3.5 h-3.5 text-amber-300" />}
              </button>
            ))}
          </div>
        </div>

        {/* Right Permissions List Matrix */}
        <div className="md:col-span-2 bg-card border border-border p-6 rounded-lg shadow-sm">
          <div className="flex justify-between items-center border-b border-border pb-3 mb-6">
            <div className="flex flex-col text-start">
              <h3 className="font-bold text-lg text-foreground">{selectedRole} Permissions Matrix</h3>
              <p className="text-[11px] text-sidebar-foreground mt-0.5">Toggle checking boxes to set capability definitions.</p>
            </div>
            
            {isSuperAdmin && selectedRole !== 'Super Admin' && (
              <button 
                onClick={handleSavePermissions}
                disabled={loading}
                className="px-5 py-2 bg-primary hover:bg-primary-hover text-white font-bold text-xs rounded-sm transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Apply Changes'}
              </button>
            )}
          </div>

          {selectedRole === 'Super Admin' ? (
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-sm text-xs font-bold leading-normal flex items-start gap-3 text-start">
              <ShieldAlert className="w-5 h-5 flex-shrink-0" />
              <div>
                Super Admin account has absolute system permissions overrides. You cannot modify or restrict permission parameters for this role.
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-6 text-start">
              {permissionGroups.map((group, grpIdx) => (
                <div key={grpIdx} className="flex flex-col gap-2.5">
                  <h4 className="font-bold text-xs text-sidebar-foreground uppercase tracking-wider border-b border-border/40 pb-1.5">
                    {group.group}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {group.permissions.map((p) => {
                      const isChecked = perms[p.key] === true;
                      return (
                        <div 
                          key={p.key}
                          onClick={() => handlePermissionToggle(p.key)}
                          className={`flex items-center gap-3 p-3 border rounded-sm transition-all select-none cursor-pointer ${isChecked ? 'bg-primary-soft/50 border-primary/20 text-primary' : 'bg-background/20 border-border hover:bg-background/50 text-foreground'}`}
                        >
                          <div className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-all ${isChecked ? 'bg-primary border-primary text-white' : 'border-border'}`}>
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span className="text-xs font-semibold">{p.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
