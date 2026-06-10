# 🐍 Copra Dashboard — Premium Corporate Admin Panel

A state-of-the-art, high-performance, and beautifully designed admin dashboard built with **Vanilla HTML, Custom CSS, and ES6+ JavaScript**. It features a modern dark-mode glassmorphic theme with a cyberpunk aesthetic (Cobra design influence) and is integrated with **Supabase** for backend services (Authentication & Database CRUD operations).

---

## ✨ Features

- **🌐 Multi-Language Support (I18n)**: Instant translation toggling between English and Arabic with full Right-to-Left (RTL) layout support.
- **⚡ Dynamic Supabase BaaS Integration**: 
  - Dynamic user signup/login utilizing Supabase Auth and database trigger synchronization.
  - CRUD operations mapped to Supabase Tables (Invoices, Products, Orders, Coupons, and Profiles).
  - Dual-mode data wrapper (`DbService`) allowing the app to run in client-side `localStorage` mode or automatically transition to Supabase when API keys are configured.
- **📊 Interactive Analytics**: Real-time business metrics utilizing **Chart.js** (Line charts for revenues, Doughnut charts for category sales).
- **💼 Personal Profile Section**: Fully customized user profile section allowing users to update their credentials (Full Name, Role, Bio, Phone) and upload profile avatars with dynamic preview.
- **📄 Invoicing & Printing**: Generate, view, and print beautiful, RTL-compatible invoices to PDF directly from the dashboard.
- **🖱️ 3D Glassmorphic Cards**: Premium mouse-interactive 3D tilt micro-animations on login cards.
- **🔄 Drag-and-Drop Sortable Lists**: Interactive sorting of product lists built with **SortableJS**.

---

## 🛠️ Tech Stack

- **Frontend Core**: HTML5, CSS3 (Custom variables, logical properties for RTL support), JavaScript ES6+
- **Backend-as-a-Service (BaaS)**: Supabase (Auth, PostgreSQL DB)
- **Libraries & Plugins**:
  - [Chart.js](https://www.chartjs.org/) (Data Visualizations)
  - [Flatpickr](https://flatpickr.js.org/) (Elegant date picking)
  - [SweetAlert2](https://sweetalert2.github.io/) (Premium alert overlays)
  - [SortableJS](https://sortablejs.github.io/Sortable/) (Interactive list ordering)

---

## 🚀 Quick Local Setup

1. **Clone the repository**:
   ```bash
   git clone <your-github-repo-url>
   ```
2. **Database Schema Setup (Supabase)**:
   - Create a free project on [Supabase](https://supabase.com/).
   - Copy the SQL code inside [supabase_schema.sql](supabase_schema.sql).
   - Go to your Supabase project dashboard -> **SQL Editor** -> click **New Query**, paste the code, and click **Run**.
   - Go to **Authentication** -> **Providers** -> **Email** and disable the **Confirm email** option to allow instant test logins.

3. **Configure API connection**:
   - Open the dashboard settings page inside the app.
   - Enter your **Supabase API URL** and **Public Anon Key** (or modify the defaults inside `supabase-config.js`).
   - Click **Save & Reload** to activate.

4. **Run the project**:
   - Open `auth.html` or `index.html` directly in your browser, or serve it using local development tools like VS Code Live Server (`http://127.0.0.1:5500`).

---

## 📁 Repository Structure

- `index.html` - The core dashboard single-page application (SPA).
- `auth.html` - Elegant authentication flow (Login, Register, Password Recovery).
- `main.js` - Dashboard UI controllers, state toggles, profile handlers, and charts.
- `auth.js` - Sign up, login form submission controllers, and tilt animation logic.
- `db-service.js` - The unified data access repository class managing localStorage cache and Supabase backend endpoints.
- `supabase-config.js` - Client initializer for Supabase.
- `i18n.js` - Localization translations dictionary.
- `supabase_schema.sql` - PostgreSQL schema script for tables, triggers, and security.

---

## 🔒 License

Distributed under the MIT License. See `LICENSE` for more information.
