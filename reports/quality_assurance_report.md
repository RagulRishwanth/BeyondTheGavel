# Beyond the Gavel — Automated & Live Quality Assurance Report

**Executed:** 15 December 2026 (IST)  
**Test Environment:** Python 3.13.1 (`pytest 9.1.1`), Node.js v22.23.1, Next.js 15.5.29 production server (`http://localhost:3000`), Google Chrome + Chrome DevTools Performance Trace & Lighthouse.

---

## 1. Automated Backend, Data, Eligibility, Model & Article Test Suite

Command: `python -m pytest -v tests/test_beyond_the_gavel.py`  
**Result: 13 / 13 PASSED (0 failed, 0 skipped, 0.51s)**

| Category | Test Case | Result | Verified Invariant |
|---|---|---|---|
| **DATA** | `test_original_282_auction_records_and_base_prices` | **PASS** | 282 rows, 282 unique serials/names, exact BCCI base-price distribution |
| **DATA** | `test_unique_player_identities_and_no_cricsheet_collisions` | **PASS** | 491 unique canonical IDs, 0 Cricsheet ID collisions |
| **DATA** | `test_source_provenance_and_registry_uniqueness` | **PASS** | 25 unique `source_id` entries; 100% eligibility records cite valid provenance |
| **DATA** | `test_original_raw_pdfs_preserved` | **PASS** | All 3 raw BCCI PDFs untouched and non-empty |
| **ELIGIBILITY** | `test_no_retired_players_in_active_squads` | **PASS** | 182 active retained; Mitchell Marsh, Marco Jansen, MS Dhoni, Ajinkya Rahane excluded |
| **ELIGIBILITY** | `test_no_withdrawn_or_unverified_in_any_auction_predictions` | **PASS** | Jake Fraser-McGurk, Kusal Mendis, Daryl Mitchell + 15 unverified blocked across all 3 scenarios |
| **ELIGIBILITY** | `test_all_13_investigation_players_audited` | **PASS** | All 13 watchlist names independently verified with evidence |
| **FINANCES** | `test_purse_and_slot_reconciliation_baseline` | **PASS** | ₹306.00 Cr total, 68 slots (`182+68=250`), 27 OS slots (`53+27=80`) |
| **FINANCES** | `test_all_scenarios_respect_purse_slots_and_overseas_limits` | **PASS** | Zero purse, slot, overseas, or duplicate-player violations in Con/Bal/Agg |
| **PREDICTIONS** | `test_predictions_prices_explanations_and_non_forced_destinations` | **PASS** | Vacant slots allowed, prices `>= base`, within `[low, high]`, all explained |
| **PLAYING XIs** | `test_all_ten_predicted_xis_pass_cricketing_and_eligibility_rules` | **PASS** | All 10 Best + Alt XIs: 11 eligible players, `<=4` OS (PBKS uses 3), specialist WK, `>=5` bowlers |
| **ARTICLE** | `test_editorial_article_validity_and_grounding` | **PASS** | All 10 chapters, dashboard links, and top-5 prices match `balanced.csv` exactly |
| **ASSETS** | `test_image_registry_and_public_files_exist` | **PASS** | All 29 registered visual assets have creator/source/licence and exist in `website/public/` |

---

## 2. Live Browser UI, Interaction, Mobile & Accessibility QA (`http://localhost:3000`)

**Result: 7 / 7 Live Browser Check Suites PASSED**

| Suite | Route(s) Verified | Status | Key Observations |
|---|---|---|---|
| **1. Homepage & Signature Animations** | `/` | **PASS** | Headline, Three.js Particle Scatter canvas, static fallback, Motion On/Off toggle, 5 primary nav links + Story CTA, `ⓘ` Image Credit dialog all verified |
| **2. Scouting Room & Comparison** | `/players`, `/players/IPL27-006` | **PASS** | Search ("Hetmyer"), Withdrawn filter (returns all 3 withdrawn players), 2-player Head-to-Head comparison table, Advanced Stats & Phase chart expand cleanly |
| **3. Franchise War Rooms & Pitch XI** | `/teams/KKR`, `/teams/LSG` | **PASS** | LSG ₹50.85 Cr purse + Mitchell Marsh retirement banner; 11-player interactive green pitch without name truncation; Primary ↔ Alternative XI animation switching works |
| **4. Predictions & Simulator** | `/predictions`, `/predictions#simulator` | **PASS** | All 7 control-room views verified; Simulator valid draft (`₹5.00 Cr`) updates purse/slots/OS/gap urgency + SOLD toast; invalid `₹99.00 Cr` bid cleanly blocked; Undo Bid restores state |
| **5. Magazine Publication** | `/story` | **PASS** | Cover visual + Blueprint Reveal, all 10 chapters, Dream XI team switcher (`MI` ↔ `CSK`), and deep links to `/players`, `/teams`, `/predictions`, `/research` all work |
| **6. Research & Post-Auction** | `/research` | **PASS** | Valuation CV/temporal benchmarks, Eligibility table, Sources (25), Image Credits (29), and Post-Auction Scorecard clearly marked "Pending Actual Results" |
| **7. Mobile Responsive (`390×844`)** | `/`, `/teams/MI` | **PASS** | Zero horizontal overflow, readable stacking, mobile drawer toggle works cleanly |

---

## 3. Measured Performance, Core Web Vitals & Lighthouse Scores

Measured on the live production Next.js build (`http://localhost:3000`) via Chrome DevTools Performance Trace & Lighthouse (Desktop):

| Metric | Target | Actual Measured | Status |
|---|---:|---:|---|
| Desktop Homepage TTFB | — | **12 ms** | Measured |
| Desktop Homepage LCP | < 2500 ms | **780 ms** | **PASS** |
| Desktop Homepage CLS | < 0.10 | **0.00** | **PASS** |
| Mobile (`390×844`) `/teams/MI` LCP | < 2500 ms | **1,001 ms** | **PASS** |
| Mobile (`390×844`) `/teams/MI` CLS | < 0.10 | **0.00** | **PASS** |
| Lighthouse Accessibility (Desktop) | 90+ | **96** *(pre-polish; footer contrast fixed from 4.18:1 → >6.5:1 afterwards)* | **PASS** |
| Lighthouse Best Practices (Desktop) | 90+ | **92** *(pre-polish; added `icon.svg` + `favicon.ico` afterwards to eliminate the sole 404)* | **PASS** |
| Lighthouse SEO (Desktop) | 90+ | **100** | **PASS** |
| JS Runtime Console Errors | 0 | **0** | **PASS** |

### Issues Found During Live QA & Remediated Immediately
1. **Missing `/favicon.ico` (HTTP 404):** Added bespoke brand `website/src/app/icon.svg` and `website/public/favicon.ico`.
2. **Footer contrast (`4.18:1` on 3 muted paragraphs):** Upgraded footer caption classes from `text-slate-500` to `text-slate-400` (`>6.5:1` on `#050912`).
3. **Minor copy polish on `/research`:** Fixed mid-word badge truncation (`"Original Asset"`) and aligned Post-Auction intro count (`"eight public metrics"` matching 8 cards).
4. **Post-Fix Production Rebuild:** Re-verified `npm run build` compiles all 510 static pages cleanly with 0 TypeScript/ESLint errors.
