# BEYOND THE GAVEL — Final Delivery Report

**Product:** BEYOND THE GAVEL — *"Can Data Science Think Like an IPL Franchise?"*  
**Editorial Publication:** *The Auction Story* — *"IPL 2027: The Auction That Could Change Everything"*  
**Pre-Auction Snapshot Cutoff:** 15 December 2026 (IST)  
**Target Event:** TATA IPL 2027 Mini-Auction — Wednesday, 16 December 2026, 11:00 AM IST, ITC Grand Goa, South Goa, India  
**Deployment Status:** **Built, Verified & Production-Ready Locally (`website/`). Not yet deployed to a public URL.**

---

## 1. Executive Summary — What Was Built

1. **Audited Canonical Master Database (`data/master/` & SQLite `beyond_the_gavel.db`):**
   - Re-extracted and cross-checked all **282** official BCCI 3 Dec 2026 auction list rows (`0` mismatches against raw PDF), **184** official retained players, and **89** official released players without modifying any original source record.
   - Resolved **9 previously unlinked released-to-auction spelling/name aliases** (`Abhishek Porel`↔`Abishek Porel`, `Tejasvi Singh`↔`Tejasvi Dahiya`, `AM Ghazanfar`↔`Allah Mohammad Ghazanfar`, `Mahipal Lamror`↔`Mahipal Lomror`, `Emanjot Chahal`↔`Emanjot Singh Chahal`, `Yudhvir Charak`↔`Yudhvir Singh`, `Pravin Dubey`↔`Praveen Dubey`, `R.S.Ambrish`↔`R S Ambrish`, `Mohammad Izhar`↔`Mohammed Izhar`) inside a 491-player canonical identity system with 629 curated aliases.
   - Executed an independent 15 December 2026 **Hard Eligibility Gate** across all 8 canonical statuses with source URLs, publication dates, UTC timestamps, evidence, and confidence levels:
     - **Active Retained Squads:** `182` active players (`53` overseas) after removing post-retention IPL retirees **Mitchell Marsh** (LSG, +₹3.40 Cr) and **Marco Jansen** (PBKS, +₹7.00 Cr).
     - **Official 282 Auction Pool:** `262` `ELIGIBLE`, `2` `PARTIALLY_AVAILABLE` (**Pathum Nissanka**, **Michael Bracewell** — post-2 May 2027 PSL overlap), `3` `AUCTION_WITHDRAWN` (**Jake Fraser-McGurk**, **Kusal Mendis**, **Daryl Mitchell** — excluded), and `15` `AVAILABILITY_UNVERIFIED` (uncapped/associate overseas without Dec 15 NOC confirmation — visibly flagged and blocked from silent selection).
     - **All 13 Watchlist Investigation Players Verified** (including non-listed opt-outs/PSL signings/injuries: Travis Head, Mitchell Starc, Jacob Bethell, Matthew Short, Lockie Ferguson, Matt Henry, Kamindu Mendis, Sikandar Raza).
   - **Purse Reconciliation:** Verified **₹306.00 Cr** across **68** open slots (**27** overseas), explicitly documenting MI's ₹2.35 Cr revision from the 18 Nov PDF (`₹32.60 Cr → ₹30.25 Cr`) plus LSG (+₹3.40 Cr) and PBKS (+₹7.00 Cr) retirement fee restorations.
   - Fixed `scripts/validate_foundation.py` to enforce strictly unique check keys and emit machine-readable JSON (`reports/foundation_validation_report.json`).

2. **Reproducible Historical Cricket Data Pipeline (`scripts/collect_sources.py`, `scripts/process_cricsheet.py`):**
   - Downloaded and parsed **14 Cricsheet ball-by-ball competition archives** (`IPL`, `T20I`, `SA20`, `BBL`, `PSL`, `ILT20`, `MLC`, `HUNDRED`, `CPL`, `T20_BLAST`, `LPL`, `SMAT`, `SUPER_SMASH`, `BPL`) strictly up to `2026-12-15`: **6,915 matches** and **1,596,221 deliveries**.
   - Unambiguously matched **413 / 491** canonical players (`181 / 182` active retained; `211 / 282` auction pool) with **0 Cricsheet ID collisions** and an automated IPL-appearance cross-check guard (which caught and fixed 4 potential name/initial collisions including pinning `Rohit Sharma` to `RG Sharma`).
   - Kept *The Hundred* strictly separate from T20 formats and never coerced missing stats to zero.

3. **Player Intelligence & Valuation Modeling (`scripts/build_features.py`, `scripts/train_valuation.py`):**
   - Computed Empirical Bayes sample-size shrunk **Overall Quality Scores (0–100)**, batting/bowling/fielding/form/consistency/experience sub-scores, and 10-role suitability vectors across all 491 players.
   - Trained and benchmarked four valuation families (`MedianRoleBaseline`, `RidgeRegression`, `RandomForest`, `GradientBoosting`, plus `Ridge_RF_Blend`) on **273 verified BCCI IPL contract transactions** (`log1p` target) with both 5-fold CV and time-aware `2025 Mega Cycle → 2026 Mini Cycle` temporal holdout:
     - **5-Fold CV (`n = 273`):** `Ridge_RF_Blend` achieved **MAE ₹2.21 Cr**, **RMSE ₹3.78 Cr**, **$R^2$ (₹ Cr) = 0.552**, **$R^2$ (log scale) = 0.676** vs. `MedianRoleBaseline` (MAE ₹3.70 Cr, RMSE ₹6.24 Cr, $R^2$ = -0.222).
     - **Temporal Holdout (`n = 82`):** `Ridge_RF_Blend` achieved **MAE ₹1.61 Cr**, **RMSE ₹3.75 Cr**, **$R^2$ (log scale) = 0.379** vs. `MedianRoleBaseline` (MAE ₹2.90 Cr, RMSE ₹4.62 Cr, log-$R^2$ = -0.711).

4. **Franchise Strategy, Multi-Scenario Auction Engine & Validated Playing XIs (`scripts/build_team_requirements.py`, `scripts/run_auction_simulation.py`):**
   - Analyzed all 10 franchises independently, evaluated all 65 released-and-relisted players for buyback justification (identifying 4 genuine tactical/price-reset buybacks), and simulated set-by-set ascending multi-franchise bidding across **Conservative** (44 sold, ₹141.05 Cr), **Balanced** (53 sold, ₹196.85 Cr, 15 vacant slots left), and **Aggressive** (56 sold, ₹224.95 Cr), cross-checked with a **SciPy HiGHS MILP** global optimizer.
   - **Balanced Scenario Top 6 Predicted Acquisitions:**
     1. **Shimron Hetmyer → LSG** (`₹20.75 Cr`, 7 bidders)
     2. **Deepak Chahar → LSG** (`₹15.50 Cr`, 6 bidders)
     3. **Trent Boult → MI** (`₹14.25 Cr`, 6 bidders)
     4. **Matheesha Pathirana → KKR** (`₹13.75 Cr`, 7 bidders — price-reset buyback from ₹18 Cr)
     5. **Avesh Khan → KKR** (`₹12.75 Cr`, 5 bidders)
     6. **Wanindu Hasaranga → SRH** (`₹12.00 Cr`, 7 bidders)
   - Generated **Best Predicted XI** + **Alternative XI** + **20-Over Bowling Phase Plans** + **Impact Player Candidates** for all 10 franchises via exact HiGHS integer programming (`100%` passing eligibility, `<=4` overseas [PBKS uses 3], specialist WK, and `>=5` genuine bowling options).

5. **Cinematic Next.js Website (`website/`) & Separate Editorial Magazine (`article/article.md` & `/story`):**
   - Built with Next.js 15 App Router, TypeScript, Tailwind CSS, Framer Motion, Three.js, Recharts, and Lucide icons — **510 static/SSG pages compiled cleanly**.
   - **Signature Animation 01:** Three.js Particle Scatter Hero with cursor repulsion, spring-back physics, adaptive particle budgets, off-screen/idle pause, and static mobile/reduced-motion fallback.
   - **Signature Animation 02:** Blueprint Reveal liquid mask selectively applied to editorial cover, war room heroes, and feature spotlights.
   - **Visual Asset Registry (`assets/image_registry.json`):** 4 commissioned original 16:9 WebP editorial visuals + 25 strictly verified CC-BY / CC-BY-SA Wikimedia Commons player portraits with translucent `ⓘ` credit dialogs; bespoke editorial monograms for players without verified CC photography (zero invented faces, zero unlicensed scraping).
   - **Interactive Top-Down Cricket Pitch Predicted XI** with animated Primary/Alternative formation switching and clickable player links.
   - **Interactive Fan Auction Simulator** (`"BUILD YOUR FRANCHISE. BEAT THE AUCTION."`) enforcing live purse, slot, overseas, duplicate, and eligibility rules.
   - **Separate 10-Chapter Magazine Publication:** Interactive route `/story` + standalone `article/article.md` (21.4 KB), 100% grounded in validated model outputs.

6. **Immutable Pre-Auction Prediction Freeze (`predictions/pre_auction/v1.0_2026-12-15/`):**
   - Frozen 14 artifacts + `FREEZE_MANIFEST.json` + `SHA256SUMS.txt` (UTC + IST timestamps, `0` checksum mismatches).

---

## 2. Website Routes Verified

| Route | Type | Purpose |
|---|---|---|
| `/` | Static | Cinematic Particle Scatter Hero, Featured Players, Bidding Battles, 10 Franchise Watch Cards, Top Buys/Bargains/Unsold, Editorial & Simulator Teasers |
| `/players` | Static | Searchable, multi-filter Scouting Room (282 auction / 182 retained / 491 master) + 2–3 Player Head-to-Head Comparison |
| `/players/[id]` | SSG (491 pages) | Individual Player Dossier (Simple Cricket View + expandable Advanced Phase/Scenario/Competition Analytics) |
| `/teams` | Static | All Ten Franchises Purse & Strategy Index |
| `/teams/[code]` | SSG (10 pages) | Franchise War Rooms (`CSK`, `DC`, `GT`, `KKR`, `LSG`, `MI`, `PBKS`, `RR`, `RCB`, `SRH`) with Interactive Pitch Predicted XI |
| `/predictions` | Static | Auction Control Room (7 views) + Interactive Fan Auction Simulator (`#simulator`) |
| `/story` | Static | Separate 10-Chapter Magazine Publication (*"IPL 2027: The Auction That Could Change Everything"*) |
| `/research` | Static | Plain-Language & Technical Methodology, ML Benchmarks, Eligibility Audit, Sources/Credits, Post-Auction Scorecard (Awaiting Results) |

---

## 3. Data Source Coverage & Honest Limitations (What Remains Incomplete)

- **Domestic Uncapped Coverage:** `211 / 282` auction players (`100%` of capped/IPL veterans) have Cricsheet ball-by-ball coverage through 15 Dec 2026; `71` emerging uncapped domestic Indian players lack Cricsheet T20 ball-by-ball records (Vijay Hazare / Ranji Trophy are non-T20 formats and not bundled in Cricsheet T20 zips). These players are explicitly marked `INSUFFICIENT` sample confidence rather than assigned fabricated stats.
- **Wikimedia Commons CC Portrait Coverage:** `25` headline players have verified CC-BY/CC-BY-SA portraits; remaining players render bespoke editorial monograms with country/role styling to strictly respect copyright law.
- **Post-Auction Evaluation:** Intentionally displays `"Pending Actual Results"` until the real TATA IPL 2027 auction concludes on 16 December 2026.
- **Public Cloud Deployment:** Production bundle is built and verified locally on `http://localhost:3000`; no public hosting URL has been provisioned yet.

---

## 4. QA, Accessibility & Performance Results

- **Automated Python QA (`tests/test_beyond_the_gavel.py`):** **13 / 13 PASSED**.
- **Live Chrome QA (7 Suites across desktop & `390×844` mobile):** **7 / 7 PASSED**, **0 JS runtime errors**, **0 layout overflows**.
- **Measured Core Web Vitals:** Desktop `/` **LCP 780 ms**, **CLS 0.00**; Mobile `/teams/MI` **LCP 1,001 ms**, **CLS 0.00**.
- **Lighthouse (Desktop `/`):** **Accessibility 96** (remediated footer contrast after audit), **Best Practices 92** (added `icon.svg` + `favicon.ico` after audit), **SEO 100**.

---

## 5. Local Execution & Deployment Instructions

### Reproduce Complete Data & ML Pipeline
```powershell
pip install -r requirements.txt
python scripts/validate_foundation.py
python scripts/validate_players.py
python scripts/collect_sources.py
python scripts/process_cricsheet.py
python scripts/build_features.py
python scripts/train_valuation.py
python scripts/build_team_requirements.py
python scripts/run_auction_simulation.py
python scripts/generate_exports.py
python scripts/build_editorial_article.py
python -m pytest -v tests/test_beyond_the_gavel.py
```

### Run Production Website Locally
```powershell
cd website
npm install
npm run build
npm run start
# Open http://localhost:3000
```

### Deploy to Vercel / Static-Compatible Next.js Host
1. Connect repository and set **Root Directory** to `website`.
2. Build Command: `npm run build` | Output Directory: `.next` (auto-detected for Next.js 15 App Router).
3. Zero external database or runtime API keys required — all 510 pages render directly from static frozen JSON exports in `website/src/data/` and local optimized WebP assets in `website/public/images/`.
4. Verify live public URL post-deploy and confirm `predictions/pre_auction/v1.0_2026-12-15/SHA256SUMS.txt` remains untouched before the 16 December 2026 auction starts.
