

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
sideBarLinks.forEach(link=>{
    link.addEventListener("click",function(event){
        event.preventDefault();
        pages.forEach((page)=>{
            page.style.display="none";
        }); 
        const targetPage=link.getAttribute("data-target");
        const targetElement=document.getElementById(targetPage);
        targetElement.style.display="block";
        sideBarLinks.forEach(item => {
    item.parentElement.classList.remove("active");
    link.parentElement.classList.add("active");

});

     
    })

})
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
sideBarLinks.forEach(link => {
    link.addEventListener("click", function(event){
        event.preventDefault();
        
        pages.forEach((page) => { page.style.display = "none"; }); 
        sideBarLinks.forEach(item => { item.parentElement.classList.remove("active"); });
        
        const targetPage = link.getAttribute("data-target");
        const targetElement = document.getElementById(targetPage);
        if (targetElement) targetElement.style.display = "block";
        
        link.parentElement.classList.add("active");

        // 🔥 الحتة السحرية الجديدة هنا:
        // لو الـ data-target اللي اتضغط عليه هو صفحة الـ Analytics، ارسم الـ Chart فوراً بعد ما ظهرت!
        if (targetPage === "analytics-page") {
            renderRevenueChart();
            renderSalesChart();
        }
    });
});



// 1. توحيد اسم المصفوفة للجمع لتجنب تضارب الملفات
let productsList = JSON.parse(localStorage.getItem('my_products')) || AppConfig.defaultProducts;

function renderProductsTable() {
    // التوجيه الصحيح لجدول المنتجات
    const tableBody = document.querySelector("#products-page tbody");
    if (!tableBody) return;
    
    tableBody.innerHTML = "";
    
    productsList.forEach((product) => {
        const badgeStatus = product.status === "In Stock" ? "badge-completed" : "badge-cancelled";
        const avatarText = product.name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><span class="order-id">#PROD-${product.id}</span></td>
            <td>
              <div class="customer-cell">
                <div class="customer-avatar-gradient ${product.avatarClass || ''}">${avatarText}</div>
                <div class="customer-info">
                  <span class="customer-name">${product.name}</span>
                  <span class="customer-email">${product.desc}</span>
                </div>
              </div>
            </td>
        <td><span class="order-total">${product.price} ${AppConfig.currency}</span></td>
            <td><span class="order-date">${product.stock}</span></td>
            <td><span>${product.category}</span></td>
            <td>
              <span class="badge ${badgeStatus}">
                <span data-i18n="badge_${product.status.toLowerCase().replace(/\s+/g, '_')}">${product.status}</span>
              </span>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    // Apply current language translations to newly rendered elements
    if (typeof switchLanguage === 'function' && typeof currentLang !== 'undefined') {
        switchLanguage(currentLang);
    }
}

// 🔥 خطوة تكتيكية: تشغيل الدالة فوراً عشان ترسم المنتجات الـ 3 أول ما الصفحة تفتح
renderProductsTable();

const prodModal = document.getElementById("product-form");
if (prodModal) {
    prodModal.addEventListener("submit", function(e) {
        e.preventDefault(); 
        
        // 1. قفش الحقول الحقيقية المتاحة في الـ HTML بتاعك حالياً
        const productName = document.getElementById("prod-name").value;
        const productPrice = document.getElementById("prod-price").value;
        const productQty = document.getElementById("prod-qty").value; // تم التعديل حسب الـ id في الـ HTML
        const productCategory = document.getElementById("prod-category").value;
        
        // 2. الـ Validation الذكي على الحقول الموجودة فعلاً
        if (!productName || !productPrice || !productQty || !productCategory) {
            Swal.fire({
                title: 'Error!',
                text: 'Please fill in all the required fields.',
                icon: 'error',
                confirmButtonText: 'Try Again',
                confirmButtonColor: '#ef4444',
                background: document.body.classList.contains('dark') ? '#0e1320' : '#ffffff',
                color: document.body.classList.contains('dark') ? '#f3f4f6' : '#0f172a'
            });
            return; 
        }
        
        // 3. لوجيك ذكي: بنستنتج الـ status تلقائياً بناءً على الكمية (qty)
        // لو الكمية أكبر من صفر يبقى In Stock، لو صفر أو أقل يبقى Out of Stock
        const currentStatus = parseInt(productQty) > 0 ? "In Stock" : "Out of Stock";
        
        // 4. بناء الأوبجكت الجديد بنفس هيكل المصفوفة
        const newProduct = {
            id: Math.floor(104 + Math.random() * 900).toString(),
            name: productName,
            desc: "Premium " + productCategory, // وصف تلقائي ذكي بناءً على القسم طالما مفيش حقل وصف
            price: parseFloat(productPrice).toFixed(2),
            stock: `${productQty} units`, // دمج الكمية مع كلمة units لتطابق شكل الجدول
            category: productCategory.charAt(0).toUpperCase() + productCategory.slice(1), // تكبير أول حرف للجمالية
            status: currentStatus,
            avatarClass: "avatar-blue" 
        }; 
        
        // 5. ضخ الداتا وتحديث الشاشة وتفريغ الفورم
        productsList.push(newProduct);
        localStorage.setItem('my_products', JSON.stringify(productsList));
        renderProductsTable();
        prodModal.reset();
        
        // 6. قفل المودال والتنبيه
        const modal = prodModal.closest(".modal-overlay");
        if (modal) modal.classList.remove("active");
        
        Swal.fire({
            title: 'Product Added!',
            text: `"${productName}" has been successfully saved to your inventory.`,
            icon: 'success',
            confirmButtonText: 'Great',
            confirmButtonColor: '#2563eb',
            background: document.body.classList.contains('dark') ? '#0e1320' : '#ffffff',
            color: document.body.classList.contains('dark') ? '#f3f4f6' : '#0f172a'
        });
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
}

// تشغيل مبدئي لرسم الجدول أول ما الصفحة تفتح
renderOrdersTable();

// 3. موتور استقبال فورمة الأوردر المتقفل
const orderForm = document.getElementById("order-form");
if (orderForm) {
    orderForm.addEventListener("submit", function(e) {
        e.preventDefault();

        // قفش القيم بالـ IDs الحقيقية المتاحة في الـ HTML
        const custName = document.getElementById("order-customer-name").value;
        const custEmail = document.getElementById("order-customer-email").value;
        const ordStatus = document.getElementById("order-status").value;
        const ordTotal = document.getElementById("order-total-val").value;
        const ordDate = document.getElementById("order-date-val").value;

        // الـ Validation الحارس لمنع أي حقل فاضي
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

        // بناء أوبجكت الأوردر الجديد بنجاح
        const newOrder = {
            id: Math.floor(1026 + Math.random() * 9000).toString(),
            customer: custName,
            email: custEmail,
            total: parseFloat(ordTotal).toFixed(2),
            date: ordDate,
            status: ordStatus
        };

        // ضخ الداتا جوه مصفوفة الأوردرات
        ordersList.push(newOrder);
        
        // حفظ في الـ LocalStorage فوراً
        localStorage.setItem('my_orders', JSON.stringify(ordersList));
        
        // Auto-create Draft Invoice linked to this order
        const existingInvoices = JSON.parse(localStorage.getItem('my_invoices')) || [];
        const draftInvoice = {
            id: 'INV-' + (26000 + existingInvoices.length + 1),
            customerName: custName,
            phone: '',
            email: custEmail,
            total: parseFloat(ordTotal),
            status: 'Draft',
            date: ordDate,
            coupon: '',
            items: [{ name: `طلب #ORD-${newOrder.id}`, desc: 'فاتورة مسودة مُنشأة تلقائياً من الطلب', qty: 1, price: parseFloat(ordTotal) }],
            orderId: newOrder.id
        };
        existingInvoices.unshift(draftInvoice);
        localStorage.setItem('my_invoices', JSON.stringify(existingInvoices));
        
        // Sync in-memory invoicesDB if invoices.js is loaded
        if (typeof invoicesDB !== 'undefined') {
            invoicesDB.length = 0;
            existingInvoices.forEach(inv => invoicesDB.push(inv));
        }
        
        // تفعيل المطابخ الحية: رسم الجدول الجديد وتحديث العدادات فوق فوراً!
        renderOrdersTable();
        updateLiveCounters();

        // تصفير الفورم وقفل المودال
        orderForm.reset();
        
        const modal = orderForm.closest(".modal-overlay");
        if (modal) modal.classList.remove("active");

        Swal.fire({
            title: 'Order Created!',
            text: `Order for ${custName} has been successfully generated.`,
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
    const orders = JSON.parse(localStorage.getItem('my_orders')) || [];
    const invoices = JSON.parse(localStorage.getItem('my_invoices')) || [];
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
    if (topRole) topRole.textContent = user.title || 'Super Admin';
    
    const ddName = document.getElementById('dropdown-profile-name');
    if (ddName) ddName.textContent = user.name || '';
    
    const ddEmail = document.getElementById('dropdown-profile-email');
    if (ddEmail) ddEmail.textContent = user.email || '';

    // Form fields
    const formFullName = document.getElementById('settings-user-fullname');
    if (formFullName) formFullName.value = user.name || '';

    const formTitle = document.getElementById('settings-user-title');
    if (formTitle) formTitle.value = user.title || 'Super Admin';

    const formEmail = document.getElementById('settings-user-email');
    if (formEmail) formEmail.value = user.email || '';

    const formPhone = document.getElementById('settings-user-phone');
    if (formPhone) formPhone.value = user.phone || '';

    const formBio = document.getElementById('settings-user-bio');
    if (formBio) formBio.value = user.bio || '';
}

// Loads active profile data (first checks Supabase table if configured, then local storage)
async function loadActiveProfile() {
    const localUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!localUser || !localUser.email) return;

    if (typeof DbService !== 'undefined') {
        const response = await DbService.getProfile(localUser.email);
        if (response.success && response.profile) {
            updateProfileUI(response.profile);
        } else {
            updateProfileUI(localUser);
        }
    } else {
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
    });
} else {
    initSupabaseSettings();
    initProfileManagement();
    loadActiveProfile();
    initHeaderDropdowns();
    updateLiveCounters();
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

