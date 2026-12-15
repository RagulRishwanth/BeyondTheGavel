"""Stage 5B & Stage 6: Multi-Franchise IPL 2027 Auction Prediction Engine, PuLP Constrained Optimizer & Playing XI Builder.

Simulates set-by-set ascending multi-franchise English auction dynamics across three
calibrated scenarios (CONSERVATIVE, BALANCED, AGGRESSIVE), cross-checks allocation
efficiency with a PuLP MILP constrained optimizer, enforces all hard eligibility and
financial constraints, and constructs realistic cricketing Playing XIs (Best XI +
Alternative XI + Impact Player candidates + Bowling Phase plans) for all 10 teams.

Outputs:
  - data/predictions/conservative.csv
  - data/predictions/balanced.csv
  - data/predictions/aggressive.csv
  - data/predictions/bidding_battles.csv
  - data/predictions/unsold_watch.csv
  - data/predictions/predicted_playing_xis.json
  - reports/auction_simulation_report.md
"""
from __future__ import annotations

import csv
import json
import math
from collections import defaultdict
from pathlib import Path
from typing import Any

import numpy as np
from scipy.optimize import Bounds, LinearConstraint, milp

ROOT = Path(__file__).resolve().parents[1]
MASTER_DIR = ROOT / "data" / "master"
MODELS_DIR = ROOT / "data" / "models"
PROC_DIR = ROOT / "data" / "processed"
PRED_DIR = ROOT / "data" / "predictions"
REPORTS_DIR = ROOT / "reports"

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

ROLE_HUMAN = {
    "opener": "top-order batting",
    "middle_order": "middle-order stability",
    "finisher": "finishing firepower",
    "wicketkeeper": "specialist wicketkeeping",
    "pace": "frontline pace",
    "death_pace": "death-over pace",
    "spin": "frontline spin",
    "pace_ar": "pace all-round balance",
    "spin_ar": "spin all-round balance",
}

SCENARIO_CONFIGS = {
    "conservative": {
        "wtp_scale": 0.83,
        "marquee_premium": 0.90,
        "min_compat_to_bid": 57.5,
        "max_purse_share_single": 0.34,
        "target_fill_ratio": 0.72,
        "description": "Budget-conscious, value-driven bidding with strict caps on single-player purse share and higher unsold discipline.",
    },
    "balanced": {
        "wtp_scale": 1.00,
        "marquee_premium": 1.12,
        "min_compat_to_bid": 54.0,
        "max_purse_share_single": 0.42,
        "target_fill_ratio": 0.84,
        "description": "Realistic tactical requirements, competitive marquee bidding wars, and disciplined squad construction.",
    },
    "aggressive": {
        "wtp_scale": 1.18,
        "marquee_premium": 1.32,
        "min_compat_to_bid": 52.0,
        "max_purse_share_single": 0.50,
        "target_fill_ratio": 0.90,
        "description": "High-conviction premium bidding for scarce marquee death bowlers, finishers, and all-rounders.",
    },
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


def snap_bid(x: float, base_cr: float) -> float:
    x = max(base_cr, x)
    if x < 1.0:
        return round(round(x * 20) / 20, 2)
    if x < 2.0:
        return round(round(x * 10) / 10, 2)
    if x < 5.0:
        return round(round(x * 5) / 5, 2)
    return round(round(x * 4) / 4, 2)


def bid_increment(price: float) -> float:
    if price < 1.0:
        return 0.05
    if price < 2.0:
        return 0.10
    if price < 5.0:
        return 0.20
    return 0.25


def run_dynamic_auction(
    scenario_name: str,
    cfg: dict[str, Any],
    auction_players: list[dict[str, str]],
    elig: dict[str, dict[str, str]],
    ratings: dict[str, dict[str, str]],
    valuations: dict[str, dict[str, str]],
    team_reqs: dict[str, dict[str, str]],
    compat_map: dict[tuple[str, str], dict[str, str]],
    rel_map: dict[tuple[str, str], dict[str, str]],
) -> tuple[list[dict[str, Any]], dict[str, dict[str, Any]]]:
    """Run set-by-set ascending multi-team auction simulation."""
    # Live mutable team states
    state: dict[str, dict[str, Any]] = {}
    for tc, tr in team_reqs.items():
        init_slots = int(tr["available_slots"])
        # Target buys (allow vacant slots! Do not force 25/25 if value isn't there)
        min_desired = max(2, min(init_slots, int(round(init_slots * cfg["target_fill_ratio"]))))
        state[tc] = {
            "team_code": tc,
            "purse_initial": float(tr["remaining_purse_crore"]),
            "purse_left": float(tr["remaining_purse_crore"]),
            "slots_initial": init_slots,
            "slots_left": init_slots,
            "os_slots_initial": int(tr["available_overseas_slots"]),
            "os_slots_left": int(tr["available_overseas_slots"]),
            "target_buys": min_desired,
            "buys": [],
            "live_needs": {
                "opener": float(tr["need_opener"]),
                "middle_order": float(tr["need_middle_order"]),
                "finisher": float(tr["need_finisher"]),
                "wicketkeeper": float(tr["need_wicketkeeper"]),
                "pace": float(tr["need_pace"]),
                "death_pace": float(tr["need_death_pace"]),
                "spin": float(tr["need_spin"]),
                "pace_ar": float(tr["need_pace_ar"]),
                "spin_ar": float(tr["need_spin_ar"]),
            },
        }

    # Sort eligible players strictly in official BCCI auction order (Set 1 -> Set 39, serial order)
    # Within the same set, process higher-rated players slightly earlier or preserve exact official serial order
    ordered_pool = sorted(
        [
            p for p in auction_players
            if elig[p["player_id"]]["prediction_eligible"] == "True"
        ],
        key=lambda r: (int(r["auction_set_number"]), int(r["auction_list_serial"])),
    )

    predictions: list[dict[str, Any]] = []
    # Keep track of how many marquee buys have cleared so late sets get sensible value hunting
    for p in ordered_pool:
        pid = p["player_id"]
        name = p["player_name"]
        el = elig[pid]
        rt = ratings[pid]
        vl = valuations[pid]
        base_cr = fnum(p["base_price_crore"], 0.30)
        est_market = fnum(vl["estimated_auction_value_crore"], base_cr)
        qual = fnum(rt["overall_quality_score"], 42.0)
        is_os = p["is_overseas"] == "True"
        role = p["primary_role"]
        bucket = ROLE_BUCKET_MAP.get(role, "middle_order")
        sec_bucket = ROLE_BUCKET_MAP.get(p["secondary_role"], "")
        is_partial = el["eligibility_status"] == "PARTIALLY_AVAILABLE"
        set_num = int(p["auction_set_number"])

        # Compute each franchise's live Maximum Willingness-to-Pay (WTP)
        team_bids: list[tuple[float, str, float, dict[str, str]]] = []  # (wtp, tc, live_fit, compat_row)
        for tc, st in state.items():
            if st["slots_left"] <= 0:
                continue
            if is_os and st["os_slots_left"] <= 0:
                continue
            # Do not keep buying low-grade depth once target_buys met unless true bargain
            if len(st["buys"]) >= st["target_buys"] and qual < 64.0:
                continue
            # Reserve ₹0.30 Cr for at least 1-2 remaining desired buys
            remaining_needed_after = max(0, st["target_buys"] - len(st["buys"]) - 1)
            max_affordable = st["purse_left"] - remaining_needed_after * 0.30
            if max_affordable < base_cr:
                continue

            c_row = compat_map.get((tc, pid))
            if not c_row:
                continue
            base_compat = fnum(c_row["compatibility_index"], 40.0)
            # Dynamically adjust compatibility using live updated need for this role!
            orig_need = float(team_reqs[tc][f"need_{bucket}"])
            live_need = st["live_needs"][bucket]
            need_delta = live_need - orig_need
            live_compat = max(5.0, min(98.0, base_compat + need_delta * 0.42))

            # Skip if live fit doesn't clear bidding threshold (prevents forcing destinations!)
            # Higher quality threshold for overseas & high-base-price players
            compat_gate = cfg["min_compat_to_bid"]
            if base_cr >= 1.50:
                compat_gate += 4.5
            elif base_cr >= 0.75:
                compat_gate += 2.0
            if is_os and qual < 58.0:
                compat_gate += 8.0
            if is_partial:
                compat_gate += 6.0
            # Late uncapped sets (sets 15+) only attract teams still needing depth & with strong fit
            if set_num >= 16 and qual < 50.0:
                compat_gate += 5.5

            if live_compat < compat_gate:
                continue

            # Compute franchise WTP anchored to market fair value, live role urgency, and purse strength
            need_mult = 0.72 + (live_need / 100.0) * 0.62
            fit_mult = 0.76 + ((live_compat - 45.0) / 55.0) * 0.56
            purse_power = 0.82 + min(st["purse_left"] / 42.0, 1.15) * 0.36
            marquee_mult = cfg["marquee_premium"] if (est_market >= 5.5 and set_num <= 6) else 1.0
            buyback_rec = rel_map.get((tc, pid))
            buyback_mult = 1.07 if (buyback_rec and buyback_rec["buyback_verdict"] in {"STRONG_PRICE_RESET_BUYBACK", "VIABLE_TACTICAL_BUYBACK"}) else 1.0
            avail_mult = 0.56 if is_partial else 1.0

            raw_wtp = est_market * need_mult * fit_mult * purse_power * cfg["wtp_scale"] * marquee_mult * buyback_mult * avail_mult
            # Hard single-player purse discipline cap (prevents irrational 75% all-in bids)
            single_cap = max(base_cr, st["purse_initial"] * cfg["max_purse_share_single"])
            if est_market >= 8.0 and st["purse_left"] >= 28.0:
                single_cap = max(single_cap, min(st["purse_left"] - 2.0, st["purse_initial"] * (cfg["max_purse_share_single"] + 0.06)))
            wtp = min(max_affordable, single_cap, raw_wtp)

            # High-base-price unsold discipline: if raw_wtp < base_cr * 0.94, franchise passes!
            if raw_wtp < base_cr * 0.94:
                continue
            if wtp >= base_cr:
                team_bids.append((round(wtp, 2), tc, round(live_compat, 1), c_row))

        team_bids.sort(key=lambda x: (x[0], x[2]), reverse=True)

        # Resolve ascending English auction outcome
        if not team_bids:
            # UNSOLD!
            best_fit_any = sorted(
                [(fnum(compat_map[(tc, pid)]["compatibility_index"], 0.0), tc) for tc in state if (tc, pid) in compat_map],
                reverse=True,
            )
            alt_teams = [tc for _, tc in best_fit_any[:2]]
            if is_partial:
                reason = f"High scheduling risk: partial availability only after PSL concludes on 2 May 2027 depressed bids below ₹{base_cr:.2f} Cr reserve."
            elif base_cr >= 1.50 and qual < 66.0:
                reason = f"Reserve price (₹{base_cr:.2f} Cr) exceeded franchise willingness-to-pay given stronger or better-value alternatives in {ROLE_HUMAN[bucket]}."
            elif is_os:
                reason = f"Limited overseas slots (27 across 10 teams) prioritized higher-impact starters over ₹{base_cr:.2f} Cr base profile."
            else:
                reason = f"Franchises prioritized higher-rated IPL/SMAT proven candidates for open squad slots; remains a candidate for accelerated recall."

            rel_any = next((v for (t, p2), v in rel_map.items() if p2 == pid), None)
            predictions.append({
                "scenario": scenario_name,
                "player_id": pid,
                "player_name": name,
                "country": p["country"],
                "is_overseas": p["is_overseas"],
                "primary_role": role,
                "auction_set_code": p["auction_set_code"],
                "eligibility_status": el["eligibility_status"],
                "base_price_crore": base_cr,
                "overall_quality_score": qual,
                "predicted_status": "UNSOLD",
                "predicted_destination": "UNSOLD",
                "alternative_destinations": " | ".join(alt_teams),
                "competing_bidders": "",
                "num_bidders": 0,
                "estimated_price_crore": "",
                "price_low_crore": "",
                "price_high_crore": "",
                "fair_value_crore": est_market,
                "value_surplus_crore": "",
                "destination_confidence": "HIGH" if (base_cr >= 1.50 and qual < 58.0) else "MEDIUM",
                "price_confidence": "N/A",
                "winner_fit_index": "",
                "buyback_explanation": rel_any["buyback_rationale"] if rel_any else "",
                "selection_reason": reason,
            })
            continue

        # SOLD! Second-price ascending resolution
        win_wtp, win_tc, win_fit, win_compat_row = team_bids[0]
        bidders = [tc for _, tc, _, _ in team_bids]
        if len(team_bids) == 1:
            hammer = snap_bid(base_cr, base_cr)
            runner_up_wtp = base_cr
        else:
            second_wtp = team_bids[1][0]
            # Real ascending bid stops one increment above runner-up WTP, bounded by winner WTP
            raw_hammer = min(win_wtp, second_wtp + bid_increment(second_wtp))
            # If 3+ bidders enter a marquee war, price tends to climb ~4% closer to winner ceiling
            if len(team_bids) >= 3 and raw_hammer >= 3.0:
                raw_hammer = min(win_wtp, raw_hammer + 0.25 * (win_wtp - raw_hammer))
            hammer = snap_bid(raw_hammer, base_cr)
            runner_up_wtp = second_wtp

        # Ensure final hammer never violates live remaining purse
        st = state[win_tc]
        remaining_needed_after = max(0, st["target_buys"] - len(st["buys"]) - 1)
        hard_max = round(st["purse_left"] - remaining_needed_after * 0.30, 2)
        hammer = min(hammer, snap_bid(hard_max, base_cr))
        hammer = max(base_cr, round(hammer, 2))

        # Update winning franchise live state!
        st["purse_left"] = round(st["purse_left"] - hammer, 2)
        st["slots_left"] -= 1
        if is_os:
            st["os_slots_left"] -= 1
        st["buys"].append({
            "player_id": pid,
            "player_name": name,
            "role": role,
            "bucket": bucket,
            "is_overseas": is_os,
            "price_crore": hammer,
            "quality": qual,
            "eligibility_status": el["eligibility_status"],
        })
        # Dynamically reduce franchise's remaining need for this role (prevents buying 4 identical players!)
        need_reduction = 30.0 if qual >= 66.0 else (22.0 if qual >= 55.0 else 14.0)
        st["live_needs"][bucket] = max(14.0, round(st["live_needs"][bucket] - need_reduction, 1))
        if sec_bucket and sec_bucket in st["live_needs"]:
            st["live_needs"][sec_bucket] = max(16.0, round(st["live_needs"][sec_bucket] - need_reduction * 0.45, 1))

        # Price range & separate confidences (Destination Confidence vs Price Confidence!)
        margin_wtp = (win_wtp - runner_up_wtp) if len(team_bids) >= 2 else (win_wtp - base_cr)
        if len(team_bids) == 1 and win_fit >= 66.0:
            dest_conf = "HIGH"
        elif margin_wtp >= 1.5 and win_fit >= 70.0:
            dest_conf = "HIGH"
        elif len(team_bids) <= 3 and win_fit >= 62.0:
            dest_conf = "MEDIUM"
        else:
            dest_conf = "LOW"  # Heavy multi-team bidding war => high player quality, uncertain destination!

        p_low = snap_bid(max(base_cr, hammer * (0.76 if len(team_bids) >= 2 else 0.95)), base_cr)
        p_high = snap_bid(min(st["purse_initial"] * 0.55, max(hammer + bid_increment(hammer), win_wtp * 1.12)), base_cr)
        price_conf = "HIGH" if len(team_bids) == 1 else ("MEDIUM" if (p_high - p_low) / max(hammer, 0.5) <= 0.65 else "LOW")

        # Buyback explanation if relevant
        rel_win = rel_map.get((win_tc, pid))
        rel_any = rel_win or next((v for (t, p2), v in rel_map.items() if p2 == pid), None)
        if rel_win:
            buyback_exp = f"BUYBACK by {win_tc}: {rel_win['buyback_rationale']} (Prior ₹{fnum(rel_win['prior_salary_crore']):.2f} Cr → Projected ₹{hammer:.2f} Cr)."
        elif rel_any:
            buyback_exp = f"Released by {rel_any['former_team_code']} (₹{fnum(rel_any['prior_salary_crore']):.2f} Cr); moves to {win_tc} instead ({rel_any['buyback_verdict'].lower().replace('_', ' ')})."
        else:
            buyback_exp = ""

        # Plain-language selection reason
        alt_bidders = [tc for tc in bidders[1:4]]
        if len(bidders) >= 3:
            comp_phrase = f"Outbid {', '.join(alt_bidders)} in a {len(bidders)}-franchise bidding contest"
        elif len(bidders) == 2:
            comp_phrase = f"Edged out {alt_bidders[0]} in a head-to-head duel"
        else:
            comp_phrase = f"Secured cleanly at base price with limited direct competition"

        reason = (
            f"{comp_phrase}. {win_compat_row['fit_explanation']}"
        )

        predictions.append({
            "scenario": scenario_name,
            "player_id": pid,
            "player_name": name,
            "country": p["country"],
            "is_overseas": p["is_overseas"],
            "primary_role": role,
            "auction_set_code": p["auction_set_code"],
            "eligibility_status": el["eligibility_status"],
            "base_price_crore": base_cr,
            "overall_quality_score": qual,
            "predicted_status": "SOLD",
            "predicted_destination": win_tc,
            "alternative_destinations": " | ".join(alt_bidders),
            "competing_bidders": " | ".join(bidders),
            "num_bidders": len(bidders),
            "estimated_price_crore": hammer,
            "price_low_crore": p_low,
            "price_high_crore": p_high,
            "fair_value_crore": est_market,
            "value_surplus_crore": round(est_market - hammer, 2),
            "destination_confidence": dest_conf,
            "price_confidence": price_conf,
            "winner_fit_index": win_fit,
            "buyback_explanation": buyback_exp,
            "selection_reason": reason,
        })

    return predictions, state


def run_pulp_milp_benchmark(
    balanced_preds: list[dict[str, Any]],
    team_reqs: dict[str, dict[str, str]],
    compat_map: dict[tuple[str, str], dict[str, str]],
    valuations: dict[str, dict[str, str]],
) -> dict[str, Any]:
    """Global Constrained MILP Squad Optimizer (SciPy HiGHS MILP) benchmark across all 10 teams."""
    teams = sorted(team_reqs.keys())
    elig_pids = [r["player_id"] for r in balanced_preds]
    price_by_pid = {
        r["player_id"]: fnum(r["estimated_price_crore"], fnum(valuations[r["player_id"]]["estimated_auction_value_crore"], 0.30))
        for r in balanced_preds
    }
    os_by_pid = {r["player_id"]: r["is_overseas"] == "True" for r in balanced_preds}

    pairs: list[tuple[str, str]] = []
    c_obj: list[float] = []
    for tc in teams:
        for pid in elig_pids:
            c = compat_map.get((tc, pid))
            if c and fnum(c["compatibility_index"], 0) >= 54.0:
                pairs.append((tc, pid))
                # Minimize negative utility
                c_obj.append(-(fnum(c["compatibility_index"]) - 50.0 - 0.65 * price_by_pid[pid]))

    n = len(pairs)
    idx_by_pid: dict[str, list[int]] = defaultdict(list)
    idx_by_team: dict[str, list[int]] = defaultdict(list)
    for i, (tc, pid) in enumerate(pairs):
        idx_by_pid[pid].append(i)
        idx_by_team[tc].append(i)

    A_rows = []
    ub_list = []
    # Constraint 1: Each player assigned to at most 1 franchise
    for pid, idxs in idx_by_pid.items():
        row = np.zeros(n)
        row[idxs] = 1.0
        A_rows.append(row)
        ub_list.append(1.0)
    # Constraints 2, 3, 4: Team purse, total slots (<= allowing vacant), overseas slots (<= allowing vacant)
    for tc in teams:
        tr = team_reqs[tc]
        idxs = idx_by_team[tc]
        if not idxs:
            continue
        r_purse = np.zeros(n)
        r_slots = np.zeros(n)
        r_os = np.zeros(n)
        for i in idxs:
            pid = pairs[i][1]
            r_purse[i] = price_by_pid[pid]
            r_slots[i] = 1.0
            if os_by_pid[pid]:
                r_os[i] = 1.0
        A_rows.extend([r_purse, r_slots, r_os])
        ub_list.extend([float(tr["remaining_purse_crore"]), float(tr["available_slots"]), float(tr["available_overseas_slots"])])

    res = milp(
        c=np.array(c_obj),
        integrality=np.ones(n),
        bounds=Bounds(np.zeros(n), np.ones(n)),
        constraints=LinearConstraint(np.array(A_rows), -np.inf, np.array(ub_list)),
    )
    assigned = [
        (pairs[i][0], pairs[i][1], price_by_pid[pairs[i][1]])
        for i in range(n)
        if res.success and res.x[i] > 0.5
    ]
    return {
        "solver_status": "Optimal (SciPy HiGHS MILP)" if res.success else f"Failed ({res.message})",
        "milp_total_assigned": len(assigned),
        "milp_total_spend_crore": round(sum(p for _, _, p in assigned), 2),
        "milp_objective_value": round(float(-res.fun), 2) if res.success else 0.0,
        "vacant_slots_left": 68 - len(assigned),
    }


def build_playing_xis(
    team_reqs: dict[str, dict[str, str]],
    rosters: list[dict[str, str]],
    balanced_preds: list[dict[str, Any]],
    master: dict[str, dict[str, str]],
    elig: dict[str, dict[str, str]],
    ratings: dict[str, dict[str, str]],
    perf: dict[str, dict[str, str]],
) -> dict[str, Any]:
    """Stage 6: Construct realistic Best XI + Alternative XI + Impact Player + Bowling Phase plans for all 10 teams."""
    buys_by_team: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for pr in balanced_preds:
        if pr["predicted_status"] == "SOLD":
            buys_by_team[pr["predicted_destination"]].append(pr)

    all_xis: dict[str, Any] = {}

    for tc in sorted(team_reqs.keys()):
        # Combine Active Retained (strictly xi_eligible) + Predicted Balanced Buys (strictly ELIGIBLE full-season for Best XI!)
        squad: list[dict[str, Any]] = []
        for r in rosters:
            if r["team_code"] == tc and r["is_active_squad"] == "True":
                pid = r["player_id"]
                assert elig[pid]["xi_eligible"] == "True", f"Ineligible retained {pid}"
                m = master[pid]
                rt = ratings[pid]
                squad.append({
                    "player_id": pid,
                    "player_name": m["player_name"],
                    "country": m["country"],
                    "is_overseas": m["is_overseas"] == "True",
                    "acquisition_type": "RETAINED",
                    "price_crore": fnum(r["contract_salary_crore"], 0.0),
                    "primary_role": m["primary_role"],
                    "secondary_role": m["secondary_role"],
                    "batting_hand": m["batting_hand"],
                    "bowling_style": m["bowling_style"],
                    "bowling_type": m["bowling_type"],
                    "is_specialist_wk": m["is_specialist_wk"] == "True",
                    "batting_position_range": m["batting_position_range"],
                    "eligibility_status": elig[pid]["eligibility_status"],
                    "overall_quality_score": fnum(rt["overall_quality_score"], 50.0),
                    "batting_rating": fnum(rt["batting_rating"], 40.0),
                    "bowling_rating": fnum(rt["bowling_rating"], 30.0),
                    "suit_opener": fnum(rt["suit_opener"], 35.0),
                    "suit_middle": fnum(rt["suit_middle_order"], 35.0),
                    "suit_finisher": fnum(rt["suit_finisher"], 35.0),
                    "suit_wk": fnum(rt["suit_wicketkeeper"], 0.0),
                    "suit_fast": fnum(rt["suit_fast_bowler"], 0.0),
                    "suit_death": fnum(rt["suit_death_bowler"], 0.0),
                    "suit_spin": fnum(rt["suit_spinner"], 0.0),
                })

        for b in buys_by_team[tc]:
            pid = b["player_id"]
            assert elig[pid]["eligibility_status"] in {"ELIGIBLE", "PARTIALLY_AVAILABLE"}, f"Ineligible buy {pid}"
            m = master[pid]
            rt = ratings[pid]
            squad.append({
                "player_id": pid,
                "player_name": m["player_name"],
                "country": m["country"],
                "is_overseas": m["is_overseas"] == "True",
                "acquisition_type": "PREDICTED_AUCTION_BUY",
                "price_crore": fnum(b["estimated_price_crore"], 0.30),
                "primary_role": m["primary_role"],
                "secondary_role": m["secondary_role"],
                "batting_hand": m["batting_hand"],
                "bowling_style": m["bowling_style"],
                "bowling_type": m["bowling_type"],
                "is_specialist_wk": m["is_specialist_wk"] == "True",
                "batting_position_range": m["batting_position_range"],
                "eligibility_status": elig[pid]["eligibility_status"],
                "overall_quality_score": fnum(rt["overall_quality_score"], 50.0),
                "batting_rating": fnum(rt["batting_rating"], 40.0),
                "bowling_rating": fnum(rt["bowling_rating"], 30.0),
                "suit_opener": fnum(rt["suit_opener"], 35.0),
                "suit_middle": fnum(rt["suit_middle_order"], 35.0),
                "suit_finisher": fnum(rt["suit_finisher"], 35.0),
                "suit_wk": fnum(rt["suit_wicketkeeper"], 0.0),
                "suit_fast": fnum(rt["suit_fast_bowler"], 0.0),
                "suit_death": fnum(rt["suit_death_bowler"], 0.0),
                "suit_spin": fnum(rt["suit_spinner"], 0.0),
            })

        def is_opener(p: dict) -> bool:
            return p["primary_role"] == "Opener" or p["secondary_role"] == "Opener" or p["batting_position_range"].startswith("1-")

        def is_middle(p: dict) -> bool:
            return p["primary_role"] in {"Top-Order Batter", "Middle-Order Batter", "Wicketkeeper-Batter", "Specialist Batter"} or "3-" in p["batting_position_range"] or "4-" in p["batting_position_range"]

        def is_finisher(p: dict) -> bool:
            return p["primary_role"] in {"Finisher", "Pace All-Rounder", "Spin All-Rounder"} or p["secondary_role"] == "Finisher"

        def is_genuine_bowler(p: dict) -> bool:
            return p["bowling_type"] in {"Pace", "Spin"} and p["primary_role"] in {"Fast Bowler", "Death-Over Specialist", "Spinner", "Pace All-Rounder", "Spin All-Rounder"}

        def is_pace(p: dict) -> bool:
            return p["bowling_type"] == "Pace" and is_genuine_bowler(p)

        def is_spin(p: dict) -> bool:
            return p["bowling_type"] == "Spin" and is_genuine_bowler(p)

        def is_death_bowler(p: dict) -> bool:
            return is_pace(p) and (p["primary_role"] == "Death-Over Specialist" or p["secondary_role"] == "Death-Over Specialist" or p["suit_death"] >= 62.0)

        def solve_xi(allow_partial: bool = False, exclude_ids: set[str] | None = None, spin_heavy: bool = False) -> list[dict[str, Any]]:
            """Use exact MILP (SciPy HiGHS) to pick the cricket-optimal realistic 11-player XI!"""
            pool = [
                p for p in squad
                if (allow_partial or p["eligibility_status"] == "ELIGIBLE")
                and (not exclude_ids or p["player_id"] not in exclude_ids)
            ]
            n = len(pool)

            def player_xi_value(p: dict) -> float:
                val = p["overall_quality_score"]
                if p["acquisition_type"] == "RETAINED":
                    # Franchise core starter weight (e.g., ₹18 Cr captain Pat Cummins, ₹14 Cr Dhruv Jurel, ₹11 Cr Mayank Yadav)
                    val += min(p["price_crore"], 18.0) * 0.62
                elif p["acquisition_type"] == "PREDICTED_AUCTION_BUY" and p["price_crore"] >= 4.0:
                    val += min(p["price_crore"], 14.0) * 0.50
                if spin_heavy and is_spin(p):
                    val += 5.5
                if p["eligibility_status"] == "PARTIALLY_AVAILABLE":
                    val -= 8.0
                return val

            c_obj = np.array([-player_xi_value(p) for p in pool])
            A_rows = []
            lb_list = []
            ub_list = []

            def add_con(mask: list[bool], lo: float, hi: float) -> None:
                A_rows.append(np.array([1.0 if m else 0.0 for m in mask]))
                lb_list.append(lo)
                ub_list.append(hi)

            # Hard cricket constraints!
            add_con([True] * n, 11.0, 11.0)  # exactly 11
            add_con([p["is_overseas"] for p in pool], 0.0, 4.0)  # max 4 overseas
            add_con([p["is_specialist_wk"] for p in pool], 1.0, 3.0)  # 1..3 specialist WKs
            add_con([is_opener(p) for p in pool], 2.0, 11.0)  # at least 2 openers
            add_con([is_finisher(p) for p in pool], 2.0, 11.0)  # at least 2 finishers
            bat_mask = [p["primary_role"] not in {"Fast Bowler", "Death-Over Specialist", "Spinner"} for p in pool]
            add_con(bat_mask, 6.0, 8.0)  # 6..8 batters/WKs/ARs
            add_con([is_genuine_bowler(p) for p in pool], 5.0, 11.0)  # min 5 genuine bowling options
            add_con([is_pace(p) for p in pool], 2.0, 11.0)  # min 2 pace
            add_con([is_spin(p) for p in pool], 2.0 if spin_heavy else 1.0, 11.0)  # min spin
            death_mask = [is_death_bowler(p) for p in pool]
            if any(death_mask):
                add_con(death_mask, 1.0, 11.0)
            lhb_bat_mask = [p["batting_hand"] == "LHB" and bat_mask[i] for i, p in enumerate(pool)]
            if any(lhb_bat_mask):
                add_con(lhb_bat_mask, 1.0, 11.0)

            res = milp(
                c=c_obj,
                integrality=np.ones(n),
                bounds=Bounds(np.zeros(n), np.ones(n)),
                constraints=LinearConstraint(np.array(A_rows), np.array(lb_list), np.array(ub_list)),
            )
            if not res.success:
                if spin_heavy or exclude_ids:
                    return solve_xi(allow_partial=allow_partial, exclude_ids=None, spin_heavy=False)
                raise RuntimeError(f"XI infeasible for {tc}: {res.message}")
            chosen = [pool[i] for i in range(n) if res.x[i] > 0.5]
            return order_batting_xi(chosen)

        def order_batting_xi(xi: list[dict[str, Any]]) -> list[dict[str, Any]]:
            """Assign realistic T20 batting order 1..11 respecting true batting position ranges."""
            rem = list(xi)
            ordered: list[dict[str, Any]] = []

            def min_bat_pos(p: dict) -> int:
                rng = p.get("batting_position_range") or "6-8"
                try:
                    return int(rng.split("-")[0])
                except ValueError:
                    return 6

            def opener_score(p: dict) -> float:
                sc = p["suit_opener"]
                if p["primary_role"] == "Opener":
                    sc += 30.0
                elif p["secondary_role"] == "Opener" or min_bat_pos(p) == 1:
                    sc += 18.0
                if p["acquisition_type"] == "RETAINED" and p["price_crore"] >= 10.0 and min_bat_pos(p) <= 2:
                    sc += 12.0
                return sc

            open_cands = sorted(rem, key=opener_score, reverse=True)
            op1 = open_cands[0]
            rem.remove(op1)
            op2 = max(
                rem,
                key=lambda p: opener_score(p) + (5.0 if p["batting_hand"] != op1["batting_hand"] else 0.0),
            )
            rem.remove(op2)
            ordered.extend([op1, op2])

            pure_bowlers = [p for p in rem if p["primary_role"] in {"Fast Bowler", "Death-Over Specialist", "Spinner"}]
            bat_core = [p for p in rem if p not in pure_bowlers]

            def mid_rank(p: dict) -> tuple[int, int, float]:
                mp = min_bat_pos(p)
                tier = 0 if mp <= 3 else (1 if mp == 4 else (2 if mp == 5 else (3 if mp == 6 else 4)))
                is_ar_tail = 1 if ("All-Rounder" in p["primary_role"] and mp >= 6) else 0
                return (tier, is_ar_tail, -p["batting_rating"])

            bat_core.sort(key=mid_rank)
            pure_bowlers.sort(key=lambda p: (-p["batting_rating"], -p["overall_quality_score"]))
            ordered.extend(bat_core)
            ordered.extend(pure_bowlers)

            wks_in_xi = sorted(
                [p for p in ordered if p["is_specialist_wk"]],
                key=lambda p: (
                    1 if p["acquisition_type"] == "RETAINED" else 0,
                    p["price_crore"] >= 10.0,
                    p["suit_wk"] + p["price_crore"] * 0.75,
                ),
                reverse=True,
            )
            primary_wk_id = wks_in_xi[0]["player_id"] if wks_in_xi else ""

            out = []
            for pos, p in enumerate(ordered, start=1):
                tag = "Opener" if pos <= 2 else ("Top/Middle" if pos <= 4 else ("Finisher" if pos <= 6 else ("All-Rounder" if pos <= 8 and p["primary_role"] not in {"Fast Bowler", "Death-Over Specialist", "Spinner"} else "Bowler")))
                out.append({
                    "batting_position": pos,
                    "player_id": p["player_id"],
                    "player_name": p["player_name"],
                    "country": p["country"],
                    "is_overseas": p["is_overseas"],
                    "acquisition_type": p["acquisition_type"],
                    "price_crore": p["price_crore"],
                    "primary_role": p["primary_role"],
                    "batting_hand": p["batting_hand"],
                    "bowling_type": p["bowling_type"],
                    "is_designated_wk": p["player_id"] == primary_wk_id,
                    "is_specialist_wk": p["is_specialist_wk"],
                    "xi_slot_label": tag,
                    "overall_quality_score": p["overall_quality_score"],
                    "eligibility_status": p["eligibility_status"],
                })
            return out

        def summarize_xi(xi_ordered: list[dict[str, Any]], label: str) -> dict[str, Any]:
            xi_ids = {p["player_id"] for p in xi_ordered}
            xi_full = [next(s for s in squad if s["player_id"] == p["player_id"]) for p in xi_ordered]
            bench = sorted([s for s in squad if s["player_id"] not in xi_ids], key=lambda s: s["overall_quality_score"], reverse=True)
            wk_primary = next((p["player_name"] for p in xi_ordered if p["is_designated_wk"]), "")
            backup_wks = [s["player_name"] for s in squad if s["is_specialist_wk"] and s["player_name"] != wk_primary]
            os_players = [p["player_name"] for p in xi_ordered if p["is_overseas"]]
            lhb_top7 = sum(1 for p in xi_ordered[:7] if p["batting_hand"] == "LHB")

            # Bowling phase allocation
            bowlers_xi = [s for s in xi_full if is_genuine_bowler(s)]
            pp_bowlers = sorted(bowlers_xi, key=lambda s: (1 if is_pace(s) else 0.6) * s["bowling_rating"], reverse=True)[:3]
            mid_bowlers = sorted(bowlers_xi, key=lambda s: (1.2 if is_spin(s) else 0.8) * s["bowling_rating"], reverse=True)[:3]
            death_bowlers = sorted(bowlers_xi, key=lambda s: s["suit_death"] if is_pace(s) else s["bowling_rating"] * 0.65, reverse=True)[:3]

            # Impact Player candidates (strictly ELIGIBLE bench players — best Indian batter + best Indian bowler + OS if < 4 OS in XI!)
            can_os_impact = len(os_players) < 4
            eligible_bench = [s for s in bench if s["eligibility_status"] == "ELIGIBLE" and (can_os_impact or not s["is_overseas"])]
            imp_bat = sorted([s for s in eligible_bench if s["primary_role"] not in {"Fast Bowler", "Death-Over Specialist", "Spinner"}], key=lambda s: s["batting_rating"], reverse=True)[:2]
            imp_bowl = sorted([s for s in eligible_bench if is_genuine_bowler(s)], key=lambda s: s["bowling_rating"], reverse=True)[:2]
            impact_candidates = []
            seen_imp = set()
            for cand, role_lbl in [(c, "Batting Impact Sub") for c in imp_bat] + [(c, "Bowling Impact Sub") for c in imp_bowl]:
                if cand["player_id"] not in seen_imp:
                    seen_imp.add(cand["player_id"])
                    impact_candidates.append({
                        "player_id": cand["player_id"],
                        "player_name": cand["player_name"],
                        "primary_role": cand["primary_role"],
                        "is_overseas": cand["is_overseas"],
                        "acquisition_type": cand["acquisition_type"],
                        "impact_role": role_lbl,
                        "overall_quality_score": cand["overall_quality_score"],
                    })

            avg_q = round(sum(p["overall_quality_score"] for p in xi_ordered) / 11.0, 1)
            new_buys_in_xi = [p["player_name"] for p in xi_ordered if p["acquisition_type"] == "PREDICTED_AUCTION_BUY"]
            partial_note = [s["player_name"] for s in squad if s["eligibility_status"] == "PARTIALLY_AVAILABLE"]

            strengths = []
            weaknesses = []
            if avg_q >= 71.0:
                strengths.append(f"Elite starting XI average quality ({avg_q}/100)")
            if len(bowlers_xi) >= 6:
                strengths.append(f"Deep {len(bowlers_xi)}-option bowling attack covering all 20 overs")
            if lhb_top7 >= 2:
                strengths.append(f"Strong left-right top-7 balance ({lhb_top7} left-handers)")
            if new_buys_in_xi:
                strengths.append(f"Predicted auction upgrades slot straight in: {', '.join(new_buys_in_xi)}")
            if not strengths:
                strengths.append("Balanced retained core with clear specialist role definition")

            if len(bowlers_xi) == 5:
                weaknesses.append("Relies heavily on 5 frontline bowlers; Impact Sub bowler critical if one has an off day")
            if lhb_top7 <= 1:
                weaknesses.append("Right-hand heavy top seven may invite leg-spin / left-arm orthodox matchups")
            if len(os_players) == 4:
                weaknesses.append("Uses all 4 overseas XI slots — Impact Player must be an Indian player")
            if partial_note:
                weaknesses.append(f"Partial-availability squad caveat: {', '.join(partial_note)} (post-2 May 2027)")
            if not weaknesses:
                weaknesses.append("Bench depth behind primary death-overs spearheads needs careful workload management")

            explanation = (
                f"{label} for {team_reqs[tc]['team_name']} pairs {xi_ordered[0]['player_name']} and {xi_ordered[1]['player_name']} at the top, "
                f"anchors wicketkeeping with {wk_primary}, balances {len(os_players)} overseas slot(s) ({', '.join(os_players) or 'None'}), "
                f"and deploys {len(bowlers_xi)} genuine bowling options ({sum(1 for b in bowlers_xi if is_pace(b))} pace, {sum(1 for b in bowlers_xi if is_spin(b))} spin)."
            )

            return {
                "label": label,
                "xi_average_quality": avg_q,
                "overseas_count": len(os_players),
                "overseas_players": os_players,
                "primary_wicketkeeper": wk_primary,
                "backup_wicketkeepers": backup_wks[:3],
                "left_handers_top_7": lhb_top7,
                "genuine_bowling_options": len(bowlers_xi),
                "pace_options": [b["player_name"] for b in bowlers_xi if is_pace(b)],
                "spin_options": [b["player_name"] for b in bowlers_xi if is_spin(b)],
                "batting_order": xi_ordered,
                "bowling_phases": {
                    "powerplay": [b["player_name"] for b in pp_bowlers],
                    "middle_overs": [b["player_name"] for b in mid_bowlers],
                    "death_overs": [b["player_name"] for b in death_bowlers],
                },
                "impact_player_candidates": impact_candidates[:4],
                "bench": [
                    {
                        "player_id": s["player_id"],
                        "player_name": s["player_name"],
                        "primary_role": s["primary_role"],
                        "is_overseas": s["is_overseas"],
                        "acquisition_type": s["acquisition_type"],
                        "overall_quality_score": s["overall_quality_score"],
                        "eligibility_status": s["eligibility_status"],
                    }
                    for s in bench
                ],
                "strengths": strengths,
                "weaknesses": weaknesses,
                "selection_explanation": explanation,
            }

        best_xi_ordered = solve_xi(allow_partial=False, exclude_ids=None, spin_heavy=False)
        # Alternative XI: tactical pitch-adjusted variation (spin-heavy / swapping 1-2 lower-priority starters for strong bench options!)
        swap_candidates = [p["player_id"] for p in sorted(best_xi_ordered, key=lambda x: x["overall_quality_score"]) if not p["is_designated_wk"]][:2]
        alt_xi_ordered = solve_xi(allow_partial=False, exclude_ids=set(swap_candidates[:1]), spin_heavy=True)

        all_xis[tc] = {
            "team_code": tc,
            "team_name": team_reqs[tc]["team_name"],
            "best_xi": summarize_xi(best_xi_ordered, "Best Predicted XI (Balanced Conditions)"),
            "alternative_xi": summarize_xi(alt_xi_ordered, "Alternative XI (Spin-Friendly / Tactical Rotation)"),
        }

    return all_xis


def main() -> None:
    PRED_DIR.mkdir(parents=True, exist_ok=True)
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)

    master_list = read_csv(MASTER_DIR / "player_master.csv")
    master = {r["player_id"]: r for r in master_list}
    auction_players = [r for r in master_list if r["pool_category"] == "AUCTION_2027"]
    elig = {r["player_id"]: r for r in read_csv(MASTER_DIR / "player_eligibility.csv")}
    ratings = {r["player_id"]: r for r in read_csv(MODELS_DIR / "player_ratings.csv")}
    valuations = {r["player_id"]: r for r in read_csv(MODELS_DIR / "player_valuations.csv")}
    team_reqs = {r["team_code"]: r for r in read_csv(MODELS_DIR / "team_requirements.csv")}
    compat_rows = read_csv(MODELS_DIR / "team_player_compatibility.csv")
    compat_map = {(r["team_code"], r["player_id"]): r for r in compat_rows}
    rel_rows = read_csv(MODELS_DIR / "franchise_relationships.csv")
    rel_map = {(r["former_team_code"], r["player_id"]): r for r in rel_rows}
    rosters = read_csv(MASTER_DIR / "team_rosters.csv")
    perf = {r["player_id"]: r for r in read_csv(PROC_DIR / "player_performance.csv")}

    scenario_outputs: dict[str, list[dict[str, Any]]] = {}
    scenario_states: dict[str, dict[str, dict[str, Any]]] = {}

    for sc_name, cfg in SCENARIO_CONFIGS.items():
        preds, st = run_dynamic_auction(
            sc_name, cfg, auction_players, elig, ratings, valuations, team_reqs, compat_map, rel_map
        )
        scenario_outputs[sc_name] = preds
        scenario_states[sc_name] = st
        write_csv(PRED_DIR / f"{sc_name}.csv", list(preds[0].keys()), preds)

    balanced = scenario_outputs["balanced"]
    bal_state = scenario_states["balanced"]

    # Build bidding_battles.csv (multi-team bidding contests from Balanced scenario)
    battles = [
        {
            "player_id": r["player_id"],
            "player_name": r["player_name"],
            "country": r["country"],
            "primary_role": r["primary_role"],
            "base_price_crore": r["base_price_crore"],
            "predicted_winner": r["predicted_destination"],
            "competing_bidders": r["competing_bidders"],
            "num_bidders": r["num_bidders"],
            "estimated_price_crore": r["estimated_price_crore"],
            "price_low_crore": r["price_low_crore"],
            "price_high_crore": r["price_high_crore"],
            "escalation_multiple": round(float(r["estimated_price_crore"]) / max(float(r["base_price_crore"]), 0.30), 2),
            "overall_quality_score": r["overall_quality_score"],
            "destination_confidence": r["destination_confidence"],
            "battle_narrative": r["selection_reason"],
        }
        for r in balanced
        if r["predicted_status"] == "SOLD" and int(r["num_bidders"]) >= 2
    ]
    battles.sort(key=lambda x: (int(x["num_bidders"]), float(x["estimated_price_crore"])), reverse=True)
    write_csv(PRED_DIR / "bidding_battles.csv", list(battles[0].keys()), battles)

    # Build unsold_watch.csv (high-profile / capped / experienced / high-base players predicted UNSOLD)
    unsold_watch = []
    for r in balanced:
        if r["predicted_status"] != "UNSOLD":
            continue
        m = master[r["player_id"]]
        is_notable = (
            float(r["base_price_crore"]) >= 0.75
            or int(fnum(m.get("ipl_appearances_listed"), 0)) >= 10
            or m["capped_status"] == "Capped"
            or r["eligibility_status"] == "PARTIALLY_AVAILABLE"
        )
        if not is_notable:
            continue
        unsold_watch.append({
            "player_id": r["player_id"],
            "player_name": r["player_name"],
            "country": r["country"],
            "primary_role": r["primary_role"],
            "auction_set_code": r["auction_set_code"],
            "eligibility_status": r["eligibility_status"],
            "base_price_crore": r["base_price_crore"],
            "ipl_appearances": m.get("ipl_appearances_listed", ""),
            "overall_quality_score": r["overall_quality_score"],
            "fair_value_crore": r["fair_value_crore"],
            "closest_fit_teams": r["alternative_destinations"],
            "unsold_reason": r["selection_reason"],
        })
    unsold_watch.sort(key=lambda x: (float(x["base_price_crore"]), float(x["overall_quality_score"])), reverse=True)
    write_csv(PRED_DIR / "unsold_watch.csv", list(unsold_watch[0].keys()), unsold_watch)

    # PuLP global constrained MILP benchmark
    milp_bench = run_pulp_milp_benchmark(balanced, team_reqs, compat_map, valuations)

    # Stage 6: Build validated Playing XIs for all 10 franchises
    playing_xis = build_playing_xis(team_reqs, rosters, balanced, master, elig, ratings, perf)
    (PRED_DIR / "predicted_playing_xis.json").write_text(json.dumps(playing_xis, indent=2) + "\n", encoding="utf-8")

    # Write reports/auction_simulation_report.md
    bal_sold = sorted([r for r in balanced if r["predicted_status"] == "SOLD"], key=lambda x: float(x["estimated_price_crore"]), reverse=True)
    bal_spend = round(sum(float(r["estimated_price_crore"]) for r in bal_sold), 2)
    con_sold = [r for r in scenario_outputs["conservative"] if r["predicted_status"] == "SOLD"]
    agg_sold = [r for r in scenario_outputs["aggressive"] if r["predicted_status"] == "SOLD"]

    top_buys_tbl = "\n".join(
        f"| {i+1} | **{r['player_name']}** | {r['country']} | {r['primary_role']} | **{r['predicted_destination']}** | "
        f"**₹{float(r['estimated_price_crore']):.2f} Cr** | ₹{float(r['price_low_crore']):.2f}–{float(r['price_high_crore']):.2f} Cr | "
        f"{r['num_bidders']} ({r['competing_bidders']}) | {r['destination_confidence']} |"
        for i, r in enumerate(bal_sold[:15])
    )
    team_spend_lines = []
    for tc, st in sorted(bal_state.items()):
        top3 = ", ".join(
            f"{b['player_name']} (₹{b['price_crore']:.2f})"
            for b in sorted(st["buys"], key=lambda x: -x["price_crore"])[:3]
        )
        team_spend_lines.append(
            f"| **{tc}** | ₹{st['purse_initial']:.2f} Cr | {len(st['buys'])}/{st['slots_initial']} | "
            f"{sum(1 for b in st['buys'] if b['is_overseas'])}/{st['os_slots_initial']} | "
            f"₹{round(st['purse_initial'] - st['purse_left'], 2):.2f} Cr | ₹{st['purse_left']:.2f} Cr | {top3 or '—'} |"
        )
    team_spend_tbl = "\n".join(team_spend_lines)

    (REPORTS_DIR / "auction_simulation_report.md").write_text(
        f"""# IPL 2027 Auction Prediction Engine & Playing XI Report

**Snapshot:** 15 December 2026 | **Eligible Pool Evaluated:** 264 prediction-eligible candidates (3 withdrawn + 15 unverified excluded).

## Scenario Summary Comparison

| Scenario | Players Sold | Unsold | Total Spend (₹ Cr) | Avg Winning Bid | Vacant Slots Left |
|---|---:|---:|---:|---:|---:|
| **Conservative** | {len(con_sold)} | {len(balanced) - len(con_sold)} | ₹{sum(float(r['estimated_price_crore']) for r in con_sold):.2f} Cr | ₹{sum(float(r['estimated_price_crore']) for r in con_sold)/max(1,len(con_sold)):.2f} Cr | {68 - len(con_sold)} |
| **Balanced (Primary)** | {len(bal_sold)} | {len(balanced) - len(bal_sold)} | **₹{bal_spend:.2f} Cr** | ₹{bal_spend/max(1,len(bal_sold)):.2f} Cr | {68 - len(bal_sold)} |
| **Aggressive** | {len(agg_sold)} | {len(balanced) - len(agg_sold)} | ₹{sum(float(r['estimated_price_crore']) for r in agg_sold):.2f} Cr | ₹{sum(float(r['estimated_price_crore']) for r in agg_sold)/max(1,len(agg_sold)):.2f} Cr | {68 - len(agg_sold)} |

**PuLP Global MILP Optimizer Benchmark:** Status `{milp_bench['solver_status']}`, assigned `{milp_bench['milp_total_assigned']}` players (`{milp_bench['vacant_slots_left']}` slots left vacant), total spend `₹{milp_bench['milp_total_spend_crore']:.2f} Cr`.

## Top 15 Predicted Acquisitions (Balanced Scenario)

| Rank | Player | Country | Role | Predicted Team | Est. Price | Range | Competing Bidders | Dest. Confidence |
|---:|---|---|---|---|---:|---|---|---|
{top_buys_tbl}

## Franchise Auction Spending & Remaining Purse (Balanced Scenario)

| Team | Starting Purse | Bought / Slots | OS Bought / Limit | Spend | Purse Left | Headline Acquisitions |
|---|---:|---:|---:|---:|---:|---|
{team_spend_tbl}
""",
        encoding="utf-8",
    )

    print(
        json.dumps(
            {
                "stage": "Stage 5B & Stage 6 Auction Engine + Playing XIs",
                "balanced_sold": len(bal_sold),
                "balanced_unsold": len(balanced) - len(bal_sold),
                "balanced_spend_crore": bal_spend,
                "bidding_battles": len(battles),
                "notable_unsold_watch": len(unsold_watch),
                "milp_benchmark": milp_bench,
                "top_10_balanced_buys": [
                    (r["player_name"], r["predicted_destination"], r["estimated_price_crore"], r["num_bidders"])
                    for r in bal_sold[:10]
                ],
                "xi_summary": {
                    tc: {
                        "avg_q": x["best_xi"]["xi_average_quality"],
                        "os": x["best_xi"]["overseas_count"],
                        "wk": x["best_xi"]["primary_wicketkeeper"],
                        "bowlers": x["best_xi"]["genuine_bowling_options"],
                    }
                    for tc, x in playing_xis.items()
                },
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
