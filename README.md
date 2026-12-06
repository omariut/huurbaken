# Huurbaken

> **Fictional company, test assignment.** Huurbaken ("huur" = rent, "baken" = beacon) buys rented homes and buildings directly from their owners in the Netherlands and Germany. All names, figures, leads and company details are made up.

The website has one goal: **property owners leave their details so Huurbaken can contact them.** It's bilingual (Dutch and English), responsive, and comes with a protected admin dashboard where the team manages incoming leads.

- **Live site:** https://huurbaken-omega-nine.vercel.app
- **Admin:** https://huurbaken-omega-nine.vercel.app/nl/admin (or `/en/admin`)
- **Demo admin (live):** `admin@huurbaken.test` / `Hb-T2n1yUfsMVbvHR3eJXXM`. All data is fictional, so feel free to change statuses and add notes.

---

## Screenshots

| Home (desktop, Dutch) | Home (mobile, English) |
|---|---|
| ![Home page on desktop in Dutch](docs/screenshots/1-home-desktop-nl.jpg) | ![Home page on mobile in English](docs/screenshots/2-home-mobile-en.jpg) |

| Lead form (step 1 of 4) | Admin dashboard |
|---|---|
| ![Multi-step lead form](docs/screenshots/3-lead-form-en.jpg) | ![Admin dashboard with stats](docs/screenshots/4-admin-dashboard.jpg) |

| Pipeline (drag and drop) | Lead map |
|---|---|
| ![Kanban pipeline of leads](docs/screenshots/5-admin-pipeline.jpg) | ![Map of leads in NL and DE](docs/screenshots/6-admin-map.jpg) |

---

## Features

**Public site (NL + EN)**
- Home, How it works, What we buy, About, FAQ, Privacy, Imprint (Impressum) and Thank-you pages, all with localized metadata, `hreflang` alternates and an Open Graph image
- Language switch that keeps you on the same page, and on the same step of the form
- A hero "lead start" (postcode + property type) that prefills the full form
- A **4-step lead form**:
  - per-step validation with localized errors
  - autosave to `localStorage`
  - optional map pin for the exact property location (falls back to the city centre)
  - optional photo upload (up to 5 images)
  - anti-spam: honeypot, minimum fill time, and a per-IP rate limit stored as a salted hash
- Localized 404 page, `sitemap.xml` and `robots.txt`
- Subtle scroll reveals that respect `prefers-reduced-motion`

**Admin (bilingual)**
- Email/password login (Supabase Auth). Access requires being signed in **and** listed in the `admins` table, which is checked on the server and enforced by Row Level Security.
- Dashboard: new leads this week, total, open, leads per status, conversion to "bought", latest leads
- Leads table: search, status, type and country filters, sorting and pagination, all in the URL
- **CSV export** of the current filter
- Lead detail: all fields, property photos (signed URLs), status changer, notes, and an automatic status timeline
- Pipeline (kanban): drag cards between statuses with the mouse or keyboard, with optimistic updates
- Map of leads (Leaflet + OpenStreetMap), colored by status

**Email** (Resend)
- Confirmation to the owner in their language, plus an alert to the team with a direct admin link
- Sent after the response, so the visitor never waits on the email provider

**Quality**
- Mobile Lighthouse on the live site: Performance 94–100, Accessibility 100, Best Practices 100, SEO 100
- No horizontal overflow at 375px, checked by device emulation

---

## Tech stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack, Cache Components / Partial Prerendering), React 19, TypeScript (strict) |
| Styling | Tailwind CSS v4 + shadcn/ui (Radix primitives) |
| i18n | next-intl 4 with locale-prefixed routes (`/nl`, `/en`, default `nl`) and `next/root-params` |
| Forms | react-hook-form + Zod 4 (one schema shared by client and server) |
| Backend | Supabase: Postgres, Auth, Storage, Row Level Security |
| Server logic | Server Actions + one route handler (CSV export) |
| Email | Resend |
| Animation | Motion (Framer Motion), vanilla `inView` + `animate` |
| Drag and drop | dnd-kit |
| Map | Leaflet + OpenStreetMap tiles |
| Hosting | Vercel |

---

## Brand

| Token | Hex | Use |
|---|---|---|
| `navy` | `#0F2A3D` | Header, footer, headings, primary buttons |
| `navy-700` | `#1C4058` | Hover states, secondary surfaces |
| `amber` | `#F2A93B` | Call-to-action buttons (always with navy text), the "beacon" |
| `amber-600` | `#D98E1F` | CTA hover |
| `brick` | `#B5523B` | Secondary accent, icons, details |
| `brick-700` | `#A24834` | Small accent **text** (brick itself is 4.4:1 on stone; this shade meets WCAG AA) |
| `stone` | `#F5F1EA` | Page background |
| `stone-200` | `#E7E0D3` | Borders, dividers |
| `slate` | `#4A5A67` | Body text |
| `ink` | `#14212B` | Strong text |
| `success` | `#2F7D5B` | Success states |
| `error` | `#C2412D` | Errors |

- **Fonts** (Google Fonts via `next/font`, self-hosted at build time): **Fraunces** for headings, **Manrope** for body and UI.
- **Logo:** a house outline whose walls and crossbar form an "H", with an amber beacon above the roof peak. Hand-written SVG, readable at 16px. The wordmark is outlined from Fraunces 600.
  - `public/brand/huurbaken-logo.svg` (for light backgrounds)
  - `public/brand/huurbaken-logo-light.svg` (for navy backgrounds)
  - `public/brand/huurbaken-icon.svg` (icon only)
  - Favicons: `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png`
- A non-indexed style guide lives at `/nl/styleguide`.

---

## Local setup

**Requirements:** Node.js 22+, npm, and Docker (for the local Supabase stack).

```bash
npm install
cp .env.example .env.local
npx supabase start            # first run downloads the Docker images
npx supabase status -o env    # copy API_URL, PUBLISHABLE_KEY, SECRET_KEY into .env.local
npx supabase db reset         # applies migrations + seed data
npm run dev                   # http://localhost:3000
```

**Demo admin (local seed):** `admin@huurbaken.test` / `huurbaken-demo-2026`

The seed also creates `viewer@huurbaken.test` / `huurbaken-viewer-2026`, a signed-in user **without** admin rights, for testing the "no access" screen. Supabase Studio runs at http://127.0.0.1:54323.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint |
| `npm run i18n:check` | Fails if `messages/nl.json` and `messages/en.json` don't have identical keys |
| `npm run check` | Lint, i18n check and build in one go |
| `npm run db:types` | Regenerate `lib/supabase/database.types.ts` from the local database |

### Tests

| Command | What it does |
|---|---|
| `npm test` | **Unit tests** (Vitest, ~0.3 s): lead schema rules, admin filter parsing, CSV escaping and formula-injection guard, email HTML escaping and sender, city coordinates, the i18n key checker |
| `npm run test:e2e` | **Integration tests** (Playwright, ~1 min): builds the app, starts it on port 3100 against the local Supabase stack, and drives the installed Chrome |
| `npm run test:e2e:ui` | The same, in Playwright's interactive UI |

The integration suite needs the local stack (`npx supabase start && npx supabase db reset`). It covers:
- every public page in both languages, redirects, the language switch, the 404, SEO tags, sitemap and robots, and mobile navigation
- the lead form: prefill, per-step validation, free-text postcode, map pin with exact coordinates, switching language mid-form, jumping back to an incomplete step, submission stored in the database, photo upload
- spam protection: honeypot, minimum fill time, rate limit
- emails: they're sent to a local mock of the Resend API, then checked for language, sender, HTML escaping and the admin link
- admin: access control (signed out, non-admin, CSV 403s), dashboard, URL filters, CSV contents, status changes with timeline, notes, pipeline drag with mouse and keyboard, rollback on a failed save, the map, sign-out

Test data uses `@e2e.test` email addresses and is removed after each run.

### Environment variables

See [`.env.example`](.env.example).

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public | Publishable (anon) key; RLS decides what it can do (nothing on our tables) |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | Secret / service-role key; bypasses RLS; used only in server code (`import "server-only"`) |
| `RESEND_API_KEY` | **server only** | Resend API key; leave empty to skip emails |
| `EMAIL_FROM` | server | Sender **address** (the sender name is always "Huurbaken"): `onboarding@resend.dev` until you verify a domain in Resend |
| `LEAD_ALERT_EMAIL` | server | Recipient of new-lead alerts |
| `SITE_URL` | server | Public URL for canonical, hreflang, sitemap and email links (auto-detected on Vercel) |
| `RATE_LIMIT_SALT` | server | Random string used to hash IPs for the rate limit |

---

## Deploy

### 1. Supabase (hosted)
1. Create a project (region e.g. Frankfurt).
2. In the **SQL editor**, run every file in `supabase/migrations/` in order.
3. **Authentication → Users → Add user** (email + password, auto-confirm). Then run:
   ```sql
   insert into public.admins (user_id) values ('<the new user id>');
   ```
4. Optional demo data: run `supabase/seed.sql` from the `insert into public.leads` statement onwards, after replacing `11111111-1111-4111-8111-111111111111` with your admin's user id. Skip the `auth.users` inserts; they're for local only.
5. **Project Settings → API Keys:** copy the URL, the publishable key and the secret key.

### 2. Vercel
1. Import the GitHub repository (framework: Next.js, default settings).
2. Add the environment variables above (Production + Preview).
3. Deploy, then put the production URL at the top of this README.

### 3. Resend (optional)
- Without a verified domain, Resend only delivers **from** `onboarding@resend.dev` **to** your own Resend account email.
- For a demo: set `LEAD_ALERT_EMAIL` to that address and use it as the owner email when testing the form.
- Emails always show **Huurbaken** as the sender name. For real use, verify a domain and set `EMAIL_FROM` to an address on it (e.g. `hallo@yourdomain`).

---

## Project structure

```
app/
  [locale]/
    layout.tsx               # root layout per locale (<html lang>, fonts, i18n provider)
    (site)/                  # public pages with header + footer
    admin/login/             # sign in
    admin/(protected)/       # gated: dashboard, leads, leads/[id], pipeline, map
    admin/leads/export/      # CSV route handler
    opengraph-image.tsx, not-found.tsx, [...rest]/
  sitemap.ts, robots.ts, icon.svg, apple-icon.png, favicon.ico
components/ui | site | forms | admin
lib/
  supabase/ (server, client, admin, types)   validation/ (Zod)   actions/ (server actions)
  admin/ (queries, filters)   email/   auth.ts   rate-limit.ts   metadata.ts
messages/nl.json, en.json
i18n/ (routing, request, navigation)
proxy.ts                     # next-intl routing + Supabase session refresh (admin routes)
supabase/migrations/, seed.sql
```

### Security model
- **Row Level Security** is enabled on every table. The anonymous role has no policies and no table privileges.
- **Public submissions** go through a server action that validates with Zod, checks spam signals, rate-limits, and inserts with the service-role key on the server.
- **Admin access** requires a verified session (`getClaims`) and membership in `admins`. This is checked in the protected layout, in every admin server action and in the CSV route, and enforced again by RLS policies (`is_admin()`).
- **Photos** live in a private bucket. Uploads use one-time signed upload URLs, and admins view photos via expiring signed URLs.

---

## Photo credits

All photos are from [Unsplash](https://unsplash.com), under the Unsplash License, hotlinked as Unsplash recommends:

| Used on | Photo | Photographer |
|---|---|---|
| Home hero | [Row of houses by the water](https://unsplash.com/photos/mwsKf7z7CoI) | [Ries Bosch](https://unsplash.com/@ries_bosch) |
| How it works | [Hand holding a key](https://unsplash.com/photos/3HfGnyPfWqQ) | [Jakub Żerdzicki](https://unsplash.com/@jakubzerdzicki) |
| What we buy | [Apartment building with balconies](https://unsplash.com/photos/qzgw93YsuAs) | [Tom Kühnel](https://unsplash.com/@tom7kuehnel) |
| About | [Living room with large windows](https://unsplash.com/photos/7vYn0kIq4Kw) | [Benjamin Hershey](https://unsplash.com/@benhersheyloves) |
| Call to action | [Boats on an Amsterdam canal](https://unsplash.com/photos/W6MI-0Pq9mQ) | [Ahmet Azakli](https://unsplash.com/@blazearth) |

Map tiles © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
