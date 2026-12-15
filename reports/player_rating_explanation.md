# Player Rating Audit & Public-Facing Explanation

**Audited Source:** `scripts/build_features.py` → `data/models/player_ratings.csv`  
**Public-Facing Metric Name:** **Overall Rating** (0–100 scale)  
**Approved Public Explanation:** *"An overall assessment of the player's recent and historical cricketing performance, adjusted for their playing role."*

---

## 1. Formula Inspection & Verification

We inspected `compute_player_ratings()` in `scripts/build_features.py` to confirm exactly what the score represents:

1. **Input Features (Ball-by-Ball Cricsheet T20/T20I Corpus, `<= 2026-12-15`):**
   - **Batting:** Competition-adjusted strike rate, batting average, boundary percentage, IPL-specific strike rate & average, 2024–2026 recent strike rate, and match-phase scoring rates (Powerplay, Middle, Death).
   - **Bowling:** Competition-adjusted economy rate, bowling strike rate, dot-ball percentage, IPL-specific economy & strike rate, 2024–2026 recent economy, and death-overs economy.
   - **Fielding / Wicketkeeping:** Catches, run-outs, and stumpings per match.
   - **Context:** Recent 3-season form (2024–2026 + 2026 activity), inning-by-inning consistency (25+ rate, coefficient of variation, bowling spell economy std dev), and log-scaled IPL/T20/international experience.
2. **Role-Specific Weighting (`core_skill`):**
   - **Batters:** `0.78 × batting + 0.14 × role-specific phase (PP for Openers, Death for Finishers, Middle for Middle-Order) + 0.08 × fielding`.
   - **Wicketkeeper-Batters:** `0.72 × batting + 0.28 × wicketkeeping/fielding`.
   - **Fast Bowlers & Spinners:** `0.88 × bowling + 0.07 × fielding + 0.05 × batting`.
   - **Death-Over Specialists:** `0.68 × bowling + 0.24 × death-overs economy + 0.08 × fielding`.
   - **Pace & Spin All-Rounders:** `0.84 × max(batting, bowling) + 0.24 × min(batting, bowling) + 0.06 × fielding` (synergy bonus for genuine dual-skill players, never penalizing an elite bowler who also bats).
3. **Composite Overall Rating (0–100):**
   - `raw_overall = 0.54 × core_skill + 0.20 × recent_form + 0.12 × experience + 0.09 × consistency + 0.05 × fielding`.
   - **Sample-Size Adjustment:** Individual rate metrics are shrunk toward T20 replacement baselines (`prior_n = 240–260` deliveries), and `raw_overall` is gently shrunk toward a neutral baseline (`42.0`) only when ball-by-ball volume is very small (`reliability = 0.55 + 0.45 × sample_conf`), preventing tiny-sample outliers from outranking established performers.
   - **Crucial Audit Check:** For players with real T20/IPL records, the score genuinely measures **cricketing performance adjusted for playing role**, NOT merely the amount of available data.

## 2. Example Score Verification

| Player | Role | Overall Rating | Why They Score Here |
|---|---|---:|---|
| **Wanindu Hasaranga** | Spin All-Rounder | **79.6 / 100** | 228 T20s, 334 wickets @ 7.23 economy + 2,158 runs @ 141.8 SR; elite leg-spin core plus dual-skill all-rounder value. |
| **Shimron Hetmyer** | Finisher | **78.2 / 100** | 359 T20s (94 IPL), 7,488 runs @ 147.9 SR, explosive death-over strike rate, strong 2024–2026 recent form. |
| **Trent Boult** | Fast Bowler | **73.2 / 100** | 279 T20s (124 IPL), 339 wickets @ 8.20 economy, proven powerplay wicket-taker across global leagues. |
| **Deepak Chahar** | Fast Bowler | **68.6 / 100** | 155 T20s (103 IPL), 173 wickets @ 7.96 economy; strong powerplay swing impact moderated by recent injury/volume dip. |

## 3. Missing-Data Guardrail (Honest Limitation Flagged)

- **71 uncapped domestic auction players** have **no Cricsheet ball-by-ball T20 record** through 15 Dec 2026. Their score falls back to a capped domestic prospect prior (`32–48`) based on listed base price and capped status.
- **UI Treatment:** On player cards and profiles, whenever `hasBallByBall === false`, we display **`Limited Data`** next to the rating so casual fans never mistake a domestic baseline prior for a fully measured statistical rating.

## 4. Strict Separation of the Four Public Metrics

Across all public-facing pages, these four concepts are strictly separated and never conflated:

1. **Overall Rating** — Player performance assessment out of 100 (recent & historical cricketing performance adjusted for role).
2. **Estimated Auction Value** — Predicted monetary price in ₹ Crore (driven by market scarcity, franchise purses, and competing bidders — a high rating does *not* automatically imply a high price if the player is older, partially available, or in an oversupplied role).
3. **Prediction Confidence** — Confidence (`High`, `Medium`, `Low`) in the predicted destination franchise (a marquee star chased by 7 franchises can have a high rating and *Low* destination confidence because the bidding war is wide open).
4. **Base Price** — Official BCCI auction reserve price from the 3 December 2026 list.
