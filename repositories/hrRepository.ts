import { MockDatabase } from './baseRepository';

export interface EmployeeProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  phone?: string | null;
  role: string;
  permissions: any;
  isActive: boolean;
  status?: string;
  department?: string;
  bio?: string | null;
  avatar?: string | null;
}

export const hrRepository = {
  // ─── EMPLOYEES (SYSTEM USERS / PROFILES) ──────────────────────────────────
  getEmployees: async (params?: { search?: string; role?: string }): Promise<EmployeeProfile[]> => {
    let list = MockDatabase.getTable<EmployeeProfile>('profiles');
    
    // Fallback if profiles table was stored under snake_case keys in some mock runs
    list = list.map(item => ({
      id: item.id,
      name: item.name,
      username: item.username,
      email: item.email,
      phone: item.phone,
      role: item.role,
      permissions: item.permissions || {},
      isActive: item.isActive !== undefined ? item.isActive : (item as any).is_active !== undefined ? (item as any).is_active : true,
      department: item.department || '',
      status: item.status || 'Active',
      bio: item.bio || ''
    }));

    if (params?.search) {
      const searchLower = params.search.toLowerCase();
      list = list.filter(item => 
        item.name.toLowerCase().includes(searchLower) ||
        item.username.toLowerCase().includes(searchLower) ||
        item.email.toLowerCase().includes(searchLower)
      );
    }

    if (params?.role && params.role !== 'All') {
      list = list.filter(item => item.role === params.role);
    }

    return list;
  },

  getEmployeeById: async (id: string): Promise<EmployeeProfile | null> => {
    const employees = await hrRepository.getEmployees();
    return employees.find(item => item.id === id) || null;
  },

  createEmployee: async (employee: Omit<EmployeeProfile, 'id'>): Promise<EmployeeProfile> => {
    const newEmployee: EmployeeProfile = {
      ...employee,
      id: `emp-${Date.now()}`
    };
    return MockDatabase.insertRecord<EmployeeProfile>('profiles', newEmployee);
  },

  updateEmployee: async (id: string, updates: Partial<EmployeeProfile>): Promise<EmployeeProfile | null> => {
    // If the updates contain is_active but mockData expectations are isActive, map it
    const mappedUpdates = { ...updates };
    if (updates.isActive !== undefined) {
      (mappedUpdates as any).is_active = updates.isActive;
    }
    const result = MockDatabase.updateRecord<EmployeeProfile>('profiles', id, mappedUpdates);
    if (result) {
      return {
        ...result,
        isActive: result.isActive !== undefined ? result.isActive : (result as any).is_active !== undefined ? (result as any).is_active : true
      };
    }
    return null;
  },

  deleteEmployee: async (id: string): Promise<boolean> => {
    return MockDatabase.deleteRecord<EmployeeProfile>('profiles', id);
  },

  getActivityLogs: async (): Promise<any[]> => {
    const list = MockDatabase.getTable<any>('activity_logs');
    if (list.length === 0) {
      const defaults = [
        { id: '1', userId: 'mock-user-001', action: 'User Login: admin@copra.com successfully authenticated', ipAddress: '192.168.1.50', createdAt: new Date(Date.now() - 3600000).toISOString(), user: { name: 'Salah Khaled', role: 'Super Admin' }, category: 'Login' },
        { id: '2', userId: 'mock-user-001', action: 'Created Tax Invoice: #INV-00001 for customer Salem Al-Harbi', ipAddress: '192.168.1.50', createdAt: new Date(Date.now() - 7200000).toISOString(), user: { name: 'Salah Khaled', role: 'Super Admin' }, category: 'Invoice' },
        { id: '3', userId: 'mock-user-001', action: 'Recorded Client Payment: #TX-10001 client Salem Al-Harbi deposited 500.00 SAR', ipAddress: '192.168.1.50', createdAt: new Date(Date.now() - 10800000).toISOString(), user: { name: 'Salah Khaled', role: 'Super Admin' }, category: 'Payment' },
        { id: '4', userId: 'mock-user-001', action: 'Modified Treasury safe: Safe Box A liquid balance updated', ipAddress: '192.168.1.50', createdAt: new Date(Date.now() - 14400000).toISOString(), user: { name: 'Salah Khaled', role: 'Super Admin' }, category: 'Treasury' },
        { id: '5', userId: 'mock-user-001', action: 'Inventory stock added: 10 units of 3M Crystalline film via Voucher #VOU-5001', ipAddress: '192.168.1.50', createdAt: new Date(Date.now() - 18000000).toISOString(), user: { name: 'Salah Khaled', role: 'Super Admin' }, category: 'Inventory' },
        { id: '6', userId: 'mock-user-001', action: 'Modified User Permissions: Assigned treasury acc-2 to user sales_user', ipAddress: '192.168.1.50', createdAt: new Date(Date.now() - 21600000).toISOString(), user: { name: 'Salah Khaled', role: 'Super Admin' }, category: 'Permissions' },
        { id: '7', userId: 'mock-user-001', action: 'Updated system settings: Set tax rate to 15.00%', ipAddress: '192.168.1.50', createdAt: new Date(Date.now() - 25200000).toISOString(), user: { name: 'Salah Khaled', role: 'Super Admin' }, category: 'Settings' },
        { id: '8', userId: null, action: 'Failed Login attempt for user guest@guest.com', ipAddress: '197.34.12.201', createdAt: new Date(Date.now() - 28800000).toISOString(), user: null, category: 'Login' }
      ];
      MockDatabase.saveTable('activity_logs', defaults);
      return defaults;
    }
    return list;
  },

  // ─── ATTENDANCE ─────────────────────────────────────────────────────────────
  getAttendance: async (employeeId?: string): Promise<EmployeeAttendance[]> => {
    let list = MockDatabase.getTable<EmployeeAttendance>('attendance');
    if (employeeId) {
      list = list.filter(item => item.employee_id === employeeId);
    }
    return list;
  },

  createAttendance: async (attendance: Omit<EmployeeAttendance, 'id'>): Promise<EmployeeAttendance> => {
    const newRecord: EmployeeAttendance = {
      ...attendance,
      id: `att-${Date.now()}`
    };
    return MockDatabase.insertRecord<EmployeeAttendance>('attendance', newRecord);
  },

  // ─── PAYROLL ────────────────────────────────────────────────────────────────
  getPayroll: async (employeeId?: string): Promise<EmployeePayroll[]> => {
    let list = MockDatabase.getTable<EmployeePayroll>('payroll');
    if (employeeId) {
      list = list.filter(item => item.employee_id === employeeId);
    }
    return list;
  },

  createPayroll: async (payroll: Omit<EmployeePayroll, 'id'>): Promise<EmployeePayroll> => {
    const newRecord: EmployeePayroll = {
      ...payroll,
      id: `pay-${Date.now()}`
    };
    return MockDatabase.insertRecord<EmployeePayroll>('payroll', newRecord);
  },

  processEmployeePayroll: async (employeeId: string, month: string, year: number): Promise<EmployeePayroll> => {
    const employee = await hrRepository.getEmployeeById(employeeId);
    if (!employee) throw new Error('Employee not found');

    const attendances = await hrRepository.getAttendance(employeeId);
    const monthAtt = attendances.filter(a => {
      const parts = a.date.split('-');
      return parts[0] === String(year) && parts[1] === month;
    });

    const basicSalary = 4000; 
    const allowances = 500;
    
    // Deduct 150 SAR for Absent, 50 SAR for Late
    const deductions = monthAtt.reduce((sum, item) => {
      if (item.status === 'Absent') return sum + 150;
      if (item.status === 'Late') return sum + 50;
      return sum;
    }, 0);

    const netSalary = Math.max(0, basicSalary + allowances - deductions);

    const payrollPayload: Omit<EmployeePayroll, 'id'> = {
      employee_id: employeeId,
      employee_name: employee.name,
      month,
      year,
      basic_salary: basicSalary,
      allowances,
      deductions,
      net_salary: netSalary,
      status: 'Draft'
    };

    return hrRepository.createPayroll(payrollPayload);
  }
};

export interface EmployeeAttendance {
  id: string;
  employee_id: string;
  employee_name: string;
  date: string;
  check_in: string;
  check_out: string;
  status: 'Present' | 'Absent' | 'Late';
}

export interface EmployeePayroll {
  id: string;
  employee_id: string;
  employee_name: string;
  month: string;
  year: number;
  basic_salary: number;
  allowances: number;
  deductions: number;
  net_salary: number;
  status: 'Draft' | 'Approved' | 'Paid';
}
