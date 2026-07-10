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
window.cachedProducts = [];

// --- Init ---
document.addEventListener('DOMContentLoaded', async () => {
  renderInvoicesTable();
  try {
    window.cachedProducts = await DbService.getProducts();
  } catch (e) {
    console.error("Failed to load products from Supabase, falling back to local storage:", e);
    const raw = JSON.parse(localStorage.getItem('my_products')) ||
      (typeof AppConfig !== 'undefined' ? AppConfig.defaultProducts : []);
    window.cachedProducts = raw;
  }
  renderInvoiceItems();
  setupInvoiceEvents();
});

// ============================================================
// Invoices Table
// ============================================================
async function renderInvoicesTable(filterText = '', statusFilter = 'All') {
  const tbody = document.getElementById('invoices-table-body');
  if (!tbody) return;
  
  tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 2rem;">جاري تحميل الفواتير...</td></tr>`;
  const currency = getCurrency();

  const invoices = await DbService.getInvoices();

  let filtered = invoices.filter(inv => {
    const textMatch = (inv.customerName || '').toLowerCase().includes(filterText.toLowerCase()) ||
      (inv.phone || '').includes(filterText) ||
      (inv.id || '').toLowerCase().includes(filterText.toLowerCase());
    const statusMatch = statusFilter === 'All' ? true : inv.status === statusFilter;
    return textMatch && statusMatch;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 2rem; color: var(--text-muted);">لا توجد فواتير مطابقة</td></tr>`;
    return;
  }
  
  tbody.innerHTML = '';

  filtered.forEach(inv => {
    let badgeClass = inv.status === 'Paid' ? 'badge-completed' : 'badge-pending';
    let badgeText = inv.status === 'Paid' ? 'مدفوعة' : 'مسودة';
    let couponBadge = inv.coupon
      ? `<span class="badge" style="background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px dashed #10b981;">${inv.coupon}</span>`
      : `<span style="color: var(--text-muted); font-size: 0.85rem;">لا يوجد</span>`;

    let avatarText = (inv.customerName || 'U').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

    let canEdit = false;
    if (inv.status === 'Draft') {
      canEdit = true;
    } else if (window.currentUserProfile && (window.currentUserProfile.role === 'Super Admin' || window.currentUserProfile.permissions?.can_edit_paid_invoices === true)) {
      canEdit = true;
    }

    let editBtnHtml = canEdit 
      ? `<button class="btn-primary" onclick="openInvoiceForEdit('${inv.id}')" style="padding: 0.4rem 0.8rem; font-size: 0.8rem; margin-inline-end: 0.5rem; background: var(--primary);">تعديل</button>`
      : ``;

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
          ${editBtnHtml}
          <button class="btn-secondary" onclick="printInvoice('${inv.id}')" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">طباعة PDF</button>
        </td>
      </tr>
    `;
  });
  if (typeof enforceUIPermissions === 'function') {
    enforceUIPermissions();
  }
}


// ============================================================
// Invoice Items Editor
// ============================================================
function renderInvoiceItems() {
  const tbody = document.getElementById('inv-items-body');
  if (!tbody) return;
  const currency = getCurrency();

  tbody.innerHTML = '';
  currentInvoiceItems.forEach((item, index) => {
    // If fields are not defined, define defaults
    if (item.discount === undefined) item.discount = 0;
    if (item.taxRate === undefined) item.taxRate = 15;

    let sub = item.qty * item.price;
    let disc = parseFloat(item.discount) || 0;
    let taxRate = parseFloat(item.taxRate) || 0;
    let rowTotal = Math.max(0, sub - disc);
    if (taxRate > 0) {
      rowTotal += rowTotal * (taxRate / 100);
    }

    tbody.innerHTML += `
      <tr>
        <td style="position: relative;">
          <div class="custom-dropdown-container">
            <input type="text" 
                   id="inv-item-input-${index}"
                   class="daftra-input-table custom-dropdown-input" 
                   placeholder="ابحث أو اكتب اسم البند..." 
                   value="${item.name}" 
                   onfocus="window.showProductDropdown(${index})" 
                   oninput="window.filterProductDropdown(${index}, this.value)" 
                   onblur="window.hideProductDropdown(${index})"
                   style="font-weight: 700; outline: none; border:none; padding: 0.5rem; background:transparent;">
            <div id="product-dropdown-${index}" class="custom-dropdown-menu"></div>
          </div>
        </td>
        <td>
          <input type="text" class="daftra-input-table" placeholder="أضف وصفاً..." value="${item.desc || ''}" onchange="window.updateItem(${index}, 'desc', this.value)" style="border:none; padding: 0.5rem; background:transparent;">
        </td>
        <td>
          <input type="number" class="daftra-input-table" value="${item.price}" onchange="window.updateItem(${index}, 'price', this.value)" style="font-weight: 700; font-family: monospace; border:none; padding: 0.5rem; background:transparent;">
        </td>
        <td>
          <input type="number" class="daftra-input-table" value="${item.qty}" min="1" onchange="window.updateItem(${index}, 'qty', this.value)" style="font-weight: 700; font-family: monospace; border:none; padding: 0.5rem; background:transparent;">
        </td>
        <td>
          <input type="number" class="daftra-input-table" value="${item.discount}" min="0" onchange="window.updateItem(${index}, 'discount', this.value)" placeholder="0" style="font-weight: 700; font-family: monospace; border:none; padding: 0.5rem; background:transparent;">
        </td>
        <td>
          <select class="daftra-input-table" onchange="window.updateItem(${index}, 'taxRate', this.value)" style="font-weight: 700; border:none; padding: 0.5rem; background:transparent;">
            <option value="15" ${parseFloat(item.taxRate) === 15 ? 'selected' : ''}>15% ضريبة</option>
            <option value="0" ${parseFloat(item.taxRate) === 0 ? 'selected' : ''}>بدون ضريبة (0%)</option>
          </select>
        </td>
        <td style="font-weight: 800; color: var(--primary); font-size: 0.95rem; font-family: monospace;">
          ${rowTotal.toFixed(2)} ${currency}
        </td>
        <td>
          <button class="btn-secondary" onclick="removeItem(${index})" style="padding: 0.25rem; color: #ef4444; border-color: #ef4444; background: transparent; display: flex; align-items: center; justify-content: center; border-radius: 50%; width: 26px; height: 26px; border: 1px solid #ef4444; font-size: 1.1rem; font-weight: bold; line-height: 1; cursor:pointer;">
            &times;
          </button>
        </td>
      </tr>
    `;
  });
  calculateTotals();
  if (typeof switchLanguage === 'function' && typeof currentLang !== 'undefined') {
    switchLanguage(currentLang);
  }
}

window.updateItem = function(index, field, value) {
  if (field === 'qty' || field === 'price' || field === 'discount' || field === 'taxRate') {
    value = parseFloat(value) || 0;
  }
  currentInvoiceItems[index][field] = value;

  // Auto-fill from unified products store
  if (field === 'name') {
    const products = window.cachedProducts || [];
    const matchedProduct = products.find(p => p.name === value);
    if (matchedProduct) {
      currentInvoiceItems[index].price = matchedProduct.price;
      currentInvoiceItems[index].desc = matchedProduct.desc || '';
    }
  }
  renderInvoiceItems();
};

window.removeItem = function(index) {
  currentInvoiceItems.splice(index, 1);
  if (currentInvoiceItems.length === 0) {
    currentInvoiceItems.push({ name: '', desc: '', qty: 1, price: 0, discount: 0, taxRate: 15 });
  }
  renderInvoiceItems();
};

// --- Dropdown helper functions ---
window.showProductDropdown = function(index) {
  const dropdown = document.getElementById(`product-dropdown-${index}`);
  if (!dropdown) return;
  
  // Populate all cached products initially
  renderDropdownList(index, window.cachedProducts || []);
  dropdown.style.display = 'block';
};

window.filterProductDropdown = function(index, query) {
  const dropdown = document.getElementById(`product-dropdown-${index}`);
  if (!dropdown) return;
  
  const q = query.toLowerCase().trim();
  
  // Update name in raw data as typing continues
  currentInvoiceItems[index].name = query;
  
  const filtered = (window.cachedProducts || []).filter(p => 
    p.name.toLowerCase().includes(q) || (p.sku && p.sku.toLowerCase().includes(q))
  );
  
  renderDropdownList(index, filtered);
  dropdown.style.display = 'block';
};

window.hideProductDropdown = function(index) {
  // Use setTimeout to allow clicks inside the dropdown to fire before hiding
  setTimeout(() => {
    const dropdown = document.getElementById(`product-dropdown-${index}`);
    if (dropdown) dropdown.style.display = 'none';
  }, 250);
};

window.selectProduct = function(index, productName) {
  const products = window.cachedProducts || [];
  const prod = products.find(p => p.name === productName);
  if (prod) {
    currentInvoiceItems[index].name = prod.name;
    currentInvoiceItems[index].price = parseFloat(prod.price) || 0;
    currentInvoiceItems[index].desc = prod.desc || '';
    
    const input = document.getElementById(`inv-item-input-${index}`);
    if (input) input.value = prod.name;
    
    renderInvoiceItems();
  }
};

window.updateQty = function(index, delta) {
  let currentQty = parseFloat(currentInvoiceItems[index].qty) || 1;
  let newQty = Math.max(1, currentQty + delta);
  currentInvoiceItems[index].qty = newQty;
  renderInvoiceItems();
};

function renderDropdownList(index, list) {
  const dropdown = document.getElementById(`product-dropdown-${index}`);
  if (!dropdown) return;
  
  if (list.length === 0) {
    dropdown.innerHTML = `
      <div style="padding: 1rem; text-align: center; color: var(--text-muted); font-size: 0.9rem;">
        ${(typeof currentLang !== 'undefined' && currentLang === 'ar') ? 'لا توجد منتجات مطابقة' : 'No matching products'}
      </div>
    `;
    return;
  }
  
  const currency = getCurrency();
  dropdown.innerHTML = list.map(prod => {
    const isAr = (typeof currentLang !== 'undefined' && currentLang === 'ar');
    let stockBadgeClass = 'badge-completed';
    let stockText = isAr ? `متوفر (${prod.stock})` : `In Stock (${prod.stock})`;
    
    if (prod.stock === 0 || prod.status === 'Out of Stock') {
      stockBadgeClass = 'badge-cancelled';
      stockText = isAr ? 'نفذت الكمية' : 'Out of Stock';
    } else if (prod.stock <= 10) {
      stockBadgeClass = 'badge-pending';
      stockText = isAr ? `منخفض (${prod.stock})` : `Low Stock (${prod.stock})`;
    }
    
    const avatarText = prod.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
    const avatarHtml = prod.image_url 
      ? `<img src="${prod.image_url}" style="width: 100%; height: 100%; object-fit: cover;">`
      : `<span style="font-weight: 800; font-size: 0.85rem; color: var(--primary);">${avatarText}</span>`;
      
    return `
      <div class="dropdown-item-product" 
           onmousedown="window.selectProduct(${index}, '${prod.name.replace(/'/g, "\\'")}')"
           style="display: flex; align-items: center; justify-content: space-between; padding: 0.8rem 1rem; border-bottom: 1px solid var(--border-color); cursor: pointer; transition: background 0.2s;">
        <div style="display: flex; align-items: center; gap: 0.8rem;">
          <div style="width: 40px; height: 40px; border-radius: var(--radius-sm); overflow: hidden; background: var(--bg-body); display: flex; align-items: center; justify-content: center; border: 1px solid var(--border-color); flex-shrink: 0;">
            ${avatarHtml}
          </div>
          <div style="display: flex; flex-direction: column; text-align: start;">
            <span style="font-weight: 700; color: var(--text-main); font-size: 0.95rem;">${prod.name}</span>
            <span style="font-size: 0.8rem; color: var(--text-muted);">${prod.sku || 'No SKU'}</span>
          </div>
        </div>
        
        <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 0.2rem;">
          <span style="font-weight: 800; color: var(--primary); font-size: 0.95rem;">${prod.price} ${currency}</span>
          <span class="badge ${stockBadgeClass}" style="font-size: 0.75rem; padding: 0.1rem 0.4rem;">
            ${stockText}
          </span>
        </div>
      </div>
    `;
  }).join('');
}

// ============================================================
// Totals Calculation
// ============================================================
function calculateTotals() {
  const currency = getCurrency();
  let subtotal = 0;
  let lineDiscounts = 0;
  let tax = 0;

  currentInvoiceItems.forEach(item => {
    const qty = parseFloat(item.qty) || 0;
    const price = parseFloat(item.price) || 0;
    const lineSub = qty * price;
    const lineDisc = parseFloat(item.discount) || 0;
    const taxRate = item.taxRate !== undefined ? parseFloat(item.taxRate) : 15;

    subtotal += lineSub;
    lineDiscounts += lineDisc;
    
    const taxableAmount = Math.max(0, lineSub - lineDisc);
    tax += taxableAmount * (taxRate / 100);
  });

  // Global Coupon Discount
  let globalDiscount = 0;
  if (currentAppliedCoupon) {
    const remainingSubtotal = Math.max(0, subtotal - lineDiscounts);
    if (currentAppliedCoupon.type === 'percentage') {
      globalDiscount = remainingSubtotal * (currentAppliedCoupon.value / 100);
    } else {
      globalDiscount = currentAppliedCoupon.value;
    }
  }

  let totalDiscount = lineDiscounts + globalDiscount;
  let grandTotal = Math.max(0, subtotal - totalDiscount) + tax;

  // Deposit Deduction (if exists)
  const depositEl = document.getElementById('inv-deposit-amount');
  const depositVal = depositEl ? (parseFloat(depositEl.value) || 0) : 0;
  grandTotal = Math.max(0, grandTotal - depositVal);

  const subtotalEl = document.getElementById('inv-subtotal');
  const discountEl = document.getElementById('inv-discount-val');
  const taxEl = document.getElementById('inv-tax');
  const grandTotalEl = document.getElementById('inv-grandtotal');

  if (subtotalEl) subtotalEl.innerText = `${currency} ${subtotal.toFixed(2)}`;
  if (discountEl) discountEl.innerText = `- ${currency} ${totalDiscount.toFixed(2)}`;
  if (taxEl) taxEl.innerText = `${currency} ${tax.toFixed(2)}`;
  if (grandTotalEl) grandTotalEl.innerText = `${currency} ${grandTotal.toFixed(2)}`;

  const discountRow = document.getElementById('inv-discount-row');
  if (discountRow) {
    if (totalDiscount > 0) {
      discountRow.style.display = 'flex';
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

  // Customer Search Autocomplete — reads from DB
  const custSearch = document.getElementById('create-invoice-search');
  const custResults = document.getElementById('create-invoice-search-results');

  if (custSearch) {
    let debounceTimer;
    custSearch.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(async () => {
        let val = e.target.value.toLowerCase();
        if (val.length < 2) {
          if (custResults) custResults.style.display = 'none';
          return;
        }

        const dbCustomers = await DbService.getCustomers();
        let matches = dbCustomers.filter(c =>
          (c.name && c.name.toLowerCase().includes(val)) || (c.phone && c.phone.includes(val))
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
      }, 300);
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
window.selectCustomer = async function(phone) {
  const dbCustomers = await DbService.getCustomers();
  const cust = dbCustomers.find(c => c.phone === phone);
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
// Edit Invoice functionality
// ============================================================
let currentEditingInvoiceId = null;

window.openInvoiceForEdit = async function(id) {
  const invoices = await DbService.getInvoices();
  const inv = invoices.find(i => i.id === id);
  if (!inv) return;

  currentEditingInvoiceId = id;
  
  // Populate form
  document.getElementById('inv-customer-name').value = inv.customerName || '';
  document.getElementById('inv-customer-phone').value = inv.phone || '';
  document.getElementById('inv-customer-email').value = inv.email || '';
  document.getElementById('inv-customer-taxid').value = inv.taxId || '';
  document.getElementById('inv-customer-address').value = inv.address || '';
  document.getElementById('inv-date').value = inv.date || '';
  document.getElementById('inv-due-date').value = inv.dueDate || '';
  
  if (inv.coupon) {
    document.getElementById('inv-coupon-input').value = inv.coupon;
    currentAppliedCoupon = { code: inv.coupon, type: 'percentage', value: 0 }; // simplified
  } else {
    document.getElementById('inv-coupon-input').value = '';
    currentAppliedCoupon = null;
  }

  try {
    currentInvoiceItems = typeof inv.items === 'string' ? JSON.parse(inv.items) : (inv.items || []);
  } catch (e) {
    currentInvoiceItems = [];
  }
  
  if (currentInvoiceItems.length === 0) {
    currentInvoiceItems.push({ name: '', desc: '', qty: 1, price: 0 });
  }

  // Switch to create page
  document.getElementById('invoices-page').style.display = 'none';
  document.getElementById('create-invoice-page').style.display = 'block';
  
  renderInvoiceItems();
};

// ============================================================
// Save Invoice (with persistence + auto-save customer)
// ============================================================
async function saveInvoice(status) {
  const name = (document.getElementById('inv-customer-name')?.value || '').trim();
  const phone = (document.getElementById('inv-customer-phone')?.value || '').trim();
  const email = (document.getElementById('inv-customer-email')?.value || '').trim();
  const taxId = (document.getElementById('inv-customer-taxid')?.value || '').trim();
  const address = (document.getElementById('inv-customer-address')?.value || '').trim();
  const date = (document.getElementById('inv-date')?.value || new Date().toISOString().split('T')[0]);
  const dueDate = (document.getElementById('inv-due-date')?.value || null);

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
  
  if (typeof Swal !== 'undefined') {
    Swal.fire({
      title: 'جاري الحفظ...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });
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

  const targetId = currentEditingInvoiceId || ('INV-' + Math.floor(10000 + Math.random() * 90000).toString());

  const newInvoice = {
    id: targetId,
    customerName: name,
    phone: phone,
    email: email,
    total: grandTotal,
    status: status,
    date: date,
    due_date: dueDate,
    coupon: currentAppliedCoupon ? currentAppliedCoupon.code : '',
    items: JSON.parse(JSON.stringify(currentInvoiceItems))
  };

  const result = await DbService.saveInvoice(newInvoice);
  if (!result.success) {
      if (typeof Swal !== 'undefined') {
          Swal.fire('خطأ!', 'فشل الحفظ: ' + (result.error?.message || result.error), 'error');
      }
      return;
  }

  // Auto-save customer if they don't already exist
  const dbCustomers = await DbService.getCustomers();
  const existingCustomer = dbCustomers.find(c =>
    c.phone === phone || c.name.toLowerCase() === name.toLowerCase()
  );
  if (!existingCustomer) {
    await DbService.saveCustomer({ name, phone, email, taxId, address });
  }

  // Reset form
  ['inv-customer-name', 'inv-customer-phone', 'inv-customer-email',
   'inv-customer-taxid', 'inv-customer-address', 'inv-coupon-input', 'inv-date', 'inv-due-date'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const msgBox = document.getElementById('inv-coupon-msg');
  if (msgBox) msgBox.style.display = 'none';

  currentInvoiceItems = [{ name: '', desc: '', qty: 1, price: 0 }];
  currentAppliedCoupon = null;
  const savedId = targetId;
  currentEditingInvoiceId = null; // Clear edit tracking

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
      text: `تم حفظ الفاتورة #${savedId} كـ ${status === 'Paid' ? 'مدفوعة' : 'مسودة'}.`,
      icon: 'success',
      confirmButtonText: 'حسناً',
      confirmButtonColor: '#2563eb'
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

window.resetInvoiceForm = function() {
  ['inv-customer-name', 'inv-customer-phone', 'inv-customer-email',
   'inv-customer-taxid', 'inv-customer-address', 'inv-coupon-input', 'inv-date', 'inv-due-date',
   'cust-trade-name', 'cust-firstname', 'cust-lastname', 'cust-building', 'cust-street', 'cust-secondary', 'cust-crnumber',
   'inv-due-days', 'inv-deposit-amount', 'inv-shipping-address'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const msgBox = document.getElementById('inv-coupon-msg');
  if (msgBox) msgBox.style.display = 'none';

  // Prefill default dates
  const today = new Date().toISOString().split('T')[0];
  const dateEl = document.getElementById('inv-date');
  const issueEl = document.getElementById('inv-date-issue');
  if (dateEl) dateEl.value = today;
  if (issueEl) issueEl.value = today;

  currentInvoiceItems = [{ name: '', desc: '', qty: 1, price: 0, discount: 0, taxRate: 15 }];
  currentAppliedCoupon = null;
  currentEditingInvoiceId = null;
  
  // Reset checkboxes and radio buttons
  const radioInd = document.getElementById('cust-type-ind');
  if (radioInd) radioInd.checked = true;
  const groupTrade = document.getElementById('group-trade-name');
  if (groupTrade) groupTrade.style.display = 'none';
  const groupNames = document.getElementById('group-names');
  if (groupNames) groupNames.style.display = 'grid';
  const shippingCheck = document.getElementById('cust-shipping-check');
  if (shippingCheck) shippingCheck.checked = false;
  const advancedFields = document.getElementById('advanced-customer-fields');
  if (advancedFields) advancedFields.style.display = 'none';
  const btnToggleAdvanced = document.getElementById('btn-toggle-advanced-customer');
  if (btnToggleAdvanced) btnToggleAdvanced.textContent = 'متقدم';

  renderInvoiceItems();
};
