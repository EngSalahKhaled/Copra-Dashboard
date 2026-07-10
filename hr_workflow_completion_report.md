# HR Workflow Completion Report

This report documents the implementation and verification of the connected Employee → Attendance → Payroll workflow at the repository level.

---

## 1. Implementation Details

We expanded [hrRepository.ts](file:///d:/new-dashboard/repositories/hrRepository.ts) to define attendance and payroll data schemas and query models, linking employee records directly to their calculated earnings.

### Code Evidence

```typescript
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
```

### Methods Added:
1. **`getAttendance(employeeId?)`**: Fetches the attendance records for an employee.
2. **`createAttendance(attendance)`**: Records clock-in / clock-out times.
3. **`getPayroll(employeeId?)`**: Lists payroll vouchers.
4. **`createPayroll(payroll)`**: Inserts payroll entries.
5. **`processEmployeePayroll(employeeId, month, year)`**: Evaluates attendance logs for the specified month and year, applying salary deductions dynamically:
   - Deducts **150 SAR** for each `Absent` status record.
   - Deducts **50 SAR** for each `Late` status record.
   - Calculates the net salary: `Math.max(0, basic_salary + allowances - deductions)`.

---

## 2. Verified Data Flow

* **Employee Context**: Mapped using the `profiles` table.
* **Attendance Logs**: Tracked in `attendance` table.
* **Payroll Processing**: Consumes attendance records and updates employee compensation in the `payroll` table.
