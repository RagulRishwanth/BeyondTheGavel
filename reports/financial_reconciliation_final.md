# Financial and Roster Reconciliation — Final Publication Audit

**Audit Timestamp:** 15 December 2026 (IST)  
**Canonical Working Baseline:** `data/processed/team_purse_baseline_2026-12-15.csv` & `data/master/team_purses.csv` (`as_of_date = 2026-12-15`)  
**Salary Cap Per Franchise:** ₹130.00 Cr (`13,000` lakh) | **Max Squad:** 25 (`250` total) | **Max Overseas:** 8 (`80` total)

---

## 1. Franchise-by-Franchise Reconciliation Table

| Team | Active Retained | Retired Post-Retention | Released | Active Retained Spend | 18 Nov BCCI PDF Deduction | 18 Nov BCCI PDF Purse | 15 Dec Working Purse | Delta vs. 18 Nov PDF | Open Slots | Open OS Slots | Active + Open |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **CSK** | 19 (6 OS) | 0 | 11 | ₹99.95 Cr | ₹2.00 Cr | ₹28.05 Cr | **₹28.05 Cr** | +₹0.00 Cr | 6 | 2 | 25 (8 OS) |
| **DC** | 16 (4 OS) | 0 | 9 | ₹85.00 Cr | ₹5.50 Cr | ₹39.50 Cr | **₹39.50 Cr** | +₹0.00 Cr | 9 | 4 | 25 (8 OS) |
| **GT** | 22 (6 OS) | 0 | 6 | ₹121.25 Cr | ₹0.00 Cr | ₹8.75 Cr | **₹8.75 Cr** | +₹0.00 Cr | 3 | 2 | 25 (8 OS) |
| **KKR** | 17 (5 OS) | 0 | 12 | ₹82.35 Cr | ₹6.00 Cr | ₹41.65 Cr | **₹41.65 Cr** | +₹0.00 Cr | 8 | 3 | 25 (8 OS) |
| **LSG** | 17 (4 OS) | 1 (M. Marsh) | 7 | ₹79.15 Cr | ₹0.00 Cr | ₹47.45 Cr | **₹50.85 Cr** | **+₹3.40 Cr** | 8 | 4 | 25 (8 OS) |
| **MI** | 16 (6 OS) | 0 | 13 | ₹97.40 Cr | ₹0.00 Cr | ₹32.60 Cr | **₹30.25 Cr** | **-₹2.35 Cr** | 9 | 2 | 25 (8 OS) |
| **PBKS** | 18 (5 OS) | 1 (M. Jansen) | 6 | ₹104.40 Cr | ₹0.00 Cr | ₹18.60 Cr | **₹25.60 Cr** | **+₹7.00 Cr** | 7 | 3 | 25 (8 OS) |
| **RR** | 19 (5 OS) | 0 | 9 | ₹102.95 Cr | ₹0.00 Cr | ₹27.05 Cr | **₹27.05 Cr** | +₹0.00 Cr | 6 | 3 | 25 (8 OS) |
| **RCB** | 20 (7 OS) | 0 | 6 | ₹115.85 Cr | ₹0.00 Cr | ₹14.15 Cr | **₹14.15 Cr** | +₹0.00 Cr | 5 | 1 | 25 (8 OS) |
| **SRH** | 18 (5 OS) | 0 | 10 | ₹89.85 Cr | ₹0.00 Cr | ₹40.15 Cr | **₹40.15 Cr** | +₹0.00 Cr | 7 | 3 | 25 (8 OS) |
| **TOTAL** | **182 (53 OS)** | **2 (2 OS)** | **89** | **₹978.15 Cr** | **₹13.50 Cr** | **₹297.95 Cr** | **₹306.00 Cr** | **+₹8.05 Cr** | **68** | **27** | **250 (80 OS)** |

---

## 2. Mathematical Verification
- **Combined Remaining Purse:** `28.05 + 39.50 + 8.75 + 41.65 + 50.85 + 30.25 + 25.60 + 27.05 + 14.15 + 40.15 = ₹306.00 Cr` — **EXACT MATCH**.
- **Combined Squad Vacancies:** `6 + 9 + 3 + 8 + 8 + 9 + 7 + 6 + 5 + 7 = 68` open slots (`182 active retained + 68 open = 250 max`) — **EXACT MATCH**.
- **Combined Overseas Vacancies:** `2 + 4 + 2 + 3 + 4 + 2 + 3 + 3 + 1 + 3 = 27` overseas slots (`53 active overseas + 27 open = 80 max`) — **EXACT MATCH**.
- **Original Retentions vs. Active Squads:** `184` original retained records − `2` post-retention IPL retirements (Mitchell Marsh from LSG, Marco Jansen from PBKS) = **`182` active retained players**.

---

## 3. Mumbai Indians (`₹30.25 Cr`) Specific Audit & Source Provenance
- **18 November 2026 BCCI Retained Player List PDF:** Printed MI's `Salary cap available` as `3260` lakh (`₹32.60 Cr`), which equals `₹130.00 Cr − ₹97.40 Cr (16 active retained contracts)`.
- **15 December 2026 Working Baseline (`SRC-SPORTSTAR-2026-12-15` / `data/processed/team_purse_baseline_2026-12-15.csv`):** Reports MI's remaining purse as **`₹30.25 Cr`** (`-₹2.35 Cr` relative to the 18 Nov PDF; 9 open slots, 2 overseas).
- **Pre-Withdrawal 10-Team Baseline:** `₹297.95 Cr (18 Nov PDF sum) − ₹2.35 Cr (MI revision) = ₹295.60 Cr`.
- **Post-Retention Retirement Restorations:**
  - **LSG:** `+₹3.40 Cr` restored following Mitchell Marsh's IPL retirement (`₹47.45 Cr → ₹50.85 Cr`; open slots `7 → 8`, OS `3 → 4`).
  - **PBKS:** `+₹7.00 Cr` restored following Marco Jansen's IPL retirement (`₹18.60 Cr → ₹25.60 Cr`; open slots `6 → 7`, OS `2 → 3`).
- **Final Working Total:** `₹295.60 Cr + ₹3.40 Cr + ₹7.00 Cr = ₹306.00 Cr`.
- **Attribution Classification (Low — Corrected in UI):** Because the `-₹2.35 Cr` MI adjustment and `+₹10.40 Cr` retirement restorations come from the 15 December 2026 media-reported working baseline (`SRC-SPORTSTAR-2026-12-15`) rather than a newly published BCCI PDF, footer copy has been updated to clearly distinguish BCCI source PDFs from 15 December 2026 media-reported working baselines.

---

## 4. Audit Verdict
- **Critical / High Factual Errors:** `0`
- **Status:** **PASS — Mathematically Reconciled & Preserved Untouched.**
