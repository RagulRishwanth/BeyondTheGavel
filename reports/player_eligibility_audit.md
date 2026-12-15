# Player Eligibility Audit — IPL 2027 Auction

**Verification Timestamp:** `2026-12-15T18:15:00+05:30` (`2026-12-15T12:45:00Z`)  
**Hard Gate Result:** **PASSED** — Every player in the canonical master database (`491` unique identities) has an audited eligibility status with provenance, confidence level, and gate controls.

## Summary Counts (282 Official Auction List)

| Eligibility Status | Auction List Count | Included in Active Prediction Engine? |
|---|---:|---|
| `ELIGIBLE` | 262 | Yes (208 Indian + 54 verified overseas) |
| `PARTIALLY_AVAILABLE` | 2 | Yes — explicitly flagged & penalized (Pathum Nissanka, Michael Bracewell; post-2 May 2027) |
| `AUCTION_WITHDRAWN` | 3 | **No — Excluded** (Jake Fraser-McGurk, Kusal Mendis, Daryl Mitchell) |
| `AVAILABILITY_UNVERIFIED` | 15 | **No — Flagged, never silently selected** |
| **Total Official Auction List** | **282** | **264 prediction-eligible candidates** |

## Canonical Database Breakdown (491 Unique Players)

| Status | Total Players |
|---|---:|
| `AUCTION_WITHDRAWN` | 3 |
| `AVAILABILITY_UNVERIFIED` | 15 |
| `ELIGIBLE` | 444 |
| `NOT_IN_OFFICIAL_AUCTION_LIST` | 23 |
| `PARTIALLY_AVAILABLE` | 2 |
| `RETIRED_FROM_IPL` | 4 |

## Special Investigation & Watchlist Audit

| Player | Canonical ID | Status | In 282 PDF? | Prediction Eligible? | Confidence | Source ID | Supporting Evidence |
|---|---|---|---|---|---|---|---|
| Mitchell Marsh | `RET-060` | `RETIRED_FROM_IPL` | No | No | HIGH | SRC-MARSH-RETIREMENT | Retained by LSG on 18 Nov (₹3.40 Cr); subsequently retired from IPL; fee restored to franchise purse. |
| Marco Jansen | `RET-124` | `RETIRED_FROM_IPL` | No | No | HIGH | SRC-JANSEN-RETIREMENT | Retained by PBKS on 18 Nov (₹7.00 Cr); subsequently retired from IPL; fee restored to franchise purse. |
| Jake Fraser-McGurk | `IPL27-003` | `AUCTION_WITHDRAWN` | Yes | No | HIGH | SRC-JFM-WITHDRAWAL | Listed as IPL27-003 (BA1, ₹200L) in 3 Dec PDF; reported withdrawn on 14 Dec 2026 after signing 1-year PSL deal with Multan Sultans. |
| Kusal Mendis | `IPL27-017` | `AUCTION_WITHDRAWN` | Yes | No | HIGH | SRC-KUSAL-MENDIS-REENTRY-UPDATE | Listed as IPL27-017 (WK1, ₹100L) in 3 Dec PDF; withdrew after 3-year Peshawar Zalmi PSL deal; 15 Dec reporting states re-entry request declined by PSL. |
| Daryl Mitchell | `IPL27-002` | `AUCTION_WITHDRAWN` | Yes | No | HIGH | SRC-DARYL-MITCHELL-PSL | Listed as IPL27-002 (BA1, ₹200L) in 3 Dec PDF; multiple Dec 14-15 reports confirm he signed a 2-year $1M deal with Lahore Qalandars and opted out of IPL 2027 auction. |
| Pathum Nissanka | `IPL27-005` | `PARTIALLY_AVAILABLE` | Yes | Yes | HIGH | SRC-NISSANKA-AVAILABILITY-IT | Listed as IPL27-005 (BA1, ₹75L); signed PSL deal with Karachi Kings but confirmed remaining in IPL 2027 auction with partial availability post-2 May 2027. |
| Michael Bracewell | `IPL27-075` | `PARTIALLY_AVAILABLE` | Yes | Yes | HIGH | SRC-BRACEWELL-PARTIAL | Listed as IPL27-075 (AL2, ₹200L); 15 Dec reporting confirms direct signing with Peshawar Zalmi while retaining IPL auction entry with partial availability post-2 May 2027. |
| Travis Head | `REL-024` | `NOT_IN_OFFICIAL_AUCTION_LIST` | No | No | HIGH | SRC-HEAD-OPT-OUT | Released by SRH (₹14.00 Cr); opted out prior to retention/auction deadline for international workload management. Absent from 3 Dec 282-player official auction PDF. |
| Mitchell Starc | `REL-007` | `NOT_IN_OFFICIAL_AUCTION_LIST` | No | No | HIGH | SRC-STARC-OPT-OUT | Released by DC (₹11.75 Cr); opted out of IPL 2027 to manage international workload and T20I retirement. Absent from 3 Dec 282-player official auction PDF. |
| Jacob Bethell | `REL-018` | `NOT_IN_OFFICIAL_AUCTION_LIST` | No | No | HIGH | SRC-BETHELL-INJURY | Released by RCB (₹2.60 Cr); ruled out of IPL 2027 due to knee injury requiring surgery. Absent from 3 Dec 282-player official auction PDF. |
| Matthew Short | `REL-012` | `NOT_IN_OFFICIAL_AUCTION_LIST` | No | No | HIGH | SRC-PSL12-DIRECT-SIGNINGS | Released by CSK (₹1.50 Cr); signed PSL 12 direct deal with Rawalpindiz and absent from 3 Dec 282-player official auction PDF. |
| Lockie Ferguson | `REL-017` | `NOT_IN_OFFICIAL_AUCTION_LIST` | No | No | HIGH | SRC-PSL12-DIRECT-SIGNINGS | Released by PBKS (₹2.00 Cr); signed PSL 12 direct deal with Quetta Gladiators and absent from 3 Dec 282-player official auction PDF. |
| Matt Henry | `REL-011` | `NOT_IN_OFFICIAL_AUCTION_LIST` | No | No | HIGH | SRC-PSL12-DIRECT-SIGNINGS | Released by CSK (₹2.00 Cr); signed PSL 12 direct deal with Islamabad United and absent from 3 Dec 282-player official auction PDF. |
| Kamindu Mendis | `REL-023` | `NOT_IN_OFFICIAL_AUCTION_LIST` | No | No | HIGH | SRC-PSL12-DIRECT-SIGNINGS | Released by SRH (₹0.75 Cr); signed PSL 12 direct deal with Lahore Qalandars and absent from 3 Dec 282-player official auction PDF. |
| Sikandar Raza | `EXT-001` | `NOT_IN_OFFICIAL_AUCTION_LIST` | No | No | HIGH | SRC-SIKANDAR-RAZA-PSL | Not retained or released; declined BCCI invitation to enter IPL 2027 auction to continue with Lahore Qalandars in PSL 12. Absent from 3 Dec 282-player official auction PDF. |
| MS Dhoni | `REL-014` | `RETIRED_FROM_IPL` | No | No | HIGH | SRC-DHONI-RAHANE-RETIREMENT | Released by CSK (₹4.00 Cr); retired from IPL playing career and transitioning to mentoring role. Absent from 3 Dec official auction list. |
| Ajinkya Rahane | `REL-002` | `RETIRED_FROM_IPL` | No | No | MEDIUM | SRC-DHONI-RAHANE-RETIREMENT | Released by KKR (₹1.50 Cr); retired from IPL playing pool and absent from 3 Dec 282-player official auction PDF. |

## Flagged `AVAILABILITY_UNVERIFIED` Players (15)

To honor the hard rule *"Do not infer full availability merely from appearing on the original auction list; unverified players must be flagged rather than silently included"*, the following 15 uncapped/associate overseas entries lack individual 15 Dec board-NOC confirmation and are flagged in the UI while blocked from silent selection in predictions or playing XIs:

Amshi de Silva, Andries Gous, Arab Gul, Gideon Peters, JJ Basson, Jakeem Pollard, James Coles, Jason Smith, Jordan Thompson, Khairullah Nikmal, Matthew de Villiers, Nqobani Mokoena, Paul Walter, Sineth Jayawardena, Tom Balkin

## Wicketkeeping Role Verification Note
- **Rahul Tripathi (`IPL27-018`)** is categorized under `WK1` (`WICKETKEEPER`) in the official 3 Dec PDF, but is classified in `player_master.csv` as `primary_role = Top-Order Batter`, `secondary_role = Occasional Wicketkeeper`, `is_specialist_wk = False`. He will not be treated as a franchise's primary specialist wicketkeeper in XI construction.
