# Franchise Roster Audit — IPL 2027 (All 10 Franchises)

**Verification Timestamp:** `2026-12-15T18:15:00+05:30`  
**Active Retained Total:** `182` players (`53` overseas) across 10 franchises (`184` originally retained minus `2` post-retention IPL retirements: Mitchell Marsh [LSG] and Marco Jansen [PBKS]).  
**Released Total:** `89` released players (`65` re-entered the 282-player official auction list including 9 resolved alias matches; `24` are absent from the 282-player list).

## Active Squad Composition Summary

| Team | Active Squad | Active OS | Open Slots | Open OS Slots | Released | Specialist WKs | Pace Options | Spin Options | Traded In (`(T)`) | Retired Post-Retention |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| **CSK** | 19 | 6 | 6 | 2 | 11 | 3 | 7 | 5 | Jack Edwards, Liam Livingstone | — |
| **DC** | 16 | 4 | 9 | 4 | 9 | 2 | 5 | 4 | Rishabh Pant, Zeeshan Ansari | — |
| **GT** | 22 | 6 | 3 | 2 | 6 | 4 | 8 | 6 | Harshal Patel | — |
| **KKR** | 17 | 5 | 8 | 3 | 12 | 2 | 6 | 4 | — | — |
| **LSG** | 17 | 4 | 8 | 4 | 7 | 3 | 7 | 3 | Kuldeep Yadav, Sam Curran | Mitchell Marsh |
| **MI** | 16 | 6 | 9 | 2 | 13 | 2 | 6 | 3 | Arshdeep Singh | — |
| **PBKS** | 18 | 5 | 7 | 3 | 6 | 2 | 8 | 4 | Hardik Pandya | Marco Jansen |
| **RR** | 19 | 5 | 6 | 3 | 9 | 3 | 7 | 4 | Manimaran Siddharth, Mohammed Shami | — |
| **RCB** | 20 | 7 | 5 | 1 | 6 | 3 | 8 | 4 | — | — |
| **SRH** | 18 | 5 | 7 | 3 | 10 | 3 | 9 | 3 | Khaleel Ahmed, Nathan Ellis, T. Natarajan | — |

## Resolved Released-to-Auction Identity Mismatches (9 Fixed)

The original foundation `released_squad_master.csv` flagged these 9 players as `in_final_auction_list = False` due to spelling/initial discrepancies between the Released PDF and the Auction PDF. All 9 are now linked via `data/master/player_aliases.csv`:

| Released Team | Released PDF Name | Canonical Auction ID | Canonical Auction PDF Name |
|---|---|---|---|
| DC | Abhishek Porel | `IPL27-048` | Abishek Porel |
| KKR | Tejasvi Singh | `IPL27-054` | Tejasvi Dahiya |
| MI | AM Ghazanfar | `IPL27-028` | Allah Mohammad Ghazanfar |
| MI | Mahipal Lamror | `IPL27-033` | Mahipal Lomror |
| RR | Emanjot Chahal | `IPL27-096` | Emanjot Singh Chahal |
| RR | Yudhvir Charak | `IPL27-103` | Yudhvir Singh |
| PBKS | Pravin Dubey | `IPL27-250` | Praveen Dubey |
| SRH | R.S.Ambrish | `IPL27-155` | R S Ambrish |
| MI | Mohammad Izhar | `IPL27-057` | Mohammed Izhar |
