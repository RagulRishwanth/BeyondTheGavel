# Beyond the Gavel — Project Execution Log

**Execution Start Timestamp:** 2026-12-15T18:05:23+05:30 (IST) / 2026-12-15T12:35:23Z (UTC)  
**Target Event:** TATA IPL 2027 Mini-Auction — Wednesday, 16 December 2026, 11:00 AM IST, ITC Grand Goa, South Goa, India  
**Workspace:** `c:\Users\poorn\Documents\BeyondTheGavel`

---

## Stage 1: Workspace Inspection & Source Verification (COMPLETED)

### Environment Verified
- Python 3.13.1 (`pandas`, `numpy`, `scikit-learn`, `scipy`, `pulp`, `pdfplumber`, `requests`, `beautifulsoup4`, `lxml`, `Pillow`, `sqlite3`, `pytest` all available)
- Node.js v22.23.1, npm 10.9.8

### Foundation Integrity Audit Findings
1. **SHA-256 Verification:** All 28 files listed in `validation/SHA256SUMS.txt` matched their checksums (`0` mismatches). All original files under `data/raw/` and original CSVs under `data/processed/` are preserved untouched.
2. **Direct PDF Re-extraction Cross-Check:**
   - `TATA_IPL_2027_Auction_List_3rd_December.pdf` (6 pages): Re-extracted 282 rows via `pdfplumber`; **0 mismatches** against `auction_player_master.csv` on serial number, player name, and reserve price.
   - `TATA_IPL_2027_Retained_Player_List.pdf` (1 page): Confirmed 184 official retained players, 55 overseas, total salary cap ₹130.00 Cr per team.
   - `TATA_IPL_2027_Released_Player_List.pdf` (1 page): Confirmed 89 officially released players across 10 franchises.
3. **Issues Identified Immediately:**
   - **9 Unresolved Released-to-Auction Identity Mismatches:** `released_squad_master.csv` marked `in_final_auction_list=False` for 9 players who *are* in the 282-player auction list under alternate spellings/names:
     1. `Abhishek Porel` (DC) ↔ `Abishek Porel` (`IPL27-048`)
     2. `Tejasvi Singh` (KKR) ↔ `Tejasvi Dahiya` (`IPL27-054`)
     3. `AM Ghazanfar` (MI) ↔ `Allah Mohammad Ghazanfar` (`IPL27-028`)
     4. `Mahipal Lamror` (MI) ↔ `Mahipal Lomror` (`IPL27-033`)
     5. `Emanjot Chahal` (RR) ↔ `Emanjot Singh Chahal` (`IPL27-096`)
     6. `Yudhvir Charak` (RR) ↔ `Yudhvir Singh` (`IPL27-103`)
     7. `Pravin Dubey` (PBKS) ↔ `Praveen Dubey` (`IPL27-250`)
     8. `R.S.Ambrish` (SRH) ↔ `R S Ambrish` (`IPL27-155`)
     9. `Mohammad Izhar` (MI) ↔ `Mohammed Izhar` (`IPL27-057`)
   - **MI Purse Discrepancy Explained:** Official 18 Nov Retained PDF prints MI `Salary cap available = 3260` (₹32.60 Cr, summing to ₹297.95 Cr across 10 teams), whereas post-retention BCCI adjustments/deductions (₹2.35 Cr) revised MI's working auction purse to **₹30.25 Cr** (giving ₹306.00 Cr total on 15 Dec 2026 after adding LSG +₹3.40 Cr for Mitchell Marsh and PBKS +₹7.00 Cr for Marco Jansen).
   - **Duplicate Key in `source_registry.csv`:** `SRC-NISSANKA-AVAILABILITY` appeared twice (lines 15 and 18), and `SRC-SPORTSTAR-2026-12-15` contained placeholder URL `article00000000.ece`.
   - **Redundant Metric Keys in `validation_summary.json`:** Both `excluded_from_active_auction_predictions` and `auction_withdrawal_exclusions` reported the same count (`2`).
   - **Stale Note Text in `auction_player_master.csv`:** Withdrawn players (`Jake Fraser-McGurk`, `Kusal Mendis`) carried generic `availability_note` text stating no withdrawal report had been found even though their status was `unavailable_for_auction_prediction`.
   - **Additional 15 Dec 2026 Eligibility Findings Discovered via Live Verification:**
     - **Daryl Mitchell (`IPL27-002`):** Signed a 2-year $1M deal with Lahore Qalandars (PSL 12) and opted out of IPL 2027 auction → reclassified as `AUCTION_WITHDRAWN`.
     - **Michael Bracewell (`IPL27-075`):** Signed direct deal with Peshawar Zalmi (PSL 12) while remaining in IPL 2027 auction with partial availability after 2 May 2027 → reclassified as `PARTIALLY_AVAILABLE`.
     - **Rahul Tripathi (`IPL27-018`):** Listed under `WK1` (`WICKETKEEPER`) in the official PDF, but is primarily a specialist batter / occasional keeper → flagged `is_specialist_wk = False`.
     - **Non-listed Investigation Players Verified:** `Travis Head` (workload opt-out), `Mitchell Starc` (workload/T20I retirement opt-out), `Jacob Bethell` (knee surgery injury), `Matthew Short` (PSL Rawalpindiz), `Lockie Ferguson` (PSL Quetta Gladiators), `Matt Henry` (PSL Islamabad United), `Kamindu Mendis` (PSL Lahore Qalandars), `Sikandar Raza` (declined BCCI invite; PSL Lahore Qalandars), plus `MS Dhoni` and `Ajinkya Rahane` (IPL retirements).

---

## Stage 2: Canonical Player Master & Eligibility Validation (IN PROGRESS)
- Building `scripts/validate_players.py`, clean `data/master/*.csv`, SQLite relational store `data/master/beyond_the_gavel.db`, and Stage 2 audit reports.

---

## Stage 2: Canonical Player Master & Eligibility Audit (COMPLETED)
- Created `scripts/validate_players.py`, 7 master CSVs under `data/master/`, SQLite relational database `data/master/beyond_the_gavel.db`, and 4 Markdown audit reports (`player_eligibility_audit.md`, `franchise_roster_audit.md`, `purse_reconciliation.md`, `data_quality_report.md`).
- Updated `scripts/validate_foundation.py` to enforce strictly unique check keys and emit `reports/foundation_validation_report.json` (16/16 checks PASS).

## Stage 3: Historical Cricket Data Pipeline (COMPLETED)
- Created `scripts/collect_sources.py` (15/15 Cricsheet archives downloaded) and `scripts/process_cricsheet.py`.
- Parsed 6,915 matches and 1,596,221 deliveries across 14 competitions strictly `<= 2026-12-15` (keeping *The Hundred* strictly separate from T20 formats).
- Added IPL-appearance mismatch guard and pinned `Rohit Sharma -> 740742ef (RG Sharma)` to guarantee 0 Cricsheet ID collisions across 413 matched players.

## Stage 4: Player Intelligence & Valuation Modeling (COMPLETED)
- Created `scripts/build_features.py` (Empirical Bayes sample-size shrunk 0–100 ratings + 10-role suitability) and `scripts/train_valuation.py` (Median baseline, Ridge, Random Forest, Gradient Boosting on 273 verified BCCI contracts; 5-fold CV Log R² = 0.676, Temporal 2025→2026 holdout MAE = ₹1.61 Cr).

## Stage 5 & 6: Franchise Intelligence, Auction Prediction Engine & Playing XIs (COMPLETED)
- Created `scripts/build_team_requirements.py` and `scripts/run_auction_simulation.py`.
- Generated Conservative (44 sold, ₹141.05 Cr), Balanced (53 sold, ₹196.85 Cr), and Aggressive (56 sold, ₹224.95 Cr) scenarios, cross-checked via SciPy HiGHS MILP optimizer.
- Built realistic Best XI + Alternative XI + Bowling Phases + Impact Player candidates for all 10 franchises (`predicted_playing_xis.json`).

## Stage 7 & 8: Cinematic Next.js Platform & Editorial Publication (COMPLETED)
- Generated 4 original 16:9 editorial visuals (`assets/generated/`) and fetched 25 verified CC-BY/CC-BY-SA Wikimedia Commons player portraits (`assets/image_registry.json`).
- Built Next.js 15 App Router platform (`website/`) with Particle Scatter Three.js hero, Blueprint Reveal liquid mask, Scouting Room + 3-player comparison, 10 Franchise War Rooms with interactive Cricket Pitch XI, 7-view Predictions Control Room, Interactive Fan Auction Simulator, Research & Post-Auction Evaluation Centre, and `/story` + `article/article.md`.

## Stage 9 & 10: Automated QA, Live Browser Verification & Immutable Prediction Freeze (COMPLETED)
- Automated pytest suite (`tests/test_beyond_the_gavel.py`): **13/13 PASSED**.
- Live Chrome QA across all desktop & `390×844` mobile routes: **7/7 PASSED**, Desktop LCP 780 ms, CLS 0.00, Lighthouse Accessibility 96 / Best Practices 92 / SEO 100.
- Remediated minor QA polish items (added `icon.svg` + `favicon.ico`, improved footer WCAG contrast, fixed `/research` pill & count text) and re-verified clean 510-page production build.
- Created immutable pre-auction freeze `predictions/pre_auction/v1.0_2026-12-15/` with `FREEZE_MANIFEST.json` and `SHA256SUMS.txt` (0 checksum mismatches).
- Published `reports/quality_assurance_report.md` and `reports/FINAL_DELIVERY_REPORT.md`.
