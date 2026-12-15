# Player Intelligence & Rating Methodology Report

**Snapshot:** 15 December 2026 | **Underlying Dataset:** 6,927 matches · 1,599,149 ball-by-ball deliveries across 14 Cricsheet T20/T20I/Hundred competitions strictly `<= 2026-12-15`.

## Key Design Principles
1. **Quality Score ≠ Probability:** Every `overall_quality_score` (0–100) is an interpretable cricket performance index, never a probability of auction selection or win probability.
2. **Empirical Bayes Sample-Size Shrinkage:** Strike rates, batting averages, bowling economies, and bowling strike rates are shrunk toward T20 replacement priors (`prior_n = 240–260` balls) so tiny-sample outliers cannot outrank proven IPL performers.
3. **Competition Quality Adjustment:** Ball-by-ball rates weight IPL (`1.00`), Men's T20I (`0.92`), SA20 (`0.88`), BBL/PSL/ILT20/MLC (`0.84`), CPL/T20 Blast/LPL/SMAT (`0.78`), and Super Smash/BPL (`0.74`). The Hundred (`HUNDRED`) is kept strictly separate to prevent format mixing.
4. **Honest Missing-Data Handling:** Players without Cricsheet ball-by-ball records receive an explicit `INSUFFICIENT` sample confidence label and a capped prospect prior (`32–48`), never coerced zeros.

## Top 25 Eligible Auction Candidates by Overall Quality Score

| Rank | Player | Country | Primary Role | Status | Quality (0-100) | Bat | Bowl | Recent Form | Sample Confidence |
|---:|---|---|---|---|---:|---:|---:|---:|---|
| 1 | **Wanindu Hasaranga** | Sri Lanka | Spin All-Rounder | `ELIGIBLE` | **79.6** | 40.8 | 88.6 | 73.2 | HIGH |
| 2 | **Shimron Hetmyer** | West Indies | Finisher | `ELIGIBLE` | **78.2** | 69.0 | 12.0 | 97.0 | HIGH |
| 3 | **Mohammad Nabi** | Afghanistan | Spin All-Rounder | `ELIGIBLE` | **75.3** | 42.0 | 78.5 | 70.8 | HIGH |
| 4 | **Trent Boult** | New Zealand | Fast Bowler | `ELIGIBLE` | **73.2** | 29.1 | 78.5 | 67.0 | HIGH |
| 5 | **Maheesh Theekshana** | Sri Lanka | Spinner | `ELIGIBLE` | **71.7** | 19.7 | 74.5 | 75.5 | HIGH |
| 6 | **Mujeeb Ur Rahman** | Afghanistan | Spinner | `ELIGIBLE` | **71.7** | 20.4 | 78.0 | 77.8 | HIGH |
| 7 | **Blessing Muzarabani** | Zimbabwe | Fast Bowler | `ELIGIBLE` | **71.2** | 22.5 | 80.3 | 90.1 | MEDIUM |
| 8 | **Dan Lawrence** | England | Spin All-Rounder | `ELIGIBLE` | **69.7** | 54.1 | 68.6 | 79.7 | HIGH |
| 9 | **Chris Green** | Australia | Spin All-Rounder | `ELIGIBLE` | **69.2** | 42.3 | 71.9 | 78.7 | HIGH |
| 10 | **David Wiese** | South Africa | Pace All-Rounder | `ELIGIBLE` | **69.0** | 51.3 | 66.7 | 61.5 | HIGH |
| 11 | **Jaydev Unadkat** | India | Fast Bowler | `ELIGIBLE` | **68.8** | 36.0 | 72.6 | 63.3 | HIGH |
| 12 | **Deepak Chahar** | India | Fast Bowler | `ELIGIBLE` | **68.6** | 33.6 | 77.4 | 58.4 | HIGH |
| 13 | **Roston Chase** | West Indies | Spin All-Rounder | `ELIGIBLE` | **68.4** | 39.5 | 73.3 | 68.2 | HIGH |
| 14 | **Anrich Nortje** | South Africa | Fast Bowler | `ELIGIBLE` | **68.1** | 22.1 | 77.3 | 60.7 | HIGH |
| 15 | **Nitish Rana** | India | Middle-Order Batter | `ELIGIBLE` | **68.0** | 62.4 | 57.9 | 73.3 | HIGH |
| 16 | **Michael Bracewell** | New Zealand | Spin All-Rounder | `PARTIALLY_AVAILABLE` | **67.7** | 54.4 | 61.6 | 66.0 | HIGH |
| 17 | **Tom Curran** | England | Pace All-Rounder | `ELIGIBLE` | **67.3** | 47.8 | 63.5 | 71.7 | HIGH |
| 18 | **Daniel Sams** | Australia | Pace All-Rounder | `ELIGIBLE` | **67.3** | 48.1 | 66.9 | 65.3 | HIGH |
| 19 | **Matheesha Pathirana** | Sri Lanka | Death-Over Specialist | `ELIGIBLE` | **66.6** | 24.5 | 75.3 | 68.8 | HIGH |
| 20 | **Shai Hope** | West Indies | Wicketkeeper-Batter | `ELIGIBLE` | **66.0** | 53.3 | 12.0 | 81.2 | MEDIUM |
| 21 | **Abishek Porel** | India | Wicketkeeper-Batter | `ELIGIBLE` | **65.7** | 57.4 | 12.0 | 82.3 | MEDIUM |
| 22 | **Riley Meredith** | Australia | Fast Bowler | `ELIGIBLE` | **65.6** | 22.7 | 72.0 | 70.5 | HIGH |
| 23 | **Dunith Wellalage** | Sri Lanka | Spin All-Rounder | `ELIGIBLE` | **64.9** | 31.4 | 73.4 | 64.4 | HIGH |
| 24 | **Pathum Nissanka** | Sri Lanka | Opener | `PARTIALLY_AVAILABLE` | **64.8** | 55.9 | 12.0 | 90.9 | MEDIUM |
| 25 | **Ben Stokes** | England | Pace All-Rounder | `ELIGIBLE` | **64.8** | 52.1 | 60.9 | 42.0 | HIGH |

## Top 15 Active Retained Stars (Benchmark Calibration)

| Rank | Player | Country | Primary Role | Quality (0-100) | Bat | Bowl | Recent Form |
|---:|---|---|---|---:|---:|---:|---:|
| 1 | **Abhishek Sharma** | India | Opener | **83.1** | 83.6 | 49.6 | 96.4 |
| 2 | **Tim David** | Australia | Finisher | **82.7** | 81.7 | 30.6 | 97.0 |
| 3 | **Sunil Narine** | West Indies | Spin All-Rounder | **82.4** | 63.2 | 87.3 | 84.9 |
| 4 | **Suryakumar Yadav** | India | Middle-Order Batter | **81.0** | 79.5 | 26.7 | 95.9 |
| 5 | **Jos Buttler** | England | Wicketkeeper-Batter | **80.6** | 77.4 | 12.0 | 96.4 |
| 6 | **Jasprit Bumrah** | India | Death-Over Specialist | **80.6** | 22.6 | 91.3 | 94.1 |
| 7 | **Heinrich Klaasen** | South Africa | Wicketkeeper-Batter | **80.0** | 81.0 | 25.0 | 96.3 |
| 8 | **Rajat Patidar** | India | Middle-Order Batter | **79.4** | 81.4 | 12.0 | 92.4 |
| 9 | **Rashid Khan** | Afghanistan | Spinner | **78.0** | 51.4 | 88.4 | 72.7 |
| 10 | **Ryan Rickelton** | South Africa | Wicketkeeper-Batter | **77.8** | 79.1 | 12.0 | 95.4 |
| 11 | **Phil Salt** | England | Wicketkeeper-Batter | **77.7** | 78.6 | 12.0 | 96.6 |
| 12 | **Yashasvi Jaiswal** | India | Opener | **77.4** | 75.6 | 26.4 | 91.9 |
| 13 | **Ishan Kishan** | India | Wicketkeeper-Batter | **77.2** | 71.6 | 24.2 | 94.5 |
| 14 | **Nicholas Pooran** | West Indies | Wicketkeeper-Batter | **77.1** | 73.3 | 12.0 | 97.0 |
| 15 | **KL Rahul** | India | Wicketkeeper-Batter | **76.5** | 75.2 | 12.0 | 90.4 |
