// Mock Database
let invoicesDB = [
    { id: 'INV-26001', customerName: 'Ahmed Hassan', phone: '+966 50 123 4567', email: 'ahmed@example.com', total: 1250.00, status: 'Paid', date: '2026-06-01', coupon: 'SUMMER50' },
    { id: 'INV-26002', customerName: 'Sarah Khaled', phone: '+966 55 987 6543', email: 'sarah@example.com', total: 450.00, status: 'Draft', date: '2026-06-05', coupon: '' }
];

let couponsDB = [
    { code: 'SUMMER50', type: 'percentage', value: 50 },
    { code: 'WELCOME100', type: 'fixed', value: 100 }
];

let customersDB = [
    { name: 'Ahmed Hassan', phone: '+966 50 123 4567', email: 'ahmed@example.com', taxId: '300000000000001', address: 'Riyadh, Olaya' },
    { name: 'Sarah Khaled', phone: '+966 55 987 6543', email: 'sarah@example.com', taxId: '300000000000002', address: 'Jeddah, Rawdah' },
    { name: 'Layla Nour', phone: '+966 50 999 8888', email: 'layla.nour@example.com', taxId: '', address: 'Dammam' }
];

let productsDB = [
    { name: 'تصميم واجهة مستخدم احترافية', price: 2500, desc: 'تصميم واجهة متكاملة' },
    { name: 'برمجة لوحة تحكم', price: 5000, desc: 'لوحة تحكم مع قاعدة بيانات' },
    { name: 'استضافة سنوية', price: 800, desc: 'استضافة سحابية مع دومين' },
    { name: 'إدارة حملة تسويقية', price: 1500, desc: 'حملة إعلانية لمدة شهر' }
];

// State
let currentInvoiceItems = [
    { name: '', desc: '', qty: 1, price: 0 }
];
let currentAppliedCoupon = null;
const TAX_RATE = 0.15;

document.addEventListener('DOMContentLoaded', () => {
    renderInvoicesTable();
    renderInvoiceItems();
    setupInvoiceEvents();
});

function renderInvoicesTable(filterText = '', statusFilter = 'All') {
    const tbody = document.getElementById('invoices-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    let filtered = invoicesDB.filter(inv => {
        const textMatch = inv.customerName.toLowerCase().includes(filterText.toLowerCase()) || inv.phone.includes(filterText) || inv.id.toLowerCase().includes(filterText.toLowerCase());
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
        let couponBadge = inv.coupon ? `<span class="badge" style="background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px dashed #10b981;">${inv.coupon}</span>` : `<span style="color: var(--text-muted); font-size: 0.85rem;">لا يوجد</span>`;
        
        let avatarText = inv.customerName.split(' ').map(w => w[0]).join('').substring(0,2).toUpperCase();
        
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
                <td><span class="order-date" style="font-family: monospace; direction:ltr; display:inline-block;">${inv.phone}</span></td>
                <td>${couponBadge}</td>
                <td><span class="order-total">SAR ${inv.total.toFixed(2)}</span></td>
                <td><span class="badge ${badgeClass}">${badgeText}</span></td>
                <td>
                  <button class="btn-secondary" onclick="printInvoice('${inv.id}')" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">طباعة PDF</button>
                </td>
            </tr>
        `;
    });
}

function renderInvoiceItems() {
    const tbody = document.getElementById('inv-items-body');
    if (!tbody) return;
    
    // Add datalist if it doesn't exist
    if (!document.getElementById('products-datalist')) {
        const datalist = document.createElement('datalist');
        datalist.id = 'products-datalist';
        datalist.innerHTML = productsDB.map(p => `<option value="${p.name}">`).join('');
        document.body.appendChild(datalist);
    }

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
                    <span style="position: absolute; inset-inline-end: 0.7rem; color: var(--text-muted); font-size: 0.8rem;">SAR</span>
                  </div>
                </td>
                <td style="font-weight: 800; vertical-align: top; padding-top: 1.2rem; color: var(--primary);">SAR ${total.toFixed(2)}</td>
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
    
    // Auto-fill logic
    if (field === 'name') {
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
    renderInvoiceItems();
}

function calculateTotals() {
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

    document.getElementById('inv-subtotal').innerText = `SAR ${subtotal.toFixed(2)}`;
    document.getElementById('inv-discount-val').innerText = `- SAR ${discount.toFixed(2)}`;
    document.getElementById('inv-tax').innerText = `SAR ${tax.toFixed(2)}`;
    document.getElementById('inv-grandtotal').innerText = `SAR ${grandTotal.toFixed(2)}`;
    
    const discountRow = document.getElementById('inv-discount-row');
    if (discount > 0) {
        discountRow.style.display = 'flex';
        discountRow.querySelector('span').innerText = `خصم الكوبون (${currentAppliedCoupon.code}):`;
    } else {
        discountRow.style.display = 'none';
    }
}

function setupInvoiceEvents() {
    // Invoices Search & Filter
    const searchInput = document.getElementById('invoices-search-input');
    const statusFilter = document.getElementById('invoices-status-filter');
    
    if (searchInput) searchInput.addEventListener('input', () => renderInvoicesTable(searchInput.value, statusFilter.value));
    if (statusFilter) statusFilter.addEventListener('change', () => renderInvoicesTable(searchInput.value, statusFilter.value));

    // Customer Search Autocomplete
    const custSearch = document.getElementById('create-invoice-search');
    const custResults = document.getElementById('create-invoice-search-results');
    
    if (custSearch) {
        custSearch.addEventListener('input', (e) => {
            let val = e.target.value.toLowerCase();
            if (val.length < 2) {
                custResults.style.display = 'none';
                return;
            }
            
            let matches = customersDB.filter(c => c.name.toLowerCase().includes(val) || c.phone.includes(val));
            if (matches.length > 0) {
                custResults.innerHTML = matches.map(c => `
                    <div style="padding: 0.8rem; border-bottom: 1px solid var(--border-color); cursor: pointer; display: flex; justify-content: space-between; align-items: center;" onclick="selectCustomer('${c.phone}')">
                        <div style="display: flex; flex-direction: column;">
                            <span style="font-weight: 700; color: var(--text-main);">${c.name}</span>
                            <span style="font-size: 0.85rem; color: var(--text-muted); direction: ltr; text-align: right;">${c.phone}</span>
                        </div>
                        <span class="badge badge-completed">عميل مسجل</span>
                    </div>
                `).join('');
                custResults.style.display = 'block';
            } else {
                custResults.style.display = 'none';
            }
        });
        
        // Hide on outside click
        document.addEventListener('click', (e) => {
            if (!custSearch.contains(e.target) && !custResults.contains(e.target)) {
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

    // Apply Coupon Button
    const applyCouponBtn = document.getElementById('inv-apply-coupon-btn');
    if (applyCouponBtn) {
        applyCouponBtn.addEventListener('click', () => {
            const code = document.getElementById('inv-coupon-input').value.toUpperCase();
            const msgBox = document.getElementById('inv-coupon-msg');
            
            if (!code) return;
            
            const coupon = couponsDB.find(c => c.code === code);
            if (coupon) {
                currentAppliedCoupon = coupon;
                msgBox.style.display = 'flex';
                msgBox.style.background = 'rgba(16, 185, 129, 0.1)';
                msgBox.style.borderRightColor = '#10b981';
                msgBox.style.color = '#10b981';
                let typeText = coupon.type === 'percentage' ? `${coupon.value}%` : `SAR ${coupon.value}`;
                msgBox.querySelector('span').innerText = `تم التحقق! كوبون (${code}) فعّال ويعطي خصم بقيمة ${typeText}.`;
                calculateTotals();
            } else {
                currentAppliedCoupon = null;
                msgBox.style.display = 'flex';
                msgBox.style.background = 'rgba(239, 68, 68, 0.1)';
                msgBox.style.borderRightColor = '#ef4444';
                msgBox.style.color = '#ef4444';
                msgBox.querySelector('span').innerText = `خطأ! الكوبون (${code}) غير صالح أو منتهي.`;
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

window.selectCustomer = function(phone) {
    const cust = customersDB.find(c => c.phone === phone);
    if (cust) {
        document.getElementById('inv-customer-name').value = cust.name;
        document.getElementById('inv-customer-phone').value = cust.phone;
        document.getElementById('inv-customer-email').value = cust.email || '';
        document.getElementById('inv-customer-taxid').value = cust.taxId || '';
        document.getElementById('inv-customer-address').value = cust.address || '';
        document.getElementById('create-invoice-search').value = '';
        document.getElementById('create-invoice-search-results').style.display = 'none';
        
        // Change badge
        const headerBadge = document.querySelector('#create-invoice-page .badge-pending');
        if (headerBadge) {
            headerBadge.className = 'badge badge-completed';
            headerBadge.innerText = 'تم التعبئة التلقائية';
        }
    }
}

function saveInvoice(status) {
    const name = document.getElementById('inv-customer-name').value;
    const phone = document.getElementById('inv-customer-phone').value;
    
    if (!name || !phone) {
        alert("يرجى إدخال اسم العميل ورقم الجوال على الأقل.");
        return;
    }
    
    if (currentInvoiceItems.length === 0) {
        alert("يجب إضافة عنصر واحد على الأقل للفاتورة.");
        return;
    }
    
    let subtotal = currentInvoiceItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
    let discount = 0;
    if (currentAppliedCoupon) {
        discount = currentAppliedCoupon.type === 'percentage' ? subtotal * (currentAppliedCoupon.value / 100) : currentAppliedCoupon.value;
    }
    let grandTotal = (subtotal - discount) + ((subtotal - discount) * TAX_RATE);
    
    const newId = 'INV-' + (26000 + invoicesDB.length + 1);
    
    invoicesDB.unshift({
        id: newId,
        customerName: name,
        phone: phone,
        email: document.getElementById('inv-customer-email').value,
        total: grandTotal,
        status: status,
        date: new Date().toISOString().split('T')[0],
        coupon: currentAppliedCoupon ? currentAppliedCoupon.code : ''
    });
    
    // Reset Form
    document.getElementById('inv-customer-name').value = '';
    document.getElementById('inv-customer-phone').value = '';
    document.getElementById('inv-customer-email').value = '';
    document.getElementById('inv-customer-taxid').value = '';
    document.getElementById('inv-customer-address').value = '';
    document.getElementById('inv-coupon-input').value = '';
    document.getElementById('inv-coupon-msg').style.display = 'none';
    
    currentInvoiceItems = [{ name: '', desc: '', qty: 1, price: 0 }];
    currentAppliedCoupon = null;
    
    renderInvoiceItems();
    renderInvoicesTable();
    
    // Switch Page
    document.getElementById('create-invoice-page').style.display = 'none';
    document.getElementById('invoices-page').style.display = 'block';
    
    if (typeof Swal !== 'undefined') {
        Swal.fire({
            title: 'تم الحفظ!',
            text: `تم حفظ الفاتورة #${newId} كـ ${status === 'Paid' ? 'مدفوعة' : 'مسودة'}.`,
            icon: 'success',
            confirmButtonText: 'حسناً'
        });
    } else {
        alert(`تم حفظ الفاتورة #${newId} كـ ${status === 'Paid' ? 'مدفوعة' : 'مسودة'}.`);
    }
}

window.printInvoice = function(id) {
    const inv = invoicesDB.find(i => i.id === id);
    if (!inv) return;
    
    // A simple print representation
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html dir="rtl">
        <head>
            <title>فاتورة ${inv.id}</title>
            <style>
                body { font-family: Tahoma, Arial, sans-serif; padding: 40px; color: #333; }
                .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
                .details { margin-bottom: 30px; }
                .total { font-size: 24px; font-weight: bold; margin-top: 30px; border-top: 2px solid #333; padding-top: 20px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Copra Dashboard</h1>
                <h2>فاتورة ضريبية</h2>
                <p>رقم الفاتورة: ${inv.id}</p>
                <p>التاريخ: ${inv.date}</p>
                <p>الحالة: <strong>${inv.status === 'Paid' ? 'مدفوعة' : 'مسودة'}</strong></p>
            </div>
            <div class="details">
                <h3>بيانات العميل:</h3>
                <p>الاسم: ${inv.customerName}</p>
                <p>الجوال: <span style="direction:ltr; display:inline-block;">${inv.phone}</span></p>
            </div>
            <div class="total">
                الإجمالي النهائي (شامل الضريبة): SAR ${inv.total.toFixed(2)}
            </div>
            <script>
                window.onload = function() { window.print(); }
            </script>
        </body>
        </html>
    `);
    printWindow.document.close();
}
