const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

const replacements = [
  // Menu
  ['<span>Dashboard</span>', '<span data-i18n="menu_dashboard">Dashboard</span>'],
  ['<span>Analytics Logs</span>', '<span data-i18n="menu_analytics">Analytics Logs</span>'],
  ['<span>Products</span>', '<span data-i18n="menu_products">Products</span>'],
  ['<span>Orders</span>', '<span data-i18n="menu_orders">Orders</span>'],
  ['<span>Coupons</span>', '<span data-i18n="menu_coupons">Coupons</span>'],
  ['<span>Pages & Blog</span>', '<span data-i18n="menu_pages">Pages & Blog</span>'],
  ['<span>Media Library</span>', '<span data-i18n="menu_media">Media Library</span>'],
  ['<span>Users & Roles</span>', '<span data-i18n="menu_users">Users & Roles</span>'],
  ['<span>Messages</span>', '<span data-i18n="menu_messages">Messages</span>'],
  ['<span>Settings</span>', '<span data-i18n="menu_settings">Settings</span>'],
  
  // Dashboard Header
  ['<h1 class="content-title">Dashboard</h1>', '<h1 class="content-title" data-i18n="menu_dashboard">Dashboard</h1>'],
  ['<p class="content-subtitle">Real-time overview of your key business metrics.</p>', '<p class="content-subtitle" data-i18n="dashboard_subtitle">Real-time overview of your key business metrics.</p>'],

  // Dashboard Cards
  ['<span class="stat-title">Total Revenue</span>', '<span class="stat-title" data-i18n="card_revenue">Total Revenue</span>'],
  ['<span class="stat-title"id="users-count">Active Users</span>', '<span class="stat-title" id="users-count" data-i18n="card_users">Active Users</span>'],
  ['<span class="stat-title">Total Orders</span>', '<span class="stat-title" data-i18n="card_orders">Total Orders</span>'],
  ['<span class="stat-title">Conversion Rate</span>', '<span class="stat-title" data-i18n="card_conversion">Conversion Rate</span>'],

  // Charts
  ['<h2 class="chart-title">Revenue Dynamics</h2>', '<h2 class="chart-title" data-i18n="chart_revenue">Revenue Dynamics</h2>'],
  ['<span class="chart-subtitle">Monthly revenue analysis</span>', '<span class="chart-subtitle" data-i18n="chart_revenue_sub">Monthly revenue analysis</span>'],
  ['<h2 class="chart-title">Sales Analytics</h2>', '<h2 class="chart-title" data-i18n="chart_sales">Sales Analytics</h2>'],
  ['<span class="chart-subtitle">Category-wise sales distribution</span>', '<span class="chart-subtitle" data-i18n="chart_sales_sub">Category-wise sales distribution</span>'],

  // Tables & Headers
  ['<h2 class="table-title">Recent Orders</h2>', '<h2 class="table-title" data-i18n="recent_orders">Recent Orders</h2>'],
  ['<span>Filter</span>', '<span data-i18n="filter">Filter</span>'],
  ['<span>Export</span>', '<span data-i18n="export">Export</span>'],
  
  // Placeholder
  ['placeholder="Search dashboard..."', 'placeholder="Search dashboard..." data-i18n-placeholder="search_placeholder"'],
  
  // Products
  ['<h2>Products Management</h2>', '<h2 data-i18n="products_management">Products Management</h2>'],
  ['<button class="btn-primary open-modal-btn" data-modal="product-modal">Add New Product</button>', '<button class="btn-primary open-modal-btn" data-modal="product-modal" data-i18n="add_new_product">Add New Product</button>'],
  ['<h2 class="table-title">Products List</h2>', '<h2 class="table-title" data-i18n="products_list">Products List</h2>'],
  ['<span class="badge badge-active">Active</span>', '<span class="badge badge-active" data-i18n="active">Active</span>'],
  ['<span class="badge badge-expired">Expired</span>', '<span class="badge badge-expired" data-i18n="expired">Expired</span>'],
  [`<th>Product ID</th>`, `<th data-i18n="product_id">Product ID</th>`],
  // Orders
  ['<h2>Orders Management</h2>', '<h2 data-i18n="orders_management">Orders Management</h2>'],
  ['<span>Export CSV</span>', '<span data-i18n="export_csv">Export CSV</span>'],
  ['<button class="btn-primary open-modal-btn" data-modal="order-modal">Create Order</button>', '<button class="btn-primary open-modal-btn" data-modal="order-modal" data-i18n="create_order">Create Order</button>'],
  ['<h2 class="table-title">All Orders</h2>', '<h2 class="table-title" data-i18n="all_orders">All Orders</h2>'],
  ['<span class="badge badge-completed">Completed</span>', '<span class="badge badge-completed" data-i18n="completed">Completed</span>'],
  ['<span class="badge badge-pending">Pending</span>', '<span class="badge badge-pending" data-i18n="pending">Pending</span>'],
  ['<span class="badge badge-shipped">Shipped</span>', '<span class="badge badge-shipped" data-i18n="shipped">Shipped</span>'],
  ['<span class="badge badge-cancelled">Cancelled</span>', '<span class="badge badge-cancelled" data-i18n="cancelled">Cancelled</span>'],
  // Coupons
  ['<h2>Coupons Management</h2>', '<h2 data-i18n="coupons_management">Coupons Management</h2>'],
  ['<button class="btn-primary open-modal-btn" data-modal="coupon-modal">Create New Coupon</button>', '<button class="btn-primary open-modal-btn" data-modal="coupon-modal" data-i18n="create_coupon">Create New Coupon</button>'],
  ['<h2 class="table-title">Coupons List</h2>', '<h2 class="table-title" data-i18n="coupons_list">Coupons List</h2>'],
  ['<span class="badge badge-active">Active</span>', '<span class="badge badge-active" data-i18n="active">Active</span>'],
  ['<span class="badge badge-expired">Expired</span>', '<span class="badge badge-expired" data-i18n="expired">Expired</span>'],
  ['<th>Status</th>', '<th data-i18n="status">Status</th>'],
  // Pages & Media
  ['<h2>Pages & Blog Management</h2>', '<h2 data-i18n="pages_management">Pages & Blog Management</h2>'],
  ['<button class="btn-primary">Add New Post / Page</button>', '<button class="btn-primary" data-i18n="add_new_post">Add New Post / Page</button>'],
  ['<h2 class="table-title">Website Content</h2>', '<h2 class="table-title" data-i18n="website_content">Website Content</h2>'],
  
  ['<h2>Media Library</h2>', '<h2 data-i18n="media_library">Media Library</h2>'],
  ['<button class="btn-primary">Upload New File</button>', '<button class="btn-primary" data-i18n="upload_file">Upload New File</button>'],
  ['<h2 class="table-title">Uploaded Files</h2>', '<h2 class="table-title" data-i18n="uploaded_files">Uploaded Files</h2>'],
  ['<span>All Media</span>', '<span data-i18n="all_media">All Media</span>'],

  // Users
  ['<h2>Users & Roles Management</h2>', '<h2 data-i18n="users_roles">Users & Roles Management</h2>'],
  ['<button class="btn-primary">Add New User</button>', '<button class="btn-primary" data-i18n="add_new_user">Add New User</button>'],
  ['<h2 class="table-title">System Users</h2>', '<h2 class="table-title" data-i18n="system_users">System Users</h2>'],
  ['<span>Roles</span>', '<span data-i18n="roles">Roles</span>'],

  // Messages
  ['<h2>Messages Inbox</h2>', '<h2 data-i18n="messages_inbox">Messages Inbox</h2>'],
  ['<button class="btn-primary">New Message</button>', '<button class="btn-primary" data-i18n="new_message">New Message</button>'],
  ['<h2 class="table-title">Recent Messages</h2>', '<h2 class="table-title" data-i18n="recent_messages">Recent Messages</h2>'],
  ['<span>Mark all read</span>', '<span data-i18n="mark_all_read">Mark all read</span>'],

  // Settings
  ['<h2>Settings</h2>', '<h2 data-i18n="settings">Settings</h2>'],
  ['<button class="btn-primary">Save Changes</button>', '<button class="btn-primary" data-i18n="save_changes">Save Changes</button>'],
  ['<h3 style="margin-bottom: 1.5rem; font-weight: 700;">General Configuration</h3>', '<h3 style="margin-bottom: 1.5rem; font-weight: 700;" data-i18n="general_config">General Configuration</h3>'],

];

for (const [search, replace] of replacements) {
  html = html.split(search).join(replace);
}

fs.writeFileSync('index.html', html);
console.log("HTML modification complete.");
