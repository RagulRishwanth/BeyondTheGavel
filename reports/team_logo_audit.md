# Official IPL Franchise Logo Audit

**Verified Timestamp:** `2026-12-15T13:57:40.951907+00:00`  
**Coverage:** **10 / 10 IPL Franchises (100%)**  
**Duplicate Hashes:** `0` | **Distortion / Missing Assets:** `0`

## Verified Franchise Logo Registry

| Code | Franchise | Local Asset Path | Size | Verification Status | Reference Source |
|---|---|---|---:|---|---|
| **CSK** | Chennai Super Kings | `assets/logos/csk.png` | 150.6 KB | `verified_official_logo` | https://en.wikipedia.org/wiki/File:Chennai_Super_Kings_Logo.svg |
| **DC** | Delhi Capitals | `assets/logos/dc.png` | 139.1 KB | `verified_official_logo` | https://en.wikipedia.org/wiki/File:Delhi_Capitals.svg |
| **GT** | Gujarat Titans | `assets/logos/gt.png` | 87.1 KB | `verified_official_logo` | https://en.wikipedia.org/wiki/File:Gujarat_Titans_Logo.svg |
| **KKR** | Kolkata Knight Riders | `assets/logos/kkr.png` | 393.6 KB | `verified_official_logo` | https://en.wikipedia.org/wiki/File:Kolkata_Knight_Riders_Logo.svg |
| **LSG** | Lucknow Super Giants | `assets/logos/lsg.png` | 154.9 KB | `verified_official_logo` | https://en.wikipedia.org/wiki/File:Lucknow_Super_Giants_Logo.svg |
| **MI** | Mumbai Indians | `assets/logos/mi.png` | 180.6 KB | `verified_official_logo` | https://en.wikipedia.org/wiki/File:Mumbai_Indians_Logo.svg |
| **PBKS** | Punjab Kings | `assets/logos/pbks.png` | 178.8 KB | `verified_official_logo` | https://en.wikipedia.org/wiki/File:Punjab_Kings_Logo.svg |
| **RR** | Rajasthan Royals | `assets/logos/rr.png` | 53.1 KB | `verified_official_logo` | https://en.wikipedia.org/wiki/File:This_is_the_logo_for_Rajasthan_Royals,_a_cricket_team_playing_in_the_Indian_Premier_League_(IPL).svg |
| **RCB** | Royal Challengers Bengaluru | `assets/logos/rcb.png` | 179.4 KB | `verified_official_logo` | https://en.wikipedia.org/wiki/File:Royal_Challengers_Bengaluru_Logo.svg |
| **SRH** | Sunrisers Hyderabad | `assets/logos/srh.png` | 257.2 KB | `verified_official_logo` | https://en.wikipedia.org/wiki/File:Sunrisers_Hyderabad_Logo.svg |

## Integration & Visual Standards
- All 10 official franchise marks are rendered as high-resolution transparent PNGs (rasterized cleanly from official vector SVGs so custom typography and gradients render identically across Chrome, Safari, Edge, and mobile browsers).
- Displayed via the reusable `TeamLogo` component (`website/src/components/TeamLogo.tsx`) with consistent square aspect ratios, `object-contain` scaling (zero distortion), and contrast-safe dark/light surface framing across all team cards, war rooms, player destination indicators, bidding battles, predictions, Predicted XIs, and *The Auction Story*.
- All marks are official franchise trademarks used strictly for nominative sports journalism and editorial identification.
