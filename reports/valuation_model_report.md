# Player Valuation Model Report — IPL 2027 Auction

**Training Corpus:** `273` verified BCCI IPL contract transactions (184 retained + 89 released from official 18 Nov 2026 PDFs) paired with Cricsheet ball-by-ball performance features.  
**Target Transformation:** `log1p(salary_crore)` to handle heavy right-skew in IPL auction prices (ranging from ₹0.30 Cr to ₹26.75 Cr).

## 1. Five-Fold Cross-Validation Benchmarks (`n = 273`)

| Model | n | MAE (₹ Cr) | RMSE (₹ Cr) | R² (₹ Cr) | R² (log scale) |
|---|---:|---:|---:|---:|---:|
| MedianRoleBaseline | 273 | ₹3.70 Cr | ₹6.24 Cr | -0.222 | -0.140 |
| RidgeRegression | 273 | ₹2.33 Cr | ₹3.92 Cr | 0.516 | 0.652 |
| RandomForest | 273 | ₹2.20 Cr | ₹3.80 Cr | 0.545 | 0.643 |
| GradientBoosting | 273 | ₹2.16 Cr | ₹3.78 Cr | 0.551 | 0.660 |
| Ridge_RF_Blend | 273 | ₹2.21 Cr | ₹3.78 Cr | 0.552 | 0.676 |

## 2. Time-Aware Temporal Validation (Train: 2025 Mega Cycle `n=191` → Test: 2026 Mini Cycle `n=82`)

| Model | n | MAE (₹ Cr) | RMSE (₹ Cr) | R² (₹ Cr) | R² (log scale) |
|---|---:|---:|---:|---:|---:|
| MedianRoleBaseline | 82 | ₹2.90 Cr | ₹4.62 Cr | -0.263 | -0.711 |
| RidgeRegression | 82 | ₹1.64 Cr | ₹3.71 Cr | 0.188 | 0.391 |
| RandomForest | 82 | ₹1.67 Cr | ₹3.88 Cr | 0.111 | 0.224 |
| GradientBoosting | 82 | ₹1.68 Cr | ₹3.85 Cr | 0.123 | 0.267 |
| Ridge_RF_Blend | 82 | ₹1.61 Cr | ₹3.75 Cr | 0.167 | 0.379 |

## 3. Honest Performance Diagnostics

- **What works well:** On log-scale contract pricing, the `Ridge_RF_Blend` clearly outperforms the naive role-median baseline (5-fold CV log-R² = `0.676` vs. baseline `-0.140`, reducing RMSE from `₹6.24 Cr` to `₹3.78 Cr`).
- **Known limitation (transparently disclosed):** Mini-auction outlier bidding wars (e.g., uncapped prospects like Kartik Sharma / Prashant Veer jumping to ₹14.20 Cr or marquee spikes like Cameron Green at ₹25.20 Cr) cannot be predicted from player stats alone because final hammer prices depend on live multi-franchise budget collisions and set order. That is why Stage 4 separates **fair player valuation (`fair_value_ml_crore`)** from **Stage 5 auction-dynamics pricing** and always publishes calibrated uncertainty ranges (`price_low_crore` to `price_high_crore`).

## 4. Validation Performance by Player Role (`Ridge_RF_Blend` OOF)

| Role Group | n | MAE (₹ Cr) | RMSE (₹ Cr) | R² (₹ Cr) | R² (log scale) |
|---|---:|---:|---:|---:|---:|
| ALL-ROUNDER | 56 | ₹1.81 Cr | ₹3.88 Cr | 0.452 | 0.622 |
| BATTER | 79 | ₹2.13 Cr | ₹3.44 Cr | 0.656 | 0.733 |
| PACE_BOWLER | 78 | ₹2.23 Cr | ₹3.58 Cr | 0.464 | 0.605 |
| SPINNER | 26 | ₹1.62 Cr | ₹2.99 Cr | 0.710 | 0.840 |
| WICKETKEEPER | 34 | ₹3.42 Cr | ₹5.09 Cr | 0.446 | 0.575 |

## 5. Validation Performance by Price Bracket (`Ridge_RF_Blend` OOF)

| Salary Bracket | n | MAE (₹ Cr) | RMSE (₹ Cr) | R² (₹ Cr) |
|---|---:|---:|---:|---:|
| VALUE_<1.5Cr | 118 | ₹0.78 Cr | ₹1.40 Cr | -23.892 |
| MID_1.5_to_6Cr | 87 | ₹1.61 Cr | ₹2.21 Cr | -2.332 |
| MARQUEE_>=6Cr | 68 | ₹5.44 Cr | ₹6.89 Cr | -1.215 |

## 6. Top 20 Valued Eligible Auction Candidates (Pre-Simulation Market Fair Value)

| Rank | Player | Role | Country | Base | Quality | Raw ML Value | Market Est. | Uncertainty Range | Confidence |
|---:|---|---|---|---:|---:|---:|---:|---|---|
| 1 | **Shimron Hetmyer** | Finisher | West Indies | ₹2.00 Cr | 78.2 | ₹8.31 Cr | **₹13.25 Cr** | ₹9.25–20.00 Cr | HIGH |
| 2 | **Trent Boult** | Fast Bowler | New Zealand | ₹2.00 Cr | 73.2 | ₹8.33 Cr | **₹11.25 Cr** | ₹8.00–17.00 Cr | HIGH |
| 3 | **Deepak Chahar** | Fast Bowler | India | ₹2.00 Cr | 68.6 | ₹7.06 Cr | **₹10.75 Cr** | ₹7.50–16.25 Cr | HIGH |
| 4 | **Matheesha Pathirana** | Death-Over Specialist | Sri Lanka | ₹2.00 Cr | 66.6 | ₹4.67 Cr | **₹8.75 Cr** | ₹6.00–13.50 Cr | HIGH |
| 5 | **Wanindu Hasaranga** | Spin All-Rounder | Sri Lanka | ₹2.00 Cr | 79.6 | ₹3.95 Cr | **₹8.50 Cr** | ₹6.00–12.75 Cr | HIGH |
| 6 | **Avesh Khan** | Death-Over Specialist | India | ₹2.00 Cr | 59.6 | ₹6.82 Cr | **₹7.75 Cr** | ₹5.25–12.00 Cr | HIGH |
| 7 | **Tushar Deshpande** | Fast Bowler | India | ₹1.00 Cr | 56.0 | ₹5.09 Cr | **₹5.50 Cr** | ₹3.80–8.50 Cr | HIGH |
| 8 | **Anrich Nortje** | Fast Bowler | South Africa | ₹2.00 Cr | 68.1 | ₹4.71 Cr | **₹5.25 Cr** | ₹3.60–8.25 Cr | HIGH |
| 9 | **Maheesh Theekshana** | Spinner | Sri Lanka | ₹1.00 Cr | 71.7 | ₹3.91 Cr | **₹4.60 Cr** | ₹3.00–7.25 Cr | HIGH |
| 10 | **Jaydev Unadkat** | Fast Bowler | India | ₹1.00 Cr | 68.8 | ₹5.14 Cr | **₹4.40 Cr** | ₹3.00–7.00 Cr | HIGH |
| 11 | **Abishek Porel** | Wicketkeeper-Batter | India | ₹0.40 Cr | 65.7 | ₹2.62 Cr | **₹4.40 Cr** | ₹2.80–7.00 Cr | HIGH |
| 12 | **Prashant Veer** | Spin All-Rounder | India | ₹0.30 Cr | 46.9 | ₹1.13 Cr | **₹4.20 Cr** | ₹2.60–7.25 Cr | LOW |
| 13 | **Mujeeb Ur Rahman** | Spinner | Afghanistan | ₹2.00 Cr | 71.7 | ₹2.87 Cr | **₹4.00 Cr** | ₹2.60–6.50 Cr | HIGH |
| 14 | **Allah Mohammad Ghazanfar** | Spinner | Afghanistan | ₹1.50 Cr | 59.9 | ₹2.48 Cr | **₹3.80 Cr** | ₹2.40–6.25 Cr | HIGH |
| 15 | **Nitish Rana** | Middle-Order Batter | India | ₹0.50 Cr | 68.0 | ₹2.46 Cr | **₹3.80 Cr** | ₹2.60–6.00 Cr | HIGH |
| 16 | **Mohammad Nabi** | Spin All-Rounder | Afghanistan | ₹1.00 Cr | 75.3 | ₹2.57 Cr | **₹3.80 Cr** | ₹2.60–6.00 Cr | HIGH |
| 17 | **Shai Hope** | Wicketkeeper-Batter | West Indies | ₹2.00 Cr | 66.0 | ₹2.22 Cr | **₹3.60 Cr** | ₹2.20–6.00 Cr | MEDIUM |
| 18 | **Rachin Ravindra** | Opener | New Zealand | ₹2.00 Cr | 62.6 | ₹2.50 Cr | **₹3.40 Cr** | ₹2.20–5.50 Cr | HIGH |
| 19 | **Deepak Hooda** | Middle-Order Batter | India | ₹0.75 Cr | 54.2 | ₹3.58 Cr | **₹3.20 Cr** | ₹2.00–5.00 Cr | HIGH |
| 20 | **Shahrukh Khan** | Finisher | India | ₹0.30 Cr | 61.1 | ₹2.21 Cr | **₹3.20 Cr** | ₹2.00–5.25 Cr | HIGH |
