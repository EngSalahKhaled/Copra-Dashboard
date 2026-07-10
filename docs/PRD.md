# Product Requirement Document (PRD)
## Project Name: Daftra Clone Dashboard (Sales Module)
## Document Version: v1.2
## Date: June 10, 2026

---

### SECTION 1 — Project Identity
* **Project ID:** PRD-001
* **Project Name:** Daftra Clone Dashboard (Sales Module)
* **Version:** v1.2
* **Priority:** High
* **Product Owner / PM:** Salah Khaled
* **Tech Stack:** React 18, TypeScript, HTML5, CSS3, API client (Axios/Fetch) interfacing with external Node.js & Supabase API endpoints.
* **Target Paths:**
  * **PRD Path:** `docs/PRD.md`

---

### SECTION 2 — Problem & Purpose
The objective of this project is to integrate a robust, professional, and fully functional Sales Module into the user's existing dashboard application. The module is inspired directly by the layout and features of **Daftra** (https://salahkhaled9899.daftra.com/) but will adopt the exact custom styling, fonts, and grid system of the user's current project.

Currently, the dashboard lacks a cohesive billing and sales workflow. By cloning Daftra's specific sales sub-menus, merchants can manage customer payments, issue invoices, and track revenue seamlessly inside a unified React and TypeScript UI.

---

### SECTION 3 — Goals & Objectives
* **Primary Goal:** Implement all 9 key sales sub-sections inside the React sidebar navigation, maintaining the existing design theme (layout, colors, fonts, responsive components).
* **Objective 1:** Provide full invoice creation and management interfaces with real-time tax/discount calculators built as reusable React components.
* **Objective 2:** Ensure type safety across all forms, tables, and API integrations using TypeScript interfaces.
* **Objective 3:** Connect the frontend components to external Node.js and Supabase database services via robust Axios/Fetch HTTP requests.

---

### SECTION 4 — Scope
* **IN SCOPE:**
  * Update React sidebar navigation component with the "Sales" (المبيعات) accordion and all 9 sub-sections.
  * Develop the front-end layouts and views using React components for:
    1. Manage Invoices (إدارة الفواتير)
    2. Create Invoice (إنشاء فاتورة)
    3. Manage Quotations (إدارة عروض الأسعار)
    4. Create Quotation (إنشاء عرض سعر)
    5. Credit Notes (إشعارات دائنة)
    6. Returned Invoices (الفواتير المرتجعة)
    7. Recurring Invoices (الفواتير الدورية)
    8. Client Payments (مدفوعات العملاء)
    9. Sales Settings (إعدادات المبيعات)
  * Real-time React component state calculations (Items price × quantity - discount + tax).
  * Form validations and type-safe data binding.
  * Consumption of external Node.js and Supabase API endpoints.
* **OUT OF SCOPE:**
  * Server-side environment setup, Node.js process managers (PM2/Docker), database migrations, and backend schema design (assumed to be provided externally).

---

### SECTION 5 — Users & Personas
* **Primary Persona:** Sales Managers & Accountants.
  * **Goal:** Quickly draft invoices/quotations and check transaction lists.
  * **Pain Point:** Clunky, slow, or inconsistent user interfaces that don't match the company’s internal branding.
* **Secondary Persona:** Business Owners.
  * **Goal:** Monitor payments and update sales settings easily.

---

### SECTION 6 — MoSCoW Feature Prioritization
* **Must Have (P0):**
  * Sidebar navigation toggle containing the 9 sales sub-sections.
  * Invoice creation layout containing customer selector, line items table, dynamic addition of items, and totals summary.
  * Invoice management table featuring status pill badges (Draft, Paid, Unpaid, Overdue) and searching/filtering.
  * Customer payment dashboard list.
  * Custom routing framework (e.g. React Router) for switching views.
* **Should Have (P1):**
  * Loading skeleton screens to indicate data fetching state.
  * Toast alerts for UI notifications (e.g. "Invoice Created successfully").
  * Form validation warnings for missing fields using a form handler (e.g. React Hook Form).
  * Client-side print utility / layout for browser PDF generation of invoices.
* **Could Have (P2):**
  * CSV/Excel export buttons for tables.
  * Bulk action selects in invoice tables.
* **Won't Have (P3):**
  * Server-side PDF generation engine.
  * Automated email invoice delivery system (handled by external backend).

---

### SECTION 7 — Functional Requirements
#### 1. Sidebar Integration
* **Flow:** User clicks "المبيعات" -> Accordion expands -> Reveals 9 sub-sections with matching icons -> Clicking a link triggers React state/router view change.

#### 2. Create Invoice Flow (إنشاء فاتورة)
* **Entry Point:** Click "إنشاء فاتورة" in sidebar.
* **User Actions:**
  * Select customer from dropdown.
  * Enter invoice date and due date.
  * Add one or more line items (Item Name, Price, Quantity, Tax Rate, Discount).
  * Click "إضافة سطر" to append new rows dynamically.
* **System Actions:**
  * Calculates subtotal, tax value, discount value, and total automatically in real time using React state hook updates.
* **Completion State:** Click "حفظ" -> Frontend triggers `POST /api/invoices` write -> Success toast notification -> Redirects to "إدارة الفواتير".

#### 3. Expected External API Endpoints (To be consumed by Frontend)
* `GET /api/invoices` - Retrieve all invoices.
* `POST /api/invoices` - Create a new invoice record.
* `GET /api/quotations` - Retrieve all quotations.
* `POST /api/quotations` - Create a new quotation record.
* `GET /api/payments` - Retrieve client payments list.

#### 4. TypeScript Interface Definitions
```typescript
export interface InvoiceItem {
  name: string;
  price: number;
  qty: number;
  taxRate: number;
  discount: number;
}

export interface Invoice {
  id: string;
  clientName: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  subtotal: number;
  taxTotal: number;
  discountTotal: number;
  grandTotal: number;
  status: 'Draft' | 'Paid' | 'Unpaid' | 'Returned';
}
```

---

### SECTION 8 — Non-Functional Requirements
* **Performance:** Ensure client-side transition between pages is immediate (< 300ms layout shift).
* **Aesthetics:** Responsive layout adapting from ultra-wide desktops down to mobile screens (320px). Color theme matching existing CSS styles.
* **Language:** RTL (Right-to-Left) layout supporting Arabic text directions natively.

---

### SECTION 9 — Frontend Architecture
* **Layout Structure:** Multi-page layout powered by React Router or custom React view-switcher components.
* **Styling Strategy:** Styled CSS components or global stylesheet utilizing variables matching the primary design theme.
* **API Strategy:** Axios/Fetch wrapper to consume Node.js APIs and Supabase resources securely.
* **State Management:** Zustand, Redux Toolkit, or React Context for keeping track of invoices, quotes, and configuration parameters.

---

### SECTION 10 — Implementation Phases
```mermaid
graph TD
    A[Phase 1: React Router Setup & Routing Shell] --> B[Phase 2: TypeScript Interfaces & Types Setup]
    B --> C[Phase 3: Tables & Lists - Invoices / Payments Components]
    C --> D[Phase 4: Creator Forms - Invoices / Quotes with React Hook Form]
    D --> E[Phase 5: Node.js / Supabase API Client Consumption Configuration]
    E --> F[Phase 6: Polish & Loading Skeletons]
```

---

### SECTION 11 — UX Rules & Error Handling
* **Validation Rules:** Invoices cannot be saved without a customer selected and at least one item containing a positive price and quantity. Form buttons disabled or trigger validation feedback on click.
* **API Error Handlers:** Displays a toast notification with the error detail if external Node.js/Supabase actions fail (e.g. CORS issues, connection timeout, validation failures).
* **Empty States:** When no invoices or quotes are present, present a placeholder illustration saying "لا يوجد فواتير حتى الآن، اضغط لإنشاء فاتورة جديدة".

---

### SECTION 12 — Success Metrics and KPIs
* Zero TypeScript compilation errors.
* Invoice creation action finishes under 30 seconds for experienced users.
* High fidelity layout consistency when compared to user's custom CSS components.

---

### SECTION 13 — Timeline and Milestones
* **Milestone 1:** Sidebar navigation and React router shells configured (2 Days).
* **Milestone 2:** CRUD UI forms, components, calculations, and typing working locally (4 Days).
* **Milestone 3:** Integration with external Node.js & Supabase endpoints finalized (3 Days).
* **Milestone 4:** Full responsive testing, layout fixes, and final review (2 Days).

---

### SECTION 14 — Risk Register
* **Risk 1:** CORS blockages during frontend local development when connecting to Node.js/Supabase server.
  * *Mitigation:* Ensure dev environment proxy configurations are defined in the dev server config.
* **Risk 2:** API downtime or network loss.
  * *Mitigation:* Cache table views in state or local storage for offline read accessibility.

---

### SECTION 15 — Stakeholders and Approvals
* **Product Manager:** Salah Khaled
* **Lead Frontend Developer:** Salah Khaled

---

### SECTION 16 — References and Links
* **Reference System:** Daftra (https://salahkhaled9899.daftra.com/)

---

### SECTION 17 — Revision History
* **v1.0 (June 10, 2026):** Initial PRD outline mapping system sections and frontend objectives.
* **v1.1 (June 10, 2026):** Updated technical architecture to React and TypeScript.
* **v1.2 (June 10, 2026):** Defined client-side API consumption parameters to interface with Node.js and Supabase APIs.
