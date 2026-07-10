'use client';

import { useState, useEffect } from 'react';
import { useLangStore } from '@/store/langStore';
import { useAuthStore } from '@/store/authStore';
import { hrRepository } from '@/repositories/hrRepository';
import Swal from 'sweetalert2';
import { 
  Search, 
  Filter, 
  UserPlus, 
  Edit, 
  Trash2, 
  Check, 
  X
} from 'lucide-react';

interface EmployeeUser {
  id: string;
  name: string;
  username: string;
  email: string;
  phone?: string | null;
  role: string;
  permissions: any;
  isActive: boolean;
}

export default function Employees() {
  const { t, lang } = useLangStore();
  const { user: currentUser } = useAuthStore();
  const isSuperAdmin = currentUser?.role === 'Super Admin';

  const [users, setUsers] = useState<EmployeeUser[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal forms
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editUserId, setEditUserId] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('User');
  const [isActive, setIsActive] = useState(true);

  // Fetch Users
  async function fetchUsers() {
    setLoading(true);
    try {
      const allUsers = await hrRepository.getEmployees({ search, role: roleFilter });
      const limit = 10;
      const startIndex = (page - 1) * limit;
      const paginatedUsers = allUsers.slice(startIndex, startIndex + limit);
      
      setUsers(paginatedUsers);
      setTotalPages(Math.ceil(allUsers.length / limit));
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, [search, roleFilter, page]);

  const handleOpenAddModal = () => {
    setEditMode(false);
    setName('');
    setUsername('');
    setEmail('');
    setPassword('');
    setRole('User');
    setIsActive(true);
    setModalOpen(true);
  };

  const handleOpenEditModal = (u: EmployeeUser) => {
    setEditMode(true);
    setEditUserId(u.id);
    setName(u.name);
    setUsername(u.username);
    setEmail(u.email);
    setPassword(''); // don't fill password
    setRole(u.role);
    setIsActive(u.isActive);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      Swal.fire('Error', 'Only Super Admin can manage employees', 'error');
      return;
    }

    try {
      if (editMode) {
        const updated = await hrRepository.updateEmployee(editUserId, {
          name,
          role,
          isActive
        });
        if (updated) {
          Swal.fire('Success', 'User updated successfully', 'success');
          setModalOpen(false);
          fetchUsers();
        }
      } else {
        const created = await hrRepository.createEmployee({
          name,
          username,
          email,
          role,
          permissions: {},
          isActive: true
        });
        if (created) {
          Swal.fire('Success', 'User created successfully', 'success');
          setModalOpen(false);
          fetchUsers();
        }
      }
    } catch (error: any) {
      Swal.fire('Error', error.message || 'Operation failed', 'error');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!isSuperAdmin) return;
    
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this user account!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete!'
    });

    if (result.isConfirmed) {
      try {
        const deleted = await hrRepository.deleteEmployee(id);
        if (deleted) {
          Swal.fire('Deleted!', 'User deleted.', 'success');
          fetchUsers();
        }
      } catch (error: any) {
        Swal.fire('Error', error.message || 'Failed to delete', 'error');
      }
    }
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-slide-up">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="font-display font-extrabold text-3xl text-foreground">Manage Employees</h1>
          <p className="text-sm text-sidebar-foreground">Register system employees, assign operational roles, and manage system status.</p>
        </div>
        {isSuperAdmin && (
          <button 
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white hover:bg-primary-hover font-bold text-sm rounded-sm transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add New Employee</span>
          </button>
        )}
      </div>

      {/* Searching and Filters */}
      <div className="bg-card border border-border p-4 rounded-lg flex flex-wrap gap-4 items-center">
        <div className={`flex items-center relative flex-1 min-w-[280px]`}>
          <Search className={`w-4 h-4 text-sidebar-foreground absolute ${lang === 'ar' ? 'right-3' : 'left-3'}`} />
          <input 
            type="text" 
            placeholder="Search by name, email or username..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full py-2 bg-background border border-border focus:border-primary rounded-sm text-sm text-foreground outline-none transition-all ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'}`}
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-sidebar-foreground" />
          <select 
            value={roleFilter} 
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="All">All Roles</option>
            <option value="Super Admin">Super Admin</option>
            <option value="Manager">Manager</option>
            <option value="Accountant">Accountant</option>
            <option value="HR">HR</option>
            <option value="CRM">CRM</option>
            <option value="User">User</option>
          </select>
        </div>
      </div>

      {/* Users Data Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-border bg-background/50 font-bold text-sidebar-foreground">
                <th className="p-4">Name</th>
                <th className="p-4">Username</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4 text-center">Status</th>
                {isSuperAdmin && <th className="p-4 text-center">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    Loading employees list...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sidebar-foreground font-semibold">
                    No employees found matching the filters.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="border-b border-border/50 hover:bg-background/30 transition-colors">
                    <td className="p-4 font-bold text-foreground">{u.name}</td>
                    <td className="p-4 font-mono text-xs">{u.username}</td>
                    <td className="p-4 text-sidebar-foreground text-left">{u.email}</td>
                    <td className="p-4 text-left">
                      <span className="text-xs px-2.5 py-1 bg-primary/10 text-primary border border-primary/20 rounded-full font-bold">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${u.isActive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                        {u.isActive ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                        {u.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    {isSuperAdmin && (
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => handleOpenEditModal(u)}
                            className="p-1.5 border border-border rounded hover:bg-background text-primary hover:border-primary transition-all cursor-pointer"
                            title="Edit Employee"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          {u.role !== 'Super Admin' && (
                            <button 
                              onClick={() => handleDeleteUser(u.id)}
                              className="p-1.5 border border-border rounded hover:bg-red-500/10 text-rose-500 hover:border-rose-500/30 transition-all cursor-pointer"
                              title="Delete Employee"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-border flex justify-end gap-2 bg-background/20">
            <button 
              disabled={page === 1}
              onClick={() => setPage(prev => Math.max(prev - 1, 1))}
              className="px-3 py-1 bg-card border border-border text-xs rounded-sm hover:bg-background disabled:opacity-50 cursor-pointer"
            >
              Previous
            </button>
            <span className="text-xs text-sidebar-foreground font-semibold flex items-center px-2">
              Page {page} of {totalPages}
            </span>
            <button 
              disabled={page === totalPages}
              onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
              className="px-3 py-1 bg-card border border-border text-xs rounded-sm hover:bg-background disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Modal Overlay */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 animate-fade-in select-none">
          <div className="bg-card border border-border rounded-lg shadow-xl w-full max-w-md overflow-hidden animate-slide-up">
            <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-background/50">
              <h3 className="font-display font-extrabold text-lg text-foreground">
                {editMode ? 'Edit Employee Credentials' : 'Register New Employee'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-sidebar-foreground hover:text-foreground cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 text-start">
              
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-foreground">Full Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                  required
                />
              </div>

              {!editMode && (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-foreground">Username</label>
                    <input 
                      type="text" 
                      value={username} 
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-foreground">Email Address</label>
                    <input 
                      type="email" 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none text-left"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-foreground">Password</label>
                    <input 
                      type="password" 
                      value={password} 
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none text-left"
                      required
                    />
                  </div>
                </>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-foreground">Assigned Role</label>
                <select 
                  value={role} 
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-sm text-sm text-foreground focus:border-primary outline-none"
                >
                  <option value="User">User</option>
                  <option value="Super Admin">Super Admin</option>
                  <option value="Manager">Manager</option>
                  <option value="Accountant">Accountant</option>
                  <option value="HR">HR</option>
                  <option value="CRM">CRM</option>
                </select>
              </div>

              {editMode && (
                <div className="flex items-center gap-3 py-2">
                  <input 
                    type="checkbox" 
                    id="isActiveCheck"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 accent-primary"
                  />
                  <label htmlFor="isActiveCheck" className="text-xs font-bold text-foreground cursor-pointer">
                    Is Active / Enabled Account
                  </label>
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-border pt-4 mt-2 bg-background/10">
                <button 
                  type="button" 
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-border text-xs rounded-sm hover:bg-background cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-primary text-white hover:bg-primary-hover font-bold text-xs rounded-sm cursor-pointer"
                >
                  {editMode ? 'Save Changes' : 'Create User'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
