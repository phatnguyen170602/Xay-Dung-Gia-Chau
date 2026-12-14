# Xây Dựng Gia Châu (Gia Chau Construction)

Corporate website & administration platform for **Xây Dựng Gia Châu (Gia Chau Construction)**, built with Next.js App Router, TypeScript, Tailwind CSS, Prisma ORM, and Supabase PostgreSQL.

---

## 1. Tech Stack

- **Framework**: Next.js `16.5.1` (App Router, Turbopack), React `19.3.1`, TypeScript `^5`
- **Styling & UI**: Tailwind CSS `4.3.3`, `next-themes` (Light/Dark mode), `lucide-react`, `motion`
- **Typography**: `Playfair Display` (headings) & `Inter` (body/UI) via `next/font/google`
- **Forms & Validation**: `react-hook-form`, `@hookform/resolvers`, `zod`
- **Database & ORM**: Supabase PostgreSQL, Prisma ORM `7.10.1` (`@prisma/client`, `@prisma/adapter-pg`, `pg`)
- **Storage & Auth Utilities**: `@supabase/supabase-js`, `bcryptjs`

---

## 2. Project Structure

```text
xay-dung-gia-chau/
├── prisma/
│   ├── schema.prisma          # Normalized PostgreSQL schema (RBAC, Projects, Services, News, CRM, Careers, Media, Settings, Logs)
│   ├── migrations/            # Executable Prisma SQL migrations + migration_lock.toml
│   └── seed.ts                # Idempotent seed script (roles, permissions, categories, statuses, settings, Super Admin)
├── public/
│   └── images/                # Branded architectural visuals
├── src/
│   ├── app/
│   │   ├── (public)/[lang]/   # Bilingual public routes (/ for vi, /en/... for en)
│   │   ├── admin/login/       # Admin portal login shell
│   │   ├── api/               # Route handlers (/api/contacts, /api/careers/apply)
│   │   ├── sitemap.ts         # Dynamic XML sitemap
│   │   └── robots.ts          # Robots directives
│   ├── components/
│   │   ├── public/            # Header, Footer, FloatingSocial, ProjectsBrowser, NewsBrowser, ContactForm, CareersPortal
│   │   └── shared/            # ThemeProvider, HouseLoader, Reveal
│   ├── lib/
│   │   ├── i18n/              # Vietnamese & English dictionaries
│   │   ├── prisma.ts          # PrismaClient singleton with PrismaPg adapter
│   │   └── utils.ts           # Helpers & locale path utilities
│   ├── modules/
│   │   └── public/            # Public catalog data layer
│   └── proxy.ts               # Bilingual route rewrite (/ -> /vi, /en -> /en)
├── prisma.config.ts           # Prisma 7 configuration (DIRECT_URL for migrations, seed command)
├── .env.example               # Environment variable template
└── package.json
```

---

## 3. Environment Setup

Copy `.env.example` to `.env` and fill in your credentials (never commit `.env` to Git):

```bash
cp .env.example .env
```

Required variables:

- `DATABASE_URL` — Supabase PostgreSQL pooled connection string (Transaction pooler, port `6543`, `?pgbouncer=true`)
- `DIRECT_URL` — Supabase PostgreSQL direct/session connection string (port `5432`, used by Prisma Migrate)
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase public `anon` key
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase `service_role` key (server-side only)
- `NEXT_PUBLIC_SITE_URL` — Canonical site URL (e.g. `http://localhost:3000` in dev)
- `SESSION_SECRET` — Strong random secret (32+ chars) for server-side session signing
- `SEED_ADMIN_USERNAME`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_FULLNAME` — Initial Super Admin credentials read by `prisma/seed.ts`

> **Tip:** If your database password contains special characters (`@`, `#`, `%`, `&`, `/`, `+`, `?`), URL-encode them or use an alphanumeric password to avoid PostgreSQL `28P01` authentication errors.

---

## 4. Database Setup & Migration Commands

### 1. Generate Prisma Client
```bash
npm run db:generate
```

### 2. Local Development Migration (create & apply SQL migration)
```bash
npm run db:migrate
# or with an explicit migration name:
npx prisma migrate dev --name init
```

### 3. Seed Initial Data (idempotent)
```bash
npm run db:seed
```
Seeds 6 RBAC roles (`Super Admin`, `Admin`, `Editor`, `Project Manager`, `HR Manager`, `Viewer`), 24 granular permissions, default categories, contact statuses, website settings, and the initial Super Admin account from `SEED_ADMIN_*` environment variables. Safe to run multiple times without creating duplicates.

### 4. Production Migration Deployment
> **Never** run `prisma migrate reset` or `prisma db push` against a production database.
```bash
npm run db:generate
npm run db:deploy
```

### 5. Inspect Database with Prisma Studio
```bash
npm run db:studio
```

---

## 5. Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the Vietnamese site and [http://localhost:3000/en](http://localhost:3000/en) for the English site.

Verify code quality and production build:
```bash
npm run lint
npm run build
```

---

## 6. Current Implementation Status

- **Completed**:
  - Public Website UI (bilingual VI/EN, Light/Dark mode, custom SVG house-outline loader, floating social contact popup, all 8 public sections + detail pages, SEO sitemap/robots/JSON-LD).
  - Supabase PostgreSQL connection verified, `prisma/schema.prisma` finalized, initial SQL migration (`20261214063438_init`) applied, and idempotent `prisma/seed.ts` verified.
- **Upcoming**:
  - Server-side Authentication & RBAC (`/admin/login`, HTTP-only sessions, `requirePermission` guards).
  - Admin Dashboard (`/admin/dashboard` and CRUD modules for Projects, Services, News, Careers, Contacts Mini CRM, Media Library with Supabase Storage, Users/Roles, SEO, Settings, Activity Logs).
  - Wiring public forms (`/api/contacts`, `/api/careers/apply`) and public pages directly to PostgreSQL & Supabase Storage.
