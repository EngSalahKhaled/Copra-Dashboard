// app-config.js
const AppConfig = {
    currency: "SAR",
    storeName: "Copra Dashboard",
    
    // 1️⃣ المنتجات الافتراضية
    defaultProducts: [
        { id: "101", name: "3M Crystalline Tinting", desc: "Thermal insulation for cars", price: "2500.00", stock: "50 units", category: "Protection",status:"In Stock" },
        { id: "102", name: "Nano Ceramic Coating", desc: "9H Hardness premium paint protection", price: "1800.00", stock: "35 units", category: "Protection",status:"In Stock" },
        { id: "103", name: "Full Body PPF", desc: "Paint Protection Film clear matte", price: "8500.00", stock: "10 units", category: "Shield",status:"Out of Stock" }
    ],
    

    // 2️⃣ الكوبونات الافتراضية
    defaultCoupons: [
        { code: "3M20", name: "First Visit Discount", type: "Percentage Discount", value: "20%", expiry: "2026-12-31", status: "Active" },
        { code: "LAUNCH100", name: "Opening Fixed Discount", type: "Fixed Discount", value: "100.00", expiry: "2026-09-01", status: "Active" }
    ],

    // 3️⃣ تحليلات الأرباح الشهرية
    revenueAnalytics: {
        months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        earnings: [15000, 18500, 22000, 31000, 28000, 35000, 42000, 39000, 45000, 51000, 48000, 62000]
    },

    // 4️⃣ توزيع المبيعات حسب القسم
    categorySalesAnalytics: {
        categories: ["Thermal Insulation", "Paint Protection (PPF)", "Nano Ceramic", "Detailing"],
        salesCount: [420, 280, 310, 150]
    },
defaultOrders: [
        { id: "1024", customer: "Ahmed Hassan", email: "ahmed@example.com", total: "2500.00", date: "2026-06-08", status: "Completed" },
        { id: "1025", customer: "Sara Khaled", email: "sara@example.com", total: "1800.00", date: "2026-06-07", status: "Pending" },
        { id: "1026", customer: "Khaled Abdullah", email: "khaled@example.com", total: "8500.00", date: "2026-06-06", status: "Completed" }
    ]
}; 