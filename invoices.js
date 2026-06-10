// ============================================================
// Invoices Module — Unified Data Layer
// Reads from the same localStorage stores as Products/Coupons/Orders
// ============================================================

// --- Unified Data Sources ---
let invoicesDB = JSON.parse(localStorage.getItem('my_invoices')) || [];
let customersDB = JSON.parse(localStorage.getItem('my_customers')) || [];

// --- Persistence Helpers ---
function saveInvoicesToStorage() {
  localStorage.setItem('my_invoices', JSON.stringify(invoicesDB));
}

function saveCustomersToStorage() {
  localStorage.setItem('my_customers', JSON.stringify(customersDB));
}

// Products: reads from same localStorage as Products page
function getProductsDB() {
  const raw = JSON.parse(localStorage.getItem('my_products')) ||
    (typeof AppConfig !== 'undefined' ? AppConfig.defaultProducts : []);
  return raw.map(p => ({
    name: p.name,
    price: parseFloat(p.price) || 0,
    desc: p.desc || ''
  }));
}

// Coupons: reads from same localStorage as Coupons page, normalizes format
function getCouponsDB() {
  const raw = JSON.parse(localStorage.getItem('my_coupons')) ||
    (typeof AppConfig !== 'undefined' ? AppConfig.defaultCoupons : []);
  return raw.map(c => {
    let type = 'percentage';
    let value = 0;
    if (c.type === 'Percentage Discount' || c.type === 'percentage') {
      type = 'percentage';
      value = parseFloat(String(c.value).replace('%', '')) || 0;
    } else if (c.type === 'Fixed Discount' || c.type === 'fixed') {
      type = 'fixed';
      value = parseFloat(String(c.value).replace(/[\$SAR\s]/g, '')) || 0;
    }
    return {
      code: c.code,
      type: type,
      value: value,
      isActive: c.status ? c.status === 'Active' : true
    };
  });
}

function getCurrency() {
  return (typeof AppConfig !== 'undefined' && AppConfig.currency) ? AppConfig.currency : 'SAR';
}

// --- State ---
let currentInvoiceItems = [{ name: '', desc: '', qty: 1, price: 0 }];
let currentAppliedCoupon = null;
const TAX_RATE = 0.15;

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
  renderInvoicesTable();
  renderInvoiceItems();
  setupInvoiceEvents();
});

// ============================================================
// Invoices Table
// ============================================================
function renderInvoicesTable(filterText = '', statusFilter = 'All') {
  const tbody = document.getElementById('invoices-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  const currency = getCurrency();

  let filtered = invoicesDB.filter(inv => {
    const textMatch = inv.customerName.toLowerCase().includes(filterText.toLowerCase()) ||
      (inv.phone || '').includes(filterText) ||
      inv.id.toLowerCase().includes(filterText.toLowerCase());
    const statusMatch = statusFilter === 'All' ? true : inv.status === statusFilter;
    return textMatch && statusMatch;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 2rem; color: var(--text-muted);">لا توجد فواتير مطابقة</td></tr>`;
    return;
  }

  filtered.forEach(inv => {
    let badgeClass = inv.status === 'Paid' ? 'badge-completed' : 'badge-pending';
    let badgeText = inv.status === 'Paid' ? 'مدفوعة' : 'مسودة';
    let couponBadge = inv.coupon
      ? `<span class="badge" style="background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px dashed #10b981;">${inv.coupon}</span>`
      : `<span style="color: var(--text-muted); font-size: 0.85rem;">لا يوجد</span>`;

    let avatarText = inv.customerName.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

    tbody.innerHTML += `
      <tr>
        <td><span class="order-id" style="direction:ltr; display:inline-block;">#${inv.id}</span></td>
        <td>
          <div class="customer-cell">
            <div class="customer-avatar-gradient">${avatarText}</div>
            <div class="customer-info">
              <span class="customer-name">${inv.customerName}</span>
              <span class="customer-email">${inv.email || ''}</span>
            </div>
          </div>
        </td>
        <td><span class="order-date" style="font-family: monospace; direction:ltr; display:inline-block;">${inv.phone || ''}</span></td>
        <td>${couponBadge}</td>
        <td><span class="order-total">${currency} ${(parseFloat(inv.total) || 0).toFixed(2)}</span></td>
        <td><span class="badge ${badgeClass}">${badgeText}</span></td>
        <td>
          <button class="btn-secondary" onclick="printInvoice('${inv.id}')" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">طباعة PDF</button>
        </td>
      </tr>
    `;
  });
}

// ============================================================
// Invoice Items Editor
// ============================================================
function renderInvoiceItems() {
  const tbody = document.getElementById('inv-items-body');
  if (!tbody) return;
  const productsDB = getProductsDB();
  const currency = getCurrency();

  // Build/refresh datalist for product autocomplete
  let datalist = document.getElementById('products-datalist');
  if (!datalist) {
    datalist = document.createElement('datalist');
    datalist.id = 'products-datalist';
    document.body.appendChild(datalist);
  }
  datalist.innerHTML = productsDB.map(p => `<option value="${p.name}">`).join('');

  tbody.innerHTML = '';
  currentInvoiceItems.forEach((item, index) => {
    let total = item.qty * item.price;
    tbody.innerHTML += `
      <tr>
        <td style="vertical-align: top;">
          <input type="text" list="products-datalist" placeholder="ابحث أو اكتب اسم المنتج/الخدمة..." value="${item.name}" onchange="updateItem(${index}, 'name', this.value)" style="width: 100%; padding: 0.7rem; background: var(--bg-body); border: 1px solid var(--border-color); color: var(--text-main); border-radius: var(--radius-sm); margin-bottom: 0.5rem; font-weight: 700;">
          <textarea placeholder="أضف تفاصيل الخدمة أو وصف المنتج (اختياري)..." rows="2" onchange="updateItem(${index}, 'desc', this.value)" style="width: 100%; padding: 0.6rem; background: var(--bg-body); border: 1px dashed var(--border-color); color: var(--text-muted); border-radius: var(--radius-sm); resize: vertical; font-family: var(--font-sans); font-size: 0.85rem;">${item.desc}</textarea>
        </td>
        <td style="vertical-align: top;">
          <input type="number" value="${item.qty}" min="1" onchange="updateItem(${index}, 'qty', this.value)" style="width: 100%; padding: 0.7rem; background: var(--bg-body); border: 1px solid var(--border-color); color: var(--text-main); border-radius: var(--radius-sm);">
        </td>
        <td style="vertical-align: top;">
          <div style="position: relative; display: flex; align-items: center;">
            <input type="number" value="${item.price}" onchange="updateItem(${index}, 'price', this.value)" style="width: 100%; padding: 0.7rem; padding-inline-end: 2.5rem; background: var(--bg-body); border: 1px solid var(--border-color); color: var(--text-main); border-radius: var(--radius-sm);">
            <span style="position: absolute; inset-inline-end: 0.7rem; color: var(--text-muted); font-size: 0.8rem;">${currency}</span>
          </div>
        </td>
        <td style="font-weight: 800; vertical-align: top; padding-top: 1.2rem; color: var(--primary);">${currency} ${total.toFixed(2)}</td>
        <td style="vertical-align: top; padding-top: 1rem;">
          <button class="btn-secondary" onclick="removeItem(${index})" style="padding: 0.4rem; color: #ef4444; border-color: #ef4444; background: transparent;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 16px; height: 16px;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </td>
      </tr>
    `;
  });
  calculateTotals();
}

function updateItem(index, field, value) {
  if (field === 'qty' || field === 'price') value = parseFloat(value) || 0;
  currentInvoiceItems[index][field] = value;

  // Auto-fill from unified products store
  if (field === 'name') {
    const productsDB = getProductsDB();
    const matchedProduct = productsDB.find(p => p.name === value);
    if (matchedProduct) {
      currentInvoiceItems[index].price = matchedProduct.price;
      currentInvoiceItems[index].desc = matchedProduct.desc;
    }
  }
  renderInvoiceItems();
}

function removeItem(index) {
  currentInvoiceItems.splice(index, 1);
  if (currentInvoiceItems.length === 0) {
    currentInvoiceItems.push({ name: '', desc: '', qty: 1, price: 0 });
  }
  renderInvoiceItems();
}

// ============================================================
// Totals Calculation
// ============================================================
function calculateTotals() {
  const currency = getCurrency();
  let subtotal = currentInvoiceItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
  let discount = 0;

  if (currentAppliedCoupon) {
    if (currentAppliedCoupon.type === 'percentage') {
      discount = subtotal * (currentAppliedCoupon.value / 100);
    } else {
      discount = currentAppliedCoupon.value;
    }
  }

  let subtotalAfterDiscount = Math.max(0, subtotal - discount);
  let tax = subtotalAfterDiscount * TAX_RATE;
  let grandTotal = subtotalAfterDiscount + tax;

  const subtotalEl = document.getElementById('inv-subtotal');
  const discountEl = document.getElementById('inv-discount-val');
  const taxEl = document.getElementById('inv-tax');
  const grandTotalEl = document.getElementById('inv-grandtotal');

  if (subtotalEl) subtotalEl.innerText = `${currency} ${subtotal.toFixed(2)}`;
  if (discountEl) discountEl.innerText = `- ${currency} ${discount.toFixed(2)}`;
  if (taxEl) taxEl.innerText = `${currency} ${tax.toFixed(2)}`;
  if (grandTotalEl) grandTotalEl.innerText = `${currency} ${grandTotal.toFixed(2)}`;

  const discountRow = document.getElementById('inv-discount-row');
  if (discountRow) {
    if (discount > 0) {
      discountRow.style.display = 'flex';
      const label = discountRow.querySelector('span');
      if (label) label.innerText = `خصم الكوبون (${currentAppliedCoupon.code}):`;
    } else {
      discountRow.style.display = 'none';
    }
  }
}

// ============================================================
// Events Setup
// ============================================================
function setupInvoiceEvents() {
  // Invoices Search & Filter
  const searchInput = document.getElementById('invoices-search-input');
  const statusFilter = document.getElementById('invoices-status-filter');

  if (searchInput) searchInput.addEventListener('input', () => renderInvoicesTable(searchInput.value, statusFilter ? statusFilter.value : 'All'));
  if (statusFilter) statusFilter.addEventListener('change', () => renderInvoicesTable(searchInput ? searchInput.value : '', statusFilter.value));

  // Customer Search Autocomplete — reads from unified customersDB
  const custSearch = document.getElementById('create-invoice-search');
  const custResults = document.getElementById('create-invoice-search-results');

  if (custSearch) {
    custSearch.addEventListener('input', (e) => {
      let val = e.target.value.toLowerCase();
      if (val.length < 2) {
        if (custResults) custResults.style.display = 'none';
        return;
      }

      let matches = customersDB.filter(c =>
        c.name.toLowerCase().includes(val) || (c.phone || '').includes(val)
      );
      if (matches.length > 0 && custResults) {
        custResults.innerHTML = matches.map(c => `
          <div style="padding: 0.8rem; border-bottom: 1px solid var(--border-color); cursor: pointer; display: flex; justify-content: space-between; align-items: center;" onclick="selectCustomer('${c.phone}')">
            <div style="display: flex; flex-direction: column;">
              <span style="font-weight: 700; color: var(--text-main);">${c.name}</span>
              <span style="font-size: 0.85rem; color: var(--text-muted); direction: ltr; text-align: right;">${c.phone || ''}</span>
            </div>
            <span class="badge badge-completed">عميل مسجل</span>
          </div>
        `).join('');
        custResults.style.display = 'block';
      } else if (custResults) {
        custResults.style.display = 'none';
      }
    });

    document.addEventListener('click', (e) => {
      if (custResults && !custSearch.contains(e.target) && !custResults.contains(e.target)) {
        custResults.style.display = 'none';
      }
    });
  }

  // Add Item Button
  const addItemBtn = document.getElementById('inv-add-item-btn');
  if (addItemBtn) {
    addItemBtn.addEventListener('click', () => {
      currentInvoiceItems.push({ name: '', desc: '', qty: 1, price: 0 });
      renderInvoiceItems();
    });
  }

  // Apply Coupon — now validates against unified coupons store
  const applyCouponBtn = document.getElementById('inv-apply-coupon-btn');
  if (applyCouponBtn) {
    applyCouponBtn.addEventListener('click', () => {
      const codeInput = document.getElementById('inv-coupon-input');
      const msgBox = document.getElementById('inv-coupon-msg');
      if (!codeInput) return;

      const code = codeInput.value.toUpperCase().trim();
      if (!code) return;

      const coupons = getCouponsDB();
      const coupon = coupons.find(c => c.code === code && c.isActive);

      if (coupon) {
        currentAppliedCoupon = coupon;
        if (msgBox) {
          msgBox.style.display = 'flex';
          msgBox.style.background = 'rgba(16, 185, 129, 0.1)';
          msgBox.style.borderRightColor = '#10b981';
          msgBox.style.color = '#10b981';
          let typeText = coupon.type === 'percentage' ? `${coupon.value}%` : `${getCurrency()} ${coupon.value}`;
          msgBox.querySelector('span').innerText = `تم التحقق! كوبون (${code}) فعّال ويعطي خصم بقيمة ${typeText}.`;
        }
        calculateTotals();
      } else {
        currentAppliedCoupon = null;
        if (msgBox) {
          msgBox.style.display = 'flex';
          msgBox.style.background = 'rgba(239, 68, 68, 0.1)';
          msgBox.style.borderRightColor = '#ef4444';
          msgBox.style.color = '#ef4444';
          msgBox.querySelector('span').innerText = `خطأ! الكوبون (${code}) غير صالح أو منتهي.`;
        }
        calculateTotals();
      }
    });
  }

  // Save Buttons
  const saveDraftBtn = document.getElementById('inv-save-draft-btn');
  const savePaidBtn = document.getElementById('inv-save-paid-btn');

  if (saveDraftBtn) saveDraftBtn.addEventListener('click', () => saveInvoice('Draft'));
  if (savePaidBtn) savePaidBtn.addEventListener('click', () => saveInvoice('Paid'));
}

// ============================================================
// Customer Selection (Autocomplete)
// ============================================================
window.selectCustomer = function(phone) {
  const cust = customersDB.find(c => c.phone === phone);
  if (cust) {
    const nameEl = document.getElementById('inv-customer-name');
    const phoneEl = document.getElementById('inv-customer-phone');
    const emailEl = document.getElementById('inv-customer-email');
    const taxEl = document.getElementById('inv-customer-taxid');
    const addrEl = document.getElementById('inv-customer-address');
    const searchEl = document.getElementById('create-invoice-search');
    const resultsEl = document.getElementById('create-invoice-search-results');

    if (nameEl) nameEl.value = cust.name;
    if (phoneEl) phoneEl.value = cust.phone;
    if (emailEl) emailEl.value = cust.email || '';
    if (taxEl) taxEl.value = cust.taxId || '';
    if (addrEl) addrEl.value = cust.address || '';
    if (searchEl) searchEl.value = '';
    if (resultsEl) resultsEl.style.display = 'none';

    const headerBadge = document.querySelector('#create-invoice-page .badge-pending');
    if (headerBadge) {
      headerBadge.className = 'badge badge-completed';
      headerBadge.innerText = 'تم التعبئة التلقائية';
    }
  }
};

// ============================================================
// Save Invoice (with persistence + auto-save customer)
// ============================================================
function saveInvoice(status) {
  const name = (document.getElementById('inv-customer-name')?.value || '').trim();
  const phone = (document.getElementById('inv-customer-phone')?.value || '').trim();
  const email = (document.getElementById('inv-customer-email')?.value || '').trim();
  const taxId = (document.getElementById('inv-customer-taxid')?.value || '').trim();
  const address = (document.getElementById('inv-customer-address')?.value || '').trim();

  if (!name || !phone) {
    if (typeof Swal !== 'undefined') {
      Swal.fire({ icon: 'warning', title: 'تنبيه!', text: 'يرجى إدخال اسم العميل ورقم الجوال على الأقل.', confirmButtonText: 'حسناً', confirmButtonColor: '#2563eb' });
    } else {
      alert('يرجى إدخال اسم العميل ورقم الجوال على الأقل.');
    }
    return;
  }

  const validItems = currentInvoiceItems.filter(item => item.name && item.price > 0);
  if (validItems.length === 0) {
    if (typeof Swal !== 'undefined') {
      Swal.fire({ icon: 'warning', title: 'تنبيه!', text: 'يجب إضافة عنصر واحد على الأقل للفاتورة.', confirmButtonText: 'حسناً', confirmButtonColor: '#2563eb' });
    } else {
      alert('يجب إضافة عنصر واحد على الأقل للفاتورة.');
    }
    return;
  }

  let subtotal = currentInvoiceItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
  let discount = 0;
  if (currentAppliedCoupon) {
    discount = currentAppliedCoupon.type === 'percentage'
      ? subtotal * (currentAppliedCoupon.value / 100)
      : currentAppliedCoupon.value;
  }
  let afterDiscount = Math.max(0, subtotal - discount);
  let grandTotal = afterDiscount + (afterDiscount * TAX_RATE);

  const newId = 'INV-' + (26000 + invoicesDB.length + 1);

  invoicesDB.unshift({
    id: newId,
    customerName: name,
    phone: phone,
    email: email,
    total: grandTotal,
    status: status,
    date: new Date().toISOString().split('T')[0],
    coupon: currentAppliedCoupon ? currentAppliedCoupon.code : '',
    items: JSON.parse(JSON.stringify(currentInvoiceItems))
  });

  // Persist invoices to localStorage
  saveInvoicesToStorage();

  // Auto-save customer if they don't already exist
  const existingCustomer = customersDB.find(c =>
    c.phone === phone || c.name.toLowerCase() === name.toLowerCase()
  );
  if (!existingCustomer) {
    customersDB.push({ name, phone, email, taxId, address });
    saveCustomersToStorage();
  }

  // Reset form
  ['inv-customer-name', 'inv-customer-phone', 'inv-customer-email',
   'inv-customer-taxid', 'inv-customer-address', 'inv-coupon-input'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const msgBox = document.getElementById('inv-coupon-msg');
  if (msgBox) msgBox.style.display = 'none';

  currentInvoiceItems = [{ name: '', desc: '', qty: 1, price: 0 }];
  currentAppliedCoupon = null;

  renderInvoiceItems();
  renderInvoicesTable();

  // Update dashboard counters if the function exists in main.js
  if (typeof updateLiveCounters === 'function') {
    updateLiveCounters();
  }

  // Switch to invoices list page
  const createPage = document.getElementById('create-invoice-page');
  const invoicesPage = document.getElementById('invoices-page');
  if (createPage) createPage.style.display = 'none';
  if (invoicesPage) invoicesPage.style.display = 'block';

  if (typeof Swal !== 'undefined') {
    Swal.fire({
      title: 'تم الحفظ!',
      text: `تم حفظ الفاتورة #${newId} كـ ${status === 'Paid' ? 'مدفوعة' : 'مسودة'}.`,
      icon: 'success',
      confirmButtonText: 'حسناً',
      confirmButtonColor: '#2563eb',
      background: document.body.classList.contains('dark') ? '#0e1320' : '#ffffff',
      color: document.body.classList.contains('dark') ? '#f3f4f6' : '#0f172a'
    });
  }
}

// ============================================================
// Pre-fill Invoice from Order (called from Orders table button)
// ============================================================
window.prefillInvoiceFromOrder = function(orderId) {
  const orders = JSON.parse(localStorage.getItem('my_orders')) || [];
  const order = orders.find(o => o.id === orderId);
  if (!order) return;

  // Switch to create invoice page
  document.querySelectorAll('.page-section').forEach(p => p.style.display = 'none');
  document.querySelectorAll('.menu-item-link').forEach(l => l.parentElement.classList.remove('active'));
  const createPage = document.getElementById('create-invoice-page');
  if (createPage) createPage.style.display = 'block';

  // Prefill customer fields
  const nameInput = document.getElementById('inv-customer-name');
  const emailInput = document.getElementById('inv-customer-email');
  const phoneInput = document.getElementById('inv-customer-phone');

  if (nameInput) nameInput.value = order.customer || '';
  if (emailInput) emailInput.value = order.email || '';
  if (phoneInput) phoneInput.value = order.phone || '';

  // Set items from order
  currentInvoiceItems = [{
    name: `طلب #ORD-${order.id}`,
    desc: `فاتورة مرتبطة بالطلب رقم ORD-${order.id}`,
    qty: 1,
    price: parseFloat(order.total) || 0
  }];

  currentAppliedCoupon = null;
  renderInvoiceItems();
};

// ============================================================
// Print Invoice (PDF)
// ============================================================
window.printInvoice = function(id) {
  const inv = invoicesDB.find(i => i.id === id);
  if (!inv) return;
  const currency = getCurrency();
  const storeName = (typeof AppConfig !== 'undefined' && AppConfig.storeName) ? AppConfig.storeName : 'Copra Dashboard';

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html dir="rtl">
    <head>
      <title>فاتورة ${inv.id}</title>
      <style>
        body { font-family: Tahoma, Arial, sans-serif; padding: 40px; color: #333; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
        .details { margin-bottom: 30px; }
        .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .items-table th, .items-table td { border: 1px solid #ddd; padding: 10px; text-align: right; }
        .items-table th { background: #f5f5f5; font-weight: bold; }
        .total { font-size: 22px; font-weight: bold; margin-top: 30px; border-top: 2px solid #333; padding-top: 20px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${storeName}</h1>
        <h2>فاتورة ضريبية</h2>
        <p>رقم الفاتورة: ${inv.id}</p>
        <p>التاريخ: ${inv.date}</p>
        <p>الحالة: <strong>${inv.status === 'Paid' ? 'مدفوعة' : 'مسودة'}</strong></p>
      </div>
      <div class="details">
        <h3>بيانات العميل:</h3>
        <p>الاسم: ${inv.customerName}</p>
        ${inv.phone ? `<p>الجوال: <span style="direction:ltr; display:inline-block;">${inv.phone}</span></p>` : ''}
        ${inv.email ? `<p>البريد: ${inv.email}</p>` : ''}
      </div>
      ${inv.items && inv.items.length > 0 ? `
        <table class="items-table">
          <thead>
            <tr>
              <th>الخدمة / المنتج</th>
              <th>الكمية</th>
              <th>سعر الوحدة</th>
              <th>الإجمالي</th>
            </tr>
          </thead>
          <tbody>
            ${inv.items.map(item => `
              <tr>
                <td>${item.name}${item.desc ? '<br><small style="color:#888;">' + item.desc + '</small>' : ''}</td>
                <td style="text-align:center;">${item.qty}</td>
                <td>${currency} ${(parseFloat(item.price) || 0).toFixed(2)}</td>
                <td>${currency} ${(item.qty * item.price).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : ''}
      <div class="total">
        الإجمالي النهائي (شامل الضريبة 15%): ${currency} ${(parseFloat(inv.total) || 0).toFixed(2)}
        ${inv.coupon ? `<br><small style="color:#10b981;">كوبون مطبق: ${inv.coupon}</small>` : ''}
      </div>
      <script>window.onload = function() { window.print(); }<\/script>
    </body>
    </html>
  `);
  printWindow.document.close();
};
