# Live Production Smoke Test Report — Vercel Deployment

**Production URL Tested:** `https://beyond-the-gavel.vercel.app/`  
**Test Timestamp:** 15 December 2026 (IST)  
**Viewports Tested:** Desktop (`1440×900`) across 7 routes + Mobile (`390×844`) on `/` and `/story`.

---

## 1. Live Verification Summary

| # | Area | Severity (if failed) | Result | Observed Evidence on `beyond-the-gavel.vercel.app` |
|---|---|---|---|---|
| 1 | Console errors & HTTP `>= 400` network requests | Critical | **PASS** | `0` application console errors and `0` failed network requests (`HTTP >= 400`) across `/`, `/players`, `/players/IPL27-006`, `/teams/MI`, `/predictions`, `/story`, `/research` (desktop) and `/`, `/story` (mobile). |
| 2 | Player portraits & 10 official franchise logos | High | **PASS** | `0` broken images. All 10 franchise PNG logos, rendered `.webp` portraits, and generated `.webp` visuals (`stadium-hero.webp`, `stadium-hero-mobile.webp`, `auction-story-cover.webp`, `war-room-editorial.webp`) returned `HTTP 200/304`. |
| 3 | Particle Scatter (`/`) & Blueprint Reveal (`/`, `/story`) | Medium | **PASS** | Particle Scatter mosaic renders smoothly on desktop hero; Blueprint Reveal grid activates cleanly on hover. |
| 4 | Navigation, `/story` mobile UX, links & Post-Auction Evaluation | High | **PASS** | All primary nav, footer, player, team, and research routes resolve (`200`). Mobile `/story` sticky chapter pill jumper, reading progress bar, and horizontal swipe cards work without overflow. `/research#post-auction` is clearly marked `"AWAITING ACTUAL AUCTION RESULTS"` with `"No fictional auction outcomes are displayed here"`. |
| 5a | SEO `<title>` and `<meta name="description">` | Medium | **PASS** | All 7 routes serve unique, descriptive titles and meta descriptions. |
| 5b | OpenGraph & Twitter social preview tags | **High** | **FAIL → FIXED LOCALLY** | Deployed build lacked `og:*` and `twitter:*` tags. Added full `metadataBase`, `openGraph`, and `twitter: summary_large_image` metadata with JPG cover previews in `layout.tsx` and `story/page.tsx` (ready to push to Vercel). |
| 6 | Minor visual/copy polish items | Low | **FIXED / NOTED** | • Fixed `BlueprintReveal.tsx` hover label right padding (`pr-10`) so `(i)` icon does not touch label text.<br>• Fixed raw backticks `` `predictions/pre_auction/` `` in `ResearchClient.tsx`.<br>• Fixed lowercase team/cricket abbreviations (`lsg's`, `starting xi`) via `formatProjectedReason`.<br>• Non-blocking recommendation: `DC`, `GT`, `KKR` logo PNGs have white square backdrops (remain legible; optional future alpha cutout). |
