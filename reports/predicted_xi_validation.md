# Predicted Playing XIs Validation Report — Final Publication Audit

**Audit Timestamp:** 15 December 2026 (IST)  
**Source File Audited:** `data/predictions/predicted_playing_xis.json` (cross-checked against `data/master/team_rosters.csv`, `data/master/player_eligibility.csv`, and `data/predictions/balanced.csv`)

---

## 1. Automated Validation Matrix (All 10 Franchises × Primary & Alternative XIs = 20 Lineups)

| Team | Lineup | Players | Overseas (≤4) | Designated WK | Genuine Bowling Options | Ineligible / Withdrawn / Unverified | Partial Availability in XI | Retained / Franchise Mismatches | Balanced Acquisition Mismatches | Status |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **CSK** | Best XI | 11 | 4 | 1 | 6 | 0 | 0 | 0 | 0 | **PASS** |
| **CSK** | Alternative XI | 11 | 4 | 1 | 7 | 0 | 0 | 0 | 0 | **PASS** |
| **DC** | Best XI | 11 | 4 | 1 | 5 | 0 | 0 | 0 | 0 | **PASS** |
| **DC** | Alternative XI | 11 | 4 | 1 | 5 | 0 | 0 | 0 | 0 | **PASS** |
| **GT** | Best XI | 11 | 4 | 1 | 7 | 0 | 0 | 0 | 0 | **PASS** |
| **GT** | Alternative XI | 11 | 4 | 1 | 7 | 0 | 0 | 0 | 0 | **PASS** |
| **KKR** | Best XI | 11 | 4 | 1 | 6 | 0 | 0 | 0 | 0 | **PASS** |
| **KKR** | Alternative XI | 11 | 4 | 1 | 6 | 0 | 0 | 0 | 0 | **PASS** |
| **LSG** | Best XI | 11 | 4 | 1 | 5 | 0 | 0 | 0 | 0 | **PASS** |
| **LSG** | Alternative XI | 11 | 4 | 1 | 5 | 0 | 0 | 0 | 0 | **PASS** |
| **MI** | Best XI | 11 | 4 | 1 | 5 | 0 | 0 | 0 | 0 | **PASS** |
| **MI** | Alternative XI | 11 | 4 | 1 | 5 | 0 | 0 | 0 | 0 | **PASS** |
| **PBKS** | Best XI | 11 | 3 | 1 | 6 | 0 | 0 | 0 | 0 | **PASS** |
| **PBKS** | Alternative XI | 11 | 4 | 1 | 7 | 0 | 0 | 0 | 0 | **PASS** |
| **RCB** | Best XI | 11 | 4 | 1 | 5 | 0 | 0 | 0 | 0 | **PASS** |
| **RCB** | Alternative XI | 11 | 4 | 1 | 5 | 0 | 0 | 0 | 0 | **PASS** |
| **RR** | Best XI | 11 | 4 | 1 | 6 | 0 | 0 | 0 | 0 | **PASS** |
| **RR** | Alternative XI | 11 | 4 | 1 | 6 | 0 | 0 | 0 | 0 | **PASS** |
| **SRH** | Best XI | 11 | 4 | 1 | 7 | 0 | 0 | 0 | 0 | **PASS** |
| **SRH** | Alternative XI | 11 | 4 | 1 | 7 | 0 | 0 | 0 | 0 | **PASS** |

---

## 2. Key Audit Findings
- **Exactly 11 Players per XI:** `20 / 20` PASS.
- **Overseas Limit (≤4):** `20 / 20` PASS (PBKS Best XI naturally fields 3 overseas players without forcing a 4th).
- **Wicketkeeper & Bowling Balance:** Every XI has 1 designated specialist wicketkeeper and 5–7 genuine bowling options.
- **Eligibility & Availability:** `0` retired (`RETIRED_FROM_IPL`), `0` withdrawn (`AUCTION_WITHDRAWN`), `0` unverified (`AVAILABILITY_UNVERIFIED`), and `0` partially available (`PARTIALLY_AVAILABLE`) players appear in any of the 20 XIs.
- **Roster & Acquisition Consistency:** Every `RETAINED` player belongs to that franchise's active 15 Dec 2026 squad (`0` mismatches), and every `PREDICTED_AUCTION_BUY` matches that franchise's Balanced scenario acquisitions (`0` mismatches).
- **Presentation Labeling (Medium — Fixed):** Updated `CricketPitchXI.tsx` (`"Model Projection · Eligibility-Gated Predicted Combination"`) and `AuctionStoryClient.tsx` Chapter 09 (`"Projected Best XI (Model Projection)"`) so every XI is explicitly labeled as a pre-auction model projection.

---

## 3. Audit Verdict
- **Critical / High Factual Errors:** `0`
- **Status:** **PASS — 20 / 20 Validated & Explicitly Labeled as Model Projections.**
