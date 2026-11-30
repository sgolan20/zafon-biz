# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev            # Next.js dev server; D1 binding comes from wrangler.jsonc (local D1)
npm run preview        # OpenNext build + wrangler dev (closest to production)
npm run deploy         # OpenNext build + deploy to Cloudflare Workers
npm run lint
npm run cf-typegen     # regenerate cloudflare-env.d.ts after changing wrangler.jsonc

npm run db:migrate         # apply migrations/ to the production D1
npm run db:migrate:local   # same, local D1 (.wrangler/)

# Set-password link for any user (first admin login, or while email is off)
npx tsx scripts/password-link.ts <email>            # production
npx tsx scripts/password-link.ts <email> --local    # wrangler dev on :8788
```

Wrangler is pinned to the "Shahar Golan" Cloudflare account via `account_id` in wrangler.jsonc.

## Architecture

**meko.biz** (formerly "תומכים בצפון - קונים נכון"): a free Hebrew, RTL directory of local
businesses across Israel, organised by region → area (see "Regions" below). The original
businesses are all in the north.
Brand name/tagline live in [lib/site.ts](lib/site.ts); logo set in `public/brand/meko/`, built by
`node scripts/brand/build-logo.mjs` from `brand/meko-logo-options/1-pin-storefront.png`
(GPT Image 2.6 in Kolbo). `app/icon.png`, `app/apple-icon.png`, `app/manifest.ts` = site/app icons.
Everything runs on Cloudflare:
a Next.js app on **Workers** (via `@opennextjs/cloudflare`), data in **D1** (`zafon-biz`,
binding `DB`). Live at https://zafon-biz.sgolan20.workers.dev. Firebase is no longer used.

### Rendering

Pages are server-rendered on each request and read straight from D1 (`export const dynamic =
"force-dynamic"`), so approvals and owner edits show up immediately — no rebuilds, no cron.
`next.config.ts` keeps `trailingSlash: true`, so **API calls must end with `/`**
(otherwise a 308 redirect).

### Regions ([lib/regions.ts](lib/regions.ts))

- Two levels in code: 8 regions → 30 areas, with names,
  blurbs, images (`public/images/regions/`) and an optional custom hero per area
  (`upper-galilee` keeps the original "קונים מהצפון" video hero).
- Every town has `towns.area_id`; a business belongs to an area **through its town name**
  (`businesses.town` = `towns.name`), so nothing is stored on businesses.
- Towns = the CBS locality list (1,319, `data/cbs-towns.json`) assigned by
  `scripts/regions/build-towns.py` (sub-district → regional council → town-name rules), which
  writes `migrations/0003_regions.sql` (0004 later split Judea & Samaria into five areas; the
  script already has those rules). The 142 pre-regions towns keep their ids/names.
- Routes: `/` home (whole country + region cards), `/[region]/` (area cards + region
  directory), `/[region]/[area]/` (the old single-region home). All share
  [components/Directory.tsx](components/Directory.tsx); `/businesses.json?areas=a,b` scopes the
  lazy catalog. Empty places show "בקרוב" + a registration invite.
- `inPlace(name)` builds "ב…" correctly (השרון → בשרון).

### Focus: the north, and the "soul" (Dec 2026)

- Only the `north` region is visible and open for registration (`ACTIVE_AREA_IDS`); the other
  regions are `hidden` in lib/regions.ts (pages 404, towns kept). `/api/register` rejects towns
  outside the north. The home page is the north ("קונים מהצפון") with:
  "העסק של השבוע" (latest story), "הצפון מגיע אליכם" (businesses with `ships_nationwide`,
  `/?ship=1` filter), the areas, and the directory.
- Business soul fields (migration 0005): `ships_nationwide`, `reopened` ("חזרנו"), `story`
  ("הסיפור שלנו", ≤600) and `owner_key` (owner photo, image kind `owner`). "עסק מייסד" =
  created before `FOUNDING_CUTOFF` (lib/db.ts), shown on the business page only.
  Badges: [components/SoulBadges.tsx](components/SoulBadges.tsx).
- Contact clicks: links with `data-track="phone|whatsapp" data-biz=<id>` are counted by
  [components/ClickTracker.tsx](components/ClickTracker.tsx) → `POST /api/track/` →
  `contact_clicks` (per business/kind/Israel day, no personal data). Used by the home impact
  line (shown from 20/month) and the owner's monthly numbers in `/account`.
- "הכירו את העסק" blog (migration 0006, [lib/stories.ts](lib/stories.ts)): `/stories/`,
  `/stories/[slug]/`; admin writes at `/admin/stories/` (draft/publish, admin can preview drafts).
  Body: blank line = paragraph, `## ` = heading, `> ` = quote.

### Deals and share kit

- "מבצעי השבוע" (migrations 0007-0008, [lib/deals.ts](lib/deals.ts)): an owner (or admin)
  publishes a deal from the edit page ([components/DealsEditor.tsx](components/DealsEditor.tsx)):
  title, details, end date (≤30 days), optional photo (shrunk in the browser, R2
  `businesses/<id>/deal-*`). Max 2 active per business; expired deals just stop showing.
  Shown on the home page, `/deals/` and the business page ([components/DealCard.tsx](components/DealCard.tsx)).
- "ערכת שיתוף" ([components/ShareKit.tsx](components/ShareKit.tsx), owner edit page): QR to the
  business page (`?ref=qr`), a printable sticker and a story image drawn on canvas in the
  browser (nothing stored), plus a ready WhatsApp message. Uses the `qrcode` package.

### Data layer

- [lib/db.ts](lib/db.ts) — all D1 queries, row ↔ `Business` mapping (snake_case columns,
  camelCase types). `getEnv()` / `getDb()` via `getCloudflareContext()`.
- Schema: [migrations/](migrations/). Tables: `businesses`, `categories`, `towns`, `users`,
  `sessions`, `password_tokens`, `rate_limits`.
- Home page inlines the first 30 businesses; `BusinessGrid` lazy-loads `/businesses.json`
  ([app/businesses.json/route.ts](app/businesses.json/route.ts)) for search.
- Daily shuffle: both are shuffled with seed = today's date in Asia/Jerusalem
  ([lib/shuffle.ts](lib/shuffle.ts)), computed per request.

### Business photos ([lib/media.ts](lib/media.ts))

- Each business has a main photo (`cover_key`) and a logo (`logo_key`), stored in **R2**
  (bucket `zafon-biz-media`, binding `MEDIA`) under `businesses/<id>/<kind>-<rand>.<ext>`.
- Upload/remove: `POST|DELETE /api/businesses/[id]/images/` (owner or admin). The browser
  shrinks to WebP first ([components/BusinessImagesEditor.tsx](components/BusinessImagesEditor.tsx));
  the server sniffs magic bytes (JPEG/PNG/WebP only) and caps size at 6 MB.
- Served by [app/media/[...key]/route.ts](app/media/[...key]/route.ts) with immutable caching
  (keys change on every upload). Deleting a business removes its R2 folder.
- Cards and the business page fall back to a branded green block when there is no photo.

### Accounts ([lib/auth.ts](lib/auth.ts))

- One `users` row per email. `role` = `owner` | `admin`; the only admin is sgolan20@gmail.com.
- A business belongs to `businesses.owner_id`. Migrated businesses were linked by their email;
  32 had no email and have no owner until the admin adds one (admin edit sets the owner from
  the business email, creating the user if needed).
- Migrated users start with `password_hash = NULL` and set one via "forgot password".
- Passwords: PBKDF2-SHA256 100k (Workers max). Sessions: random token in `zb_session`
  HttpOnly cookie, SHA-256 stored in `sessions`. Password links: single-use, SHA-256 stored.
- Route Handlers under `app/api/` check `sameOrigin()` + session ([lib/api.ts](lib/api.ts));
  all input is re-validated with the shared Zod schemas in [lib/validation.ts](lib/validation.ts).
- Pages: `/login`, `/forgot-password`, `/reset-password?token=`, `/account` (owner),
  `/account/business/[id]`, `/admin`, `/admin/business/[id]`.

### Email & notifications ([lib/notify.ts](lib/notify.ts))

- Password emails use Cloudflare Email Service (`send_email` binding named `EMAIL`) and need
  `EMAIL_FROM` in wrangler.jsonc + a domain onboarded to Email Service. **Not connected yet**:
  until then the admin "users" tab copies a set-password link to send by WhatsApp.
- New registrations email `ADMIN_EMAIL` through the same binding (no-op until email is
  connected); pending businesses are always listed first in `/admin`. Nothing goes through
  GitHub — no Actions, no cron, no issues.

### Migration from Firebase (one-off, Nov 2026)

`scripts/migrate/export-firestore.ts` → `.migration/firestore.json` →
`scripts/migrate/firestore-to-sql.ts` → `.migration/data.sql` → `wrangler d1 execute`.
`.migration/` is gitignored (contact details). `firebase-admin` stays as a devDependency only
for these scripts.

### Path alias & types

`@/*` → project root. Shared types in [lib/types.ts](lib/types.ts): `Business` (full row) vs
`BusinessSummary` (slim shape for the grid/search). Worker binding types in
`cloudflare-env.d.ts` (generated).
