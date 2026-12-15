# Editorial Corrections & Presentation Language Audit

**Audit Timestamp:** 15 December 2026 (IST)  
**Scope:** Homepage (`/`), Player Profiles (`/players/[id]`), Predictions (`/predictions`), Franchise War Rooms (`/teams/[code]`), The Auction Story (`/story`), and Research (`/research`).  
**Constraint:** All wording improvements were applied strictly at the presentation layer without altering frozen prediction files (`predictions/pre_auction/v1.0_2026-12-15/`).

---

## 1. Verified Factual / Numerical & Editorial Fixes Applied

| Severity | Category | Location | Before | After | Status |
|---|---|---|---|---|---|
| **Medium** | Numerical precision | `AuctionStoryClient.tsx` (Ch 02) | `"six players cross the ₹12 crore mark"` | `"six players reach ₹12 crore or more (five strictly above ₹12 crore, with Wanindu Hasaranga projected at ₹12.00 crore)"` | **FIXED** |
| **Medium** | Projected vs. completed outcome language | `format.ts` (`formatProjectedReason`) wired into `PredictionsClient.tsx`, `PlayerProfileClient.tsx`, `AuctionStoryClient.tsx`, `TeamWarRoomClient.tsx` | `"Outbid SRH, MI, CSK in a 7-franchise bidding contest. Addresses lsg's priority..."` | `"Our model projects LSG to outbid SRH, MI, CSK in a 7-franchise bidding contest. Addresses LSG's priority..."` (also normalizes `"starting xi"` → `"starting XI"`, `"ipl"` → `"IPL"`) | **FIXED** |
| **Medium** | Label precision | `page.tsx`, `PlayerProfileClient.tsx`, `TeamWarRoomClient.tsx` | `"Our Prediction"` / `"Our Predictions · Balanced Scenario"` | `"Projected Destination"` / `"Model Projections · Balanced Scenario"` | **FIXED** |
| **Medium** | Eligibility transparency | `AuctionStoryClient.tsx` (Ch 06) | `"With 264 eligible candidates..."` | `"With 264 model-eligible candidates (262 full availability plus 2 flagged partial-availability players, out of 282 shortlisted)..."` | **FIXED** |
| **Medium** | Predicted XI projection labeling | `CricketPitchXI.tsx`, `AuctionStoryClient.tsx` (Ch 09) | `"Predicted Combination"` / `"Predicted Best XI"` | `"Model Projection · Eligibility-Gated Predicted Combination"` / `"Projected Best XI (Model Projection)"` | **FIXED** |
| **Medium** | Trademarks, original artwork & media-baseline attribution | `SiteShell.tsx`, `ResearchClient.tsx` | Generic attribution; `"Original Asset"`; literal backticks `` `predictions/pre_auction/` `` | Explicit IPL franchise trademark notice, `"Original Generated Artwork"` badge, clear distinction between BCCI PDFs and 15 Dec media-reported working purse baselines, and proper `<code>` formatting | **FIXED** |
| **High** | Social sharing & SEO metadata | `website/src/app/layout.tsx`, `website/src/app/story/page.tsx` | Missing `metadataBase`, `openGraph`, and `twitter` tags | Added full `metadataBase` (`https://beyond-the-gavel.vercel.app`), `openGraph`, and `twitter: summary_large_image` tags with verified JPG cover previews (`stadium-hero.jpg`, `auction-story-cover.jpg`) | **FIXED** |
| **Low** | Visual overlap on hover | `BlueprintReveal.tsx` | Top-right blueprint meta overlapped by `(i)` credit button | Added `pr-10` right clearance to blueprint header row | **FIXED** |

---

## 2. Metric Separation Audit
Verified that all five public metrics remain clearly distinct across player cards, profiles, and predictions:
1. **Overall Rating** (`0–100`) — role-adjusted historical + recent cricketing performance score.
2. **Estimated Auction Value** (`₹ Cr`) — Balanced scenario projected hammer price.
3. **Expected Price Range** (`₹ Low – ₹ High Cr`) — empirical uncertainty envelope.
4. **Prediction Confidence** (`HIGH` / `MEDIUM` / `LOW`) — destination certainty, separated from player quality.
5. **Base Price** (`₹ Cr / L`) — official BCCI auction reserve price.
