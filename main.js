

const btn=document.getElementById("theme-btn");
const bodyElement=document.body;
const currentTheme=localStorage.getItem("apex-theme");

if(currentTheme==="dark"){
    bodyElement.classList.add("dark");
}else{
    bodyElement.classList.remove("dark");
}
btn.addEventListener("click",()=>{
    bodyElement.classList.toggle("dark");
    if(bodyElement.classList.contains("dark")){
        localStorage.setItem("apex-theme","dark");
    }else{
        localStorage.setItem("apex-theme","light");
    }
})
const sideBarLinks=document.querySelectorAll(".menu-item-link");
const pages=document.querySelectorAll(".page-section");
let opButton=document.querySelectorAll(".open-modal-btn");
let closeBtn=document.querySelectorAll(".close-modal-btn");
opButton.forEach((btn)=>{
    btn.addEventListener("click",()=>{
        const modalName=btn.getAttribute("data-modal");
        const modal=document.getElementById(modalName);
        modal.classList.add("active")
    })
})
closeBtn.forEach((btn)=>{
    btn.addEventListener("click",()=>{
        const modal=btn.closest(".modal-overlay");
        modal.classList.remove("active")
    })
})
// 4. لوجيك القفل عند الضغط على الخلفية الشفافة (Overlay)
window.addEventListener("click", (event) => {
    // لو العنصر اللي صباعك ضغط عليه بجد شايل كلاس الأوفرلاي
    if (event.target.classList.contains("modal-overlay")) {
        event.target.classList.remove("active"); // اقفله فوراً
    }
});
function renderRevenueChart() {
    const revenueCtx = document.getElementById('revenueChart');
    if (!revenueCtx) return; // تأمين لو الـ canvas مش موجود في الصفحة دي

    // لو الـ Chart مرسوم قبل كده امسحه واعمله من جديد عشان ما يضربش
    if (window.myRevenueChart) {
        window.myRevenueChart.destroy();
    }

    window.myRevenueChart = new Chart(revenueCtx.getContext('2d'), {
        type: 'line',
        data: {
            labels: AppConfig.revenueAnalytics.months,
            datasets: [{
                label: `Monthly Revenue (${AppConfig.currency})`, // بيقرأ العملة لوحده!
                data: AppConfig.revenueAnalytics.earnings,
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                tension: 0.4,
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}
function renderSalesChart(){
    const salesCtx=document.getElementById("salesChart");
    if(!salesCtx){
        return;
    }
    if (window.mySalesChart) {
        window.mySalesChart.destroy();
    }
    window.mySalesChart=new Chart(salesCtx.getContext("2d"),{
     type: 'doughnut', 
        data: {
            labels: AppConfig.categorySalesAnalytics.categories, // بيقرأ الأقسام ديناميكياً
datasets: [{
    data: AppConfig.categorySalesAnalytics.salesCount,
                backgroundColor: [
                    '#2563eb', 
                    '#9333ea', 
                    '#0d9488'  
                ],
                borderWidth: 2,
                borderColor: 'transparent' // شيل الحدود عشان التصميم يطلع فخم وسامبل
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom' // خلى أسماء الخدمات تظهر تحت الدائرة مش فوقها
                }
            }
        }
    });
}   
    
// 2. روح بقى للوجيك الـ SPA القديم بتاعك (بتاع تنقل الروابط) 
// وجوه الـ click، شيك لو الأدمن رايح لصفحة الـ Analytics، نادى على الدالة فوراً!
// Toggle submenu accordions & route main sidebar links
sideBarLinks.forEach(link => {
    link.addEventListener("click", function(event){
        event.preventDefault();
        
        if (link.classList.contains("has-submenu")) {
            link.parentElement.classList.toggle("show");
            return;
        }
        
        const targetPage = link.getAttribute("data-target");
        if (!targetPage) return;
        
        pages.forEach((page) => { page.style.display = "none"; }); 
        
        // Clear all active classes
        document.querySelectorAll(".menu-item").forEach(item => item.classList.remove("active"));
        document.querySelectorAll(".submenu-link").forEach(item => item.classList.remove("active"));
        
        const targetElement = document.getElementById(targetPage);
        if (targetElement) targetElement.style.display = "block";
        
        link.parentElement.classList.add("active");

        if (targetPage === "analytics-page") {
            renderRevenueChart();
            renderSalesChart();
        } else if (targetPage === "users-page") {
            renderUsersTable();
        }
    });
});

// Submenu routing
const subMenuLinks = document.querySelectorAll(".submenu-link");
subMenuLinks.forEach(link => {
    link.addEventListener("click", function(event){
        event.preventDefault();
        
        const targetPage = link.getAttribute("data-target");
        if (!targetPage) return;
        
        pages.forEach((page) => { page.style.display = "none"; });
        
        // Clear all active classes
        document.querySelectorAll(".menu-item").forEach(item => item.classList.remove("active"));
        document.querySelectorAll(".submenu-link").forEach(item => item.classList.remove("active"));
        
        const targetElement = document.getElementById(targetPage);
        if (targetElement) targetElement.style.display = "block";
        
        link.classList.add("active");
        link.closest(".menu-item").classList.add("active");

        // Trigger modular page switch handler
        if (typeof window.onPageSwitch === 'function') {
            window.onPageSwitch(targetPage);
        }
    });
});



// 1. توحيد اسم المصفوفة للجمع لتجنب تضارب الملفات
let productsList = JSON.parse(localStorage.getItem('my_products')) || AppConfig.defaultProducts;

async function renderProductsTable() {
    const tableBody = document.querySelector("#products-page tbody");
    if (!tableBody) return;
    
    tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem;">جاري تحميل المنتجات...</td></tr>`;
    
    const productsList = await DbService.getProducts();
    tableBody.innerHTML = "";
    
    if (!productsList || productsList.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem;">لا توجد منتجات.</td></tr>`;
        return;
    }
    
    productsList.forEach((product) => {
        const badgeStatus = product.status === "Active" ? "badge-completed" : (product.status === "Draft" ? "badge-pending" : "badge-cancelled");
        const avatarText = product.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
        
        const avatarHtml = product.image_url 
            ? `<img src="${product.image_url}" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">`
            : avatarText;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td><span class="order-id">${product.sku || '#PROD-' + product.id.substring(0,5)}</span></td>
            <td>
              <div class="customer-cell">
                <div class="customer-avatar-gradient" style="${product.image_url ? 'background:transparent;' : ''}">${avatarHtml}</div>
                <div class="customer-info">
                  <span class="customer-name">${product.name}</span>
                  <span class="customer-email">${product.category || 'N/A'}</span>
                </div>
              </div>
            </td>
            <td><span class="order-total">${product.price} ${AppConfig.currency}</span></td>
            <td><span class="order-date">${product.stock} units</span></td>
            <td><span>${product.cost_price ? product.cost_price + ' ' + AppConfig.currency : '-'}</span></td>
            <td>
              <span class="badge ${badgeStatus}">
                <span>${product.status || 'Active'}</span>
              </span>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    // Apply current language translations to newly rendered elements
    if (typeof switchLanguage === 'function' && typeof currentLang !== 'undefined') {
        switchLanguage(currentLang);
    }
    
    if (typeof enforceUIPermissions === 'function') {
        enforceUIPermissions();
    }
}

// 🔥 خطوة تكتيكية: تشغيل الدالة فوراً عشان ترسم المنتجات الـ 3 أول ما الصفحة تفتح
renderProductsTable();

const prodModal = document.getElementById("product-form");
if (prodModal) {
    // Handle Image Preview and Base64 conversion
    let currentImageBase64 = null;
    const imageInput = document.getElementById("prod-image");
    const previewDiv = document.getElementById("prod-image-preview");
    
    if (imageInput && previewDiv) {
        imageInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    currentImageBase64 = event.target.result;
                    previewDiv.innerHTML = `<img src="${currentImageBase64}" style="max-height: 100px; border-radius: var(--radius-sm);">`;
                    previewDiv.style.display = 'block';
                };
                reader.readAsDataURL(file);
            } else {
                currentImageBase64 = null;
                previewDiv.style.display = 'none';
            }
        });
    }

    prodModal.addEventListener("submit", async function(e) {
        e.preventDefault(); 
        
        const prodId = document.getElementById("prod-id")?.value;
        const productName = document.getElementById("prod-name").value.trim();
        const productSku = document.getElementById("prod-sku")?.value.trim() || '';
        const productCost = document.getElementById("prod-cost")?.value || 0;
        const productPrice = document.getElementById("prod-price").value;
        const productQty = document.getElementById("prod-qty").value;
        const productCategory = document.getElementById("prod-category").value;
        const productStatus = document.getElementById("prod-status")?.value || 'Active';
        
        if (!productName || !productPrice || !productQty || !productCategory) {
            Swal.fire({
                title: 'Error!',
                text: 'Please fill in all the required fields.',
                icon: 'error',
                confirmButtonText: 'Try Again',
                confirmButtonColor: '#ef4444'
            });
            return; 
        }
        
        Swal.fire({
            title: 'جاري الحفظ...',
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading()
        });

        const newProduct = {
            id: prodId || ('PRD-' + Math.floor(1000 + Math.random() * 9000).toString()),
            name: productName,
            sku: productSku,
            cost_price: parseFloat(productCost) || null,
            price: parseFloat(productPrice),
            stock: parseInt(productQty, 10),
            category: productCategory,
            status: productStatus,
            image_url: currentImageBase64 || null
        }; 
        
        const result = await DbService.saveProduct(newProduct);
        if (result.success) {
            renderProductsTable();
            prodModal.reset();
            currentImageBase64 = null;
            if (previewDiv) previewDiv.style.display = 'none';
            
            const modal = prodModal.closest(".modal-overlay");
            if (modal) modal.classList.remove("active");
            
            Swal.fire({
                title: 'Product Saved!',
                text: `"${productName}" has been successfully saved to your inventory.`,
                icon: 'success',
                confirmButtonText: 'Great',
                confirmButtonColor: '#2563eb'
            });
        } else {
            Swal.fire('خطأ!', 'فشل الحفظ: ' + (result.error?.message || result.error), 'error');
        }
    });
}
// End Of Add Product Section
// ************************************
//Start Add Copoun Section
// 1. الخزان (اسم موحد بالـ O)
let copounsList = JSON.parse(localStorage.getItem('my_coupons')) || AppConfig.defaultCoupons;

// 2. المطبعة (اسم موحد)
function renderCopounsTable(){
    const tableBody = document.getElementById("coupons-table-body");
    if(!tableBody) return;
    tableBody.innerHTML = "";
    
    // بنلف على الخزان الموحد
    copounsList.forEach((coupon) => {
        const badgeStatus = coupon.status === "Active" ? "badge-completed" : "badge-cancelled";
        const avatarText = coupon.name.split(' ').map(w => w[0]).join('').substring(0,2).toUpperCase();
        
        const row = document.createElement("tr");
        row.innerHTML = `
        <td><span class="order-id">#${coupon.code}</span></td>
        <td>
          <div class="customer-cell">
            <div class="customer-avatar-gradient ${coupon.avatarClass || ""}">${avatarText}</div>
            <div class="customer-info">
              <span class="customer-name">${coupon.name}</span>
              <span class="customer-email">${coupon.type}</span>
            </div>
          </div>
        </td>
        <td><span class="order-total">${coupon.value}</span></td>
        <td><span class="order-date">${coupon.expiry}</span></td>
        <td>
          <span class="badge ${badgeStatus}">
            <span data-i18n="badge_${coupon.status.toLowerCase().replace(/\s+/g, '_')}">${coupon.status}</span>
          </span>
        </td>`;
        tableBody.appendChild(row);
    });
    
    if (typeof switchLanguage === 'function' && typeof currentLang !== 'undefined') {
        switchLanguage(currentLang);
    }
    
    if (typeof enforceUIPermissions === 'function') {
        enforceUIPermissions();
    }
}

// تشغيل مبدئي أول ما الصفحة تفتح
renderCopounsTable();

// 3. الموتور المحمي من الـ ReferenceError
const couponModal = document.getElementById("coupon-form");
if(couponModal){
    couponModal.addEventListener("submit", function(e){
        e.preventDefault();
        
        const couponCode = document.getElementById("coupon-code").value;
        const couponType = document.getElementById("coupon-type").value;
        const couponValue = document.getElementById("coupon-value").value;
        const couponExpiry = document.getElementById("coupon-expiry").value;
        
        if(!couponCode || !couponType || !couponValue || !couponExpiry){
            Swal.fire({
                title: 'Error!',
                text: 'Please fill in all the required fields.',
                icon: 'error',
                confirmButtonText: 'Try Again',
                confirmButtonColor: '#ef4444'
            });
            return; 
        }
        
        const newCoupon = {
            code: couponCode.toUpperCase().replace(/\s+/g, ''), 
            name: couponType === "percentage" ? `Discount ${couponValue}%` : `Save $${couponValue}`, 
            type: couponType === "percentage" ? "Percentage Discount" : "Fixed Discount", 
            value: couponType === "percentage" ? `${couponValue}%` : `$${parseFloat(couponValue).toFixed(2)}`, 
            expiry: couponExpiry,
            status: "Active",
            avatarClass: "avatar-purple"
        };
        
        // 🔥 ضخ في الخزان الموحد (السطر اللي كان بيضرب عندك)
        copounsList.push(newCoupon);
        
        localStorage.setItem('my_coupons', JSON.stringify(copounsList));
        // إعادة الرسم بالدالة الموحدة
        renderCopounsTable();

        couponModal.reset();
        
        const modal = couponModal.closest(".modal-overlay");
        if(modal) modal.classList.remove("active");
        
        Swal.fire({
            title: 'Coupon Added!',
            text: `The coupon "${newCoupon.code}" has been successfully saved.`,
            icon: 'success',
            confirmButtonText: 'Great',
            confirmButtonColor: '#2563eb',
            background: document.body.classList.contains('dark') ? '#0e1320' : '#ffffff',
            color: document.body.classList.contains('dark') ? '#f3f4f6' : '#0f172a'
        });
    });
}
// تشغيل مكتبة التاريخ الذكي على حقل تاريخ انتهاء الكوبون
flatpickr("#coupon-expiry", {
    dateFormat: "Y-m-d", // تنسيق التاريخ (سنة-شهر-يوم)
    minDate: "today",    // تأمين: الأدمن ما يقدرش يختار تاريخ قديم انتهى خلاص!
    theme: document.body.classList.contains('dark') ? 'dark' : 'default' // اختيار الثيم حسب حالة الداشبورد
});
// ====== موتور السحب والإفلات لجدول المنتجات ======
const productsTableBody = document.querySelector("#products-page tbody");

if (productsTableBody) {
    Sortable.create(productsTableBody, {
        animation: 150, // سرعة الأنيميشن بالملي ثانية وهي السطور بتبدل مع بعضها
        ghostClass: 'sortable-ghost', // كلاس CSS وهمي بيشتغل والسطر ممسوح في الهواء (شفاف)
        onEnd: function (evt) {
            
            // 🔥 حركة الـ Seniors: تحديث المصفوفة الحقيقية في الخلفية بناءً على الترتيب الجديد!
            const movedItem = productsList.splice(evt.oldIndex, 1)[0];
            productsList.splice(evt.newIndex, 0, movedItem);
        }
    });
}
// 1. خزان الأوردرات الذكي: بيقرأ من المتصفح أو يبدأ بمصفوفة افتراضية فاضية/مبدئية
// 1. خزان الأوردرات الذكي: يقرأ من المتصفح أو يحمل داتا افتراضية متوافقة مع الـ Config
let ordersList = JSON.parse(localStorage.getItem('my_orders')) || AppConfig.defaultOrders;

// 2. مطبعة رسم جدول الأوردرات (دي اللي كانت ناقصة عشان الأوردر ينزل!)
function renderOrdersTable() {
    const tableBody = document.getElementById("orders-table-body");
    if (!tableBody) return; // حارس عشان لو الجدول مش في الصفحة الكود ميضربش

    tableBody.innerHTML = ""; // تصفير الجدول قبل الرسم

    ordersList.forEach((order) => {
        // تحديد لون البادج بناءً على الحالة
        let badgeClass = "badge-completed";
        if (order.status === "Pending") badgeClass = "badge-pending";
        if (order.status === "Cancelled") badgeClass = "badge-cancelled";

        // توليد أول حرفين من الاسم كـ Avatar فخم
        const avatarText = order.customer.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
const row = document.createElement("tr");
row.innerHTML = `
    <td><span class="order-id">#ORD-${order.id}</span></td>
    
    <td>
      <div class="customer-cell">
        <div class="customer-avatar-gradient">${avatarText}</div>
        <div class="customer-info">
          <span class="customer-name">${order.customer}</span>
          <span class="customer-email">${order.email}</span>
        </div>
      </div>
    </td>
    
    <td><span class="order-date">${order.date}</span></td>
        <td><span class="order-total">${order.total} ${AppConfig.currency}</span></td>
    <td>
      <span class="badge ${badgeClass}">
        <span data-i18n="badge_${order.status.toLowerCase().replace(/\s+/g, '_')}">${order.status}</span>
      </span>
    </td>
    <td>
      <button class="btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.85rem; display: flex; align-items: center; gap: 0.4rem;" onclick="prefillInvoiceFromOrder('${order.id}')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 14px; height: 14px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>
        إنشاء فاتورة
      </button>
    </td>
`;
        tableBody.appendChild(row);
    });
    
    if (typeof switchLanguage === 'function' && typeof currentLang !== 'undefined') {
        switchLanguage(currentLang);
    }
    
    if (typeof enforceUIPermissions === 'function') {
        enforceUIPermissions();
    }
}

// تشغيل مبدئي لرسم الجدول أول ما الصفحة تفتح
renderOrdersTable();

// 3. موتور استقبال فورمة الأوردر المتقفل
const orderForm = document.getElementById("order-form");
if (orderForm) {
    orderForm.addEventListener("submit", async function(e) {
        e.preventDefault();

        const custName = document.getElementById("order-customer-name").value.trim();
        const custEmail = document.getElementById("order-customer-email").value.trim();
        const ordStatus = document.getElementById("order-status").value;
        const ordTotal = document.getElementById("order-total-val").value;
        const ordDate = document.getElementById("order-date-val").value;

        if (!custName || !custEmail || !ordStatus || !ordTotal || !ordDate) {
            Swal.fire({
                title: 'Error!',
                text: 'Please fill in all the required fields.',
                icon: 'error',
                confirmButtonText: 'Try Again',
                confirmButtonColor: '#ef4444'
            });
            return;
        }

        Swal.fire({
            title: 'جاري إنشاء الطلب...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        // 1. Create Order
        const newOrderId = 'ORD-' + Math.floor(1026 + Math.random() * 9000).toString();
        const newOrder = {
            id: newOrderId,
            customer: custName,
            email: custEmail,
            total: parseFloat(ordTotal).toFixed(2),
            date: ordDate,
            status: ordStatus
        };

        const orderResult = await DbService.saveOrder(newOrder);

        if (!orderResult.success) {
            Swal.fire('Error', 'فشل حفظ الطلب: ' + (orderResult.error?.message || orderResult.error), 'error');
            return;
        }

        // 2. Auto-create Draft Invoice
        const newInvoiceId = 'INV-' + Math.floor(10000 + Math.random() * 90000).toString();
        const draftInvoice = {
            id: newInvoiceId,
            client: custName,
            email: custEmail,
            total: parseFloat(ordTotal),
            subtotal: parseFloat(ordTotal),
            status: 'Draft',
            date: ordDate,
            items: [{ name: `طلب #${newOrderId}`, desc: 'فاتورة مسودة مُنشأة تلقائياً من الطلب', qty: 1, price: parseFloat(ordTotal) }],
            order_id: newOrderId
        };

        await DbService.saveInvoice(draftInvoice);

        // 3. Create Customer if doesn't exist (Check by email)
        const customers = await DbService.getCustomers();
        const existingCustomer = customers.find(c => c.email === custEmail || c.name === custName);
        if (!existingCustomer) {
            await DbService.saveCustomer({
                name: custName,
                email: custEmail,
                status: 'Client'
            });
        }

        // Refresh Data
        renderOrdersTable();
        if (typeof updateLiveCounters === 'function') updateLiveCounters();

        orderForm.reset();
        const modal = orderForm.closest(".modal-overlay");
        if (modal) modal.classList.remove("active");

        Swal.fire({
            title: 'Order Created!',
            text: `Order for ${custName} and its draft invoice have been successfully generated.`,
            icon: 'success',
            confirmButtonText: 'Great',
            confirmButtonColor: '#2563eb',
            background: document.body.classList.contains('dark') ? '#0e1320' : '#ffffff',
            color: document.body.classList.contains('dark') ? '#f3f4f6' : '#0f172a'
        });
    });
}

// 4. دالة العدادات الحية لتحديث كروت الداشبورد من المصفوفات
flatpickr("#order-date-val", {
    dateFormat: "Y-m-d",
    minDate: "today",
    theme: document.body.classList.contains('dark') ? 'dark' : 'default'
});

// ==========================================================
// Live Dashboard Counters — calculates from localStorage
// ==========================================================
function updateLiveCounters() {
    // Fire and forget async call
    (async () => {
        const orders = await DbService.getOrders();
        const invoices = await DbService.getInvoices();
        const currency = typeof AppConfig !== 'undefined' ? AppConfig.currency : 'SAR';

        // Total Orders
        const totalOrdersEl = document.getElementById('total-orders-count');
        if (totalOrdersEl) totalOrdersEl.textContent = orders.length.toLocaleString();

        // Total Revenue (from paid invoices)
        const paidInvoices = invoices.filter(inv => inv.status === 'Paid');
        const totalRevenue = paidInvoices.reduce((sum, inv) => sum + (parseFloat(inv.total) || 0), 0);
        const revenueEl = document.getElementById('total-revenue-count');
        if (revenueEl) {
            revenueEl.textContent = `${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
        }

        // Net Profit (estimate ~66% of revenue)
        const netProfit = totalRevenue * 0.66;
        const netProfitEl = document.getElementById('net-profit-count');
        if (netProfitEl) {
            netProfitEl.textContent = `${netProfit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
        }

        // AOV (Average Order Value)
        const aovEl = document.getElementById('aov-count');
        if (aovEl) {
            const aov = orders.length > 0 ? (totalRevenue / orders.length) : 0;
            aovEl.textContent = `${aov.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
        }
    })();
}

// ==========================================================
// 5. Employee Profile Management & Supabase Config Sync
// ==========================================================

// Global state variables for profile photo
let profileAvatarBase64 = null;

// Supabase settings are now hardcoded — no UI needed
function initSupabaseSettings() {
    // Credentials are managed internally via supabase-config.js
    // No UI interaction needed
}

// Function to dynamically update profile avatar elements and header text
function updateProfileUI(user) {
    if (!user) return;
    
    // Fallback image / letters helper
    const initials = user.name ? user.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() : 'SK';
    profileAvatarBase64 = user.avatar || null;

    const setAvatar = (elementId, imageBase64, initialsText) => {
        const el = document.getElementById(elementId);
        if (!el) return;
        if (imageBase64) {
            el.innerHTML = `<img src="${imageBase64}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
            el.style.background = 'transparent';
        } else {
            el.textContent = initialsText;
            el.style.background = 'var(--bg-body)';
        }
    };

    // Update avatar inner divs
    setAvatar('settings-avatar-inner', user.avatar, initials);
    setAvatar('top-profile-avatar', user.avatar, initials);
    setAvatar('dropdown-profile-avatar', user.avatar, initials);

    // Update texts
    const topName = document.getElementById('top-profile-name');
    if (topName) topName.textContent = user.name || '';
    
    const topRole = document.getElementById('top-profile-role');
    if (topRole) topRole.textContent = user.role || 'User';
    
    const ddName = document.getElementById('dropdown-profile-name');
    if (ddName) ddName.textContent = user.name || '';
    
    const ddEmail = document.getElementById('dropdown-profile-email');
    if (ddEmail) ddEmail.textContent = user.email || '';

    // Sidebar
    const sidebarName = document.querySelector('.sidebar .user-name');
    if (sidebarName) sidebarName.textContent = user.name || '';

    const sidebarRole = document.querySelector('.sidebar .user-role');
    if (sidebarRole) sidebarRole.textContent = user.role || 'User';

    const sidebarAvatar = document.querySelector('.sidebar .avatar-inner');
    if (sidebarAvatar) {
      if (user.avatar) {
        sidebarAvatar.innerHTML = `<img src="${user.avatar}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
        sidebarAvatar.parentElement.style.background = 'transparent';
      } else {
        sidebarAvatar.textContent = initials;
        sidebarAvatar.parentElement.style.background = '';
      }
    }

    // Form fields
    const formFullName = document.getElementById('settings-user-fullname');
    if (formFullName) formFullName.value = user.name || '';

    const formTitle = document.getElementById('settings-user-title');
    if (formTitle) formTitle.value = user.role || 'User';

    const formEmail = document.getElementById('settings-user-email');
    if (formEmail) formEmail.value = user.email || '';

    const formPhone = document.getElementById('settings-user-phone');
    if (formPhone) formPhone.value = user.phone || '';

    const formBio = document.getElementById('settings-user-bio');
    if (formBio) formBio.value = user.bio || '';
}

// Loads active profile data (first checks Supabase table if configured, then local storage)
async function loadActiveProfile() {
    if (window.currentUserProfile) {
        updateProfileUI(window.currentUserProfile);
        return;
    }
    const localUser = JSON.parse(localStorage.getItem('currentUser'));
    if (localUser) {
        updateProfileUI(localUser);
    }
}

// Initializing profile triggers, image upload handlers, and profile form save buttons
function initProfileManagement() {
    const avatarContainer = document.getElementById('profile-avatar-container');
    const avatarInput = document.getElementById('settings-avatar-input');
    const saveProfileBtn = document.getElementById('btn-save-personal-profile');

    // Trigger file selection upon container click
    if (avatarContainer && avatarInput) {
        avatarContainer.addEventListener('click', () => {
            avatarInput.click();
        });

        // Read uploaded photo as Base64 string
        avatarInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    profileAvatarBase64 = event.target.result;
                    // Live preview update
                    const innerAvatar = document.getElementById('settings-avatar-inner');
                    if (innerAvatar) {
                        innerAvatar.innerHTML = `<img src="${profileAvatarBase64}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
                        innerAvatar.style.background = 'transparent';
                    }
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Save profile logic
    if (saveProfileBtn) {
        saveProfileBtn.addEventListener('click', async () => {
            const localUser = JSON.parse(localStorage.getItem('currentUser'));
            if (!localUser || !localUser.email) return;

            const name = document.getElementById('settings-user-fullname').value.trim();
            const title = document.getElementById('settings-user-title').value.trim();
            const email = document.getElementById('settings-user-email').value.trim();
            const phone = document.getElementById('settings-user-phone').value.trim();
            const bio = document.getElementById('settings-user-bio').value.trim();

            if (!name || !email) {
                Swal.fire({
                    title: 'Error!',
                    text: 'Name and Email are required.',
                    icon: 'error',
                    confirmButtonText: 'OK',
                    confirmButtonColor: '#ef4444'
                });
                return;
            }

            const updatedData = {
                name: name,
                title: title,
                phone: phone,
                bio: bio,
                avatar: profileAvatarBase64
            };

            if (typeof DbService !== 'undefined') {
                const result = await DbService.saveProfile(localUser.email, updatedData);
                if (result.success) {
                    // Refresh elements with new data
                    updateProfileUI(result.profile);
                    
                    Swal.fire({
                        title: 'Profile Updated!',
                        text: 'Your profile has been saved successfully.',
                        icon: 'success',
                        confirmButtonText: 'Great',
                        confirmButtonColor: '#2563eb',
                        background: document.body.classList.contains('dark') ? '#0e1320' : '#ffffff',
                        color: document.body.classList.contains('dark') ? '#f3f4f6' : '#0f172a'
                    });
                } else {
                    Swal.fire({
                        title: 'Failed to Save',
                        text: result.error || 'An error occurred while saving your details.',
                        icon: 'error',
                        confirmButtonText: 'Try Again',
                        confirmButtonColor: '#ef4444'
                    });
                }
            }
        });
    }
}

// Run immediately if DOM is already parsed
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initSupabaseSettings();
        initProfileManagement();
        loadActiveProfile();
        initHeaderDropdowns();
        updateLiveCounters();
        if (DbService.setupRealtimeSubscriptions) DbService.setupRealtimeSubscriptions(() => updateLiveCounters());
    });
} else {
    initSupabaseSettings();
    initProfileManagement();
    loadActiveProfile();
    initHeaderDropdowns();
    updateLiveCounters();
    if (DbService.setupRealtimeSubscriptions) DbService.setupRealtimeSubscriptions(() => updateLiveCounters());
}

// ==========================================================
// 6. Header Dropdown Toggles (Notifications & Profile)
// ==========================================================
function initHeaderDropdowns() {
    const notifBtn = document.getElementById('notif-btn');
    const profileBtn = document.getElementById('profile-btn');

    if (notifBtn) {
        notifBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (profileBtn && profileBtn.parentElement) {
                profileBtn.parentElement.classList.remove('show');
            }
            if (notifBtn.parentElement) {
                notifBtn.parentElement.classList.toggle('show');
            }
        });
    }

    if (profileBtn) {
        profileBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (notifBtn && notifBtn.parentElement) {
                notifBtn.parentElement.classList.remove('show');
            }
            if (profileBtn.parentElement) {
                profileBtn.parentElement.classList.toggle('show');
            }
        });
    }

    // Close dropdowns when clicking outside
    document.addEventListener('click', () => {
        document.querySelectorAll('.dropdown-wrapper').forEach(wrapper => {
            wrapper.classList.remove('show');
        });
    });

    // Handle clicks inside dropdown links to show/switch page section
    document.querySelectorAll('.dropdown-item-link').forEach(link => {
        link.addEventListener('click', (e) => {
            const targetPage = link.getAttribute('data-target');
            if (targetPage) {
                e.preventDefault();
                
                // Close dropdown
                const wrapper = link.closest('.dropdown-wrapper');
                if (wrapper) wrapper.classList.remove('show');

                // Switch section (SPA logic)
                const pages = document.querySelectorAll(".page-section");
                pages.forEach((page) => {
                    page.style.display = "none";
                }); 
                const targetElement = document.getElementById(targetPage);
                if (targetElement) {
                    targetElement.style.display = "block";
                }

                // Update active sidebar item
                const sideBarLinks = document.querySelectorAll(".menu-item-link");
                sideBarLinks.forEach(item => {
                    item.parentElement.classList.remove("active");
                    const sidebarTarget = item.getAttribute('data-target');
                    if (sidebarTarget === targetPage) {
                        item.parentElement.classList.add("active");
                    }
                });
            }
        });
    });
}

// ==========================================================
// 7. Role-Based Access Control (RBAC) & Permissions Middleware
// ==========================================================
window.enforceUIPermissions = function() {
    const profile = window.currentUserProfile || JSON.parse(localStorage.getItem('currentUser'));
    const role = profile?.role || 'User';

    const userMgmtLink = document.querySelector('a[data-target="users-page"]');
    const productsLink = document.querySelector('a[data-target="products-page"]');
    const couponsLink = document.querySelector('a[data-target="coupons-page"]');

    const userMgmtLi = userMgmtLink ? userMgmtLink.closest('li') : null;
    const productsLi = productsLink ? productsLink.closest('li') : null;
    const couponsLi = couponsLink ? couponsLink.closest('li') : null;

    // Reset displays
    if (userMgmtLi) userMgmtLi.style.display = '';
    if (productsLi) productsLi.style.display = '';
    if (couponsLi) couponsLi.style.display = '';

    if (role === 'Super Admin') {
        // Full access: see all sidebar options
    } else if (role === 'Admin') {
        // Admin: hide User Management
        if (userMgmtLi) userMgmtLi.style.display = 'none';
        
        // If current page is users-page, redirect to dashboard-page
        const usersPage = document.getElementById('users-page');
        if (usersPage && usersPage.style.display === 'block') {
            document.querySelectorAll('.page-section').forEach(p => p.style.display = 'none');
            const dashboardPage = document.getElementById('dashboard-page');
            if (dashboardPage) dashboardPage.style.display = 'block';
            
            document.querySelectorAll('.menu-item-link').forEach(item => {
                item.parentElement.classList.remove('active');
                if (item.getAttribute('data-target') === 'dashboard-page') {
                    item.parentElement.classList.add('active');
                }
            });
        }
    } else {
        // User (Sales Agent)
        if (userMgmtLi) userMgmtLi.style.display = 'none';
        if (productsLi) productsLi.style.display = 'none';
        if (couponsLi) couponsLi.style.display = 'none';

        // Redirect if on restricted pages
        const activeRestrictedPage = ['users-page', 'products-page', 'coupons-page'].some(pageId => {
            const page = document.getElementById(pageId);
            return page && page.style.display === 'block';
        });
        
        if (activeRestrictedPage) {
            document.querySelectorAll('.page-section').forEach(p => p.style.display = 'none');
            const dashboardPage = document.getElementById('dashboard-page');
            if (dashboardPage) dashboardPage.style.display = 'block';
            
            document.querySelectorAll('.menu-item-link').forEach(item => {
                item.parentElement.classList.remove('active');
                if (item.getAttribute('data-target') === 'dashboard-page') {
                    item.parentElement.classList.add('active');
                }
            });
        }

        // Scan and disable/hide Edit & Delete buttons inside Orders and Invoices pages
        const tables = document.querySelectorAll('#orders-page table, #invoices-page table, .orders-table, .invoices-table');
        tables.forEach(table => {
            const actionElements = table.querySelectorAll('button, a, .btn, .btn-primary, .btn-secondary');
            actionElements.forEach(el => {
                const text = el.textContent.toLowerCase().trim();
                if (
                    text.includes('edit') || 
                    text.includes('delete') || 
                    text.includes('تعديل') || 
                    text.includes('حذف') ||
                    el.classList.contains('edit-btn') ||
                    el.classList.contains('delete-btn')
                ) {
                    el.style.display = 'none';
                    el.disabled = true;
                }
            });
        });
    }
};

// ==========================================================
// 8. Super Admin User Management Dashboard Panel
// ==========================================================
window.renderUsersTable = async function() {
    const tableBody = document.querySelector("#users-page tbody");
    if (!tableBody) return;

    tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 2rem; color: var(--text-muted);">تحميل الموظفين من قاعدة البيانات...</td></tr>`;

    const profiles = await DbService.getAllProfiles();
    
    tableBody.innerHTML = "";
    if (profiles.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 2rem; color: var(--text-muted);">لا يوجد حسابات موظفين مسجلة.</td></tr>`;
        return;
    }

    profiles.forEach((profile) => {
        const initials = profile.name ? profile.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() : 'US';
        const avatarHtml = profile.avatar 
            ? `<img src="${profile.avatar}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`
            : initials;

        const isActive = profile.is_active !== false;
        const statusBadgeClass = isActive ? "badge-completed" : "badge-cancelled";
        
        // Multi-language translation support
        const statusText = isActive 
            ? (typeof currentLang !== 'undefined' && currentLang === 'ar' ? "نشط" : "Active") 
            : (typeof currentLang !== 'undefined' && currentLang === 'ar' ? "غير نشط" : "Inactive");
            
        const toggleButtonText = isActive 
            ? (typeof currentLang !== 'undefined' && currentLang === 'ar' ? "تعطيل" : "Deactivate") 
            : (typeof currentLang !== 'undefined' && currentLang === 'ar' ? "تفعيل" : "Activate");
            
        const toggleButtonColor = isActive ? "#ef4444" : "#10b981";

        const canEditPaid = profile.permissions?.can_edit_paid_invoices || false;
        const permissionsHtml = profile.role === 'Admin'
            ? `<label style="display:flex; align-items:center; gap:0.5rem; font-size:0.8rem; cursor:pointer;">
                 <input type="checkbox" ${canEditPaid ? 'checked' : ''} onchange="toggleUserPermission('${profile.id}', 'can_edit_paid_invoices', this.checked)">
                 تعديل الفواتير المدفوعة
               </label>`
            : `<span style="font-size:0.8rem; color:var(--text-muted);">-</span>`;

        const row = document.createElement("tr");
        row.innerHTML = `
            <td>
              <div class="customer-cell">
                <div class="customer-avatar-gradient" style="${profile.avatar ? 'background:transparent;' : ''}">${avatarHtml}</div>
                <div class="customer-info">
                  <span class="customer-name">${profile.name}</span>
                  <span class="customer-email">@${profile.username || ''}</span>
                </div>
              </div>
            </td>
            <td><span>${profile.email}</span></td>
            <td>
              <select onchange="changeUserRole('${profile.id}', this.value)" class="form-input" style="padding: 0.3rem 0.5rem; font-size: 0.85rem; width: auto; background: var(--bg-body); border-color: var(--border-color); color: var(--text-main); border-radius: var(--radius-sm);">
                <option value="User" ${profile.role === 'User' ? 'selected' : ''}>User</option>
                <option value="Admin" ${profile.role === 'Admin' ? 'selected' : ''}>Admin</option>
                <option value="Super Admin" ${profile.role === 'Super Admin' ? 'selected' : ''}>Super Admin</option>
              </select>
            </td>
            <td>${permissionsHtml}</td>
            <td>
              <span class="badge ${statusBadgeClass}">
                <span>${statusText}</span>
              </span>
            </td>
            <td>
              <button class="btn-secondary" onclick="toggleUserStatus('${profile.id}', ${isActive})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem; color: ${toggleButtonColor}; border-color: ${toggleButtonColor}; background: transparent; border-radius: var(--radius-sm); font-weight: bold;">
                ${toggleButtonText}
              </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
};

window.toggleUserPermission = async function(id, permKey, value) {
    if (!DbService.supabaseClient) return;
    try {
        const { data: profile } = await DbService.supabaseClient.from('profiles').select('permissions').eq('id', id).single();
        if (profile) {
            let perms = profile.permissions || {};
            perms[permKey] = value;
            const { error } = await DbService.supabaseClient.from('profiles').update({ permissions: perms }).eq('id', id);
            if (error) throw error;
            
            Swal.fire({
                icon: 'success',
                title: 'تم التحديث!',
                text: 'تم تحديث صلاحيات المستخدم بنجاح.',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000
            });
        }
    } catch (err) {
        Swal.fire({
            icon: 'error',
            title: 'خطأ',
            text: 'حدث خطأ أثناء حفظ الصلاحية.',
            toast: true,
            position: 'top-end'
        });
        renderUsersTable();
    }
};

window.changeUserRole = async function(id, newRole) {
    if (window.currentUserProfile && window.currentUserProfile.id === id && newRole !== 'Super Admin') {
        Swal.fire({
            icon: 'warning',
            title: 'تنبيه!',
            text: 'لا يمكنك سحب صلاحية "Super Admin" من حسابك الحالي لضمان عدم قفل النظام.',
            confirmButtonColor: 'var(--primary)',
            background: document.body.classList.contains('dark') ? '#0e1320' : '#ffffff',
            color: document.body.classList.contains('dark') ? '#f3f4f6' : '#0f172a'
        });
        renderUsersTable();
        return;
    }

    const result = await DbService.updateUserRole(id, newRole);
    if (result.success) {
        Swal.fire({
            icon: 'success',
            title: 'تم التحديث!',
            text: 'تم تغيير دور المستخدم بنجاح.',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000
        });
        renderUsersTable(); // Refresh table to keep role data in sync
    } else {
        Swal.fire({
            icon: 'error',
            title: 'فشل التحديث',
            text: result.error?.message || 'حدث خطأ أثناء تحديث الصلاحية.',
            background: document.body.classList.contains('dark') ? '#0e1320' : '#ffffff',
            color: document.body.classList.contains('dark') ? '#f3f4f6' : '#0f172a'
        });
        renderUsersTable();
    }
};

window.toggleUserStatus = async function(id, currentActiveStatus) {
    if (window.currentUserProfile && window.currentUserProfile.id === id) {
        Swal.fire({
            icon: 'warning',
            title: 'تنبيه!',
            text: 'لا يمكنك إيقاف تفعيل حسابك الحالي لتفادي قفل لوحة التحكم.',
            confirmButtonColor: 'var(--primary)',
            background: document.body.classList.contains('dark') ? '#0e1320' : '#ffffff',
            color: document.body.classList.contains('dark') ? '#f3f4f6' : '#0f172a'
        });
        return;
    }

    const result = await DbService.updateUserStatus(id, !currentActiveStatus);
    if (result.success) {
        Swal.fire({
            icon: 'success',
            title: 'تم التحديث!',
            text: 'تم تغيير حالة حساب الموظف بنجاح.',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000
        });
        renderUsersTable();
    } else {
        Swal.fire({
            icon: 'error',
            title: 'فشل التحديث',
            text: result.error?.message || 'حدث خطأ أثناء تحديث حالة الحساب.',
            background: document.body.classList.contains('dark') ? '#0e1320' : '#ffffff',
            color: document.body.classList.contains('dark') ? '#f3f4f6' : '#0f172a'
        });
    }
};

// Handle Create User Form submission
const userForm = document.getElementById('user-form');
if (userForm) {
    userForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('new-user-name').value.trim();
        const username = document.getElementById('new-user-username').value.trim();
        const email = document.getElementById('new-user-email').value.trim();
        const role = document.getElementById('new-user-role').value;
        const password = document.getElementById('new-user-password').value;

        if (!name || !username || !email || !role || !password) {
            Swal.fire({
                icon: 'warning',
                title: 'تنبيه!',
                text: 'يرجى ملء جميع الحقول المطلوبة.',
                confirmButtonColor: 'var(--primary)',
                background: document.body.classList.contains('dark') ? '#0e1320' : '#ffffff',
                color: document.body.classList.contains('dark') ? '#f3f4f6' : '#0f172a'
            });
            return;
        }

        // Show loading state
        Swal.fire({
            title: 'جاري إنشاء الحساب...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        const result = await DbService.adminCreateUser(name, username, email, password, role);

        if (result.success) {
            Swal.fire({
                icon: 'success',
                title: 'تم إنشاء المستخدم بنجاح!',
                text: `تم إنشاء حساب الموظف "${name}" بصلاحية ${role}.`,
                confirmButtonColor: '#10b981',
                background: document.body.classList.contains('dark') ? '#0e1320' : '#ffffff',
                color: document.body.classList.contains('dark') ? '#f3f4f6' : '#0f172a'
            });

            // Reset form & close modal
            userForm.reset();
            const modal = userForm.closest('.modal-overlay');
            if (modal) modal.classList.remove('active');

            // Refresh table
            renderUsersTable();
        } else {
            Swal.fire({
                icon: 'error',
                title: 'فشل إنشاء الحساب',
                text: result.error || 'حدث خطأ أثناء محاولة إنشاء حساب الموظف.',
                confirmButtonColor: 'var(--primary)',
                background: document.body.classList.contains('dark') ? '#0e1320' : '#ffffff',
                color: document.body.classList.contains('dark') ? '#f3f4f6' : '#0f172a'
            });
        }
    });
}

// Initial dashboard counters update
updateLiveCounters();
