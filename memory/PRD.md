# Pak Buddy — Landing Page PRD

## Original Problem
Landing page for Pak Buddy, a reusable vacuum bag for commercial backpack vacuums, under Floor Lord Industries. Content supplied by user. All CTAs point to https://thefloorlord.com/product/pak-buddy/.

## User Choices
- CTA destination: https://thefloorlord.com/product/pak-buddy/
- Hero video: Vimeo (1187115103 / 5f13bd3cbe)
- 2-chamber demo video: uploaded webm asset
- Colors: blues + greys from Floor Lord logo
- Font: bold editorial (Playfair Display + Archivo Black + Inter + Space Mono)
- No phone/email (deferred)

## Architecture
- Frontend-only React landing page (no backend routes needed).
- Single-file App.js with sections: Nav, Hero, MicroProof marquee, Cost, How It Works, Benefits, Testimonials, Sustainability, Final CTA, Footer.
- Tailwind + custom CSS in index.css.
- External links via <a target="_blank">.

## Implemented (2026-04-27)
- Hero with Vimeo embed, headline, subline, dual CTAs, crew avatars.
- Marquee ticker with 4 micro-proof quotes.
- Cost section with 5 numbered pain points + "bottom line" callout and overheating-vacuum image.
- How It Works with looping 2-chamber video, airflow comparison bars, 4 feature points, pull quote.
- Benefits: 3-card grid (Save Money / Work Faster / Protect Equipment) with images.
- Testimonials: 4-quote grid with 5-star glyphs.
- Sustainability: copy + stats (0 daily disposal / ∞ reuses / 1 smarter operation) + product imagery.
- Final CTA: oversized display headline + primary/ghost CTAs + two editorial callouts.
- Footer: brand block, nav, CTA, © line.

## Not Implemented / Deferred (P1/P2)
- Lead-capture form / email signup (user chose direct external store link).
- Phone/email contact info (user declined for now).
- Analytics events on CTA clicks (PostHog auto-installed but no custom events).
- Mobile nav hamburger menu (desktop nav currently hides on <md; CTAs remain visible).
- Actual Pak Buddy branded logo in nav (placeholder using Floor Lord logo until user supplies).

## Backlog
- P1: Add a sticky "Get Pak Buddy" bar on mobile after scroll.
- P1: Swap Floor Lord logo in nav for dedicated Pak Buddy logo when supplied.
- P2: Add ROI calculator ("enter # crews → see yearly bag spend saved").
- P2: Add FAQ accordion.
- P2: Add bulk/fleet inquiry form.


## 2026-02 — /ads landing page (mukbuddy-style)
- Dedicated paid-traffic landing page at /ads (`/app/frontend/src/pages/AdsPage.jsx`).
- Full-bleed 50/50 split hero matching mukbuddy.com/ads structure:
  - Left: disposable-pile image + red "STOP / paying the bag tax." headline burned in.
  - Right: cream blueprint-grid panel + transparent-cutout Pak Buddy bag image + REUSABLE / vac bag. headline + GET CREW PRICING / ORDER PAK BUDDY CTAs + 4.9/5 rating + "Replaces 100s of disposables" badge.
  - Center seam: Play Video button → modal embed of the homepage Vimeo (1187115103 / 5f13bd3cbe — the Pak Buddy Sales Film).
- Subsequent folds (kept tight, no `py-32` paddings): HowItWorks (2-chamber demo + filter-free note), WhySwitch (3 benefit cards), BagTaxCalculator (vac-count tier toggle + 5-yr savings math), VsTable, Testimonials, TrustBar (No filter required · Free US shipping · US patented · Secure checkout), CrewPricing form (POST /api/fleet-inquiry), FAQ, FinalCTA.
- Bag image background removed via Pillow flood-fill (scripts/remove_bg → product-render-cutout.png).
- "30-day return" removed sitewide on /ads (TrustBadgeBar, hero rating row, TrustBar tile, FAQ, FinalCTA copy).
- "Can be used without the filter" messaging added across HowItWorks bullets, TrustBar tile, FAQ, and FinalCTA caption.

## 2026-06-18 — Tracking pixels + ?vacs pre-select
- **Audience Lab (ID Pixel)** added site-wide: `index.html` <head> + `build-blog.js` template. Verified loading on live page.
- **Meta (Facebook) Pixel `1536485121326286`** added:
  - Base code in `index.html` <head> + `<noscript>`; same in `build-blog.js`.
  - SPA route-change PageView: `MetaPixelRouteTracker` in `index.js` uses `useLocation` and fires `fbq('track','PageView')` on every client-side route change (skips initial render to avoid double-counting the base-code PageView).
  - Verified: `fbq` defined, pixel ID registered, `fbevents.js` injected. (Sandbox blocks outbound facebook.com/tr beacons; fires in prod.)
- **Google Ads tag** `AW-1058129782` + **PostHog** still present (unchanged).
- Bag Tax calculator now reads `?vacs=N` URL param → auto-selects tier (1 / 2–4 / 5–10 / 10+). Verified `/?vacs=8` selects 5–10 tier.
- `build-blog.js` sitemap generator: removed `/ads` entry at source (canonical is `/`).
- PENDING: Google Ads **conversion label** needed to fire conversion event on fleet-form success.

## 2026-06-18 — Google Ads conversion event (DONE)
- Conversion `AW-1058129782/-oC7CPfis8EcEPaOx_gD` (value 1.0 USD) fires in `AdsPage.jsx` CrewPricing submit handler, immediately after a successful `POST /api/fleet-inquiry` and `setSubmitted(true)`. Guarded by `typeof window.gtag === 'function'`. Fires once per submission, not on page load. Verified live: single conversion event with correct payload + success state shown.
- NOTE: legacy `App.js` FleetInquiry form does NOT fire the conversion (legacy/hidden route).

## 2026-06-18 — Route swap: /ads promoted to homepage
- `frontend/src/index.js` routing updated:
  - `/` → AdsPage (the high-conversion landing page, formerly only at /ads)
  - `/ads` → AdsPage (kept working as alias for live Google Ads campaigns)
  - `/legacy` → old homepage (`App.js`), HIDDEN (not linked anywhere, direct URL only)
  - `*` (catch-all) → AdsPage
- `public/sitemap.xml`: removed redundant `/ads` entry (canonical points to `/`). index.html canonical/og/title already describe the product, no change needed.
- Verified: `/` renders new page, `/legacy` renders old homepage, `POST /api/fleet-inquiry` returns 200.
- Recurring infra note: MariaDB is NOT pre-installed in forked preview pods. Reinstalled via apt + started (`mariadbd --user=mysql --datadir=/var/lib/mysql &`), recreated `pakbuddy` db/user. Backend depends on it at startup.

## Backlog (rolling)
- P1: Verify /ads on mobile breakpoints (split hero stacks vertically below md).
- P1: A/B vs current /ads hero copy (STOP vs Stop paying the bag tax).
- P2: Connect Play Video CTA click to analytics event.
- P2: Apply same fold-spacing tightening to the main / landing page if user wants parity.

## 2026-12-10 — Ad attribution pass-through to Floor Lord checkout
- New same-origin `frontend/public/js/attribution.js` (CSP-safe, loaded after analytics.js in index.html + blog template).
- Saves gclid/gbraid/wbraid/fbclid/msclkid/ttclid/utm_*/gad_source/gad_campaignid to localStorage `pb_attribution_v1` with `_ts`, 90-day expiry, new values overwrite.
- All Buy/Order CTAs now go to `https://thefloorlord.com/checkout/?add-to-cart=6551&quantity=N` (N from data-qty, e.g. calculator vacs) plus saved params; any other thefloorlord.com link also gets params.
- Verified in browser: params persist across navigation, SPA + blog CTAs decorated, checkout opened with product 6551 qty 8. `yarn build:blog` re-run; build has zero inline scripts.
