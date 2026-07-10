# 🐍 Copra Dashboard — نظام ERP متكامل لإدارة الأعمال

لوحة تحكم ERP (تخطيط موارد المؤسسات) شاملة، مبنية بواجهة عربية بالكامل (RTL)، تغطي المبيعات والمشتريات والمخزون والمحاسبة والمالية والموارد البشرية والتقارير. المشروع يمر حاليًا بمرحلة ترحيل (Migration) من تطبيق React/Vite + Express منفصلين إلى تطبيق **Next.js** موحّد (Full-Stack).

> **الفرع النشط للتطوير:** `main` (يحتوي على نسخة Next.js وهو ما يتم نشره على Vercel).
> **آخر نقطة ترحيل:** `nextjs-migration` (مدموج بالكامل داخل `main`).

---

## 📌 نظرة عامة على المشروع

المستودع يحتوي حاليًا على **ثلاث نسخ متوازية** من نفس المنتج نتيجة لتاريخ تطوره:

| النسخة | المسار | الحالة | الوصف |
|---|---|---|---|
| **Next.js App (الحالية/النشطة)** | جذر المشروع (`app/`, `components/`, `lib/`, `repositories/`) | ✅ قيد التطوير النشط، هي ما يتم نشره على Vercel | تطبيق Full-Stack واحد (Frontend + API Routes) |
| **Legacy Frontend** | [`frontend/`](frontend/) | 🗄️ نسخة سابقة، محفوظة كمرجع | React 19 + Vite + TypeScript (SPA منفصل) |
| **Legacy Backend** | [`backend/`](backend/) | 🗄️ نسخة سابقة، محفوظة كمرجع | Express.js + Prisma + PostgreSQL (API منفصل) |
| **النسخة الأصلية (Vanilla)** | جذر المشروع (`index.html`, `main.js`, `auth.js`, `db-service.js`) | 🗄️ الإصدار الأول من المشروع | HTML/CSS/JS خام + Supabase مباشر |

> ملاحظة: لتشغيل المشروع كإنتاج فعليًا، النسخة المعتمدة هي **تطبيق Next.js في الجذر**. باقي النسخ موجودة في الريبو لأغراض الأرشفة/المرجعية ولا يتم نشرها.

---

## ✨ الموديولات والمزايا (تطبيق Next.js)

يتضمن التطبيق الحالي الموديولات التالية (كل موديول له صفحاته الخاصة تحت `app/(dashboard)/`):

- **📊 Dashboard**: نظرة عامة ومؤشرات الأداء الرئيسية.
- **🛒 المبيعات (Sales)**: فواتير، فواتير جديدة/تعديل، عروض أسعار، إشعارات دائنة، مرتجعات، فواتير دورية (Recurring)، مدفوعات العملاء، إعدادات المبيعات.
- **📦 المشتريات (Purchases)**: فواتير موردين، إشعارات مدينة، مرتجعات، مدفوعات، الموردين، إعدادات المشتريات.
- **🏭 المخزون (Inventory)**: المنتجات، المستودعات، قوائم الأسعار، الجرد (Counting)، سندات الصرف/الإضافة (Vouchers)، إعدادات المخزون.
- **💰 المالية (Finance)**: الحسابات/الخزائن، المصروفات، الإيصالات، إعدادات المالية.
- **📚 المحاسبة (Accounting)**: دليل الحسابات (Chart of Accounts)، القيود اليومية (Journal Entries)، مراكز التكلفة، الأصول الثابتة، إعدادات المحاسبة.
- **👥 الموارد البشرية (HR)**: الموظفون، الأدوار والصلاحيات، إعدادات HR.
- **📈 التقارير (Reports)**: تقارير المبيعات، المشتريات، المخزون، العملاء، المحاسبة.
- **📉 التحليلات (Analytics)**: رسوم بيانية تفاعلية لأداء الأعمال.
- **⚙️ الإعدادات العامة والملف الشخصي**: بيانات الشركة، الملف الشخصي، سجلات نشاط المستخدمين.
- **🔐 مصادقة وصلاحيات**: تسجيل دخول، أدوار (Super Admin / Manager / User ...)، صلاحيات مبنية على JSON permissions map.
- **🌐 دعم اللغة العربية RTL بالكامل** في كل الواجهات.

---

## 🛠️ التقنيات المستخدمة (Tech Stack)

### تطبيق Next.js (النشط)
- **Framework**: [Next.js 15](https://nextjs.org/) (App Router) + React 19
- **اللغة**: TypeScript
- **التنسيق (Styling)**: Tailwind CSS + `tailwindcss-animate` + `class-variance-authority`
- **إدارة الحالة**: Zustand
- **جلب/مزامنة البيانات**: TanStack React Query
- **النماذج والتحقق**: React Hook Form + Zod
- **الرسوم البيانية**: Recharts
- **الأيقونات**: Lucide React
- **التنبيهات**: SweetAlert2
- **قاعدة البيانات/Auth (اختياري)**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`)

### Legacy Backend (`backend/`)
- Node.js + Express.js + TypeScript
- Prisma ORM + PostgreSQL
- JWT (Access + Refresh Tokens) + bcryptjs لتشفير كلمات المرور

### Legacy Frontend (`frontend/`)
- React 19 + Vite + TypeScript + React Router + Tailwind CSS

---

## 📁 هيكل المشروع (الأهم)

```
new-dashboard/
├── app/                          # تطبيق Next.js (App Router)
│   ├── (dashboard)/              # كل صفحات لوحة التحكم (محمية بـ middleware)
│   │   ├── dashboard/            # الصفحة الرئيسية
│   │   ├── sales/                # المبيعات
│   │   ├── purchases/            # المشتريات
│   │   ├── inventory/            # المخزون
│   │   ├── finance/              # المالية
│   │   ├── accounting/           # المحاسبة
│   │   ├── hr/                   # الموارد البشرية
│   │   ├── reports/              # التقارير
│   │   ├── analytics/            # التحليلات
│   │   ├── settings/             # الإعدادات
│   │   └── profile/              # الملف الشخصي
│   ├── api/                      # API Routes (Next.js Route Handlers)
│   │   ├── auth/                 # login / register / logout / profile
│   │   ├── users/                # إدارة المستخدمين + سجلات النشاط
│   │   ├── settings/             # إعدادات الشركة
│   │   └── sales/orders/
│   ├── login/                    # صفحة تسجيل الدخول
│   └── layout.tsx / page.tsx / providers.tsx
├── components/layout/             # Header / Sidebar المشتركة
├── lib/
│   ├── config/app-mode.ts        # التحكم في وضع التشغيل (mock / supabase)
│   ├── supabase/                 # عملاء Supabase (client, server, middleware, service-role)
│   └── mockData.ts
├── repositories/                  # طبقة الوصول للبيانات (Repository Pattern) — كل صفحة تمر من هنا فقط
├── store/                         # Zustand stores (auth, language)
├── mock-data/                     # بيانات وهمية لوضع التطوير (mock mode)
├── middleware.ts                  # حماية المسارات + إعادة التوجيه
├── docs/PRD.md                    # وثيقة متطلبات المنتج
├── frontend/                      # نسخة React/Vite القديمة (مرجعية)
├── backend/                       # نسخة Express/Prisma القديمة (مرجعية)
└── supabase_schema.sql            # سكيمة قاعدة بيانات Supabase (SQL)
```

---

## 🚀 التشغيل محليًا (Getting Started)

### المتطلبات
- Node.js 18+ و npm
- (اختياري) قاعدة بيانات PostgreSQL — فقط إذا أردت تشغيل `backend/` القديم
- (اختياري) مشروع Supabase — فقط إذا أردت التشغيل بوضع `supabase` بدلًا من `mock`

### 1) تشغيل تطبيق Next.js (الطريقة الموصى بها)

```bash
# من جذر المشروع
npm install
npm run dev
```

يفتح التطبيق على `http://localhost:3000`.

بشكل افتراضي المشروع يعمل بوضع **Mock Data** (`APP_MODE = 'mock'` في [`lib/config/app-mode.ts`](lib/config/app-mode.ts:7)) — أي بدون الحاجة لأي قاعدة بيانات حقيقية. بيانات دخول تجريبية جاهزة في صفحة تسجيل الدخول:

| البريد الإلكتروني | كلمة المرور | الدور |
|---|---|---|
| `admin@copra.com` | `admin123` | Super Admin |
| `user@copra.com` | `user123` | Sales |

> المصادقة في وضع الـ mock تعتمد على كوكي بسيطة (`mock_auth`) يقرأها [`middleware.ts`](middleware.ts) لحماية مسارات لوحة التحكم.

### 2) التبديل لوضع Supabase الحقيقي

1. أنشئ مشروع على [Supabase](https://supabase.com/) وشغّل سكيمة [`supabase_schema.sql`](supabase_schema.sql) عبر SQL Editor.
2. أنشئ ملف `.env.local` في جذر المشروع وأضف:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # مطلوب فقط لعمليات الإدارة (إنشاء مستخدمين)
   ```
3. غيّر `APP_MODE` إلى `'supabase'` داخل [`lib/config/app-mode.ts`](lib/config/app-mode.ts:7).

### 3) تشغيل النسخ القديمة (اختياري)

**Backend (Express + Prisma):**
```bash
cd backend
npm install
# أنشئ ملف .env يحتوي على:
#   DATABASE_URL=postgresql://user:password@host:5432/dbname
#   JWT_SECRET=<قيمة عشوائية طويلة وسرية>
#   JWT_REFRESH_SECRET=<قيمة عشوائية طويلة وسرية أخرى>
#   PORT=5000
npx prisma migrate dev
npm run dev
```

**Frontend (React + Vite):**
```bash
cd frontend
npm install
npm run dev
```

---

## 🔑 متغيرات البيئة (Environment Variables)

| المتغير | أين يُستخدم | إلزامي؟ |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | تطبيق Next.js (`lib/supabase/*`) | فقط عند `APP_MODE = 'supabase'` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | تطبيق Next.js | فقط عند `APP_MODE = 'supabase'` |
| `SUPABASE_SERVICE_ROLE_KEY` | عمليات إدارية (`app/api/users`) | فقط عند استخدام إنشاء/إدارة مستخدمين عبر السيرفر |
| `DATABASE_URL` | `backend/` (Prisma) | نعم، عند تشغيل الـ backend القديم |
| `JWT_SECRET` | `backend/` (توقيع access token) | **نعم — لا توجد قيمة افتراضية، السيرفر يرفض الإقلاع بدونها** |
| `JWT_REFRESH_SECRET` | `backend/` (توقيع refresh token) | **نعم — لا توجد قيمة افتراضية** |
| `PORT` | `backend/` | اختياري (افتراضي 5000) |

> ⚠️ لا تضع أي من هذه القيم داخل الكود أو تدفعها إلى Git. الملفات `.env*` مستبعدة بالفعل عبر [`.gitignore`](.gitignore).

---

## ☁️ النشر (Deployment)

- المشروع يُنشر على **Vercel**، ويقرأ الفرع `main` كـ Production Branch.
- لأي تحديث جديد ينعكس على الرابط المباشر، يجب أن يصل الكود إلى `main` (سواء بالدمج المباشر أو عبر Pull Request).
- تأكد من ضبط متغيرات البيئة (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, ...) داخل إعدادات المشروع في لوحة تحكم Vercel (Settings → Environment Variables) بشكل مطابق لبيئة الإنتاج.

---

## 🔒 ملاحظات أمنية

- تم إزالة أي قيم افتراضية (fallback secrets) لمفاتيح JWT من الكود — التطبيق الآن **يرفض الإقلاع** إن لم يجد `JWT_SECRET` و`JWT_REFRESH_SECRET` في متغيرات البيئة، لمنع تزوير جلسات الدخول.
- طلبات البحث في `app/api/users/route.ts` يتم تنقيتها قبل تمريرها إلى فلاتر Supabase (PostgREST) لمنع حقن فلاتر (Filter Injection).
- **إن كانت المفاتيح القديمة المُضمّنة سابقًا في الكود قد استُخدمت فعليًا في أي بيئة إنتاج، يجب اعتبارها مخترقة (compromised) وتدويرها (rotate) فورًا.**
- لا ترفع مفاتيح Supabase (خصوصًا `SUPABASE_SERVICE_ROLE_KEY`) أو أي أسرار إلى المستودع.

---

## 📜 السكربتات المتاحة (Scripts)

### جذر المشروع (Next.js)
| الأمر | الوصف |
|---|---|
| `npm run dev` | تشغيل بيئة التطوير (`next dev --turbo`) |
| `npm run build` | بناء نسخة الإنتاج |
| `npm run start` | تشغيل نسخة الإنتاج المبنية |
| `npm run lint` | فحص الكود (ESLint) |

### `backend/`
| الأمر | الوصف |
|---|---|
| `npm run dev` | تشغيل السيرفر مع إعادة تحميل تلقائي (nodemon) |
| `npm run build` | ترجمة TypeScript إلى `dist/` |
| `npm run start` | تشغيل السيرفر من `dist/` |
| `npm run prisma:generate` | توليد Prisma Client |
| `npm run prisma:migrate` | تشغيل الـ migrations |

### `frontend/`
| الأمر | الوصف |
|---|---|
| `npm run dev` | تشغيل Vite dev server |
| `npm run build` | بناء نسخة الإنتاج |
| `npm run lint` | فحص الكود |
| `npm run preview` | معاينة نسخة الإنتاج المبنية |

---

## 🗂️ ملفات مرجعية إضافية

- [`docs/PRD.md`](docs/PRD.md) — وثيقة متطلبات المنتج (PRD) لموديول المبيعات.
- [`supabase_schema.sql`](supabase_schema.sql) — سكيمة قاعدة بيانات Supabase الكاملة.
- [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma) — سكيمة قاعدة بيانات Prisma (للنسخة القديمة).
- ملفات التقارير والتدقيق (`*_report.md`, `*_audit.md`) في الجذر — تقارير عمل داخلية موثقة أثناء مراحل التطوير المختلفة (ليست جزءًا من التطبيق نفسه).
