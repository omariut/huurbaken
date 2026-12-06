# CLAUDE.md: Huurbaken

Read this file at the start of every session. It is the source of truth for this project.

---

## 1. Project in one paragraph

Huurbaken is a **fictional German company that buys rented homes and buildings directly from their owners**. The website's single goal: **property owners leave their details so Huurbaken can contact them.** The site is bilingual (**Dutch + English**) with a working language switch, fully responsive, and comes with a protected **admin dashboard** where the team manages incoming leads. All data is test data.

Assignment constraints: 24-hour time limit, delivered as a live HTTPS link + Git repo, no copying of existing websites, names, logos or copy.

---

## 2. Brand identity

**Name meaning:** *huur* = rent, *baken* = beacon → "a guiding light for landlords". Tone: calm, trustworthy, direct, human. No hype.

### Colors (design tokens)
| Token | Hex | Use |
|---|---|---|
| `navy` (primary) | `#0F2A3D` | Header, footer, headings, primary surfaces |
| `navy-700` | `#1C4058` | Hover states, secondary surfaces |
| `amber` (accent) | `#F2A93B` | Primary CTA buttons, highlights, the "beacon" |
| `amber-600` | `#D98E1F` | CTA hover |
| `brick` | `#B5523B` | Secondary accent, small details, illustrations |
| `stone` (background) | `#F5F1EA` | Page background |
| `stone-200` | `#E7E0D3` | Borders, dividers, cards on stone |
| `slate` (text) | `#4A5A67` | Body text |
| `ink` | `#14212B` | Strong text on light backgrounds |
| `success` | `#2F7D5B` | Success states |
| `error` | `#C2412D` | Errors |

Contrast rule: body text must meet WCAG AA (4.5:1). Amber buttons use **navy text**, never white.

### Fonts (Google Fonts via `next/font`)
- **Headings:** Fraunces (600/700), warm and established
- **Body/UI:** Manrope (400/500/600/700), clean and readable

### Logo
- Concept: a minimal **house outline whose roof and walls form an "H"**, with a small **amber beacon/light at the roof peak**. Wordmark "Huurbaken" in Fraunces next to the icon.
- Files live in `/public/brand/`:
  - `huurbaken-logo.svg` (icon + wordmark, for light backgrounds)
  - `huurbaken-logo-light.svg` (for navy backgrounds)
  - `huurbaken-icon.svg` (icon only)
- Favicon set in `/app`: `icon.svg`, `favicon.ico`, `apple-icon.png`.
- Logo must be hand-written, clean SVG (no embedded raster), readable at 16px.

---

## 3. Tech stack

| Concern | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript (strict) |
| Styling | Tailwind CSS + shadcn/ui |
| i18n | next-intl, locale-prefixed routes `/nl/...` and `/en/...`, default `nl` |
| Forms | react-hook-form + Zod (same Zod schema on client and server) |
| Backend | Supabase (Postgres, Auth, Storage, Row Level Security) |
| Server logic | Server Actions (no separate API unless needed) |
| Email | Resend (owner confirmation + team alert) |
| Animation | Framer Motion (subtle only, respects `prefers-reduced-motion`) |
| Map (extra) | Leaflet + OpenStreetMap tiles |
| Hosting | Vercel (HTTPS), repo on GitHub |

Note: in Next.js 16+ the `middleware.ts` file is called `proxy.ts`. Use whatever the installed version expects. next-intl routing and Supabase session refresh must be combined in that **one** file.

---

## 4. Folder structure (target)

```
app/
  [locale]/
    (site)/                 # public marketing pages
      page.tsx              # home
      how-it-works/
      what-we-buy/
      about/
      faq/
      get-an-offer/         # multi-step lead form
      thank-you/
      privacy/
      imprint/              # "Impressum" (German legal page)
    admin/
      login/
      (protected)/
        page.tsx            # dashboard / stats
        leads/              # table + filters
        leads/[id]/         # lead detail
        pipeline/           # kanban
    layout.tsx
    not-found.tsx
  icon.svg
components/
  ui/                       # shadcn components
  site/                     # header, footer, language switch, sections
  admin/
  forms/
lib/
  supabase/                 # server + browser clients
  validation/               # Zod schemas
  actions/                  # server actions
  email/
messages/
  nl.json
  en.json
i18n/                       # next-intl config (routing, request)
supabase/
  migrations/
  seed.sql
public/brand/
CLAUDE.md
README.md
```

Pathnames may be localised later (e.g. `/nl/hoe-het-werkt`) via next-intl pathnames. That's optional.

---

## 5. i18n rules

- **No hardcoded user-facing text** in components. Every string lives in `messages/nl.json` and `messages/en.json`.
- Both files must always have **identical keys**. Add a small script or check to catch missing keys.
- The language switch keeps the user **on the same page** (and same form step if possible).
- Set `<html lang>` correctly, localise metadata (title/description), add `hreflang` alternates.
- Dutch copy should sound natural (u-form, professional but warm), not literally translated.
- Validation error messages and emails are localised too.
- The admin dashboard may be English-only (decide in the admin phase; bilingual is a bonus).

---

## 6. Data model (Supabase)

```
leads
  id               uuid pk default gen_random_uuid()
  created_at       timestamptz default now()
  locale           text check in ('nl','en')
  owner_name       text not null
  email            text not null
  phone            text
  property_type    text check in ('single_family','apartment','multi_family','mixed_use','portfolio')
  street           text
  postcode         text not null
  city             text not null
  country          text check in ('NL','DE') default 'NL'
  units            int default 1
  rental_status    text check in ('fully_rented','partially_rented','vacant')
  monthly_rent     numeric           -- optional, total gross rent
  timeline         text check in ('asap','3_months','6_months','exploring')
  message          text
  consent          boolean not null  -- GDPR, must be true
  status           text check in ('new','contacted','viewing','offer','bought','lost') default 'new'
  lat, lng         double precision  -- optional, for the map

lead_notes          (id, lead_id fk, author_id fk auth.users, body, created_at)
lead_status_events  (id, lead_id fk, from_status, to_status, changed_by, created_at)
lead_photos         (id, lead_id fk, storage_path, created_at)   -- extra
admins              (user_id pk fk auth.users)                    -- who may access admin
```

All schema changes go in `supabase/migrations/` as SQL files. Never click-ops only.

---

## 7. Security rules

- **RLS enabled on every table.** Anonymous users have **no** direct table access.
- Public form submissions go through a **server action** that validates with Zod and inserts using the service-role key **on the server only**.
- `SUPABASE_SERVICE_ROLE_KEY` and `RESEND_API_KEY` are **never** imported into client components or exposed with `NEXT_PUBLIC_`.
- Admin access: authenticated user **and** present in `admins` table (checked in RLS policies and in the protected layout).
- Spam protection: honeypot field + minimum fill time + simple rate limit per IP.
- `.env.local` is git-ignored; `.env.example` documents all variables.

---

## 8. Code conventions

- TypeScript strict, no `any` unless justified in a comment.
- Server Components by default; `"use client"` only where interactivity is needed.
- Small, named components. One component per file in `components/`.
- Tailwind classes only (no separate CSS files except `globals.css` for tokens).
- Accessible by default: semantic HTML, labels on every input, visible focus states, keyboard-usable menus, alt text.
- Mobile-first. Check 375px, 768px, 1280px.
- Images via `next/image`, free stock only (Unsplash/Pexels). Credit sources in README.

---

## 9. Definition of done (whole project)

- [ ] Live HTTPS URL on Vercel
- [ ] Public GitHub repo with clean commit history (no private notes committed)
- [ ] NL + EN on every page, working switch, no missing keys
- [ ] Lead form saves to Supabase, shows thank-you page, sends emails
- [ ] Admin: login, stats, lead list with filters/search, lead detail with notes + status, pipeline, CSV export
- [ ] Seeded test leads so the admin looks alive
- [ ] Responsive on phone, tablet, desktop
- [ ] Lighthouse ≥ 90 on Performance, Accessibility, Best Practices, SEO
- [ ] Logo SVGs + favicon in repo; README lists colors, fonts, stack, demo admin login, setup steps

---

## 10. Commands

```
npm run dev        # local dev server
npm run build      # production build (run before every deploy)
npm run lint
npx supabase ...   # only if using the Supabase CLI
```
