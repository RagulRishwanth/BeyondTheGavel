# IPL 2027 Auction Prediction Engine & Playing XI Report

**Snapshot:** 15 December 2026 | **Eligible Pool Evaluated:** 264 prediction-eligible candidates (3 withdrawn + 15 unverified excluded).

## Scenario Summary Comparison

| Scenario | Players Sold | Unsold | Total Spend (₹ Cr) | Avg Winning Bid | Vacant Slots Left |
|---|---:|---:|---:|---:|---:|
| **Conservative** | 44 | 220 | ₹141.05 Cr | ₹3.21 Cr | 24 |
| **Balanced (Primary)** | 53 | 211 | **₹196.85 Cr** | ₹3.71 Cr | 15 |
| **Aggressive** | 56 | 208 | ₹224.95 Cr | ₹4.02 Cr | 12 |

**PuLP Global MILP Optimizer Benchmark:** Status `Optimal (SciPy HiGHS MILP)`, assigned `68` players (`0` slots left vacant), total spend `₹178.90 Cr`.

## Top 15 Predicted Acquisitions (Balanced Scenario)

| Rank | Player | Country | Role | Predicted Team | Est. Price | Range | Competing Bidders | Dest. Confidence |
|---:|---|---|---|---|---:|---|---|---|
| 1 | **Shimron Hetmyer** | West Indies | Finisher | **LSG** | **₹20.75 Cr** | ₹15.75–27.25 Cr | 7 (LSG | SRH | MI | CSK | KKR | RR | GT) | HIGH |
| 2 | **Deepak Chahar** | India | Fast Bowler | **LSG** | **₹15.50 Cr** | ₹11.75–20.00 Cr | 6 (LSG | MI | KKR | CSK | DC | PBKS) | HIGH |
| 3 | **Trent Boult** | New Zealand | Fast Bowler | **MI** | **₹14.25 Cr** | ₹10.75–16.25 Cr | 6 (MI | DC | CSK | KKR | PBKS | LSG) | LOW |
| 4 | **Matheesha Pathirana** | Sri Lanka | Death-Over Specialist | **KKR** | **₹13.75 Cr** | ₹10.50–15.25 Cr | 7 (KKR | CSK | DC | PBKS | LSG | RR | MI) | LOW |
| 5 | **Avesh Khan** | India | Death-Over Specialist | **KKR** | **₹12.75 Cr** | ₹9.75–16.00 Cr | 5 (KKR | LSG | CSK | PBKS | DC) | HIGH |
| 6 | **Wanindu Hasaranga** | Sri Lanka | Spin All-Rounder | **SRH** | **₹12.00 Cr** | ₹9.00–15.00 Cr | 7 (SRH | LSG | MI | CSK | DC | RR | RCB) | HIGH |
| 7 | **Anrich Nortje** | South Africa | Fast Bowler | **DC** | **₹8.00 Cr** | ₹6.00–8.75 Cr | 6 (DC | LSG | KKR | CSK | PBKS | MI) | LOW |
| 8 | **Tushar Deshpande** | India | Fast Bowler | **CSK** | **₹6.25 Cr** | ₹4.80–8.50 Cr | 3 (CSK | LSG | KKR) | MEDIUM |
| 9 | **Jaydev Unadkat** | India | Fast Bowler | **PBKS** | **₹6.00 Cr** | ₹4.60–6.75 Cr | 6 (PBKS | CSK | MI | KKR | DC | LSG) | LOW |
| 10 | **Maheesh Theekshana** | Sri Lanka | Spinner | **DC** | **₹5.75 Cr** | ₹4.40–6.50 Cr | 3 (DC | RCB | LSG) | MEDIUM |
| 11 | **Allah Mohammad Ghazanfar** | Afghanistan | Spinner | **MI** | **₹5.00 Cr** | ₹3.80–5.50 Cr | 3 (MI | DC | RCB) | MEDIUM |
| 12 | **Deepak Hooda** | India | Middle-Order Batter | **RR** | **₹4.40 Cr** | ₹3.40–5.00 Cr | 5 (RR | KKR | DC | PBKS | GT) | LOW |
| 13 | **Rachin Ravindra** | New Zealand | Opener | **SRH** | **₹4.40 Cr** | ₹3.40–5.00 Cr | 3 (SRH | DC | LSG) | MEDIUM |
| 14 | **Nitish Rana** | India | Middle-Order Batter | **PBKS** | **₹4.40 Cr** | ₹3.40–5.00 Cr | 9 (PBKS | DC | RR | RCB | GT | KKR | SRH | CSK | LSG) | LOW |
| 15 | **Shahrukh Khan** | India | Finisher | **RR** | **₹4.00 Cr** | ₹3.00–4.60 Cr | 5 (RR | GT | CSK | SRH | MI) | LOW |

## Franchise Auction Spending & Remaining Purse (Balanced Scenario)

| Team | Starting Purse | Bought / Slots | OS Bought / Limit | Spend | Purse Left | Headline Acquisitions |
|---|---:|---:|---:|---:|---:|---|
| **CSK** | ₹28.05 Cr | 3/6 | 2/2 | ₹12.05 Cr | ₹16.00 Cr | Tushar Deshpande (₹6.25), Riley Meredith (₹3.00), Mohammad Nabi (₹2.80) |
| **DC** | ₹39.50 Cr | 8/9 | 4/4 | ₹25.55 Cr | ₹13.95 Cr | Anrich Nortje (₹8.00), Maheesh Theekshana (₹5.75), Ben Stokes (₹2.80) |
| **GT** | ₹8.75 Cr | 3/3 | 0/2 | ₹1.85 Cr | ₹6.90 Cr | Abhinav Manohar (₹0.85), Uday Saharan (₹0.70), Kodimela Himateja (₹0.30) |
| **KKR** | ₹41.65 Cr | 6/8 | 1/3 | ₹32.25 Cr | ₹9.40 Cr | Matheesha Pathirana (₹13.75), Avesh Khan (₹12.75), Akash Deep (₹2.20) |
| **LSG** | ₹50.85 Cr | 7/8 | 4/4 | ₹45.65 Cr | ₹5.20 Cr | Shimron Hetmyer (₹20.75), Deepak Chahar (₹15.50), Karun Nair (₹3.20) |
| **MI** | ₹30.25 Cr | 6/9 | 2/2 | ₹21.75 Cr | ₹8.50 Cr | Trent Boult (₹14.25), Allah Mohammad Ghazanfar (₹5.00), Mayank Markande (₹1.00) |
| **PBKS** | ₹25.60 Cr | 5/7 | 3/3 | ₹15.65 Cr | ₹9.95 Cr | Jaydev Unadkat (₹6.00), Nitish Rana (₹4.40), Tom Curran (₹2.80) |
| **RCB** | ₹14.15 Cr | 3/5 | 1/1 | ₹5.00 Cr | ₹9.15 Cr | Mujeeb Ur Rahman (₹3.40), Yash Dhull (₹1.30), M Hemanth Reddy (₹0.30) |
| **RR** | ₹27.05 Cr | 6/6 | 1/3 | ₹13.65 Cr | ₹13.40 Cr | Deepak Hooda (₹4.40), Shahrukh Khan (₹4.00), Daniel Sams (₹2.40) |
| **SRH** | ₹40.15 Cr | 6/7 | 3/3 | ₹23.45 Cr | ₹16.70 Cr | Wanindu Hasaranga (₹12.00), Rachin Ravindra (₹4.40), Bevon Jacobs (₹3.60) |
