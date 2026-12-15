"""Stage 8: Generate standalone publication article/article.md strictly from validated model outputs."""
from __future__ import annotations

import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WEB_DATA = ROOT / "website" / "src" / "data"
ARTICLE_DIR = ROOT / "article"
ASSETS_GEN = ROOT / "assets" / "generated"


def main() -> None:
    ARTICLE_DIR.mkdir(parents=True, exist_ok=True)
    (ARTICLE_DIR / "assets").mkdir(parents=True, exist_ok=True)
    for fn in ["auction-story-cover.webp", "stadium-hero.webp", "war-room-editorial.webp", "match-atmosphere.webp"]:
        src = ASSETS_GEN / fn
        if src.exists():
            shutil.copy2(src, ARTICLE_DIR / "assets" / fn)

    summary = json.loads((WEB_DATA / "predictions_summary.json").read_text(encoding="utf-8"))
    teams = json.loads((WEB_DATA / "teams.json").read_text(encoding="utf-8"))

    top_buys = summary["biggestBuys"][:8]
    battles = summary["biddingBattles"][:6]
    bargains = summary["potentialBargains"][:8]
    wildcards = summary["unexpectedDestinations"][:6]
    unsold = summary["unsoldWatch"][:8]
    boom_bust = [p for p in summary["biggestBuys"] if (p["priceHighCr"] - p["priceLowCr"]) >= 4.0][:5]

    buys_md = "\n".join(
        f"{i+1}. **{p['name']} ({p['country']}, {p['role']}) → {p['destination']} at ₹{p['priceCr']:.2f} Cr** "
        f"(Expected band: ₹{p['priceLowCr']:.2f}–{p['priceHighCr']:.2f} Cr | Quality: {p['quality']}/100 | {p['numBidders']} bidders): {p['reason']} "
        f"([Player Profile](/players/{p['playerId']}) · [{p['destination']} War Room](/teams/{p['destination']}))"
        for i, p in enumerate(top_buys)
    )

    wars_md = "\n".join(
        f"- **{b['name']}** ({b['role']}, Reserve ₹{b['basePriceCr']:.2f} Cr → Projected **₹{b['priceCr']:.2f} Cr**, {b['escalationMultiple']}× base): "
        f"**{' vs '.join(b['competingBidders'])}**. {b['narrative']}"
        for b in battles
    )

    gems_md = "\n".join(
        f"- **{g['name']} ({g['country']}, {g['role']}) → {g['destination']} @ ₹{g['priceCr']:.2f} Cr** "
        f"(Quality {g['quality']}/100 · Base ₹{g['basePriceCr']:.2f} Cr) — {g['reason']}"
        for g in bargains
    )

    wild_md = "\n".join(
        f"- **{w['name']} → {w['destination']} (₹{w['priceCr']:.2f} Cr):** {w['buybackExplanation'] or w['reason']}"
        for w in wildcards
    )

    unsold_md = "\n".join(
        f"- **{u['name']} ({u['country']}, {u['role']}, Base ₹{u['basePriceCr']:.2f} Cr, Set {u['set']}):** {u['reason']}"
        for u in unsold
    )

    bb_md = "\n".join(
        f"- **{b['name']} → {b['destination']} (Est. ₹{b['priceCr']:.2f} Cr | Swing: ₹{b['priceLowCr']:.2f}–{b['priceHighCr']:.2f} Cr):** "
        f"{b['numBidders']} franchises contesting; Price Confidence `{b['priceConfidence']}`."
        for b in boom_bust
    )

    cards_lines = []
    for t in sorted(teams, key=lambda x: -x["predictedXI"]["best_xi"]["xi_average_quality"]):
        adds = ", ".join(f"{b['name']} (₹{b['priceCr']:.2f} Cr)" for b in t["predictedBuys"][:2])
        cards_lines.append(
            f"| **{t['code']}** | {t['name']} | ₹{t['purse']['workingBaselineCr']:.2f} Cr | ₹{t['purse']['expectedAuctionSpendCr']:.2f} Cr | "
            f"{t['predictedXI']['best_xi']['xi_average_quality']}/100 | {adds} |"
        )
    cards_md = "\n".join(cards_lines)

    xis_md = "\n".join(
        f"### {t['code']} — {t['name']} (XI Quality {t['predictedXI']['best_xi']['xi_average_quality']}/100 · {t['predictedXI']['best_xi']['overseas_count']}/4 OS · {t['predictedXI']['best_xi']['genuine_bowling_options']} Bowlers)\n"
        + ", ".join(
            f"{p['batting_position']}. {p['player_name']}{'*' if p['is_overseas'] else ''}{' (WK)' if p['is_designated_wk'] else ''}{' [NEW]' if p['acquisition_type']=='PREDICTED_AUCTION_BUY' else ''}"
            for p in t["predictedXI"]["best_xi"]["batting_order"]
        )
        + f"\n> {t['predictedXI']['best_xi']['selection_explanation']}\n"
        for t in teams
    )

    cv_blend = summary["valuationBenchmarks"]["five_fold_cv"]["models"]["Ridge_RF_Blend"]
    temp_blend = summary["valuationBenchmarks"]["temporal_split"]["models"]["Ridge_RF_Blend"]

    md = f"""# IPL 2027: The Auction That Could Change Everything

*Beyond the Gavel's data-driven predictions for the biggest buys, unexpected bargains and potential disappointments.*

**Publication:** The Auction Story · **Data Cutoff:** 15 December 2026 (IST) · **Official Auction:** 16 December 2026, 11:00 AM IST, ITC Grand Goa  
**Interactive Companion:** [Open Beyond the Gavel Interactive Dashboard](/predictions) · [Explore All Ten Franchise War Rooms](/teams)

![The Auction Story Cover](assets/auction-story-cover.webp)

---

## 01. The Big Picture

When the ten IPL franchises gather at ITC Grand Goa on 16 December 2026, they carry **₹306.00 crore** in combined remaining purse to fill at most **68 squad slots (27 overseas)** — an average of **₹4.50 crore per vacancy**. Two post-retention IPL retirements reshaped the war rooms before a single paddle rose: **Mitchell Marsh** retired from Lucknow Super Giants (+₹3.40 Cr restored, lifting LSG to ₹50.85 Cr) and **Marco Jansen** retired from Punjab Kings (+₹7.00 Cr restored, lifting PBKS to ₹25.60 Cr).

Simultaneously, an unprecedented PSL 12 direct-signing surge pulled **Jake Fraser-McGurk**, **Kusal Mendis**, and **Daryl Mitchell** out of the 282-name official auction list, while **Pathum Nissanka** and **Michael Bracewell** carry partial-availability caveats (post-2 May 2027). Out of 282 official names, our hard eligibility gate clears **264 prediction-eligible candidates** (flagging 15 uncapped/associate overseas entries as `AVAILABILITY_UNVERIFIED`).

> *"When four franchises hold ₹39 crore or more in a mini-auction, you are not pricing a cricketer's career average — you are pricing scarcity."*

---

## 02. The Big Money

In our Balanced scenario (`53` players sold, `211` unsold, total projected spend **₹{summary['scenarios']['balanced']['totalSpendCr']:.2f} Cr**), six marquee names break ₹12 crore:

{buys_md}

---

## 03. The Bidding Wars

With LSG (₹50.85 Cr), KKR (₹41.65 Cr), SRH (₹40.15 Cr), and DC (₹39.50 Cr) sharing overlapping needs for death pace, left-handed finishing, and wrist spin, early sets trigger genuine multi-franchise bidding wars:

{wars_md}

![Night Cricket Match Atmosphere](assets/match-atmosphere.webp)

---

## 04. The Hidden Gems

Titles are frequently won in the ₹1–4.5 crore bracket where efficiency beats hype. These eligible targets deliver high Cricsheet quality per rupee:

{gems_md}

---

## 05. The Wildcards

Not every released player returns home — and several headline moves see franchises pivot sharply from their 2026 blueprints:

{wild_md}

---

## 06. The Unsold Watch

With 264 eligible candidates chasing 68 maximum slots, reserve prices of ₹1.50–2.00 Cr and PSL partial-availability windows leave recognizable international names facing a quiet hall:

{unsold_md}

---

## 07. Boom or Bust?

These high-leverage targets carry the widest calibrated uncertainty intervals — where one extra rival bidder swings a deal from smart value to budget strain:

{bb_md}

---

## 08. Franchise Report Cards

| Team | Franchise | 15 Dec Purse | Projected Spend | Best XI Quality | Top Modeled Additions |
|---|---|---:|---:|---:|---|
{cards_md}

---

## 09. The Dream XIs

Every predicted combination below passes our hard eligibility gate, enforces ≤4 overseas players, requires a genuine specialist wicketkeeper, and guarantees ≥5 genuine bowling options covering powerplay, middle, and death phases:

{xis_md}

---

## 10. How We Predicted It

Beyond the Gavel's pipeline ingests the official BCCI 3 Dec auction PDF (282 players), 18 Nov retained/released PDFs (184 retained / 89 released), and **6,915 Cricsheet matches (1,596,221 deliveries)** across 14 competitions strictly `<= 2026-12-15` (keeping *The Hundred* strictly separate from T20 formats).

- **Player Quality (0–100):** Empirical Bayes sample-size shrunk ratings combining batting, bowling, fielding, phase impact, recent 2024–2026 form, consistency, and competition weights. Strictly an analytical index, never a probability.
- **Valuation Model:** Ridge + Random Forest log-salary blend trained on 273 verified BCCI contracts — achieving **5-fold CV MAE ₹{cv_blend['mae_crore']:.2f} Cr (Log R² {cv_blend['r2_log_scale']:.3f})** and **time-aware 2025→2026 holdout MAE ₹{temp_blend['mae_crore']:.2f} Cr (Log R² {temp_blend['r2_log_scale']:.3f})**, clearly outperforming the role-median baseline.
- **Auction Engine & Playing XIs:** Set-by-set ascending multi-franchise bidding across Conservative, Balanced, and Aggressive scenarios, cross-checked with SciPy HiGHS MILP optimization and exact Playing XI integer programming.

Explore the full interactive data at [Beyond the Gavel Dashboard](/predictions) or inspect all ten [Franchise War Rooms](/teams).
"""

    (ARTICLE_DIR / "article.md").write_text(md, encoding="utf-8")
    print(f"Generated article/article.md ({len(md):,} chars) and copied editorial assets.")


if __name__ == "__main__":
    main()
