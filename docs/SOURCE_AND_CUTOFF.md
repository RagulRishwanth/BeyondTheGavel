# Source, Cutoff and Reconciliation Notes

**Data snapshot cutoff: 15 December 2026 (India time).**  
This is a pre-auction snapshot for the auction scheduled for 16 December 2026 at ITC Grand Goa, Goa, 11:00 AM IST.

## Official source snapshots

1. BCCI/IPL final auction list PDF, dated 3 Dec 2026: 282 entries. This is the source of the canonical player identity, auction set, country, state association, DOB, age as printed, specialism, batting hand, bowling style, caps, IPL appearances, prior team/season appearances, capped category and reserve price.
2. BCCI/IPL retained-player PDF, dated 18 Nov 2026: 184 retained players and salary values.
3. BCCI/IPL released-player PDF, dated 18 Nov 2026: 89 released players and salary values.
4. BCCI/IPL retention announcement: official 184/55 retained baseline and original purse/vacancy values.
5. Sportstar/The Hindu report dated 15 Dec 2026: latest team-wise purse, slots and overseas slots after Marsh/Jansen fee restoration.
6. Reputable reporting dated 13–15 Dec 2026 for player retirement/withdrawal/partial availability events.

All URLs are listed in `data/reference/source_registry.csv`.

## Player eligibility changes applied

- **Mitchell Marsh:** retained by LSG on the official retention list; subsequently announced IPL retirement. Removed from active LSG retained squad. ₹3.40 Cr restored to LSG purse. Source: Reuters retirement report and 15 Dec Sportstar purse report.
- **Marco Jansen:** retained by PBKS on the official retention list; subsequently announced IPL retirement. Removed from active PBKS retained squad. ₹7.00 Cr restored to PBKS purse. Source: Hindustan Times/Indian Express retirement coverage and PTI/ThePrint fee-restoration report.
- **Jake Fraser-McGurk:** appears in the 3 Dec official auction PDF but reportedly withdrew on 14 Dec to join Multan Sultans. Preserved in the historical official-list snapshot, excluded from active auction predictions.
- **Kusal Mendis:** appears in the 3 Dec official auction PDF but withdrew after signing a PSL deal. Later reporting on 15 Dec says the PSL declined a request to re-register him. Excluded from active predictions unless a formal BCCI reinstatement is published. The earlier official-list row is preserved.
- **Pathum Nissanka:** appears in the official auction PDF and 15 Dec reporting says he remains in the auction despite a PSL contract, with availability only after the PSL ends on 2 May 2027. Kept as a partial-availability candidate, not a full-season-availability candidate.
- **Travis Head and Mitchell Starc:** appear in the official released-player PDF and are not in the 282-player final auction list. They are not active retained players and are not auction candidates in this package.

Other released players with PSL or injury news are not automatically treated as auction withdrawals. A PSL commitment alone does not prove that a player has withdrawn from the IPL auction. The active candidate list is therefore a working eligibility list, not a guarantee of full-season availability for every player.

## Purse and slot reconciliation

The 18 Nov official retained snapshot lists 184 players, including 55 overseas, and original team-wise available slots of 66, including 25 overseas slots. The 15 Dec Sportstar report gives updated team-wise purse/slot figures after the Marsh and Jansen withdrawals:

- LSG: ₹50.85 Cr, 8 slots, 4 overseas slots.
- PBKS: ₹25.60 Cr, 7 slots, 3 overseas slots.
- Other franchises retain the reported 18 Nov slot counts and purse values.

The updated team-wise values sum to **₹306.00 Cr**, **68 slots** and **27 overseas slots**.

Cross-check by roster arithmetic:
- 184 official retentions minus Marsh and Jansen = 182 active retained players.
- Ten squads × 25 maximum squad members = 250; 250 − 182 = 68 available squad slots.
- 55 official retained overseas minus Marsh and Jansen = 53 active retained overseas players.
- Ten squads × 8 maximum overseas players = 80; 80 − 53 = 27 overseas slots.

The BCCI retention announcement's prose says a combined purse of ₹297.95 Cr, while the individual team-wise salary-cap/purse rows sum to ₹295.60 Cr. The 15 Dec updated team-wise purse table sums to ₹306.00 Cr. This package uses the latest reported **team-wise** values as the operational baseline and records the historical discrepancy rather than silently mixing totals.

The official IPL auction portal's team page may still show the earlier LSG/PBKS values. For this pre-auction package, the 15 Dec Sportstar report is the latest team-wise update used. Recheck once more before the prediction freeze and on auction morning.

## What is verified vs not verified

**Verified from official PDF extraction and cross-checks:**
- 282 unique auction-list serials and names.
- 208 Indian and 74 overseas players.
- All 282 rows have player name, country, DOB, age-as-printed, specialism, capped status, set code and base price.
- Reserve-price distribution matches the BCCI announcement.
- 184 retained rows and 89 released rows parsed from official PDFs.
- Active retained squad count becomes 182 after removing Marsh and Jansen.
- Updated purse rows sum to ₹306.00 Cr, 68 slots and 27 overseas slots.

**Not claimed as fully verified:**
- Full-season availability of every one of the remaining 280 auction candidates.
- Medical fitness/injury status for all players.
- Every player's latest domestic/international performance statistics.
- Player photos, team logos or image-use permissions.
- Any predicted price, destination, team acquisition or playing XI.

A player being present in the 3 Dec official list is not proof that they remained available after subsequent withdrawals. The app must display this distinction.
