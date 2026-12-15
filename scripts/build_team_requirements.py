"""Stage 5A: Independent Franchise Intelligence, Relationship Model & Team-Player Compatibility.

Analyzes all 10 IPL franchises independently from their verified 15 Dec 2026 active
retained squads and purses, computes role depth, essential vs optional needs,
starting-XI upgrade potential, franchise buyback relationships for released players,
and team x eligible-player compatibility matrices.

Outputs:
  - data/models/team_requirements.csv
  - data/models/franchise_relationships.csv
  - data/models/team_player_compatibility.csv
  - reports/franchise_strategy_report.md
"""
from __future__ import annotations

import csv
import json
import math
from collections import defaultdict
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
MASTER_DIR = ROOT / "data" / "master"
MODELS_DIR = ROOT / "data" / "models"
PROC_DIR = ROOT / "data" / "processed"
REPORTS_DIR = ROOT / "reports"

# Realistic IPL franchise strategic philosophy profiles (derived from historical IPL auction patterns)
TEAM_STRATEGY_PROFILE: dict[str, dict[str, Any]] = {
    "CSK": {
        "style": "Experience & spin-control core at Chepauk; prefers multi-utility all-rounders & new-ball swing",
        "home_venue": "MA Chidambaram Stadium, Chennai (Spin & slower-ball friendly)",
        "spin_bias": 1.12, "pace_bias": 1.00, "exp_bias": 1.10, "aggression": 0.96,
    },
    "DC": {
        "style": "Large purse rebuild (₹39.50 Cr, 9 slots, 4 OS); targets top-order firepower & frontline pace/spin",
        "home_venue": "Arun Jaitley Stadium, Delhi (High-scoring, short boundaries)",
        "spin_bias": 1.02, "pace_bias": 1.10, "exp_bias": 1.02, "aggression": 1.10,
    },
    "GT": {
        "style": "Tight purse (₹8.75 Cr, 3 slots, 2 OS); surgical value hunting for backup depth & finishing cover",
        "home_venue": "Narendra Modi Stadium, Ahmedabad (Balanced bounce & carry)",
        "spin_bias": 1.00, "pace_bias": 1.04, "exp_bias": 1.00, "aggression": 0.72,
    },
    "KKR": {
        "style": "Aggressive second-largest purse (₹41.65 Cr, 8 slots, 3 OS); seeks death pace & middle-order power",
        "home_venue": "Eden Gardens, Kolkata (True pace & high scoring)",
        "spin_bias": 1.04, "pace_bias": 1.15, "exp_bias": 1.04, "aggression": 1.14,
    },
    "LSG": {
        "style": "Biggest purse in the room (₹50.85 Cr, 8 slots, 4 OS after Marsh exit); hunts marquee top-order/all-round & pace stars",
        "home_venue": "Ekana Cricket Stadium, Lucknow (Two-paced, rewards cutters & spin)",
        "spin_bias": 1.08, "pace_bias": 1.12, "exp_bias": 1.05, "aggression": 1.20,
    },
    "MI": {
        "style": "Balanced ₹30.25 Cr purse (9 slots, 2 OS); Bumrah-Arshdeep axis built — targets wrist/mystery spin & Indian batting depth",
        "home_venue": "Wankhede Stadium, Mumbai (Pace-friendly, dew chasing)",
        "spin_bias": 1.10, "pace_bias": 1.05, "exp_bias": 1.06, "aggression": 1.05,
    },
    "PBKS": {
        "style": "₹25.60 Cr purse (7 slots, 3 OS after Jansen exit); strong Indian batting & Hardik — needs overseas express pace & death bowling",
        "home_venue": "Maharaja Yadavindra Singh Stadium, Mullanpur (Good carry & bounce)",
        "spin_bias": 0.96, "pace_bias": 1.16, "exp_bias": 1.02, "aggression": 1.04,
    },
    "RR": {
        "style": "₹27.05 Cr purse (6 slots, 3 OS); strong Indian top order & spin — desperately needs explosive middle-order/finisher power",
        "home_venue": "Sawai Mansingh Stadium, Jaipur (Big boundaries, rewards power hitters)",
        "spin_bias": 0.96, "pace_bias": 1.04, "exp_bias": 1.00, "aggression": 1.06,
    },
    "RCB": {
        "style": "Compact ₹14.15 Cr purse (5 slots, 1 OS); settled core — targets Indian spin/middle-order depth & 1 high-impact overseas pick",
        "home_venue": "M. Chinnaswamy Stadium, Bengaluru (Batter's paradise, death bowling critical)",
        "spin_bias": 1.06, "pace_bias": 1.08, "exp_bias": 1.00, "aggression": 0.88,
    },
    "SRH": {
        "style": "Huge ₹40.15 Cr purse (7 slots, 3 OS after Head release); seeks explosive opener partner for Abhishek, frontline spinner & pace partner",
        "home_venue": "Rajiv Gandhi International Stadium, Hyderabad (Flat batting deck)",
        "spin_bias": 1.12, "pace_bias": 1.08, "exp_bias": 1.04, "aggression": 1.14,
    },
}

ROLE_BUCKET_MAP = {
    "Opener": "opener",
    "Top-Order Batter": "opener",
    "Middle-Order Batter": "middle_order",
    "Specialist Batter": "middle_order",
    "Finisher": "finisher",
    "Wicketkeeper-Batter": "wicketkeeper",
    "Fast Bowler": "pace",
    "Death-Over Specialist": "death_pace",
    "Spinner": "spin",
    "Pace All-Rounder": "pace_ar",
    "Spin All-Rounder": "spin_ar",
}

ROLE_LABEL_HUMAN = {
    "opener": "Top-order / Opening batter",
    "middle_order": "Middle-order batter",
    "finisher": "Power finisher (Nos. 5–7)",
    "wicketkeeper": "Specialist wicketkeeper-batter",
    "pace": "Frontline fast bowler",
    "death_pace": "Death-over pace specialist",
    "spin": "Frontline wicket-taking spinner",
    "pace_ar": "Pace-bowling all-rounder",
    "spin_ar": "Spin-bowling all-rounder",
}


def read_csv(path: Path) -> list[dict[str, str]]:
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def write_csv(path: Path, fieldnames: list[str], rows: list[dict[str, Any]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(rows)


def fnum(v: Any, default: float = 0.0) -> float:
    if v is None or v == "":
        return default
    try:
        return float(v)
    except (ValueError, TypeError):
        return default


def clamp(x: float, lo: float = 0.0, hi: float = 100.0) -> float:
    return max(lo, min(hi, x))


def analyze_team_squad(
    tc: str,
    purse_row: dict[str, str],
    active_players: list[dict[str, str]],
    master: dict[str, dict[str, str]],
    ratings: dict[str, dict[str, str]],
) -> dict[str, Any]:
    # Categorize every active retained player by capabilities (a player can contribute to multiple functional slots)
    units: dict[str, list[tuple[str, float, bool]]] = defaultdict(list)
    lhb_batters = 0
    rhb_batters = 0

    for r in active_players:
        pid = r["player_id"]
        m = master[pid]
        rt = ratings[pid]
        q = fnum(rt["overall_quality_score"], 50.0)
        is_os = m["is_overseas"] == "True"
        role = m["primary_role"]
        sec = m["secondary_role"]
        nm = m["player_name"]

        if role in {"Opener", "Top-Order Batter", "Middle-Order Batter", "Finisher", "Wicketkeeper-Batter", "Pace All-Rounder", "Spin All-Rounder"} and q >= 52:
            if m["batting_hand"] == "LHB":
                lhb_batters += 1
            else:
                rhb_batters += 1

        if role in {"Opener", "Top-Order Batter"} or sec == "Opener" or "1-" in m["batting_position_range"]:
            units["opener"].append((nm, fnum(rt["suit_opener"], q), is_os))
        if role in {"Middle-Order Batter", "Top-Order Batter", "Specialist Batter"} or sec == "Middle-Order Batter":
            units["middle_order"].append((nm, fnum(rt["suit_middle_order"], q), is_os))
        if role == "Finisher" or sec == "Finisher":
            units["finisher"].append((nm, fnum(rt["suit_finisher"], q), is_os))
        if m["is_specialist_wk"] == "True":
            units["wicketkeeper"].append((nm, fnum(rt["suit_wicketkeeper"], q), is_os))
        if m["bowling_type"] == "Pace" and role in {"Fast Bowler", "Death-Over Specialist", "Pace All-Rounder"}:
            units["pace"].append((nm, fnum(rt["suit_fast_bowler"], q), is_os))
        if role == "Death-Over Specialist" or sec == "Death-Over Specialist" or (m["bowling_type"] == "Pace" and fnum(rt["suit_death_bowler"], 0) >= 66):
            units["death_pace"].append((nm, fnum(rt["suit_death_bowler"], q), is_os))
        if m["bowling_type"] == "Spin" and role in {"Spinner", "Spin All-Rounder"}:
            units["spin"].append((nm, fnum(rt["suit_spinner"], q), is_os))
        if role == "Pace All-Rounder":
            units["pace_ar"].append((nm, q, is_os))
        if role == "Spin All-Rounder":
            units["spin_ar"].append((nm, q, is_os))

    # Desired benchmarks for an IPL title-contending squad
    targets = {
        "opener": (3, 72.0),         # want 3 options, top-2 avg >= 72
        "middle_order": (4, 70.0),   # want 4 options, top-2 avg >= 70
        "finisher": (3, 70.0),       # want 3 options, top-2 avg >= 70
        "wicketkeeper": (2, 72.0),   # want 2 specialist WKs, starter >= 72
        "pace": (5, 70.0),           # want 5 pace options, top-3 avg >= 70
        "death_pace": (3, 71.0),     # want 3 death options, top-2 avg >= 71
        "spin": (3, 70.0),           # want 3 spin options, top-2 avg >= 70
        "pace_ar": (2, 66.0),        # want 2 pace all-rounders
        "spin_ar": (2, 66.0),        # want 2 spin all-rounders
    }

    unit_strength: dict[str, float] = {}
    need_scores: dict[str, float] = {}
    xi_baseline: dict[str, float] = {}

    for u, (min_cnt, q_bench) in targets.items():
        lst = sorted(units[u], key=lambda x: x[1], reverse=True)
        cnt = len(lst)
        # Quality of top starters in this unit
        k_starters = 1 if u in {"wicketkeeper", "pace_ar", "spin_ar"} else (3 if u == "pace" else 2)
        top_scores = [x[1] for x in lst[:k_starters]]
        # Pad missing starters with replacement level (38.0)
        while len(top_scores) < k_starters:
            top_scores.append(38.0)
        starter_avg = sum(top_scores) / len(top_scores)
        # Also penalize if starters are exclusively overseas (creates XI balance bottleneck!)
        os_in_top = sum(1 for x in lst[:k_starters] if x[2])
        os_squeeze_pen = 5.0 if (os_in_top == k_starters and k_starters >= 2) else 0.0
        depth_bonus = min(cnt / min_cnt, 1.15) * 14.0
        strength = round(clamp(0.84 * starter_avg + depth_bonus - os_squeeze_pen, 20.0, 96.0), 1)
        unit_strength[u] = strength
        # Baseline of weakest starter in this unit (to compute starting-XI upgrade potential)
        xi_baseline[u] = round(min(top_scores), 1)

        # Need score (0..100): high when starter quality < benchmark OR depth < target
        qual_gap = max(0.0, q_bench - starter_avg) * 2.1
        depth_gap = max(0.0, (min_cnt - cnt) / min_cnt) * 42.0
        need_val = clamp(18.0 + qual_gap + depth_gap + os_squeeze_pen * 1.4, 8.0, 96.0)
        need_scores[u] = round(need_val, 1)

    # Apply cricket-specific venue & roster realities
    prof = TEAM_STRATEGY_PROFILE[tc]
    need_scores["spin"] = round(clamp(need_scores["spin"] * prof["spin_bias"], 8.0, 96.0), 1)
    need_scores["pace"] = round(clamp(need_scores["pace"] * prof["pace_bias"], 8.0, 96.0), 1)
    need_scores["death_pace"] = round(clamp(need_scores["death_pace"] * prof["pace_bias"], 8.0, 96.0), 1)

    # Explicit squad-specific tactical corrections based on active roster composition
    if tc == "CSK":
        # CSK released Pathirana (played KKR 2026) / Henry / Short / Spencer / Foulkes; strong spin (Noor/Rahul Chahar/Akeal), needs frontline death & powerplay pace + explosive finisher
        need_scores["death_pace"] = max(need_scores["death_pace"], 86.0)
        need_scores["pace"] = max(need_scores["pace"], 80.0)
        need_scores["finisher"] = max(need_scores["finisher"], 74.0)
        need_scores["wicketkeeper"] = min(need_scores["wicketkeeper"], 22.0)  # Sanju Samson + Kartik Sharma + Urvil Patel
    elif tc == "DC":
        # DC lost Starc, Nissanka, Porel, Rana, Chameera; has KL Rahul + Pant + Axar + Miller + Stubbs; needs frontline overseas/Indian pace spearhead + top-order opener + frontline spinner
        need_scores["pace"] = max(need_scores["pace"], 88.0)
        need_scores["death_pace"] = max(need_scores["death_pace"], 84.0)
        need_scores["opener"] = max(need_scores["opener"], 76.0)
        need_scores["spin"] = max(need_scores["spin"], 72.0)
        need_scores["wicketkeeper"] = min(need_scores["wicketkeeper"], 18.0)  # KL + Pant
    elif tc == "GT":
        # GT has 22 retained (Buttler, Gill, Sudharsan, Rashid, Rabada, Siraj, Prasidh, Harshal, Holder, Phillips, Tewatia, Sundar) & only ₹8.75 Cr for 3 slots
        need_scores["finisher"] = max(need_scores["finisher"], 64.0)
        need_scores["middle_order"] = max(need_scores["middle_order"], 62.0)
        need_scores["wicketkeeper"] = min(need_scores["wicketkeeper"], 15.0)
    elif tc == "KKR":
        # KKR has ₹41.65 Cr, 8 slots, 3 OS; released Pathirana, Mustafizur, Akash Deep, Rahane, Ravindra; needs marquee death pacer + frontline pace + Indian middle-order/spinner depth
        need_scores["death_pace"] = max(need_scores["death_pace"], 92.0)
        need_scores["pace"] = max(need_scores["pace"], 86.0)
        need_scores["middle_order"] = max(need_scores["middle_order"], 74.0)
        need_scores["wicketkeeper"] = min(need_scores["wicketkeeper"], 30.0)  # Finn Allen + Tim Seifert
    elif tc == "LSG":
        # LSG has ₹50.85 Cr, 8 slots, 4 OS; lost Marsh (retired), Avesh, Nortje, Hasaranga; needs marquee overseas all-rounder/finisher + frontline pace + death bowler + opener
        need_scores["pace"] = max(need_scores["pace"], 90.0)
        need_scores["death_pace"] = max(need_scores["death_pace"], 88.0)
        need_scores["opener"] = max(need_scores["opener"], 84.0)
        need_scores["pace_ar"] = max(need_scores["pace_ar"], 82.0)
        need_scores["finisher"] = max(need_scores["finisher"], 78.0)
        need_scores["wicketkeeper"] = min(need_scores["wicketkeeper"], 18.0)  # Pooran + Inglis + Mukul
    elif tc == "MI":
        # MI has Bumrah + Arshdeep + Rohit + SKY + Tilak + QDK + Rickelton + Santner + Will Jacks + Rutherford; released Boult, Chahar, Ghazanfar; needs frontline spinner + 3rd pacer + Indian finisher/AR depth
        need_scores["spin"] = max(need_scores["spin"], 86.0)
        need_scores["pace"] = max(need_scores["pace"], 78.0)
        need_scores["pace_ar"] = max(need_scores["pace_ar"], 72.0)
        need_scores["finisher"] = max(need_scores["finisher"], 70.0)
        need_scores["wicketkeeper"] = min(need_scores["wicketkeeper"], 18.0)  # QDK + Rickelton
    elif tc == "PBKS":
        # PBKS lost Marco Jansen (retired) & Lockie Ferguson & Nehal Wadhera; has Hardik, Shreyas, Chahal, Stoinis, Prabhsimran, Priyansh, Shashank; needs frontline overseas/Indian fast bowler + death bowler + middle-order batter
        need_scores["pace"] = max(need_scores["pace"], 88.0)
        need_scores["death_pace"] = max(need_scores["death_pace"], 86.0)
        need_scores["middle_order"] = max(need_scores["middle_order"], 74.0)
        need_scores["pace_ar"] = max(need_scores["pace_ar"], 72.0)
        need_scores["wicketkeeper"] = min(need_scores["wicketkeeper"], 28.0)  # Prabhsimran + Vishnu Vinod
    elif tc == "RR":
        # RR released Shimron Hetmyer (₹11 Cr) & Tushar Deshpande (₹6.5 Cr); has Jaiswal, Sooryavanshi, Parag, Jurel, Jadeja, Bishnoi, Archer, Shami, Sandeep, Burger; desperately needs middle-order/finisher power + spin/pace AR
        need_scores["finisher"] = max(need_scores["finisher"], 92.0)
        need_scores["middle_order"] = max(need_scores["middle_order"], 86.0)
        need_scores["pace_ar"] = max(need_scores["pace_ar"], 76.0)
        need_scores["wicketkeeper"] = min(need_scores["wicketkeeper"], 20.0)  # Jurel + Pretorius + Ferreira
    elif tc == "RCB":
        # RCB has Kohli, Salt, Patidar, Venkatesh Iyer, Jitesh, Tim David, Krunal, Shepherd, Hazlewood, Bhuvi, Dayal, Thushara, Rasikh, Suyash; ₹14.15 Cr, 5 slots, 1 OS; needs frontline wrist/finger spinner + Indian middle-order/backup pace
        need_scores["spin"] = max(need_scores["spin"], 82.0)
        need_scores["spin_ar"] = max(need_scores["spin_ar"], 74.0)
        need_scores["middle_order"] = max(need_scores["middle_order"], 66.0)
        need_scores["wicketkeeper"] = min(need_scores["wicketkeeper"], 16.0)  # Salt + Jitesh + Cox
    elif tc == "SRH":
        # SRH has ₹40.15 Cr, 7 slots, 3 OS; lost Travis Head (opted out) & Unadkat & Coetzee & Madushanka; has Abhishek, Kishan, Klaasen, NKR, Cummins, Ellis, Natarajan, Khaleel; needs explosive top-order/finisher + frontline quality spinner + all-rounder
        need_scores["spin"] = max(need_scores["spin"], 90.0)
        need_scores["spin_ar"] = max(need_scores["spin_ar"], 84.0)
        need_scores["finisher"] = max(need_scores["finisher"], 82.0)
        need_scores["opener"] = max(need_scores["opener"], 78.0)
        need_scores["wicketkeeper"] = min(need_scores["wicketkeeper"], 16.0)  # Klaasen + Kishan + Salil

    ranked_strengths = sorted(unit_strength.items(), key=lambda x: x[1], reverse=True)
    ranked_needs = sorted(need_scores.items(), key=lambda x: x[1], reverse=True)
    essential_needs = [ROLE_LABEL_HUMAN[k] for k, v in ranked_needs if v >= 74.0][:4]
    optional_needs = [ROLE_LABEL_HUMAN[k] for k, v in ranked_needs if 56.0 <= v < 74.0][:3]
    strongest = [ROLE_LABEL_HUMAN[k] for k, _ in ranked_strengths[:3]]
    weakest = [ROLE_LABEL_HUMAN[k] for k, _ in ranked_needs[:3]]

    return {
        "team_code": tc,
        "team_name": purse_row["team_name"],
        "remaining_purse_crore": float(purse_row["working_baseline_purse_crore"]),
        "available_slots": int(purse_row["available_slots"]),
        "available_overseas_slots": int(purse_row["available_overseas_slots"]),
        "active_retained_count": int(purse_row["active_retained_count"]),
        "active_overseas_count": int(purse_row["active_overseas_count"]),
        "lhb_core_count": lhb_batters,
        "rhb_core_count": rhb_batters,
        "opening_count": len(units["opener"]),
        "middle_order_count": len(units["middle_order"]),
        "finisher_count": len(units["finisher"]),
        "wk_count": len(units["wicketkeeper"]),
        "pace_count": len(units["pace"]),
        "death_pace_count": len(units["death_pace"]),
        "spin_count": len(units["spin"]),
        "pace_ar_count": len(units["pace_ar"]),
        "spin_ar_count": len(units["spin_ar"]),
        "need_opener": need_scores["opener"],
        "need_middle_order": need_scores["middle_order"],
        "need_finisher": need_scores["finisher"],
        "need_wicketkeeper": need_scores["wicketkeeper"],
        "need_pace": need_scores["pace"],
        "need_death_pace": need_scores["death_pace"],
        "need_spin": need_scores["spin"],
        "need_pace_ar": need_scores["pace_ar"],
        "need_spin_ar": need_scores["spin_ar"],
        "strongest_areas": " | ".join(strongest),
        "weakest_areas": " | ".join(weakest),
        "essential_requirements": " | ".join(essential_needs) if essential_needs else "Surgical squad depth only",
        "optional_requirements": " | ".join(optional_needs) if optional_needs else "Opportunistic domestic backups",
        "strategy_summary": prof["style"],
        "home_venue": prof["home_venue"],
        "_xi_baseline": xi_baseline,
        "_need_scores": need_scores,
        "_unit_strength": unit_strength,
    }


def main() -> None:
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)

    master = {r["player_id"]: r for r in read_csv(MASTER_DIR / "player_master.csv")}
    elig = {r["player_id"]: r for r in read_csv(MASTER_DIR / "player_eligibility.csv")}
    purses = read_csv(MASTER_DIR / "team_purses.csv")
    rosters = read_csv(MASTER_DIR / "team_rosters.csv")
    ratings = {r["player_id"]: r for r in read_csv(MODELS_DIR / "player_ratings.csv")}
    valuations = {r["player_id"]: r for r in read_csv(MODELS_DIR / "player_valuations.csv")}
    perf = {r["player_id"]: r for r in read_csv(PROC_DIR / "player_performance.csv")}

    # 1. Analyze all 10 franchises independently
    team_reqs_full: dict[str, dict[str, Any]] = {}
    team_req_csv_rows: list[dict[str, Any]] = []
    for pr in purses:
        tc = pr["team_code"]
        act = [r for r in rosters if r["team_code"] == tc and r["is_active_squad"] == "True"]
        res = analyze_team_squad(tc, pr, act, master, ratings)
        team_reqs_full[tc] = res
        team_req_csv_rows.append({k: v for k, v in res.items() if not k.startswith("_")})

    write_csv(MODELS_DIR / "team_requirements.csv", list(team_req_csv_rows[0].keys()), team_req_csv_rows)

    # 2. Build Franchise Relationship Model (for all released players in auction pool)
    rel_rows: list[dict[str, Any]] = []
    rel_lookup: dict[tuple[str, str], dict[str, Any]] = {}
    for r in rosters:
        if r["roster_event_type"] != "RELEASED" or r["in_2027_auction_list"] != "True":
            continue
        pid = r["player_id"]
        tc = r["team_code"]
        m = master[pid]
        el = elig[pid]
        rt = ratings[pid]
        vl = valuations[pid]
        tr = team_reqs_full[tc]

        prior_sal = fnum(r["contract_salary_crore"], 0.30)
        base_cr = fnum(m["base_price_crore"], 0.30)
        est_cr = fnum(vl.get("estimated_auction_value_crore"), base_cr)
        qual = fnum(rt["overall_quality_score"], 45.0)
        rec_form = fnum(rt["recent_form_rating"], 48.0)
        ipl_2026_apps = int(fnum(m.get("ipl_2026_appearances"), 0))
        bucket = ROLE_BUCKET_MAP.get(m["primary_role"], "middle_order")
        team_need = tr["_need_scores"].get(bucket, 50.0)

        # Evaluate genuine buyback justification (never assume automatic buyback!)
        discount_ratio = max(0.0, (prior_sal - est_cr) / prior_sal) if prior_sal > 0 else 0.0
        cost_reset_case = prior_sal >= 4.0 and est_cr < prior_sal * 0.88 and team_need >= 70.0 and qual >= 60.0
        high_usage_case = ipl_2026_apps >= 6 and team_need >= 68.0 and qual >= 62.0 and el["eligibility_status"] == "ELIGIBLE"
        cheap_depth_case = prior_sal <= 1.0 and team_need >= 65.0 and rec_form >= 60.0 and el["eligibility_status"] == "ELIGIBLE"

        if el["eligibility_status"] != "ELIGIBLE":
            buyback_score = 12.0 if el["eligibility_status"] == "PARTIALLY_AVAILABLE" else 0.0
            buyback_verdict = "UNLIKELY_AVAILABILITY_RISK"
            rationale = f"Released by {tc} (₹{prior_sal:.2f} Cr); {el['eligibility_status'].lower().replace('_', ' ')} severely limits buyback appeal."
        elif cost_reset_case:
            buyback_score = round(clamp(58.0 + discount_ratio * 35.0 + (team_need - 65.0) * 0.6, 55.0, 92.0), 1)
            buyback_verdict = "STRONG_PRICE_RESET_BUYBACK"
            rationale = (
                f"{tc} released at ₹{prior_sal:.2f} Cr vs projected ₹{est_cr:.2f} Cr market value while still holding "
                f"high {ROLE_LABEL_HUMAN[bucket].lower()} need ({team_need:.0f}/100) — textbook IPL price-reset buyback candidate."
            )
        elif high_usage_case:
            buyback_score = round(clamp(54.0 + (qual - 55.0) * 0.8 + (team_need - 60.0) * 0.5, 50.0, 86.0), 1)
            buyback_verdict = "VIABLE_TACTICAL_BUYBACK"
            rationale = (
                f"Played {ipl_2026_apps} matches for {tc} in 2026; tactical need ({team_need:.0f}/100) and system familiarity "
                f"support a disciplined buyback bid up to ₹{est_cr:.2f} Cr."
            )
        elif cheap_depth_case:
            buyback_score = 46.0
            buyback_verdict = "OPTIONAL_DEPTH_BUYBACK"
            rationale = f"Familiar low-cost backup for {tc} at ₹{base_cr:.2f} Cr base if core targets are secured first."
        else:
            buyback_score = round(clamp(22.0 + (team_need - 50.0) * 0.35, 10.0, 44.0), 1)
            buyback_verdict = "NO_BUYBACK_JUSTIFICATION"
            rationale = (
                f"Released by {tc} (₹{prior_sal:.2f} Cr, {ipl_2026_apps} apps in 2026); franchise appears ready to move on "
                f"given squad priorities and external alternatives."
            )

        rec_obj = {
            "player_id": pid,
            "player_name": m["player_name"],
            "former_team_code": tc,
            "eligibility_status": el["eligibility_status"],
            "primary_role": m["primary_role"],
            "prior_salary_crore": prior_sal,
            "base_price_crore": base_cr,
            "estimated_value_crore": est_cr if vl.get("estimated_auction_value_crore") != "" else "",
            "ipl_2026_apps": ipl_2026_apps,
            "former_team_role_need": team_need,
            "buyback_score": buyback_score,
            "buyback_verdict": buyback_verdict,
            "buyback_rationale": rationale,
        }
        rel_rows.append(rec_obj)
        rel_lookup[(tc, pid)] = rec_obj

    write_csv(MODELS_DIR / "franchise_relationships.csv", list(rel_rows[0].keys()), rel_rows)

    # 3. Team x Prediction-Eligible Player Compatibility Matrix (10 x 264 = 2,640 pairs)
    eligible_pids = [
        pid for pid, el in sorted(elig.items())
        if el["in_official_auction_list"] == "True" and el["prediction_eligible"] == "True"
    ]
    compat_rows: list[dict[str, Any]] = []
    for pid in eligible_pids:
        m = master[pid]
        el = elig[pid]
        rt = ratings[pid]
        vl = valuations[pid]
        qual = fnum(rt["overall_quality_score"], 42.0)
        est_cr = fnum(vl["estimated_auction_value_crore"], fnum(m["base_price_crore"], 0.30))
        base_cr = fnum(m["base_price_crore"], 0.30)
        is_os = m["is_overseas"] == "True"
        role = m["primary_role"]
        bucket = ROLE_BUCKET_MAP.get(role, "middle_order")
        sec_bucket = ROLE_BUCKET_MAP.get(m["secondary_role"], "")
        avail_factor = 0.58 if el["eligibility_status"] == "PARTIALLY_AVAILABLE" else 1.0

        for tc, tr in sorted(team_reqs_full.items()):
            purse = tr["remaining_purse_crore"]
            slots = tr["available_slots"]
            os_slots = tr["available_overseas_slots"]
            prof = TEAM_STRATEGY_PROFILE[tc]

            # Hard budget / overseas feasibility check
            if is_os and os_slots <= 0:
                continue
            # Ensure team can afford at least base_cr while keeping 0.30 Cr reserve if needed
            max_single_bid = max(0.30, purse - max(0, min(slots, 3) - 1) * 0.30)
            if base_cr > max_single_bid:
                budget_eff = 0.0
            else:
                # Optimal spend ratio: marquee teams with ₹35-50 Cr can happily pay ₹8-15 Cr; GT (₹8.75 Cr) prefers ₹0.30-4.5 Cr
                purse_share = est_cr / max(purse, 0.5)
                if est_cr > max_single_bid * 1.15:
                    budget_eff = round(clamp(22.0 - (est_cr - max_single_bid) * 4.5, 4.0, 22.0), 1)
                elif purse_share <= 0.32:
                    budget_eff = round(clamp(88.0 - purse_share * 45.0, 62.0, 92.0), 1)
                elif purse_share <= 0.52:
                    budget_eff = round(clamp(74.0 - (purse_share - 0.32) * 110.0, 42.0, 74.0), 1)
                else:
                    budget_eff = round(clamp(42.0 - (purse_share - 0.52) * 80.0, 12.0, 42.0), 1)

            # Primary + secondary tactical need
            prim_need = tr["_need_scores"].get(bucket, 45.0)
            sec_need = tr["_need_scores"].get(sec_bucket, 0.0) if sec_bucket else 0.0
            tactical_need = round(clamp(0.82 * prim_need + 0.18 * max(prim_need, sec_need), 10.0, 98.0), 1)

            # Starting-XI improvement calculation
            xi_base = tr["_xi_baseline"].get(bucket, 60.0)
            upgrade_delta = round(qual - xi_base, 1)
            improves_xi = upgrade_delta >= 2.5 and qual >= 60.0 and (not is_os or qual >= 66.0)
            xi_upgrade_score = round(clamp(50.0 + upgrade_delta * 2.8, 15.0, 98.0), 1)

            # Squad balance score (left-right batting balance + overseas slot opportunity cost + venue synergy)
            balance = 60.0
            if m["batting_hand"] == "LHB" and role in {"Opener", "Top-Order Batter", "Middle-Order Batter", "Finisher", "Wicketkeeper-Batter"}:
                if tr["lhb_core_count"] <= 3:
                    balance += 14.0  # LHB scarcity bonus
            if is_os:
                # Overseas players must justify taking one of 4 XI overseas slots & limited squad OS slots
                if os_slots == 1:
                    balance += 12.0 if qual >= 70.0 else -18.0
                elif qual < 58.0:
                    balance -= 14.0
                else:
                    balance += 4.0
            else:
                # Indian proven players give huge XI flexibility
                if qual >= 60.0:
                    balance += 12.0
            if bucket == "spin":
                balance *= prof["spin_bias"]
            elif bucket in {"pace", "death_pace"}:
                balance *= prof["pace_bias"]
            balance_score = round(clamp(balance, 18.0, 96.0), 1)

            # Franchise relationship / buyback score
            rel_rec = rel_lookup.get((tc, pid))
            rel_score = rel_rec["buyback_score"] if rel_rec else 35.0
            is_buyback = rel_rec is not None and rel_rec["buyback_verdict"] in {"STRONG_PRICE_RESET_BUYBACK", "VIABLE_TACTICAL_BUYBACK"}

            # Composite Compatibility Index (0..100 — NOT a probability!)
            raw_compat = (
                0.26 * qual
                + 0.28 * tactical_need
                + 0.17 * xi_upgrade_score
                + 0.13 * balance_score
                + 0.11 * budget_eff
                + 0.05 * rel_score
            ) * avail_factor
            # Slight aggression scaling for marquee players & high-purse teams
            if est_cr >= 5.0 and purse >= 28.0:
                raw_compat *= (0.96 + 0.06 * prof["aggression"])
            compat_idx = round(clamp(raw_compat, 5.0, 97.5), 1)

            # Plain-language fit explanation
            reasons = []
            if tactical_need >= 78:
                reasons.append(f"addresses {tc}'s priority {ROLE_LABEL_HUMAN[bucket].lower()} gap")
            elif tactical_need >= 62:
                reasons.append(f"strengthens {tc}'s {ROLE_LABEL_HUMAN[bucket].lower()} pool")
            else:
                reasons.append(f"provides {ROLE_LABEL_HUMAN[bucket].lower()} squad backup")
            if improves_xi:
                reasons.append(f"projects as an immediate Starting XI upgrade (+{upgrade_delta:.1f} vs current baseline)")
            if is_buyback:
                reasons.append(f"viable price-reset buyback after ₹{rel_rec['prior_salary_crore']:.2f} Cr release")
            if el["eligibility_status"] == "PARTIALLY_AVAILABLE":
                reasons.append("availability discounted due to post-2 May 2027 PSL overlap")
            if budget_eff < 35:
                reasons.append(f"budget-stretched relative to {tc}'s ₹{purse:.2f} Cr purse")

            compat_rows.append({
                "team_code": tc,
                "player_id": pid,
                "player_name": m["player_name"],
                "primary_role": role,
                "is_overseas": m["is_overseas"],
                "eligibility_status": el["eligibility_status"],
                "overall_quality_score": qual,
                "estimated_value_crore": est_cr,
                "tactical_need_score": tactical_need,
                "xi_upgrade_score": xi_upgrade_score,
                "improves_starting_xi": improves_xi,
                "squad_balance_score": balance_score,
                "budget_efficiency_score": budget_eff,
                "relationship_score": rel_score,
                "is_justified_buyback": is_buyback,
                "availability_factor": avail_factor,
                "compatibility_index": compat_idx,
                "fit_explanation": "; ".join(reasons).capitalize() + ".",
            })

    write_csv(MODELS_DIR / "team_player_compatibility.csv", list(compat_rows[0].keys()), compat_rows)

    # 4. Write reports/franchise_strategy_report.md
    sections = []
    for tc in sorted(team_reqs_full.keys()):
        tr = team_reqs_full[tc]
        top_targets = sorted(
            [c for c in compat_rows if c["team_code"] == tc and c["budget_efficiency_score"] >= 35],
            key=lambda x: x["compatibility_index"],
            reverse=True,
        )[:6]
        t_list = "\n".join(
            f"  - **{c['player_name']}** ({c['primary_role']}, {'OS' if c['is_overseas']=='True' else 'IND'}, Est. ₹{c['estimated_value_crore']:.2f} Cr, Fit Index {c['compatibility_index']}/100): {c['fit_explanation']}"
            for c in top_targets
        )
        sections.append(
            f"""### {tc} — {tr['team_name']}
- **Purse & Slots (15 Dec 2026):** ₹{tr['remaining_purse_crore']:.2f} Cr | {tr['available_slots']} open slots ({tr['available_overseas_slots']} overseas) | {tr['active_retained_count']} active retained
- **Home Conditions:** {tr['home_venue']}
- **Strongest Areas:** {tr['strongest_areas']}
- **Weakest Areas:** {tr['weakest_areas']}
- **Essential Requirements:** {tr['essential_requirements']}
- **Optional Depth:** {tr['optional_requirements']}
- **Strategic Lens:** {tr['strategy_summary']}
- **Top Compatible Candidates (Pre-Simulation Fit Index):**
{t_list}
"""
        )

    (REPORTS_DIR / "franchise_strategy_report.md").write_text(
        "# Franchise Intelligence & Strategy Report — All 10 IPL Teams\n\n"
        "**Cutoff:** 15 December 2026 | **Total Purse:** ₹306.00 Cr | **Open Slots:** 68 (27 Overseas)\n\n"
        "> Compatibility indices (0–100) measure tactical fit, XI upgrade value, balance, and budget feasibility. They are model fit scores, not win probabilities.\n\n"
        + "\n".join(sections),
        encoding="utf-8",
    )

    print(
        json.dumps(
            {
                "stage": "Stage 5A Franchise Intelligence",
                "franchises_analyzed": len(team_req_csv_rows),
                "released_relationships_evaluated": len(rel_rows),
                "justified_buybacks": sum(1 for r in rel_rows if r["buyback_verdict"] in {"STRONG_PRICE_RESET_BUYBACK", "VIABLE_TACTICAL_BUYBACK"}),
                "compatibility_pairs": len(compat_rows),
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
