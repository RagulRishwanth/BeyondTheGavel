# Data Dictionary

## `auction_player_master.csv`
One row per player in the official 3 Dec 2026 final auction PDF (282 rows). This is the immutable source snapshot plus a separately sourced post-list status overlay.

- `player_id`: stable project ID `IPL27-001` … `IPL27-282` based on official list serial.
- `auction_list_serial`, `auction_set_number`, `auction_set_code`: official list ordering and auction set.
- `player_name`, `first_name`, `surname`: official PDF name fields.
- `country`, `state_association`, `date_of_birth`, `age_as_printed_in_official_pdf`: official PDF bio fields. Age is preserved as printed, not recalculated.
- `primary_specialism_as_listed`, `batting_hand`, `bowling_style`: official listed skill fields.
- `test_caps`, `odi_caps`, `t20_caps`, `ipl_appearances_as_listed`, `ipl_2026_team_as_listed`, `ipl_2026_appearances_as_listed`: official PDF statistics/context; blank values remain blank, not zero.
- `capped_status_as_listed`, `base_price_lakh`: official PDF fields.
- `eligibility_status_as_of_2026_12_15`, `availability_status_as_of_2026_12_15`, `eligibility_note`, `availability_note`, `prediction_eligible_as_of_2026_12_15`, `status_source_id`: post-list status overlay based on sources in registry.

## `auction_candidates_active_as_of_2026-12-15.csv`
Filtered copy of the official auction list for initial prediction work. Jake Fraser-McGurk and Kusal Mendis are excluded as reported withdrawals. Pathum Nissanka remains with partial availability. This is a working candidate list; final availability must be rechecked before freezing predictions.

## `retained_squad_events.csv`
All 184 official retained rows, preserving team, salary, overseas marker and trade marker. `active_for_2027_as_of_2026_12_15` is false for Mitchell Marsh and Marco Jansen after their subsequent IPL retirements.

## `active_retained_squads_as_of_2026-12-15.csv`
The 182 active retained players after the two retirements.

## `released_squad_master.csv`
All 89 officially released player rows, with team and prior salary. `in_final_auction_list` indicates whether the same exact name appears in the official 282-player final list. Name matching should be normalised and manually reviewed before building relationship features.

## `team_purse_baseline_2026-12-15.csv`
Latest reported purse, squad vacancies and overseas vacancies by team, plus the official 18 Nov baseline and deltas.

## `team_roster_purse_summary.csv`
Active retained squad counts combined with latest reported slots and purse.

## `player_status_events.csv`
Event-based history for key retirement/withdrawal events. Do not erase the earlier official list/retention state; append events.

## `eligibility_watchlist.csv`
Players requiring special handling or caveats.

## Missing values
Blank means not supplied in the source or not available in the extracted row. It must not be coerced to zero. A zero in a caps/appearance field is a source-reported zero only when the PDF explicitly prints `0`.
