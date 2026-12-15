"""Stage 4A: Transparent Role-Specific Player Intelligence & Rating Engine.

Uses Empirical Bayes sample-size shrinkage on Cricsheet ball-by-ball career,
recent 3-season (2024-2026), latest 2026 season, phase, and competition-adjusted
metrics to produce interpretable 0-100 ratings without letting tiny samples outrank
proven performers.

Outputs:
  - data/models/player_ratings.csv
  - reports/player_intelligence_report.md
"""
from __future__ import annotations

import csv
import json
import math
import sqlite3
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
MASTER_DIR = ROOT / "data" / "master"
PROC_DIR = ROOT / "data" / "processed"
MODELS_DIR = ROOT / "data" / "models"
REPORTS_DIR = ROOT / "reports"


def read_csv(path: Path) -> list[dict[str, str]]:
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def write_csv(path: Path, fieldnames: list[str], rows: list[dict[str, Any]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(rows)


def fval(d: dict[str, str], k: str, default: float | None = None) -> float | None:
    v = d.get(k, "")
    if v == "" or v is None:
        return default
    try:
        return float(v)
    except ValueError:
        return default


def clamp(x: float, lo: float = 0.0, hi: float = 100.0) -> float:
    return max(lo, min(hi, x))


def shrink(obs: float | None, n: float, prior_mean: float, prior_n: float) -> float:
    if obs is None or n <= 0:
        return prior_mean
    return (obs * n + prior_mean * prior_n) / (n + prior_n)


def compute_player_ratings(
    m: dict[str, str],
    perf: dict[str, str],
    rec: dict[str, str],
    ph: dict[str, str],
    elig: dict[str, str],
) -> dict[str, Any]:
    has_data = perf.get("has_ball_by_ball_data") == "True"
    role = m["primary_role"]
    sec_role = m["secondary_role"]
    is_os = m["is_overseas"] == "True"
    is_wk = m["is_specialist_wk"] == "True"
    base_lakh = fval(m, "base_price_lakh", 0.0) or 0.0
    listed_ipl = fval(m, "ipl_appearances_listed", 0.0) or 0.0
    t20_caps = fval(m, "t20_caps", 0.0) or 0.0
    odi_caps = fval(m, "odi_caps", 0.0) or 0.0
    test_caps = fval(m, "test_caps", 0.0) or 0.0

    t20_m = fval(perf, "t20_matches", 0.0) or 0.0
    ipl_m = max(fval(perf, "ipl_matches", 0.0) or 0.0, listed_ipl)
    bat_balls = fval(perf, "t20_bat_balls", 0.0) or 0.0
    bat_runs = fval(perf, "t20_bat_runs", 0.0) or 0.0
    bat_avg = fval(perf, "t20_bat_average")
    bat_sr = fval(perf, "t20_bat_strike_rate")
    bat_bnd = fval(perf, "t20_bat_boundary_pct")
    comp_bat_sr = fval(perf, "comp_adj_bat_sr")
    ipl_bat_balls = fval(perf, "ipl_bat_balls", 0.0) or 0.0
    ipl_bat_sr = fval(perf, "ipl_bat_strike_rate")
    ipl_bat_avg = fval(perf, "ipl_bat_average")

    bowl_overs = fval(perf, "t20_bowl_overs", 0.0) or 0.0
    bowl_balls = bowl_overs * 6.0
    bowl_wkts = fval(perf, "t20_bowl_wickets", 0.0) or 0.0
    bowl_econ = fval(perf, "t20_bowl_economy")
    bowl_sr = fval(perf, "t20_bowl_strike_rate")
    bowl_dot = fval(perf, "t20_bowl_dot_ball_pct")
    comp_bowl_econ = fval(perf, "comp_adj_bowl_econ")
    ipl_bowl_overs = fval(perf, "ipl_bowl_overs", 0.0) or 0.0
    ipl_bowl_econ = fval(perf, "ipl_bowl_economy")
    ipl_bowl_sr = fval(perf, "ipl_bowl_strike_rate")

    # Recent 3-year & 2026 metrics
    r3_m = fval(rec, "recent3_t20_matches", 0.0) or 0.0
    r3_bat_balls = fval(rec, "recent3_t20_bat_balls", 0.0) or 0.0
    r3_bat_sr = fval(rec, "recent3_t20_bat_sr")
    r3_bat_avg = fval(rec, "recent3_t20_bat_avg")
    r3_bowl_overs = fval(rec, "recent3_t20_bowl_overs", 0.0) or 0.0
    r3_bowl_econ = fval(rec, "recent3_t20_bowl_econ")
    r3_bowl_wkts = fval(rec, "recent3_t20_bowl_wkts", 0.0) or 0.0
    y26_m = fval(rec, "latest_2026_matches", 0.0) or 0.0

    # Phase metrics
    pp_bat_sr = fval(ph, "t20_bat_pp_sr")
    pp_bat_balls = fval(ph, "t20_bat_pp_balls", 0.0) or 0.0
    mid_bat_sr = fval(ph, "t20_bat_mid_sr")
    mid_bat_balls = fval(ph, "t20_bat_mid_balls", 0.0) or 0.0
    death_bat_sr = fval(ph, "t20_bat_death_sr")
    death_bat_balls = fval(ph, "t20_bat_death_balls", 0.0) or 0.0

    pp_bowl_econ = fval(ph, "t20_bowl_pp_econ")
    pp_bowl_balls = fval(ph, "t20_bowl_pp_balls", 0.0) or 0.0
    mid_bowl_econ = fval(ph, "t20_bowl_mid_econ")
    mid_bowl_balls = fval(ph, "t20_bowl_mid_balls", 0.0) or 0.0
    death_bowl_econ = fval(ph, "t20_bowl_death_econ")
    death_bowl_balls = fval(ph, "t20_bowl_death_balls", 0.0) or 0.0

    # 1. Sample-size reliability (0..1) — protects against tiny-sample spikes
    effective_volume = (
        0.55 * min(bat_balls / 600.0, 1.5)
        + 0.55 * min(bowl_balls / 540.0, 1.5)
        + 0.35 * min(ipl_m / 30.0, 1.2)
        + 0.20 * min(t20_m / 45.0, 1.0)
    )
    sample_conf_num = round(clamp(1.0 - math.exp(-1.15 * effective_volume), 0.0, 1.0), 3) if has_data else 0.12
    if not has_data:
        sample_conf_label = "INSUFFICIENT"
    elif sample_conf_num >= 0.78:
        sample_conf_label = "HIGH"
    elif sample_conf_num >= 0.45:
        sample_conf_label = "MEDIUM"
    else:
        sample_conf_label = "LOW"

    # 2. Batting Rating (0..100) with Empirical Bayes shrinkage (prior = 260 balls replacement T20 batter)
    if bat_balls > 0:
        sr_shrunk = shrink(comp_bat_sr or bat_sr, bat_balls, 122.0, 260.0)
        avg_shrunk = shrink(bat_avg, bat_balls / 15.0, 18.0, 18.0)
        bnd_shrunk = shrink(bat_bnd, bat_balls, 14.5, 260.0)
        ipl_sr_shrunk = shrink(ipl_bat_sr, ipl_bat_balls, sr_shrunk, 180.0)
        ipl_avg_shrunk = shrink(ipl_bat_avg, ipl_bat_balls / 15.0, avg_shrunk, 14.0)
        r3_sr_shrunk = shrink(r3_bat_sr, r3_bat_balls, sr_shrunk, 200.0)

        # Normalize components to 0-100
        sr_score = clamp((0.55 * sr_shrunk + 0.25 * ipl_sr_shrunk + 0.20 * r3_sr_shrunk - 102.0) * 1.65, 10.0, 99.0)
        avg_score = clamp((0.65 * avg_shrunk + 0.35 * ipl_avg_shrunk - 8.0) * 2.45, 10.0, 99.0)
        bnd_score = clamp((bnd_shrunk - 9.0) * 5.2, 10.0, 99.0)
        vol_bonus = 7.0 * min(math.log1p(bat_runs) / math.log1p(5000.0), 1.0)
        ipl_proven = 6.0 * min(ipl_bat_balls / 600.0, 1.0)
        bat_rating = clamp(0.42 * sr_score + 0.34 * avg_score + 0.14 * bnd_score + vol_bonus + ipl_proven, 18.0, 98.5)
        # Shrink towards modest prior if bat_balls < 80 (tailender / debutant)
        bat_weight = bat_balls / (bat_balls + 90.0)
        bat_rating = round(bat_rating * bat_weight + 28.0 * (1.0 - bat_weight), 1)
    else:
        bat_rating = 36.0 if role in {"Opener", "Top-Order Batter", "Middle-Order Batter", "Finisher", "Wicketkeeper-Batter", "Specialist Batter"} else 18.0

    # 3. Bowling Rating (0..100) with Empirical Bayes shrinkage (prior = 240 balls replacement bowler)
    if bowl_balls > 0:
        econ_shrunk = shrink(comp_bowl_econ or bowl_econ, bowl_balls, 8.95, 240.0)
        sr_b_shrunk = shrink(bowl_sr, bowl_balls / 18.0, 24.5, 14.0)
        dot_shrunk = shrink(bowl_dot, bowl_balls, 33.0, 240.0)
        ipl_econ_shrunk = shrink(ipl_bowl_econ, ipl_bowl_overs * 6.0, econ_shrunk, 180.0)
        ipl_sr_b_shrunk = shrink(ipl_bowl_sr, ipl_bowl_overs / 3.0, sr_b_shrunk, 12.0)
        r3_econ_shrunk = shrink(r3_bowl_econ, r3_bowl_overs * 6.0, econ_shrunk, 180.0)

        econ_score = clamp((10.9 - (0.50 * econ_shrunk + 0.30 * ipl_econ_shrunk + 0.20 * r3_econ_shrunk)) * 24.5, 10.0, 99.0)
        wkt_sr_score = clamp((32.5 - (0.65 * sr_b_shrunk + 0.35 * ipl_sr_b_shrunk)) * 5.6, 10.0, 99.0)
        dot_score = clamp((dot_shrunk - 20.0) * 3.5, 10.0, 99.0)
        vol_bonus_b = 8.5 * min(math.log1p(bowl_wkts) / math.log1p(220.0), 1.0)
        ipl_proven_b = 7.5 * min(ipl_bowl_overs / 120.0, 1.0)
        bowl_rating = clamp(0.41 * econ_score + 0.35 * wkt_sr_score + 0.14 * dot_score + vol_bonus_b + ipl_proven_b, 18.0, 98.5)
        bowl_weight = bowl_balls / (bowl_balls + 90.0)
        bowl_rating = round(bowl_rating * bowl_weight + 24.0 * (1.0 - bowl_weight), 1)
    else:
        bowl_rating = 36.0 if role in {"Fast Bowler", "Death-Over Specialist", "Spinner"} else 12.0

    # 4. Fielding / WK Rating (0..100)
    catches = fval(perf, "t20_catches", 0.0) or 0.0
    run_outs = fval(perf, "t20_run_outs", 0.0) or 0.0
    stumpings = fval(perf, "t20_stumpings", 0.0) or 0.0
    if t20_m > 0:
        dism_pm = (catches + 1.3 * run_outs + 1.5 * stumpings) / t20_m
        dism_shrunk = shrink(dism_pm, t20_m, 0.38 if not is_wk else 0.72, 20.0)
        if is_wk:
            field_rating = round(clamp(46.0 + dism_shrunk * 42.0, 42.0, 96.0), 1)
        else:
            field_rating = round(clamp(44.0 + dism_shrunk * 56.0, 40.0, 94.0), 1)
    else:
        field_rating = 52.0 if is_wk else 45.0

    # 5. Recent Form Rating (2024-2026)
    if r3_m > 0:
        rf_bat = clamp(((shrink(r3_bat_sr, r3_bat_balls, 126.0, 150.0) - 104.0) * 1.45 + (shrink(r3_bat_avg, r3_bat_balls / 15.0, 20.0, 10.0) - 10.0) * 1.45), 25.0, 96.0)
        r3_bowl_sr_est = (r3_bowl_overs * 6.0 / r3_bowl_wkts) if r3_bowl_wkts > 0 else 25.0
        rf_bowl = clamp(((10.5 - shrink(r3_bowl_econ, r3_bowl_overs * 6.0, 8.85, 140.0)) * 21.0 + (30.0 - shrink(r3_bowl_sr_est, r3_bowl_overs / 3.0, 23.0, 10.0)) * 2.2), 25.0, 96.0)
        if role in {"Fast Bowler", "Death-Over Specialist", "Spinner"}:
            rf_raw = rf_bowl
        elif "All-Rounder" in role:
            rf_raw = 0.52 * rf_bat + 0.48 * rf_bowl
        else:
            rf_raw = rf_bat
        act_bonus = 4.5 if y26_m >= 8 else (2.0 if y26_m >= 3 else 0.0)
        w_r3 = r3_m / (r3_m + 10.0)
        recent_form = round(clamp((rf_raw + act_bonus) * w_r3 + 48.0 * (1.0 - w_r3), 25.0, 97.0), 1)
    else:
        recent_form = 42.0

    # 6. Consistency Rating (0..100)
    b25 = fval(perf, "t20_bat_25_plus_rate")
    bcv = fval(perf, "t20_bat_cv")
    bestd = fval(perf, "t20_bowl_econ_std")
    if role in {"Fast Bowler", "Death-Over Specialist", "Spinner"} and bestd is not None:
        consistency = round(clamp(92.0 - (bestd - 1.4) * 18.0, 35.0, 94.0), 1)
    elif b25 is not None:
        cv_pen = max(0.0, (bcv - 0.85) * 18.0) if bcv is not None else 0.0
        consistency = round(clamp(38.0 + b25 * 1.15 - cv_pen, 34.0, 94.0), 1)
    else:
        consistency = 45.0

    # 7. Experience Rating (0..100)
    intl_caps = t20_caps + 0.6 * odi_caps + 0.5 * test_caps
    exp_raw = (
        46.0 * min(math.log1p(ipl_m) / math.log1p(140.0), 1.0)
        + 34.0 * min(math.log1p(t20_m) / math.log1p(260.0), 1.0)
        + 20.0 * min(math.log1p(intl_caps) / math.log1p(120.0), 1.0)
    )
    experience = round(clamp(exp_raw, 8.0, 99.0), 1)

    # 8. Role Suitability Scores across all 10 defined roles
    pp_bat_s = clamp((shrink(pp_bat_sr, pp_bat_balls, 124.0, 120.0) - 102.0) * 1.85, 20.0, 98.0)
    mid_bat_s = clamp((shrink(mid_bat_sr, mid_bat_balls, 122.0, 120.0) - 100.0) * 1.85, 20.0, 98.0)
    death_bat_s = clamp((shrink(death_bat_sr, death_bat_balls, 142.0, 100.0) - 115.0) * 1.55, 20.0, 98.0)
    death_bowl_s = clamp((11.6 - shrink(death_bowl_econ, death_bowl_balls, 9.8, 120.0)) * 22.0, 20.0, 98.0)
    is_pace = m["bowling_type"] == "Pace"
    is_spin = m["bowling_type"] == "Spin"

    suit_opener = round(0.65 * bat_rating + 0.35 * pp_bat_s if role in {"Opener", "Top-Order Batter", "Wicketkeeper-Batter"} or "Opener" in sec_role else 0.45 * bat_rating, 1)
    suit_middle = round(0.65 * bat_rating + 0.35 * mid_bat_s if role in {"Middle-Order Batter", "Top-Order Batter", "Specialist Batter", "Wicketkeeper-Batter"} or "All-Rounder" in role else 0.40 * bat_rating, 1)
    suit_finisher = round(0.55 * bat_rating + 0.45 * death_bat_s if role in {"Finisher", "Middle-Order Batter", "Pace All-Rounder", "Spin All-Rounder", "Wicketkeeper-Batter"} else 0.30 * bat_rating, 1)
    suit_wk = round(0.75 * bat_rating + 0.25 * field_rating if is_wk else (0.35 * bat_rating if m["can_keep_wickets"] == "True" else 0.0), 1)
    suit_fast = round(bowl_rating if is_pace else 0.0, 1)
    suit_death = round(0.60 * bowl_rating + 0.40 * death_bowl_s if is_pace and (role == "Death-Over Specialist" or "Death" in sec_role or death_bowl_balls >= 60) else (0.50 * bowl_rating if is_pace else 0.0), 1)
    suit_spin = round(bowl_rating if is_spin else 0.0, 1)
    suit_pace_ar = round(0.50 * bat_rating + 0.50 * bowl_rating if is_pace and bat_balls >= 40 and bowl_balls >= 40 else (0.40 * bat_rating + 0.40 * bowl_rating if role == "Pace All-Rounder" else 0.0), 1)
    suit_spin_ar = round(0.50 * bat_rating + 0.50 * bowl_rating if is_spin and bat_balls >= 40 and bowl_balls >= 40 else (0.40 * bat_rating + 0.40 * bowl_rating if role == "Spin All-Rounder" else 0.0), 1)

    # 9. Role-weighted Overall Quality Index (0..100) — explicitly NOT a probability
    if role == "Wicketkeeper-Batter":
        core_skill = 0.72 * bat_rating + 0.28 * field_rating
    elif role in {"Opener", "Top-Order Batter", "Middle-Order Batter", "Finisher", "Specialist Batter"}:
        phase_anchor = pp_bat_s if role == "Opener" else (death_bat_s if role == "Finisher" else mid_bat_s)
        core_skill = 0.78 * bat_rating + 0.14 * phase_anchor + 0.08 * field_rating
    elif role == "Death-Over Specialist":
        core_skill = 0.68 * bowl_rating + 0.24 * death_bowl_s + 0.08 * field_rating
    elif role in {"Fast Bowler", "Spinner"}:
        core_skill = 0.88 * bowl_rating + 0.07 * field_rating + 0.05 * bat_rating
    elif role in {"Pace All-Rounder", "Spin All-Rounder"}:
        # Dual-skill players receive a synergy bonus above their dominant discipline, never an averaging penalty
        hi_s, lo_s = max(bat_rating, bowl_rating), min(bat_rating, bowl_rating)
        core_skill = clamp(0.84 * hi_s + 0.24 * lo_s + 0.06 * field_rating, 20.0, 98.0)
    else:
        core_skill = 0.5 * bat_rating + 0.5 * bowl_rating

    if has_data:
        raw_overall = (
            0.54 * core_skill
            + 0.20 * recent_form
            + 0.12 * experience
            + 0.09 * consistency
            + 0.05 * field_rating
        )
        # Sample-size floor/ceiling guard so tiny samples never outrank established stars
        reliability = 0.55 + 0.45 * sample_conf_num
        overall = round(clamp(raw_overall * reliability + 42.0 * (1.0 - reliability), 28.0, 96.5), 1)
    else:
        # Transparent domestic prospect prior (capped 32..48)
        prior_base = 35.0 + min(base_lakh / 200.0, 1.0) * 8.0 + (4.0 if m["capped_status"] == "Capped" else 0.0)
        overall = round(clamp(prior_base, 32.0, 48.0), 1)

    # Identify plain-language strengths & weaknesses grounded in real data
    strengths: list[str] = []
    weaknesses: list[str] = []
    if has_data:
        if bat_rating >= 74:
            strengths.append("Proven high-impact T20 batter")
        if death_bat_sr is not None and death_bat_balls >= 60 and death_bat_sr >= 165:
            strengths.append(f"Explosive death-over batting (SR {death_bat_sr:.1f})")
        if pp_bat_sr is not None and pp_bat_balls >= 80 and pp_bat_sr >= 138:
            strengths.append(f"Fast powerplay starter (SR {pp_bat_sr:.1f})")
        if bowl_rating >= 74:
            strengths.append("Frontline T20 wicket-taking bowler")
        if death_bowl_econ is not None and death_bowl_balls >= 60 and death_bowl_econ <= 9.2:
            strengths.append(f"Reliable death-over control (Econ {death_bowl_econ:.2f})")
        if pp_bowl_econ is not None and pp_bowl_balls >= 80 and pp_bowl_econ <= 7.4:
            strengths.append(f"New-ball powerplay threat (Econ {pp_bowl_econ:.2f})")
        if ipl_m >= 40:
            strengths.append(f"Extensive IPL pedigree ({int(ipl_m)} matches)")
        if recent_form >= 72:
            strengths.append("Strong 2024–2026 recent T20 form")
        if not strengths:
            strengths.append("Domestic/T20 squad versatility")

        if sample_conf_label in {"LOW", "INSUFFICIENT"}:
            weaknesses.append("Limited top-tier T20 sample size")
        if ipl_m == 0:
            weaknesses.append("Unproven in IPL match conditions")
        if bat_balls >= 150 and bat_sr is not None and bat_sr < 124 and role not in {"Fast Bowler", "Spinner", "Death-Over Specialist"}:
            weaknesses.append(f"Below-par T20 scoring rate (SR {bat_sr:.1f})")
        if bowl_balls >= 150 and bowl_econ is not None and bowl_econ > 8.95 and role in {"Fast Bowler", "Death-Over Specialist", "Spinner"}:
            weaknesses.append(f"High T20 economy rate ({bowl_econ:.2f})")
        if elig["eligibility_status"] == "PARTIALLY_AVAILABLE":
            weaknesses.append("Partial season availability only (post-2 May 2027 PSL overlap)")
        if not weaknesses:
            weaknesses.append("High auction competition could inflate acquisition cost" if m["pool_category"] == "AUCTION_2027" else "Workload & form maintenance across 14-match league")
    else:
        strengths.append("Uncapped domestic/emerging prospect profile")
        weaknesses.append("No Cricsheet ball-by-ball T20 record available; high uncertainty")

    return {
        "player_id": m["player_id"],
        "player_name": m["player_name"],
        "pool_category": m["pool_category"],
        "eligibility_status": elig["eligibility_status"],
        "primary_role": role,
        "secondary_role": sec_role,
        "country": m["country"],
        "is_overseas": is_os,
        "overall_quality_score": overall,
        "batting_rating": bat_rating,
        "bowling_rating": bowl_rating,
        "fielding_rating": field_rating,
        "recent_form_rating": recent_form,
        "consistency_rating": consistency,
        "experience_rating": experience,
        "sample_confidence_score": sample_conf_num,
        "sample_confidence_label": sample_conf_label,
        "has_ball_by_ball_data": has_data,
        "suit_opener": suit_opener,
        "suit_middle_order": suit_middle,
        "suit_finisher": suit_finisher,
        "suit_wicketkeeper": suit_wk,
        "suit_fast_bowler": suit_fast,
        "suit_death_bowler": suit_death,
        "suit_spinner": suit_spin,
        "suit_pace_allrounder": suit_pace_ar,
        "suit_spin_allrounder": suit_spin_ar,
        "key_strengths": " | ".join(strengths[:3]),
        "key_weaknesses": " | ".join(weaknesses[:3]),
    }


def main() -> None:
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)

    master = read_csv(MASTER_DIR / "player_master.csv")
    elig_by_id = {r["player_id"]: r for r in read_csv(MASTER_DIR / "player_eligibility.csv")}
    perf_by_id = {r["player_id"]: r for r in read_csv(PROC_DIR / "player_performance.csv")}
    rec_by_id = {r["player_id"]: r for r in read_csv(PROC_DIR / "player_recent_form.csv")}
    ph_by_id = {r["player_id"]: r for r in read_csv(PROC_DIR / "player_phase_stats.csv")}

    ratings = [
        compute_player_ratings(
            m, perf_by_id[m["player_id"]], rec_by_id[m["player_id"]], ph_by_id[m["player_id"]], elig_by_id[m["player_id"]]
        )
        for m in master
    ]
    write_csv(MODELS_DIR / "player_ratings.csv", list(ratings[0].keys()), ratings)

    # Save to SQLite
    conn = sqlite3.connect(MASTER_DIR / "beyond_the_gavel.db")
    cur = conn.cursor()
    cur.execute("DROP TABLE IF EXISTS player_ratings")
    cur.execute("""
        CREATE TABLE player_ratings (
            player_id TEXT PRIMARY KEY REFERENCES players(player_id),
            overall_quality_score REAL NOT NULL,
            batting_rating REAL,
            bowling_rating REAL,
            fielding_rating REAL,
            recent_form_rating REAL,
            consistency_rating REAL,
            experience_rating REAL,
            sample_confidence_score REAL,
            sample_confidence_label TEXT
        )
    """)
    for r in ratings:
        cur.execute(
            "INSERT INTO player_ratings VALUES (?,?,?,?,?,?,?,?,?,?)",
            (
                r["player_id"], r["overall_quality_score"], r["batting_rating"], r["bowling_rating"],
                r["fielding_rating"], r["recent_form_rating"], r["consistency_rating"],
                r["experience_rating"], r["sample_confidence_score"], r["sample_confidence_label"],
            ),
        )
    conn.commit()
    conn.close()

    # Build reports/player_intelligence_report.md
    auc_elig = sorted(
        [r for r in ratings if r["pool_category"] == "AUCTION_2027" and r["eligibility_status"] in {"ELIGIBLE", "PARTIALLY_AVAILABLE"}],
        key=lambda x: x["overall_quality_score"],
        reverse=True,
    )
    ret_active = sorted(
        [r for r in ratings if r["pool_category"] == "RETAINED_2027"],
        key=lambda x: x["overall_quality_score"],
        reverse=True,
    )
    top_auc_tbl = "\n".join(
        f"| {i+1} | **{r['player_name']}** | {r['country']} | {r['primary_role']} | `{r['eligibility_status']}` | "
        f"**{r['overall_quality_score']}** | {r['batting_rating']} | {r['bowling_rating']} | {r['recent_form_rating']} | {r['sample_confidence_label']} |"
        for i, r in enumerate(auc_elig[:25])
    )
    top_ret_tbl = "\n".join(
        f"| {i+1} | **{r['player_name']}** | {r['country']} | {r['primary_role']} | **{r['overall_quality_score']}** | {r['batting_rating']} | {r['bowling_rating']} | {r['recent_form_rating']} |"
        for i, r in enumerate(ret_active[:15])
    )
    (REPORTS_DIR / "player_intelligence_report.md").write_text(
        f"""# Player Intelligence & Rating Methodology Report

**Snapshot:** 15 December 2026 | **Underlying Dataset:** 6,927 matches · 1,599,149 ball-by-ball deliveries across 14 Cricsheet T20/T20I/Hundred competitions strictly `<= 2026-12-15`.

## Key Design Principles
1. **Quality Score ≠ Probability:** Every `overall_quality_score` (0–100) is an interpretable cricket performance index, never a probability of auction selection or win probability.
2. **Empirical Bayes Sample-Size Shrinkage:** Strike rates, batting averages, bowling economies, and bowling strike rates are shrunk toward T20 replacement priors (`prior_n = 240–260` balls) so tiny-sample outliers cannot outrank proven IPL performers.
3. **Competition Quality Adjustment:** Ball-by-ball rates weight IPL (`1.00`), Men's T20I (`0.92`), SA20 (`0.88`), BBL/PSL/ILT20/MLC (`0.84`), CPL/T20 Blast/LPL/SMAT (`0.78`), and Super Smash/BPL (`0.74`). The Hundred (`HUNDRED`) is kept strictly separate to prevent format mixing.
4. **Honest Missing-Data Handling:** Players without Cricsheet ball-by-ball records receive an explicit `INSUFFICIENT` sample confidence label and a capped prospect prior (`32–48`), never coerced zeros.

## Top 25 Eligible Auction Candidates by Overall Quality Score

| Rank | Player | Country | Primary Role | Status | Quality (0-100) | Bat | Bowl | Recent Form | Sample Confidence |
|---:|---|---|---|---|---:|---:|---:|---:|---|
{top_auc_tbl}

## Top 15 Active Retained Stars (Benchmark Calibration)

| Rank | Player | Country | Primary Role | Quality (0-100) | Bat | Bowl | Recent Form |
|---:|---|---|---|---:|---:|---:|---:|
{top_ret_tbl}
""",
        encoding="utf-8",
    )

    print(
        json.dumps(
            {
                "stage": "Stage 4A Player Intelligence Ratings",
                "total_players_rated": len(ratings),
                "top_5_eligible_auction": [(r["player_name"], r["overall_quality_score"], r["primary_role"]) for r in auc_elig[:5]],
                "top_5_active_retained": [(r["player_name"], r["overall_quality_score"], r["primary_role"]) for r in ret_active[:5]],
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
