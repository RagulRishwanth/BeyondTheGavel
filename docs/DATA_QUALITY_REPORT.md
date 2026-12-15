# Foundation Data Quality Report

**Snapshot:** 15 December 2026  
**Scope:** Official auction list, official retained list, official released list, post-list withdrawal/availability overlay, latest reported team purse baseline.

## Results

| Check | Result |
|---|---:|
| Official auction list rows extracted | 282 |
| Unique auction serials | 282 |
| Unique player names | 282 |
| Missing player names | 0 |
| Missing country | 0 |
| Missing DOB | 0 |
| Missing age as printed | 0 |
| Missing specialism | 0 |
| Missing auction set code | 0 |
| Missing base price | 0 |
| Indian players | 208 |
| Overseas players | 74 |
| Auction sets | 39 |
| Official retained rows extracted | 184 |
| Official released rows extracted | 89 |
| Active retained rows after Marsh/Jansen retirements | 182 |
| Active retained overseas players after withdrawals | 53 |
| Active auction candidate rows after two reported withdrawals | 280 |
| Partial-availability candidate | Pathum Nissanka |
| Latest reported purse total | ₹306.00 Cr |
| Latest reported available slots | 68 |
| Latest reported overseas slots | 27 |

## Base-price distribution (₹ lakh)

| Base price | Players |
|---:|---:|
| 30 | 196 |
| 40 | 4 |
| 50 | 6 |
| 75 | 26 |
| 100 | 16 |
| 125 | 2 |
| 150 | 7 |
| 200 | 25 |

The distribution matches the BCCI announcement.

## Role distribution from the official PDF

| Official specialism | Players |
|---|---:|
| Batter | 49 |
| All-rounder | 99 |
| Wicketkeeper | 28 |
| Bowler | 106 |

## Eligibility overlay

- Jake Fraser-McGurk: excluded after reported withdrawal on 14 Dec.
- Kusal Mendis: excluded after reported withdrawal; 15 Dec reporting says a request to re-register was not accepted by PSL. Keep the official 3 Dec row in the historical snapshot.
- Pathum Nissanka: remains in auction pool but partial availability after PSL concludes on 2 May 2027.
- Mitchell Marsh and Marco Jansen: removed from active retained squad following IPL retirement; their fees restored to LSG and PBKS respectively.

## Purse/slot integrity

Updated team-wise reported figures sum to ₹306.00 Cr, 68 slots and 27 overseas slots. Active squad arithmetic is 182 players and 53 overseas players. Assuming a 25-player maximum squad and eight overseas-player maximum per team, 250−182=68 and 80−53=27. This independently supports the updated slot totals reported on 15 Dec.

## Known limitations

- Official final-list fields are not a full cricket performance database.
- No batting/bowling season aggregates are fabricated or included here.
- Remaining 280 active candidate rows are not all individually confirmed for full-season availability. They are official-list entries with no confirmed withdrawal identified in this source pass; this is not a guarantee.
- PSL commitments can mean partial availability or withdrawal; each player must be assessed individually.
- Player photos and team marks are not bundled; rights/permissions must be recorded before use.
- Some BCCI prose totals and the sum of team-wise purse rows are internally inconsistent. See `SOURCE_AND_CUTOFF.md`.
