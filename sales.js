// ============================================================
// Enterprise Modules Core Logic — sales.js
// ============================================================

// --- Mock Data Generators & DB Setup ---
const getDB = (key, defaultData) => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultData));
    return defaultData;
  }
  return JSON.parse(data);
};

const saveDB = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Initialize Mock Databases
let quotationsDB = getDB('my_quotations', [
  { id: 'QT-1001', customer: 'خالد عبد الله', date: '2026-06-01', expiry: '2026-06-15', total: 1500.00, status: 'Approved', items: [{ name: 'عازل حراري 3M', price: 1500.00, qty: 1 }] },
  { id: 'QT-1002', customer: 'شركة الوفاق', date: '2026-06-05', expiry: '2026-06-20', total: 4500.00, status: 'Sent', items: [{ name: 'نانو سيراميك كامل', price: 4500.00, qty: 1 }] }
]);

let creditNotesDB = getDB('my_credit_notes', [
  { id: 'CN-2001', customer: 'أحمد حسن', invoiceId: 'INV-26001', date: '2026-06-08', amount: 250.00, status: 'Applied' }
]);

let returnedInvoicesDB = getDB('my_returned_invoices', [
  { id: 'RET-3001', customer: 'أحمد حسن', date: '2026-06-09', amount: 1250.00, status: 'Refunded' }
]);

let recurringInvoicesDB = getDB('my_recurring_invoices', [
  { id: 'REC-4001', customer: 'محمد علي', cycle: 'Monthly', nextDate: '2026-07-01', amount: 800.00, status: 'Active' }
]);

let inventoryVouchersDB = getDB('my_inventory_vouchers', [
  { id: 'VOU-5001', type: 'إدخال مخزني', warehouse: 'مستودع الرياض الرئيسي', supervisor: 'صلاح خالد', itemsCount: 15, date: '2026-06-02', status: 'Approved' },
  { id: 'VOU-5002', type: 'صرف مخزني', warehouse: 'مستودع جدة الفرعي', supervisor: 'أحمد حسن', itemsCount: 3, date: '2026-06-07', status: 'Draft' }
]);

let priceListsDB = getDB('my_price_lists', [
  { name: 'قائمة كبار الشخصيات VIP', target: 'العملاء الدائمين', adjustment: 'خصم 10%', validity: '2026-12-31', status: 'Active' },
  { name: 'قائمة أسعار الصيف', target: 'الجميع', adjustment: 'خصم 15%', validity: '2026-08-31', status: 'Active' }
]);

let warehousesDB = getDB('my_warehouses', [
  { name: 'مستودع الرياض الرئيسي', branch: 'الرياض - حي الياسمين', manager: 'محمد الخالد', capacity: '75%', status: 'Active' },
  { name: 'مستودع جدة الفرعي', branch: 'جدة - حي النعيم', manager: 'سعد العتيبي', capacity: '40%', status: 'Active' }
]);

let inventoryCountingDB = getDB('my_inventory_counting', [
  { id: 'CNT-6001', date: '2026-05-30', warehouse: 'مستودع الرياض الرئيسي', differences: 'لا يوجد فروقات', status: 'Completed' }
]);

let purchaseInvoicesDB = getDB('my_purchase_invoices', [
  { id: 'PO-7001', vendor: 'شركة 3M الموردة', date: '2026-06-02', total: 12000.00, tax: 1800.00, status: 'Paid' },
  { id: 'PO-7002', vendor: 'موردي النانو سيراميك الدولي', date: '2026-06-06', total: 8500.00, tax: 1275.00, status: 'Unpaid' }
]);

let purchaseReturnsDB = getDB('my_purchase_returns', [
  { id: 'PORET-8001', purchaseInvoiceId: 'PO-7001', vendor: 'شركة 3M الموردة', date: '2026-06-04', amount: 1500.00, status: 'Completed' }
]);

let debitNotesDB = getDB('my_debit_notes', [
  { id: 'DN-9001', vendor: 'شركة 3M الموردة', date: '2026-06-05', amount: 500.00, status: 'Approved' }
]);

let vendorsDB = getDB('my_vendors', [
  { name: 'شركة 3M الموردة', manager: 'جون سميث', phone: '+966 50 111 2222', email: 'supplies@3m.com', balance: 1500.00, status: 'Active' },
  { name: 'موردي النانو سيراميك الدولي', manager: 'تشانغ وي', phone: '+86 138 0000 0000', email: 'nano@supplies.cn', balance: 8500.00, status: 'Active' }
]);

let vendorPaymentsDB = getDB('my_vendor_payments', [
  { id: 'VP-9901', vendor: 'شركة 3M الموردة', method: 'تحويل بنكي', date: '2026-06-03', amount: 12000.00, poId: 'PO-7001' }
]);

let expensesDB = getDB('my_expenses', [
  { category: 'رواتب موظفين', payee: 'طاقم العمل', account: 'حساب البنك الأهلي', date: '2026-05-25', amount: 25000.00, receipt: 'مرفق' },
  { category: 'إيجار فرع الرياض', payee: 'العقارية الوطنية', account: 'خزينة الرياض الكاش', date: '2026-06-01', amount: 10000.00, receipt: 'لا يوجد' }
]);

let receiptVouchersDB = getDB('my_receipt_vouchers', [
  { id: 'REC-8801', payee: 'خالد عبد الله', account: 'حساب البنك الأهلي', date: '2026-06-04', amount: 1500.00, note: 'دفعة أولى لعرض السعر QT-1001' }
]);

let financeAccountsDB = getDB('my_finance_accounts', [
  { name: 'حساب البنك الأهلي', type: 'بنك', accountNumber: 'SA8000000100100100100', balance: 145000.00, currency: 'SAR', status: 'Active' },
  { name: 'خزينة الرياض الكاش', type: 'خزينة نقدية', accountNumber: 'CASH-RYD', balance: 12000.00, currency: 'SAR', status: 'Active' }
]);

let journalEntriesDB = getDB('my_journal_entries', [
  { id: 'JE-001', description: 'إثبات مصروف الإيجار الشهري', date: '2026-06-01', debit: 10000.00, credit: 10000.00, difference: 0, supervisor: 'صلاح خالد', rows: [{ account: 'حساب مصروف الإيجار', debit: 10000.00, credit: 0 }, { account: 'خزينة الرياض الكاش', debit: 0, credit: 10000.00 }] }
]);

let chartOfAccountsDB = getDB('my_chart_of_accounts', [
  { code: '1001', name: 'النقدية بالبنوك', type: 'أصول متداولة', parent: 'الأصول', balance: 145000.00, status: 'Active' },
  { code: '1002', name: 'الصندوق / الكاش', type: 'أصول متداولة', parent: 'الأصول', balance: 12000.00, status: 'Active' },
  { code: '3001', name: 'إيرادات مبيعات 3M', type: 'إيرادات', parent: 'حقوق ملكية وإيرادات', balance: 48259.50, status: 'Active' },
  { code: '4001', name: 'مصروف الإيجار', type: 'مصروفات تشغيلية', parent: 'المصروفات', balance: 10000.00, status: 'Active' }
]);

let costCentersDB = getDB('my_cost_centers', [
  { code: 'CC-RYD', name: 'فرع الرياض الرئيسي', supervisor: 'صلاح خالد', budget: 150000.00, expenses: 35000.00, status: 'Active' },
  { code: 'CC-JED', name: 'فرع جدة الفرعي', supervisor: 'سعد العتيبي', budget: 80000.00, expenses: 10000.00, status: 'Active' }
]);

let assetsDB = getDB('my_assets', [
  { name: 'جهاز نانو سيراميك متطور', date: '2026-01-10', cost: 15000.00, method: 'قسط ثابت', rate: '20%', bookValue: 13500.00 }
]);

let employeeRolesDB = getDB('my_employee_roles', [
  { name: 'Super Admin', staffCount: 1, permissions: 'كامل صلاحيات النظام الإدارية والمالية', status: 'Active' },
  { name: 'فني عوازل وتلميع', staffCount: 3, permissions: 'الاطلاع على طلبات العمل وجرد مستودع المواد فقط', status: 'Active' }
]);

// --- Core Helper Variable ---
let currentQuotationItems = [{ name: '', qty: 1, price: 0 }];
let currentJournalEntryRows = [{ account: 'النقدية بالبنوك', debit: 0, credit: 0 }, { account: 'الصندوق / الكاش', debit: 0, credit: 0 }];

// ============================================================
// Page Switching Router Hooks
// ============================================================
window.onPageSwitch = function(targetPage) {
  // Translate labels dynamically
  if (typeof switchLanguage === 'function' && typeof currentLang !== 'undefined') {
    switchLanguage(currentLang);
  }

  // Load appropriate rendering functions
  switch (targetPage) {
    case 'create-invoice-page':
      if (typeof window.resetInvoiceForm === 'function') {
        window.resetInvoiceForm();
      }
      break;
    case 'quotations-page':
      renderQuotationsTable();
      break;
    case 'create-quotation-page':
      initQuotationForm();
      break;
    case 'credit-notes-page':
      renderCreditNotesTable();
      break;
    case 'returned-invoices-page':
      renderReturnedInvoicesTable();
      break;
    case 'recurring-invoices-page':
      renderRecurringInvoicesTable();
      break;
    case 'client-payments-page':
      renderClientPaymentsTable();
      break;
    case 'sales-settings-page':
      loadSalesSettings();
      break;
    case 'inventory-vouchers-page':
      renderInventoryVouchersTable();
      break;
    case 'price-lists-page':
      renderPriceListsTable();
      break;
    case 'warehouses-page':
      renderWarehousesTable();
      break;
    case 'inventory-counting-page':
      renderInventoryCountingTable();
      break;
    case 'inventory-settings-page':
      loadInventorySettings();
      break;
    case 'purchase-invoices-page':
      renderPurchaseInvoicesTable();
      break;
    case 'purchase-returns-page':
      renderPurchaseReturnsTable();
      break;
    case 'debit-notes-page':
      renderDebitNotesTable();
      break;
    case 'vendors-page':
      renderVendorsTable();
      break;
    case 'vendor-payments-page':
      renderVendorPaymentsTable();
      break;
    case 'purchase-settings-page':
      loadPurchaseSettings();
      break;
    case 'expenses-page':
      renderExpensesTable();
      break;
    case 'receipt-vouchers-page':
      renderReceiptVouchersTable();
      break;
    case 'finance-accounts-page':
      renderFinanceAccountsTable();
      break;
    case 'finance-settings-page':
      loadFinanceSettings();
      break;
    case 'journal-entries-page':
      renderJournalEntriesTable();
      break;
    case 'add-entry-page':
      initJournalEntryForm();
      break;
    case 'chart-of-accounts-page':
      renderChartOfAccountsTable();
      break;
    case 'cost-centers-page':
      renderCostCentersTable();
      break;
    case 'assets-page':
      renderAssetsTable();
      break;
    case 'general-accounts-settings-page':
      loadAccountingSettings();
      break;
    case 'employee-roles-page':
      renderEmployeeRolesTable();
      break;
    case 'employees-settings-page':
      loadEmployeesSettings();
      break;
    case 'sales-reports-page':
      renderSalesReportChart();
      break;
    case 'purchase-reports-page':
      renderPurchasesReportChart();
      break;
    case 'general-accounts-reports-page':
      renderGeneralAccountsReports();
      break;
    case 'customer-reports-page':
      renderCustomerReportsTable();
      break;
    case 'inventory-reports-page':
      renderInventoryReportsChart();
      break;
  }
};

// ============================================================
// Module Renderers & CRUD Logic
// ============================================================

// --- 1. Quotations Page ---
function renderQuotationsTable() {
  const tbody = document.getElementById('quotations-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  quotationsDB.forEach(q => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">#${q.id}</span></td>
        <td><span class="customer-name">${q.customer}</span></td>
        <td><span class="order-date">${q.date}</span></td>
        <td><span class="order-date">${q.expiry}</span></td>
        <td><span class="order-total">${q.total.toFixed(2)} SAR</span></td>
        <td><span class="badge ${q.status === 'Approved' ? 'badge-completed' : 'badge-pending'}">${q.status}</span></td>
        <td>
          <button class="btn-secondary" onclick="printQuotation('${q.id}')" style="padding: 0.3rem 0.6rem; font-size:0.8rem;">طباعة</button>
        </td>
      </tr>
    `;
  });
}

function initQuotationForm() {
  currentQuotationItems = [{ name: '', qty: 1, price: 0 }];
  document.getElementById('q-customer-name').value = '';
  document.getElementById('q-customer-phone').value = '';
  document.getElementById('q-customer-email').value = '';
  document.getElementById('q-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('q-expiry-date').value = new Date(Date.now() + 14*24*60*60*1000).toISOString().split('T')[0];
  renderQuotationItems();
}

function renderQuotationItems() {
  const tbody = document.getElementById('q-items-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  currentQuotationItems.forEach((item, index) => {
    let rowTotal = item.qty * item.price;
    tbody.innerHTML += `
      <tr>
        <td>
          <input type="text" value="${item.name}" onchange="updateQItem(${index}, 'name', this.value)" placeholder="اسم الخدمة..." style="width:100%; padding:0.6rem; background:var(--bg-body); border:1px solid var(--border-color); color:var(--text-main); border-radius:var(--radius-sm);">
        </td>
        <td>
          <input type="number" value="${item.qty}" min="1" onchange="updateQItem(${index}, 'qty', parseInt(this.value)||1)" style="width:100%; padding:0.6rem; background:var(--bg-body); border:1px solid var(--border-color); color:var(--text-main); border-radius:var(--radius-sm);">
        </td>
        <td>
          <input type="number" value="${item.price}" min="0" onchange="updateQItem(${index}, 'price', parseFloat(this.value)||0)" style="width:100%; padding:0.6rem; background:var(--bg-body); border:1px solid var(--border-color); color:var(--text-main); border-radius:var(--radius-sm);">
        </td>
        <td style="font-weight: 700; color:var(--primary);">${rowTotal.toFixed(2)} SAR</td>
        <td>
          <button class="btn-secondary" onclick="removeQItem(${index})" style="color:#ef4444; border-color:#ef4444;">حذف</button>
        </td>
      </tr>
    `;
  });
  
  calculateQTotals();
}

window.updateQItem = function(index, field, value) {
  currentQuotationItems[index][field] = value;
  renderQuotationItems();
};

window.removeQItem = function(index) {
  currentQuotationItems.splice(index, 1);
  if (currentQuotationItems.length === 0) {
    currentQuotationItems.push({ name: '', qty: 1, price: 0 });
  }
  renderQuotationItems();
};

function calculateQTotals() {
  let subtotal = currentQuotationItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
  let tax = subtotal * 0.15;
  let grandtotal = subtotal + tax;
  
  document.getElementById('q-subtotal').innerText = `${subtotal.toFixed(2)} SAR`;
  document.getElementById('q-tax').innerText = `${tax.toFixed(2)} SAR`;
  document.getElementById('q-grandtotal').innerText = `${grandtotal.toFixed(2)} SAR`;
}

// Bind quotation form event listeners
document.addEventListener('DOMContentLoaded', () => {
  const addQItemBtn = document.getElementById('q-add-item-btn');
  if (addQItemBtn) {
    addQItemBtn.addEventListener('click', () => {
      currentQuotationItems.push({ name: '', qty: 1, price: 0 });
      renderQuotationItems();
    });
  }
  
  const saveQBtn = document.getElementById('q-save-btn');
  if (saveQBtn) {
    saveQBtn.addEventListener('click', () => {
      const name = document.getElementById('q-customer-name').value.trim();
      const phone = document.getElementById('q-customer-phone').value.trim();
      
      if (!name || !phone) {
        Swal.fire('تنبيه!', 'يرجى إدخال اسم العميل ورقم الجوال لتسجيل عرض السعر.', 'warning');
        return;
      }
      
      let subtotal = currentQuotationItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
      let grandtotal = subtotal * 1.15;
      
      const newQ = {
        id: 'QT-' + Math.floor(1000 + Math.random() * 9000),
        customer: name,
        date: document.getElementById('q-date').value,
        expiry: document.getElementById('q-expiry-date').value,
        total: grandtotal,
        status: 'Sent',
        items: JSON.parse(JSON.stringify(currentQuotationItems))
      };
      
      quotationsDB.push(newQ);
      saveDB('my_quotations', quotationsDB);
      
      Swal.fire('تم الحفظ!', 'تم إصدار وحفظ عرض السعر بنجاح.', 'success').then(() => {
        document.querySelectorAll('.page-section').forEach(p=>p.style.display='none');
        document.getElementById('quotations-page').style.display='block';
        renderQuotationsTable();
      });
    });
  }
  
  // Quotation search autocomplete
  const qSearchInput = document.getElementById('quotations-search-input');
  if (qSearchInput) {
    qSearchInput.addEventListener('input', (e) => {
      const val = e.target.value.toLowerCase();
      const filtered = quotationsDB.filter(q => q.customer.toLowerCase().includes(val) || q.id.toLowerCase().includes(val));
      const tbody = document.getElementById('quotations-table-body');
      if (tbody) {
        tbody.innerHTML = '';
        filtered.forEach(q => {
          tbody.innerHTML += `
            <tr>
              <td><span class="order-id">#${q.id}</span></td>
              <td><span class="customer-name">${q.customer}</span></td>
              <td><span class="order-date">${q.date}</span></td>
              <td><span class="order-date">${q.expiry}</span></td>
              <td><span class="order-total">${q.total.toFixed(2)} SAR</span></td>
              <td><span class="badge ${q.status === 'Approved' ? 'badge-completed' : 'badge-pending'}">${q.status}</span></td>
              <td>
                <button class="btn-secondary" onclick="printQuotation('${q.id}')" style="padding: 0.3rem 0.6rem; font-size:0.8rem;">طباعة</button>
              </td>
            </tr>
          `;
        });
      }
    });
  }
});

window.printQuotation = function(id) {
  const q = quotationsDB.find(item => item.id === id);
  if (!q) return;
  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html dir="rtl">
    <head><title>عرض سعر ${q.id}</title><style>body { font-family: Tahoma, sans-serif; padding: 40px; } table { width:100%; border-collapse:collapse; margin-top:20px; } th, td { border:1px solid #ddd; padding:10px; text-align:right; }</style></head>
    <body>
      <h2>عرض سعر من مركز Copra</h2>
      <p>رقم العرض: ${q.id}</p>
      <p>العميل: ${q.customer}</p>
      <p>التاريخ: ${q.date}</p>
      <p>تاريخ الانتهاء: ${q.expiry}</p>
      <table>
        <thead><tr><th>الخدمة / المادة</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead>
        <tbody>
          ${q.items.map(item => `<tr><td>${item.name}</td><td>${item.qty}</td><td>${item.price} SAR</td><td>${item.qty*item.price} SAR</td></tr>`).join('')}
        </tbody>
      </table>
      <h3>الإجمالي شامل الضريبة: ${q.total.toFixed(2)} SAR</h3>
      <script>window.onload = function() { window.print(); }<\/script>
    </body>
    </html>
  `);
  printWindow.document.close();
};

// --- 2. Credit Notes Page ---
function renderCreditNotesTable() {
  const tbody = document.getElementById('credit-notes-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  creditNotesDB.forEach(cn => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">#${cn.id}</span></td>
        <td><span class="customer-name">${cn.customer}</span></td>
        <td><span class="order-id">#${cn.invoiceId}</span></td>
        <td><span class="order-date">${cn.date}</span></td>
        <td><span class="order-total" style="color:#10b981;">+ ${cn.amount.toFixed(2)} SAR</span></td>
        <td><span class="badge badge-completed">${cn.status}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addCNBtn = document.getElementById('add-credit-note-btn');
  if (addCNBtn) {
    addCNBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'إصدار إشعار دائن جديد',
        html:
          '<input id="cn-cust" class="swal2-input" placeholder="اسم العميل">' +
          '<input id="cn-inv" class="swal2-input" placeholder="رقم الفاتورة الأصلية">' +
          '<input id="cn-amt" class="swal2-input" type="number" placeholder="مبلغ الرصيد الدائن">',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('cn-cust').value.trim(),
            document.getElementById('cn-inv').value.trim(),
            parseFloat(document.getElementById('cn-amt').value) || 0
          ]
        }
      });
      
      if (formValues) {
        const [customer, invoiceId, amount] = formValues;
        if (!customer || !invoiceId || amount <= 0) {
          Swal.fire('خطأ!', 'يرجى إدخال جميع الحقول بشكل صحيح.', 'error');
          return;
        }
        
        const newCN = {
          id: 'CN-' + Math.floor(2000 + Math.random() * 9000),
          customer,
          invoiceId,
          date: new Date().toISOString().split('T')[0],
          amount,
          status: 'Applied'
        };
        
        creditNotesDB.push(newCN);
        saveDB('my_credit_notes', creditNotesDB);
        renderCreditNotesTable();
        Swal.fire('مكتمل!', 'تم إصدار الإشعار الدائن وتسجيل الرصيد بنجاح.', 'success');
      }
    });
  }
});

// --- 3. Returned Invoices Page ---
function renderReturnedInvoicesTable() {
  const tbody = document.getElementById('returned-invoices-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  returnedInvoicesDB.forEach(ri => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">#${ri.id}</span></td>
        <td><span class="customer-name">${ri.customer}</span></td>
        <td><span class="order-date">${ri.date}</span></td>
        <td><span class="order-total" style="color:#ef4444;">${ri.amount.toFixed(2)} SAR</span></td>
        <td><span class="badge badge-cancelled">${ri.status}</span></td>
      </tr>
    `;
  });
}

// --- 4. Recurring Invoices Page ---
function renderRecurringInvoicesTable() {
  const tbody = document.getElementById('recurring-invoices-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  recurringInvoicesDB.forEach(rec => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">#${rec.id}</span></td>
        <td><span class="customer-name">${rec.customer}</span></td>
        <td><span>${rec.cycle}</span></td>
        <td><span class="order-date">${rec.nextDate}</span></td>
        <td><span class="order-total">${rec.amount.toFixed(2)} SAR</span></td>
        <td><span class="badge badge-completed">${rec.status}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addRecBtn = document.getElementById('add-recurring-btn');
  if (addRecBtn) {
    addRecBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'إضافة فاتورة دورية مجدولة',
        html:
          '<input id="rec-cust" class="swal2-input" placeholder="اسم العميل">' +
          '<select id="rec-cycle" class="swal2-input"><option value="Weekly">أسبوعي</option><option value="Monthly" selected>شهري</option><option value="Yearly">سنوي</option></select>' +
          '<input id="rec-amt" class="swal2-input" type="number" placeholder="مبلغ الفاتورة الدورية">',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('rec-cust').value.trim(),
            document.getElementById('rec-cycle').value,
            parseFloat(document.getElementById('rec-amt').value) || 0
          ]
        }
      });
      
      if (formValues) {
        const [customer, cycle, amount] = formValues;
        if (!customer || amount <= 0) {
          Swal.fire('خطأ!', 'يرجى ملء الحقول بشكل صحيح.', 'error');
          return;
        }
        
        const newRec = {
          id: 'REC-' + Math.floor(4000 + Math.random() * 9000),
          customer,
          cycle,
          nextDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
          amount,
          status: 'Active'
        };
        
        recurringInvoicesDB.push(newRec);
        saveDB('my_recurring_invoices', recurringInvoicesDB);
        renderRecurringInvoicesTable();
        Swal.fire('تمت الجدولة!', 'تمت جدولة الفاتورة الدورية بنجاح.', 'success');
      }
    });
  }
});

// --- 5. Client Payments Page ---
async function renderClientPaymentsTable() {
  const tbody = document.getElementById('client-payments-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  // Render invoices with paid status as client payments history
  const invoices = await DbService.getInvoices();
  const paidInvoices = invoices.filter(inv => inv.status === 'Paid');
  
  if (paidInvoices.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem; color: var(--text-muted);">لا توجد عمليات دفع مسجلة حتى الآن</td></tr>`;
    return;
  }
  
  paidInvoices.forEach((inv, index) => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">#TX-${10000 + index}</span></td>
        <td><span class="customer-name">${inv.customerName}</span></td>
        <td><span>شبكة / مدى</span></td>
        <td><span class="order-date">${inv.date}</span></td>
        <td><span class="order-total" style="color:#10b981;">${inv.total.toFixed(2)} SAR</span></td>
        <td><span class="order-id">#${inv.id}</span></td>
      </tr>
    `;
  });
}

// --- 6. Sales Settings Page ---
function loadSalesSettings() {
  const prefix = localStorage.getItem('setting_inv_prefix') || 'INV-';
  const tax = localStorage.getItem('setting_tax_rate') || '15';
  const currency = localStorage.getItem('setting_sales_currency') || 'SAR';
  const maxDisc = localStorage.getItem('setting_max_discount') || '50';
  const terms = localStorage.getItem('setting_invoice_terms') || 'شكراً لتعاملكم معنا.';
  
  document.getElementById('setting-inv-prefix').value = prefix;
  document.getElementById('setting-tax-rate').value = tax;
  document.getElementById('setting-sales-currency').value = currency;
  document.getElementById('setting-max-discount').value = maxDisc;
  document.getElementById('setting-invoice-terms').value = terms;
}

document.addEventListener('DOMContentLoaded', () => {
  const saveBtn = document.getElementById('save-sales-settings-btn');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      localStorage.setItem('setting_inv_prefix', document.getElementById('setting-inv-prefix').value);
      localStorage.setItem('setting_tax_rate', document.getElementById('setting-tax-rate').value);
      localStorage.setItem('setting_sales_currency', document.getElementById('setting-sales-currency').value);
      localStorage.setItem('setting_max_discount', document.getElementById('setting-max-discount').value);
      localStorage.setItem('setting_invoice_terms', document.getElementById('setting-invoice-terms').value);
      
      Swal.fire('تم الحفظ!', 'تم تعديل وحفظ إعدادات المبيعات الضريبية.', 'success');
    });
  }
});


// --- 7. Inventory Vouchers Page ---
function renderInventoryVouchersTable() {
  const tbody = document.getElementById('inventory-vouchers-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  inventoryVouchersDB.forEach(v => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">#${v.id}</span></td>
        <td><span>${v.type}</span></td>
        <td><span>${v.warehouse}</span></td>
        <td><span class="customer-name">${v.supervisor}</span></td>
        <td><span>${v.itemsCount} مواد</span></td>
        <td><span class="order-date">${v.date}</span></td>
        <td><span class="badge ${v.status === 'Approved' ? 'badge-completed' : 'badge-pending'}">${v.status}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addVouBtn = document.getElementById('add-voucher-btn');
  if (addVouBtn) {
    addVouBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'إضافة إذن مخزني جديد',
        html:
          '<select id="v-type" class="swal2-input"><option value="إدخال مخزني">إدخال توريد مواد</option><option value="صرف مخزني">صرف مواد للعمل</option></select>' +
          '<input id="v-warehouse" class="swal2-input" placeholder="اسم المستودع (e.g. مستودع الرياض)">' +
          '<input id="v-qty" class="swal2-input" type="number" placeholder="عدد القطع الإجمالي">',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('v-type').value,
            document.getElementById('v-warehouse').value.trim(),
            parseInt(document.getElementById('v-qty').value) || 0
          ]
        }
      });
      
      if (formValues) {
        const [type, warehouse, itemsCount] = formValues;
        if (!warehouse || itemsCount <= 0) {
          Swal.fire('خطأ!', 'يرجى تعبئة الحقول بشكل صحيح.', 'error');
          return;
        }
        
        const newVou = {
          id: 'VOU-' + Math.floor(5000 + Math.random() * 9000),
          type,
          warehouse,
          supervisor: (JSON.parse(localStorage.getItem('currentUser')) || { name: 'صلاح خالد' }).name,
          itemsCount,
          date: new Date().toISOString().split('T')[0],
          status: 'Approved'
        };
        
        inventoryVouchersDB.push(newVou);
        saveDB('my_inventory_vouchers', inventoryVouchersDB);
        renderInventoryVouchersTable();
        Swal.fire('نجاح!', 'تم حفظ وترحيل الإذن المخزني للمخازن.', 'success');
      }
    });
  }
});

// --- 8. Price Lists Page ---
function renderPriceListsTable() {
  const tbody = document.getElementById('price-lists-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  priceListsDB.forEach(pl => {
    tbody.innerHTML += `
      <tr>
        <td><span class="customer-name">${pl.name}</span></td>
        <td><span>${pl.target}</span></td>
        <td><span class="order-total" style="color:#10b981;">${pl.adjustment}</span></td>
        <td><span class="order-date">${pl.validity}</span></td>
        <td><span class="badge badge-completed">${pl.status}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addListBtn = document.getElementById('add-price-list-btn');
  if (addListBtn) {
    addListBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'إنشاء قائمة أسعار جديدة',
        html:
          '<input id="pl-name" class="swal2-input" placeholder="اسم قائمة الأسعار (مثال: خصم الشتاء)">' +
          '<input id="pl-target" class="swal2-input" placeholder="الفئة المستهدفة">' +
          '<input id="pl-adjust" class="swal2-input" placeholder="نسبة الخصم/الزيادة (مثال: خصم 10%)">',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('pl-name').value.trim(),
            document.getElementById('pl-target').value.trim(),
            document.getElementById('pl-adjust').value.trim()
          ]
        }
      });
      
      if (formValues) {
        const [name, target, adjustment] = formValues;
        if (!name || !target || !adjustment) {
          Swal.fire('خطأ!', 'يرجى تعبئة الحقول كاملة.', 'error');
          return;
        }
        
        const newPL = {
          name,
          target,
          adjustment,
          validity: new Date(Date.now() + 60*24*60*60*1000).toISOString().split('T')[0],
          status: 'Active'
        };
        
        priceListsDB.push(newPL);
        saveDB('my_price_lists', priceListsDB);
        renderPriceListsTable();
        Swal.fire('تم الحفظ!', 'تم إصدار قائمة الأسعار وتفعيل التسعير التلقائي.', 'success');
      }
    });
  }
});

// --- 9. Warehouses Page ---
function renderWarehousesTable() {
  const tbody = document.getElementById('warehouses-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  warehousesDB.forEach(w => {
    tbody.innerHTML += `
      <tr>
        <td><span class="customer-name">${w.name}</span></td>
        <td><span>${w.branch}</span></td>
        <td><span>${w.manager}</span></td>
        <td><span>${w.capacity}</span></td>
        <td><span class="badge badge-completed">${w.status}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addWhBtn = document.getElementById('add-warehouse-btn');
  if (addWhBtn) {
    addWhBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'إضافة مستودع جديد',
        html:
          '<input id="w-name" class="swal2-input" placeholder="اسم المستودع">' +
          '<input id="w-branch" class="swal2-input" placeholder="الفرع / المدينة">' +
          '<input id="w-manager" class="swal2-input" placeholder="أمين المخزن المسؤول">',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('w-name').value.trim(),
            document.getElementById('w-branch').value.trim(),
            document.getElementById('w-manager').value.trim()
          ]
        }
      });
      
      if (formValues) {
        const [name, branch, manager] = formValues;
        if (!name || !branch || !manager) {
          Swal.fire('تنبيه!', 'يرجى تعبئة الحقول.', 'warning');
          return;
        }
        
        const newW = {
          name,
          branch,
          manager,
          capacity: '0%',
          status: 'Active'
        };
        
        warehousesDB.push(newW);
        saveDB('my_warehouses', warehousesDB);
        renderWarehousesTable();
        Swal.fire('تم التسجيل!', 'تم إنشاء المستودع الجديد وربطه بالنظام.', 'success');
      }
    });
  }
});

// --- 10. Inventory Counting Page ---
function renderInventoryCountingTable() {
  const tbody = document.getElementById('inventory-counting-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  inventoryCountingDB.forEach(ic => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">#${ic.id}</span></td>
        <td><span class="order-date">${ic.date}</span></td>
        <td><span>${ic.warehouse}</span></td>
        <td><span>${ic.differences}</span></td>
        <td><span class="badge badge-completed">${ic.status}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const startCountingBtn = document.getElementById('start-counting-btn');
  if (startCountingBtn) {
    startCountingBtn.addEventListener('click', async () => {
      const { value: warehouse } = await Swal.fire({
        title: 'بدء جرد مخزني',
        input: 'text',
        inputLabel: 'اختر المستودع للبدء بعملية الجرد',
        inputPlaceholder: 'اسم المستودع...',
        inputValidator: (value) => {
          if (!value) {
            return 'يجب كتابة اسم المستودع!'
          }
        }
      });
      
      if (warehouse) {
        const newCount = {
          id: 'CNT-' + Math.floor(6000 + Math.random() * 9000),
          date: new Date().toISOString().split('T')[0],
          warehouse,
          differences: 'تم الجرد بنسبة تطابق 100%',
          status: 'Completed'
        };
        
        inventoryCountingDB.push(newCount);
        saveDB('my_inventory_counting', inventoryCountingDB);
        renderInventoryCountingTable();
        Swal.fire('اكتمل الجرد!', 'تم جرد المواد ومطابقة الكميات بنجاح.', 'success');
      }
    });
  }
});

// --- 11. Inventory Settings ---
function loadInventorySettings() {
  const minStock = localStorage.getItem('setting_min_stock') || '10';
  const expiry = localStorage.getItem('setting_expiry_tracking') || 'disabled';
  const valuation = localStorage.getItem('setting_inventory_valuation') || 'fifo';
  
  document.getElementById('setting-min-stock').value = minStock;
  document.getElementById('setting-expiry-tracking').value = expiry;
  document.getElementById('setting-inventory-valuation').value = valuation;
}

document.addEventListener('DOMContentLoaded', () => {
  const saveInvBtn = document.getElementById('save-inv-settings-btn');
  if (saveInvBtn) {
    saveInvBtn.addEventListener('click', () => {
      localStorage.setItem('setting_min_stock', document.getElementById('setting-min-stock').value);
      localStorage.setItem('setting_expiry_tracking', document.getElementById('setting-expiry-tracking').value);
      localStorage.setItem('setting_inventory_valuation', document.getElementById('setting-inventory-valuation').value);
      Swal.fire('تم الحفظ!', 'تم تحديث إعدادات المخازن والمنتجات.', 'success');
    });
  }
});


// --- 12. Purchase Invoices Page ---
function renderPurchaseInvoicesTable() {
  const tbody = document.getElementById('purchase-invoices-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  purchaseInvoicesDB.forEach(po => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">#${po.id}</span></td>
        <td><span class="customer-name">${po.vendor}</span></td>
        <td><span class="order-date">${po.date}</span></td>
        <td><span class="order-total">${po.total.toFixed(2)} SAR</span></td>
        <td><span>${po.tax.toFixed(2)} SAR</span></td>
        <td><span class="badge ${po.status === 'Paid' ? 'badge-completed' : 'badge-pending'}">${po.status === 'Paid' ? 'مدفوعة' : 'بانتظار السداد'}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addPOBtn = document.getElementById('add-purchase-invoice-btn');
  if (addPOBtn) {
    addPOBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'تسجيل فاتورة شراء مواد جديدة',
        html:
          '<input id="po-vendor" class="swal2-input" placeholder="اسم المورد">' +
          '<input id="po-total" class="swal2-input" type="number" placeholder="المبلغ الإجمالي (قبل الضريبة)">' +
          '<select id="po-status" class="swal2-input"><option value="Unpaid">بانتظار السداد</option><option value="Paid">مدفوعة كاش</option></select>',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('po-vendor').value.trim(),
            parseFloat(document.getElementById('po-total').value) || 0,
            document.getElementById('po-status').value
          ]
        }
      });
      
      if (formValues) {
        const [vendor, subtotal, status] = formValues;
        if (!vendor || subtotal <= 0) {
          Swal.fire('خطأ!', 'يرجى إدخال البيانات كاملة.', 'error');
          return;
        }
        
        const tax = subtotal * 0.15;
        const total = subtotal + tax;
        
        const newPO = {
          id: 'PO-' + Math.floor(7000 + Math.random() * 9000),
          vendor,
          date: new Date().toISOString().split('T')[0],
          total,
          tax,
          status
        };
        
        purchaseInvoicesDB.push(newPO);
        saveDB('my_purchase_invoices', purchaseInvoicesDB);
        renderPurchaseInvoicesTable();
        Swal.fire('تم التسجيل!', 'تم حفظ فاتورة المشتريات وتوريد المواد للمستودع الافتراضي.', 'success');
      }
    });
  }
});

// --- 13. Purchase Returns Page ---
function renderPurchaseReturnsTable() {
  const tbody = document.getElementById('purchase-returns-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  purchaseReturnsDB.forEach(pr => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">#${pr.id}</span></td>
        <td><span class="order-id">#${pr.purchaseInvoiceId}</span></td>
        <td><span class="customer-name">${pr.vendor}</span></td>
        <td><span class="order-date">${pr.date}</span></td>
        <td><span class="order-total" style="color:#ef4444;">${pr.amount.toFixed(2)} SAR</span></td>
        <td><span class="badge badge-completed">${pr.status}</span></td>
      </tr>
    `;
  });
}

// --- 14. Debit Notes Page ---
function renderDebitNotesTable() {
  const tbody = document.getElementById('debit-notes-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  debitNotesDB.forEach(dn => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">#${dn.id}</span></td>
        <td><span class="customer-name">${dn.vendor}</span></td>
        <td><span class="order-date">${dn.date}</span></td>
        <td><span class="order-total" style="color:#ef4444;">${dn.amount.toFixed(2)} SAR</span></td>
        <td><span class="badge badge-completed">${dn.status}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addDNBtn = document.getElementById('add-debit-note-btn');
  if (addDNBtn) {
    addDNBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'إصدار إشعار مدين للمورد',
        html:
          '<input id="dn-vend" class="swal2-input" placeholder="اسم المورد">' +
          '<input id="dn-amt" class="swal2-input" type="number" placeholder="قيمة الإشعار المدين">',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('dn-vend').value.trim(),
            parseFloat(document.getElementById('dn-amt').value) || 0
          ]
        }
      });
      
      if (formValues) {
        const [vendor, amount] = formValues;
        if (!vendor || amount <= 0) {
          Swal.fire('خطأ!', 'يرجى إدخال بيانات صحيحة.', 'error');
          return;
        }
        
        const newDN = {
          id: 'DN-' + Math.floor(9000 + Math.random() * 900),
          vendor,
          date: new Date().toISOString().split('T')[0],
          amount,
          status: 'Approved'
        };
        
        debitNotesDB.push(newDN);
        saveDB('my_debit_notes', debitNotesDB);
        renderDebitNotesTable();
        Swal.fire('مكتمل!', 'تم حفظ الإشعار المدين وقيد الرصيد لصالحنا عند المورد.', 'success');
      }
    });
  }
});

// --- 15. Vendors Page ---
function renderVendorsTable() {
  const tbody = document.getElementById('vendors-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  vendorsDB.forEach(v => {
    tbody.innerHTML += `
      <tr>
        <td><span class="customer-name">${v.name}</span></td>
        <td><span>${v.manager}</span></td>
        <td><span class="order-date">${v.phone}</span></td>
        <td><span>${v.email}</span></td>
        <td><span class="order-total" style="color:#ef4444;">${v.balance.toFixed(2)} SAR</span></td>
        <td><span class="badge badge-completed">${v.status}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addVendBtn = document.getElementById('add-vendor-btn');
  if (addVendBtn) {
    addVendBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'إضافة مورد جديد لقاعدة البيانات',
        html:
          '<input id="v-name" class="swal2-input" placeholder="اسم الشركة الموردة">' +
          '<input id="v-mgr" class="swal2-input" placeholder="اسم ممثل الشركة / المسؤول">' +
          '<input id="v-phone" class="swal2-input" placeholder="رقم الهاتف">' +
          '<input id="v-email" class="swal2-input" type="email" placeholder="البريد الإلكتروني">',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('v-name').value.trim(),
            document.getElementById('v-mgr').value.trim(),
            document.getElementById('v-phone').value.trim(),
            document.getElementById('v-email').value.trim()
          ]
        }
      });
      
      if (formValues) {
        const [name, manager, phone, email] = formValues;
        if (!name || !manager) {
          Swal.fire('تنبيه!', 'اسم المورد والمسؤول ضروريين للحفظ.', 'warning');
          return;
        }
        
        const newV = {
          name,
          manager,
          phone,
          email,
          balance: 0.00,
          status: 'Active'
        };
        
        vendorsDB.push(newV);
        saveDB('my_vendors', vendorsDB);
        renderVendorsTable();
        Swal.fire('تم التسجيل!', 'تم إدراج المورد الجديد بنجاح.', 'success');
      }
    });
  }
});

// --- 16. Vendor Payments Page ---
function renderVendorPaymentsTable() {
  const tbody = document.getElementById('vendor-payments-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  vendorPaymentsDB.forEach(vp => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">#${vp.id}</span></td>
        <td><span class="customer-name">${vp.vendor}</span></td>
        <td><span>${vp.method}</span></td>
        <td><span class="order-date">${vp.date}</span></td>
        <td><span class="order-total" style="color:#10b981;">${vp.amount.toFixed(2)} SAR</span></td>
        <td><span class="order-id">#${vp.poId}</span></td>
      </tr>
    `;
  });
}

// --- 17. Purchase Settings ---
function loadPurchaseSettings() {
  const prefix = localStorage.getItem('setting_purchase_prefix') || 'PO-';
  const dueDays = localStorage.getItem('setting_purchase_due_days') || '30';
  
  document.getElementById('setting-purchase-prefix').value = prefix;
  document.getElementById('setting-purchase-due-days').value = dueDays;
}

document.addEventListener('DOMContentLoaded', () => {
  const savePOBtn = document.getElementById('save-purchase-settings-btn');
  if (savePOBtn) {
    savePOBtn.addEventListener('click', () => {
      localStorage.setItem('setting_purchase_prefix', document.getElementById('setting-purchase-prefix').value);
      localStorage.setItem('setting_purchase_due_days', document.getElementById('setting-purchase-due-days').value);
      Swal.fire('تم الحفظ!', 'تم تعديل إعدادات التوريد والمشتريات.', 'success');
    });
  }
});


// --- 18. Expenses Page ---
function renderExpensesTable() {
  const tbody = document.getElementById('expenses-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  expensesDB.forEach(exp => {
    tbody.innerHTML += `
      <tr>
        <td><span class="customer-name">${exp.category}</span></td>
        <td><span>${exp.payee}</span></td>
        <td><span>${exp.account}</span></td>
        <td><span class="order-date">${exp.date}</span></td>
        <td><span class="order-total" style="color:#ef4444;">${exp.amount.toFixed(2)} SAR</span></td>
        <td><span class="badge badge-completed">${exp.receipt}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addExpBtn = document.getElementById('add-expense-btn');
  if (addExpBtn) {
    addExpBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'تسجيل قيد مصروف مالي',
        html:
          '<input id="exp-cat" class="swal2-input" placeholder="بند المصروف (رواتب/إيجار/كهرباء)">' +
          '<input id="exp-pay" class="swal2-input" placeholder="الجهة المستفيدة">' +
          '<select id="exp-acc" class="swal2-input"><option value="حساب البنك الأهلي">حساب البنك الأهلي</option><option value="خزينة الرياض الكاش">خزينة الرياض الكاش</option></select>' +
          '<input id="exp-amt" class="swal2-input" type="number" placeholder="المبلغ المصروف">',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('exp-cat').value.trim(),
            document.getElementById('exp-pay').value.trim(),
            document.getElementById('exp-acc').value,
            parseFloat(document.getElementById('exp-amt').value) || 0
          ]
        }
      });
      
      if (formValues) {
        const [category, payee, account, amount] = formValues;
        if (!category || amount <= 0) {
          Swal.fire('خطأ!', 'يرجى إدخال البيانات بشكل صحيح.', 'error');
          return;
        }
        
        const newExp = {
          category,
          payee,
          account,
          date: new Date().toISOString().split('T')[0],
          amount,
          receipt: 'مرفق تلقائي'
        };
        
        expensesDB.push(newExp);
        saveDB('my_expenses', expensesDB);
        renderExpensesTable();
        Swal.fire('نجاح!', 'تم قيد وتسجيل المصروف من الخزينة بنجاح.', 'success');
      }
    });
  }
});

// --- 19. Receipt Vouchers Page ---
function renderReceiptVouchersTable() {
  const tbody = document.getElementById('receipt-vouchers-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  receiptVouchersDB.forEach(v => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">#${v.id}</span></td>
        <td><span class="customer-name">${v.payee}</span></td>
        <td><span>${v.account}</span></td>
        <td><span class="order-date">${v.date}</span></td>
        <td><span class="order-total" style="color:#10b981;">${v.amount.toFixed(2)} SAR</span></td>
        <td><span style="font-size:0.85rem; color:var(--text-muted);">${v.note}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addRecVouBtn = document.getElementById('add-receipt-voucher-btn');
  if (addRecVouBtn) {
    addRecVouBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'إنشاء سند قبض مالي جديد',
        html:
          '<input id="rv-payee" class="swal2-input" placeholder="المستلم منه">' +
          '<select id="rv-acc" class="swal2-input"><option value="حساب البنك الأهلي">حساب البنك الأهلي</option><option value="خزينة الرياض الكاش">خزينة الرياض الكاش</option></select>' +
          '<input id="rv-amt" class="swal2-input" type="number" placeholder="المبلغ">' +
          '<input id="rv-note" class="swal2-input" placeholder="البيان / تفصيل السند">',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('rv-payee').value.trim(),
            document.getElementById('rv-acc').value,
            parseFloat(document.getElementById('rv-amt').value) || 0,
            document.getElementById('rv-note').value.trim()
          ]
        }
      });
      
      if (formValues) {
        const [payee, account, amount, note] = formValues;
        if (!payee || amount <= 0) {
          Swal.fire('خطأ!', 'يرجى كتابة اسم المستلم منه وقيمة السند.', 'error');
          return;
        }
        
        const newRV = {
          id: 'REC-' + Math.floor(8800 + Math.random() * 900),
          payee,
          account,
          date: new Date().toISOString().split('T')[0],
          amount,
          note
        };
        
        receiptVouchersDB.push(newRV);
        saveDB('my_receipt_vouchers', receiptVouchersDB);
        renderReceiptVouchersTable();
        Swal.fire('مقبول!', 'تم إصدار سند القبض وإيداع المبلغ في الحساب.', 'success');
      }
    });
  }
});

// --- 20. Safes & Accounts Page ---
function renderFinanceAccountsTable() {
  const tbody = document.getElementById('finance-accounts-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  financeAccountsDB.forEach(a => {
    tbody.innerHTML += `
      <tr>
        <td><span class="customer-name">${a.name}</span></td>
        <td><span>${a.type}</span></td>
        <td><span class="order-id" style="direction:ltr; display:inline-block;">${a.accountNumber}</span></td>
        <td><span class="order-total" style="color:#10b981;">${a.balance.toLocaleString('en-US')} SAR</span></td>
        <td><span>${a.currency}</span></td>
        <td><span class="badge badge-completed">${a.status}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addAccBtn = document.getElementById('add-account-btn');
  if (addAccBtn) {
    addAccBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'ربط حساب بنكي أو خزينة جديدة',
        html:
          '<input id="a-name" class="swal2-input" placeholder="اسم الحساب">' +
          '<select id="a-type" class="swal2-input"><option value="بنك">بنك / حساب جاري</option><option value="خزينة نقدية">خزينة نقدية كاش</option></select>' +
          '<input id="a-num" class="swal2-input" placeholder="رقم الحساب / الآيبان">' +
          '<input id="a-bal" class="swal2-input" type="number" placeholder="الرصيد الافتتاحي">',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('a-name').value.trim(),
            document.getElementById('a-type').value,
            document.getElementById('a-num').value.trim(),
            parseFloat(document.getElementById('a-bal').value) || 0
          ]
        }
      });
      
      if (formValues) {
        const [name, type, accountNumber, balance] = formValues;
        if (!name || !accountNumber) {
          Swal.fire('خطأ!', 'يرجى كتابة الحقول الضرورية.', 'error');
          return;
        }
        
        const newAcc = {
          name,
          type,
          accountNumber,
          balance,
          currency: 'SAR',
          status: 'Active'
        };
        
        financeAccountsDB.push(newAcc);
        saveDB('my_finance_accounts', financeAccountsDB);
        renderFinanceAccountsTable();
        Swal.fire('تم الربط!', 'تم تسجيل الحساب بنجاح وتهيئته للنظام المالي.', 'success');
      }
    });
  }
});

// --- 21. Finance Settings ---
function loadFinanceSettings() {
  const fiscal = localStorage.getItem('setting_fiscal_year_start') || '1';
  const close = localStorage.getItem('setting_daily_close') || 'disabled';
  
  document.getElementById('setting-fiscal-year-start').value = fiscal;
  document.getElementById('setting-daily-close').value = close;
}

document.addEventListener('DOMContentLoaded', () => {
  const saveFinBtn = document.getElementById('save-finance-settings-btn');
  if (saveFinBtn) {
    saveFinBtn.addEventListener('click', () => {
      localStorage.setItem('setting_fiscal_year_start', document.getElementById('setting-fiscal-year-start').value);
      localStorage.setItem('setting_daily_close', document.getElementById('setting-daily-close').value);
      Swal.fire('تم الحفظ!', 'تم تعديل إعدادات الرقابة المالية بنجاح.', 'success');
    });
  }
});


// --- 22. Journal Entries Page ---
function renderJournalEntriesTable() {
  const tbody = document.getElementById('journal-entries-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  journalEntriesDB.forEach(je => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">#${je.id}</span></td>
        <td><span class="customer-name">${je.description}</span></td>
        <td><span class="order-date">${je.date}</span></td>
        <td><span style="color:#10b981; font-weight:700;">${je.debit.toFixed(2)} SAR</span></td>
        <td><span style="color:#8b5cf6; font-weight:700;">${je.credit.toFixed(2)} SAR</span></td>
        <td><span>${je.difference.toFixed(2)} SAR</span></td>
        <td><span class="customer-name">${je.supervisor}</span></td>
      </tr>
    `;
  });
}

function initJournalEntryForm() {
  currentJournalEntryRows = [
    { account: 'النقدية بالبنوك', debit: 0, credit: 0 },
    { account: 'الصندوق / الكاش', debit: 0, credit: 0 }
  ];
  document.getElementById('je-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('je-description').value = '';
  renderJournalEntryRows();
}

function renderJournalEntryRows() {
  const tbody = document.getElementById('je-rows-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  const accounts = chartOfAccountsDB.map(acc => acc.name);
  
  currentJournalEntryRows.forEach((row, index) => {
    tbody.innerHTML += `
      <tr>
        <td>
          <select onchange="updateJeRow(${index}, 'account', this.value)" style="width:100%; padding:0.6rem; background:var(--bg-body); border:1px solid var(--border-color); color:var(--text-main); border-radius:var(--radius-sm);">
            ${accounts.map(acc => `<option value="${acc}" ${row.account === acc ? 'selected' : ''}>${acc}</option>`).join('')}
          </select>
        </td>
        <td>
          <input type="number" value="${row.debit}" onchange="updateJeRow(${index}, 'debit', parseFloat(this.value)||0)" style="width:100%; padding:0.6rem; background:var(--bg-body); border:1px solid var(--border-color); color:var(--text-main); border-radius:var(--radius-sm);">
        </td>
        <td>
          <input type="number" value="${row.credit}" onchange="updateJeRow(${index}, 'credit', parseFloat(this.value)||0)" style="width:100%; padding:0.6rem; background:var(--bg-body); border:1px solid var(--border-color); color:var(--text-main); border-radius:var(--radius-sm);">
        </td>
        <td>
          <button class="btn-secondary" onclick="removeJeRow(${index})" style="color:#ef4444; border-color:#ef4444; padding:0.4rem;">حذف</button>
        </td>
      </tr>
    `;
  });
  
  calculateJeTotals();
}

window.updateJeRow = function(index, field, value) {
  currentJournalEntryRows[index][field] = value;
  
  // Clean double entry system validation rule (normally debit/credit cannot both be positive on the same line)
  if (field === 'debit' && value > 0) {
    currentJournalEntryRows[index].credit = 0;
  } else if (field === 'credit' && value > 0) {
    currentJournalEntryRows[index].debit = 0;
  }
  
  renderJournalEntryRows();
};

window.removeJeRow = function(index) {
  currentJournalEntryRows.splice(index, 1);
  if (currentJournalEntryRows.length < 2) {
    currentJournalEntryRows.push({ account: 'الصندوق / الكاش', debit: 0, credit: 0 });
  }
  renderJournalEntryRows();
};

function calculateJeTotals() {
  let totalDebit = currentJournalEntryRows.reduce((sum, row) => sum + row.debit, 0);
  let totalCredit = currentJournalEntryRows.reduce((sum, row) => sum + row.credit, 0);
  
  document.getElementById('je-total-debit').innerText = totalDebit.toFixed(2);
  document.getElementById('je-total-credit').innerText = totalCredit.toFixed(2);
}

document.addEventListener('DOMContentLoaded', () => {
  const addJeRowBtn = document.getElementById('je-add-row-btn');
  if (addJeRowBtn) {
    addJeRowBtn.addEventListener('click', () => {
      currentJournalEntryRows.push({ account: 'الصندوق / الكاش', debit: 0, credit: 0 });
      renderJournalEntryRows();
    });
  }
  
  const saveJeBtn = document.getElementById('je-save-btn');
  if (saveJeBtn) {
    saveJeBtn.addEventListener('click', () => {
      const desc = document.getElementById('je-description').value.trim();
      const date = document.getElementById('je-date').value;
      
      let totalDebit = currentJournalEntryRows.reduce((sum, row) => sum + row.debit, 0);
      let totalCredit = currentJournalEntryRows.reduce((sum, row) => sum + row.credit, 0);
      
      if (!desc) {
        Swal.fire('خطأ!', 'يرجى كتابة وصف القيد / البيان المالي للترحيل.', 'error');
        return;
      }
      
      if (totalDebit <= 0 || totalCredit <= 0) {
        Swal.fire('خطأ!', 'لا يمكن ترحيل قيد فارغ أو خالي من الحركات المالية.', 'error');
        return;
      }
      
      if (Math.abs(totalDebit - totalCredit) > 0.01) {
        Swal.fire({
          icon: 'warning',
          title: 'القيد غير متوازن!',
          text: `يجب أن يتساوي إجمالي المدين مع إجمالي الدائن. الفارق الحالي هو ${(totalDebit - totalCredit).toFixed(2)} SAR`,
          confirmButtonText: 'تعديل السطور',
          confirmButtonColor: '#2563eb'
        });
        return;
      }
      
      const newJE = {
        id: 'JE-' + Math.floor(100 + Math.random() * 900),
        description: desc,
        date,
        debit: totalDebit,
        credit: totalCredit,
        difference: 0,
        supervisor: (JSON.parse(localStorage.getItem('currentUser')) || { name: 'صلاح خالد' }).name,
        rows: JSON.parse(JSON.stringify(currentJournalEntryRows))
      };
      
      journalEntriesDB.push(newJE);
      saveDB('my_journal_entries', journalEntriesDB);
      
      Swal.fire('تم الترحيل!', 'تم ترحيل قيد اليومية بنجاح إلى دفتر الأستاذ والميزانية.', 'success').then(() => {
        document.querySelectorAll('.page-section').forEach(p=>p.style.display='none');
        document.getElementById('journal-entries-page').style.display='block';
        renderJournalEntriesTable();
      });
    });
  }
});

// --- 23. Chart of Accounts Page ---
function renderChartOfAccountsTable() {
  const tbody = document.getElementById('chart-of-accounts-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  chartOfAccountsDB.forEach(coa => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">${coa.code}</span></td>
        <td><span class="customer-name">${coa.name}</span></td>
        <td><span>${coa.type}</span></td>
        <td><span>${coa.parent}</span></td>
        <td><span class="order-total">${coa.balance.toFixed(2)} SAR</span></td>
        <td><span class="badge badge-completed">${coa.status}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addChartBtn = document.getElementById('add-chart-account-btn');
  if (addChartBtn) {
    addChartBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'إضافة حساب مالي جديد لدليل الحسابات',
        html:
          '<input id="coa-code" class="swal2-input" placeholder="رمز الحساب (e.g. 1003)">' +
          '<input id="coa-name" class="swal2-input" placeholder="اسم الحساب">' +
          '<select id="coa-type" class="swal2-input"><option value="أصول متداولة">أصول متداولة</option><option value="خصوم">خصوم والتزامات</option><option value="مصاريف تشغيلية">مصاريف تشغيلية</option><option value="إيرادات">إيرادات مبيعات</option></select>' +
          '<select id="coa-parent" class="swal2-input"><option value="الأصول">الأصول</option><option value="الالتزامات">الالتزامات</option><option value="حقوق ملكية وإيرادات">حقوق ملكية وإيرادات</option><option value="المصروفات">المصروفات</option></select>',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('coa-code').value.trim(),
            document.getElementById('coa-name').value.trim(),
            document.getElementById('coa-type').value,
            document.getElementById('coa-parent').value
          ]
        }
      });
      
      if (formValues) {
        const [code, name, type, parent] = formValues;
        if (!code || !name) {
          Swal.fire('خطأ!', 'يرجى كتابة الرمز والاسم لتسجيل الحساب.', 'error');
          return;
        }
        
        const newCOA = {
          code,
          name,
          type,
          parent,
          balance: 0.00,
          status: 'Active'
        };
        
        chartOfAccountsDB.push(newCOA);
        saveDB('my_chart_of_accounts', chartOfAccountsDB);
        renderChartOfAccountsTable();
        Swal.fire('تم الإدراج!', 'تم تفعيل الحساب المحاسبي الجديد بنجاح.', 'success');
      }
    });
  }
});

// --- 24. Cost Centers Page ---
function renderCostCentersTable() {
  const tbody = document.getElementById('cost-centers-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  costCentersDB.forEach(cc => {
    tbody.innerHTML += `
      <tr>
        <td><span class="order-id">${cc.code}</span></td>
        <td><span class="customer-name">${cc.name}</span></td>
        <td><span>${cc.supervisor}</span></td>
        <td><span class="order-total">${cc.budget.toLocaleString()} SAR</span></td>
        <td><span style="color:#ef4444; font-weight:700;">${cc.expenses.toLocaleString()} SAR</span></td>
        <td><span class="badge badge-completed">${cc.status}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addCCBtn = document.getElementById('add-cost-center-btn');
  if (addCCBtn) {
    addCCBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'إضافة مركز تكلفة جديد',
        html:
          '<input id="cc-code" class="swal2-input" placeholder="رمز مركز التكلفة (e.g. CC-JED)">' +
          '<input id="cc-name" class="swal2-input" placeholder="اسم المركز">' +
          '<input id="cc-super" class="swal2-input" placeholder="المشرف المسؤول">' +
          '<input id="cc-bud" class="swal2-input" type="number" placeholder="الميزانية المقدرة">',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('cc-code').value.trim(),
            document.getElementById('cc-name').value.trim(),
            document.getElementById('cc-super').value.trim(),
            parseFloat(document.getElementById('cc-bud').value) || 0
          ]
        }
      });
      
      if (formValues) {
        const [code, name, supervisor, budget] = formValues;
        if (!code || !name) {
          Swal.fire('خطأ!', 'يرجى إدخال البيانات كاملة لمركز التكلفة.', 'error');
          return;
        }
        
        const newCC = {
          code,
          name,
          supervisor,
          budget,
          expenses: 0.00,
          status: 'Active'
        };
        
        costCentersDB.push(newCC);
        saveDB('my_cost_centers', costCentersDB);
        renderCostCentersTable();
        Swal.fire('تم الإنشاء!', 'تم تفعيل مركز التكلفة الجديد وتخصيصه للتحليلات.', 'success');
      }
    });
  }
});

// --- 25. Assets Page ---
function renderAssetsTable() {
  const tbody = document.getElementById('assets-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  assetsDB.forEach(a => {
    tbody.innerHTML += `
      <tr>
        <td><span class="customer-name">${a.name}</span></td>
        <td><span class="order-date">${a.date}</span></td>
        <td><span class="order-total">${a.cost.toFixed(2)} SAR</span></td>
        <td><span>${a.method}</span></td>
        <td><span>${a.rate}</span></td>
        <td><span style="font-weight:700; color:#10b981;">${a.bookValue.toFixed(2)} SAR</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addAssetBtn = document.getElementById('add-asset-btn');
  if (addAssetBtn) {
    addAssetBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'إضافة أصل رأسمالي جديد',
        html:
          '<input id="as-name" class="swal2-input" placeholder="اسم الأصل">' +
          '<input id="as-cost" class="swal2-input" type="number" placeholder="تكلفة الشراء الأصلية">' +
          '<input id="as-rate" class="swal2-input" placeholder="نسبة الإهلاك السنوية (e.g. 20%)">',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('as-name').value.trim(),
            parseFloat(document.getElementById('as-cost').value) || 0,
            document.getElementById('as-rate').value.trim()
          ]
        }
      });
      
      if (formValues) {
        const [name, cost, rate] = formValues;
        if (!name || cost <= 0) {
          Swal.fire('خطأ!', 'يرجى تعبئة اسم الأصل وتكلفتة.', 'error');
          return;
        }
        
        const newAsset = {
          name,
          date: new Date().toISOString().split('T')[0],
          cost,
          method: 'قسط ثابت',
          rate,
          bookValue: cost
        };
        
        assetsDB.push(newAsset);
        saveDB('my_assets', assetsDB);
        renderAssetsTable();
        Swal.fire('تمت الإضافة!', 'تم إدراج الأصل وبدء تتبع الإهلاك الرأسمالي.', 'success');
      }
    });
  }
});

// --- 26. General Accounts Settings ---
function loadAccountingSettings() {
  const method = localStorage.getItem('setting_accounting_method') || 'accrual';
  const prec = localStorage.getItem('setting_decimal_precision') || '2';
  
  document.getElementById('setting-accounting-method').value = method;
  document.getElementById('setting-decimal-precision').value = prec;
}

document.addEventListener('DOMContentLoaded', () => {
  const saveAccBtn = document.getElementById('save-accounting-settings-btn');
  if (saveAccBtn) {
    saveAccBtn.addEventListener('click', () => {
      localStorage.setItem('setting_accounting_method', document.getElementById('setting-accounting-method').value);
      localStorage.setItem('setting_decimal_precision', document.getElementById('setting-decimal-precision').value);
      Swal.fire('تم الحفظ!', 'تم تحديث قواعد إعداد الحسابات العامة والمعايير الدفترية.', 'success');
    });
  }
});


// --- 27. Employee Roles Page ---
function renderEmployeeRolesTable() {
  const tbody = document.getElementById('employee-roles-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  employeeRolesDB.forEach(r => {
    tbody.innerHTML += `
      <tr>
        <td><span class="customer-name">${r.name}</span></td>
        <td><span>${r.staffCount} موظفين</span></td>
        <td><span style="font-size:0.85rem; color:var(--text-muted);">${r.permissions}</span></td>
        <td><span class="badge badge-completed">${r.status}</span></td>
      </tr>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const addRoleBtn = document.getElementById('add-role-btn');
  if (addRoleBtn) {
    addRoleBtn.addEventListener('click', async () => {
      const { value: formValues } = await Swal.fire({
        title: 'إضافة دور وظيفي وصلاحيات جديدة',
        html:
          '<input id="r-name" class="swal2-input" placeholder="اسم المسمى الوظيفي">' +
          '<input id="r-perm" class="swal2-input" placeholder="ملخص الصلاحيات (e.g. إدارة الفواتير والمخزن)">',
        focusConfirm: false,
        preConfirm: () => {
          return [
            document.getElementById('r-name').value.trim(),
            document.getElementById('r-perm').value.trim()
          ]
        }
      });
      
      if (formValues) {
        const [name, permissions] = formValues;
        if (!name || !permissions) {
          Swal.fire('خطأ!', 'يرجى كتابة اسم المسمى والصلاحيات لحفظ السجل.', 'error');
          return;
        }
        
        const newRole = {
          name,
          staffCount: 0,
          permissions,
          status: 'Active'
        };
        
        employeeRolesDB.push(newRole);
        saveDB('my_employee_roles', employeeRolesDB);
        renderEmployeeRolesTable();
        Swal.fire('تم الإدراج!', 'تم تفعيل المسمى الوظيفي الجديد.', 'success');
      }
    });
  }
});

// --- 28. Employees Settings ---
function loadEmployeesSettings() {
  const hours = localStorage.getItem('setting_work_hours') || '8';
  const salaryDay = localStorage.getItem('setting_salary_day') || '25';
  
  document.getElementById('setting-work-hours').value = hours;
  document.getElementById('setting-salary-day').value = salaryDay;
}

document.addEventListener('DOMContentLoaded', () => {
  const saveEmpBtn = document.getElementById('save-employees-settings-btn');
  if (saveEmpBtn) {
    saveEmpBtn.addEventListener('click', () => {
      localStorage.setItem('setting_work_hours', document.getElementById('setting-work-hours').value);
      localStorage.setItem('setting_salary_day', document.getElementById('setting-salary-day').value);
      Swal.fire('تم الحفظ!', 'تم تعديل لوائح الدوام ويوم صرف الرواتب بنجاح.', 'success');
    });
  }
});


// ============================================================
// Charts & Reporting Logic (Requires Chart.js)
// ============================================================

// --- 29. Sales Reports Chart ---
function renderSalesReportChart() {
  const ctx = document.getElementById('salesReportChart');
  if (!ctx) return;
  
  if (window.mySalesReportChart) {
    window.mySalesReportChart.destroy();
  }
  
  // Collect totals from invoices list in localStorage
  (async () => {
    const invoices = await DbService.getInvoices();
    const monthlySales = Array(12).fill(0);
    
    invoices.forEach(inv => {
      const date = new Date(inv.date);
      if (!isNaN(date)) {
        monthlySales[date.getMonth()] += parseFloat(inv.total) || 0;
      }
    });
    
    window.mySalesReportChart = new Chart(ctx.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [{
          label: 'إجمالي المبيعات والفواتير (SAR)',
          data: monthlySales,
          backgroundColor: '#2563eb',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  })();
}

// --- 30. Purchase Reports Chart ---
function renderPurchasesReportChart() {
  const ctx = document.getElementById('purchasesReportChart');
  if (!ctx) return;
  
  if (window.myPurchasesReportChart) {
    window.myPurchasesReportChart.destroy();
  }
  
  const monthlyPurchases = Array(12).fill(0);
  purchaseInvoicesDB.forEach(po => {
    const date = new Date(po.date);
    if (!isNaN(date)) {
      monthlyPurchases[date.getMonth()] += po.total;
    }
  });
  
  window.myPurchasesReportChart = new Chart(ctx.getContext('2d'), {
    type: 'line',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      datasets: [{
        label: 'نفقات المشتريات والتوريد (SAR)',
        data: monthlyPurchases,
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        tension: 0.3,
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}

// --- 31. General Accounts (Profit & Loss) Reports ---
async function renderGeneralAccountsReports() {
  const invoices = await DbService.getInvoices();
  const salesTotal = invoices.reduce((sum, inv) => sum + (parseFloat(inv.total) || 0), 0);
  const purchaseTotal = purchaseInvoicesDB.reduce((sum, po) => sum + po.total, 0);
  const expenseTotal = expensesDB.reduce((sum, exp) => sum + exp.amount, 0);
  
  const netIncome = salesTotal - (purchaseTotal + expenseTotal);
  
  document.getElementById('rep-income-sales').innerText = salesTotal.toLocaleString('en-US', { minimumFractionDigits:2, maximumFractionDigits:2 }) + ' SAR';
  document.getElementById('rep-income-purchases').innerText = purchaseTotal.toLocaleString('en-US', { minimumFractionDigits:2, maximumFractionDigits:2 }) + ' SAR';
  document.getElementById('rep-income-expenses').innerText = expenseTotal.toLocaleString('en-US', { minimumFractionDigits:2, maximumFractionDigits:2 }) + ' SAR';
  
  const netEl = document.getElementById('rep-income-net');
  netEl.innerText = netIncome.toLocaleString('en-US', { minimumFractionDigits:2, maximumFractionDigits:2 }) + ' SAR';
  
  if (netIncome >= 0) {
    netEl.style.color = '#10b981';
  } else {
    netEl.style.color = '#ef4444';
  }
  
  // Render Pie Chart for visual cost analysis
  const ctx = document.getElementById('accountsReportPie');
  if (!ctx) return;
  
  if (window.myAccountsReportPie) {
    window.myAccountsReportPie.destroy();
  }
  
  window.myAccountsReportPie = new Chart(ctx.getContext('2d'), {
    type: 'pie',
    data: {
      labels: ['المشتريات والتوريد', 'مصاريف تشغيلية'],
      datasets: [{
        data: [purchaseTotal, expenseTotal],
        backgroundColor: ['#8b5cf6', '#ef4444'],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  });
}

// --- 32. Customer Loyalty Reports ---
async function renderCustomerReportsTable() {
  const tbody = document.getElementById('customer-reports-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  const invoices = await DbService.getInvoices();
  const loyaltyMap = {};
  
  invoices.forEach(inv => {
    if (!loyaltyMap[inv.customerName]) {
      loyaltyMap[inv.customerName] = { phone: inv.phone || 'N/A', count: 0, sum: 0, lastDate: inv.date };
    }
    loyaltyMap[inv.customerName].count += 1;
    loyaltyMap[inv.customerName].sum += parseFloat(inv.total) || 0;
    if (new Date(inv.date) > new Date(loyaltyMap[inv.customerName].lastDate)) {
      loyaltyMap[inv.customerName].lastDate = inv.date;
    }
  });
  
  Object.keys(loyaltyMap).forEach(name => {
    const cust = loyaltyMap[name];
    tbody.innerHTML += `
      <tr>
        <td><span class="customer-name">${name}</span></td>
        <td><span class="order-date">${cust.phone}</span></td>
        <td><span>${cust.count} فواتير</span></td>
        <td><span class="order-total" style="color:#10b981;">${cust.sum.toFixed(2)} SAR</span></td>
        <td><span class="order-date">${cust.lastDate}</span></td>
      </tr>
    `;
  });
}

// --- 33. Inventory Stock Level Reports ---
function renderInventoryReportsChart() {
  const ctx = document.getElementById('inventoryReportChart');
  if (!ctx) return;
  
  if (window.myInventoryReportChart) {
    window.myInventoryReportChart.destroy();
  }
  
  // Read products list from localStorage to render live stock levels
  const rawProducts = JSON.parse(localStorage.getItem('my_products')) || [];
  const labels = rawProducts.map(p => p.name);
  const stockLevels = rawProducts.map(p => p.stock);
  
  window.myInventoryReportChart = new Chart(ctx.getContext('2d'), {
    type: 'bar',
    data: {
      labels: labels.length > 0 ? labels : ['عازل 3M', 'نانو كامل', 'PPF حماية'],
      datasets: [{
        label: 'الكمية المتوفرة بالمخازن',
        data: stockLevels.length > 0 ? stockLevels : [120, 45, 0],
        backgroundColor: '#10b981',
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}
