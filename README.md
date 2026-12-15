# Beyond the Gavel — IPL 2027 Auction Intelligence & Media Platform

**"Can Data Science Think Like an IPL Franchise?"**

**Pre-Auction Data Snapshot:** 15 December 2026 (IST)  
**Target Event:** TATA IPL 2027 Mini-Auction — 16 December 2026, 11:00 AM IST, ITC Grand Goa  
**Status:** Complete end-to-end reproducible data pipeline, valuation/auction models, validated Playing XIs, identity-verified 464-player portrait database, 10 official franchise logos, Next.js 15 cinematic intelligence platform (511 pre-rendered pages), separate 10-chapter editorial publication, automated QA suite (17/17 passing), and immutable pre-auction prediction freeze (`v1.0_2026-12-15`).

---

## Architecture & Directory Map

```text
BeyondTheGavel/
├── data/
│   ├── raw/                  # Preserved original BCCI PDFs + downloaded Cricsheet archives
│   ├── master/               # Canonical 491-player master, aliases, 8-state eligibility, purses, player_image_mapping.csv, SQLite DB
│   ├── processed/            # Preserved foundation CSVs + Cricsheet performance, recent form & phase stats
│   ├── models/               # Role-adjusted Overall Ratings, ML valuations, franchise requirements & compatibility
│   └── predictions/          # Conservative/Balanced/Aggressive forecasts, bidding battles, unsold watch, Playing XIs
├── scripts/                  # Fully reproducible Python data, portrait, logo, modeling & export pipeline
├── website/                  # Next.js 15 App Router + TypeScript + Tailwind + Three.js + Framer Motion + Recharts
├── article/                  # Separate standalone magazine publication (article.md + editorial assets)
├── assets/                   # image_registry.json, player_portraits/ (90 verified WebPs), logos/ (10 official PNGs), generated/
├── predictions/pre_auction/  # Immutable v1.0_2026-12-15 pre-auction freeze with FREEZE_MANIFEST.json & SHA256SUMS.txt
├── reports/                  # Audit reports, player_image_coverage.md, team_logo_audit.md, player_rating_explanation.md, QA & delivery reports
├── tests/                    # Automated pytest QA suite (17/17 passing)
└── docs/                     # Original foundation blueprints, design direction & source cutoff docs
```

## Quick Start

### 1. Run the Website Locally
```powershell
cd website
npm install
npm run build
npm run start
```
Open `http://localhost:3000`.

### 2. Run the Automated QA Suite
```powershell
python -m pytest -v tests/test_beyond_the_gavel.py
python scripts/validate_foundation.py
```

### 3. Reproduce the Data & Modeling Pipeline
```powershell
pip install -r requirements.txt
python scripts/validate_players.py
python scripts/collect_sources.py
python scripts/process_cricsheet.py
python scripts/build_features.py
python scripts/train_valuation.py
python scripts/build_team_requirements.py
python scripts/run_auction_simulation.py
python scripts/fetch_team_logos.py
python scripts/build_player_portraits.py
python scripts/generate_exports.py
python scripts/build_editorial_article.py
```

See [reports/final_visual_refinement_report.md](reports/final_visual_refinement_report.md), [reports/player_image_coverage.md](reports/player_image_coverage.md), [reports/team_logo_audit.md](reports/team_logo_audit.md), [reports/player_rating_explanation.md](reports/player_rating_explanation.md), and [reports/FINAL_DELIVERY_REPORT.md](reports/FINAL_DELIVERY_REPORT.md) for complete verification results, portrait & logo audits, rating methodology, and deployment instructions.
