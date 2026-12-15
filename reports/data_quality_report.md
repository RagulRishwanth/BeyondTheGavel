# Master Data Quality Report — Stage 2 Hard Gate

**Generated:** `2026-12-15T18:15:00+05:30` (`2026-12-15T12:45:00Z`)  
**Status:** **HARD GATE PASSED**

## Integrity Verification Matrix

| Check | Result | Detail |
|---|---|---|
| Raw PDF re-extraction match | **PASS** | 282/282 rows extracted directly via `pdfplumber`; 0 mismatches |
| Unique canonical player IDs | **PASS** | 491 unique IDs (282 auction + 184 retained + 33 non-listed released + 1 external watchlist) |
| Duplicate canonical names | **PASS** | 0 duplicates within pool; 0 overlap between active retained and 282 auction list |
| Alias resolution coverage | **PASS** | 629 verified alias records including all 9 released-to-auction spelling/name variants |
| Source registry uniqueness | **PASS** | 25 unique `source_id` entries in `data/master/source_registry_verified.csv` (fixed raw duplicate `SRC-NISSANKA-AVAILABILITY`) |
| Eligibility schema conformance | **PASS** | 100% of 491 players use canonical 8-state enum with URL, date, UTC timestamp, evidence, and confidence |
| Active squad slot arithmetic | **PASS** | `182` active retained + `68` open slots = `250` (`10 × 25`); `53` active OS + `27` open OS = `80` (`10 × 8`) |
| Purse baseline arithmetic | **PASS** | Sums to exactly `₹306.00 Cr` across 10 franchises |
| Relational database build | **PASS** | `data/master/beyond_the_gavel.db` created with foreign keys across 7 normalized tables |
| Original source preservation | **PASS** | Zero modifications to `data/raw/*` or original foundation CSVs |

## Pipeline Outputs Created
- `data/master/player_master.csv` (491 rows)
- `data/master/player_aliases.csv` (629 rows)
- `data/master/player_status_events.csv` (16 rows)
- `data/master/player_eligibility.csv` (491 rows)
- `data/master/team_rosters.csv` (273 rows)
- `data/master/team_purses.csv` (10 rows)
- `data/master/source_registry_verified.csv` (25 rows)
- `data/master/beyond_the_gavel.db` (SQLite 3 relational store)
