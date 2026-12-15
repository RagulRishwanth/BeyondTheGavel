"""Stage 3B: Reproducible Cricsheet Ball-by-Ball Performance Pipeline.

Parses all downloaded Cricsheet JSON match archives strictly up to 2026-12-15,
maps players unambiguously via Cricsheet registry IDs (zero duplicate collisions),
preserves competition and format boundaries, never coerces missing stats to zero,
and writes:
  - data/master/cricsheet_player_mapping.csv
  - data/processed/player_performance.csv
  - data/processed/player_recent_form.csv
  - data/processed/player_phase_stats.csv
  - data/processed/player_competition_seasons.csv
"""
from __future__ import annotations

import csv
import json
import math
import sqlite3
import zipfile
from collections import defaultdict
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
CRICSHEET_DIR = ROOT / "data" / "raw" / "cricsheet"
MASTER_DIR = ROOT / "data" / "master"
PROC_DIR = ROOT / "data" / "processed"

CUTOFF_DATE = "2026-12-15"

# Competition metadata: (zip_filename, competition_code, format_code, quality_weight)
COMP_SPECS: list[tuple[str, str, str, float]] = [
    ("ipl_male_json.zip", "IPL", "T20", 1.00),
    ("t20s_male_json.zip", "T20I", "T20I", 0.92),
    ("sat_male_json.zip", "SA20", "T20", 0.88),
    ("bbl_male_json.zip", "BBL", "T20", 0.84),
    ("psl_male_json.zip", "PSL", "T20", 0.84),
    ("ilt_male_json.zip", "ILT20", "T20", 0.84),
    ("mlc_male_json.zip", "MLC", "T20", 0.84),
    ("hnd_male_json.zip", "HUNDRED", "HUNDRED", 0.84),
    ("cpl_male_json.zip", "CPL", "T20", 0.78),
    ("ntb_male_json.zip", "T20_BLAST", "T20", 0.78),
    ("lpl_male_json.zip", "LPL", "T20", 0.78),
    ("sma_male_json.zip", "SMAT", "T20", 0.78),
    ("ssm_male_json.zip", "SUPER_SMASH", "T20", 0.74),
    ("bpl_male_json.zip", "BPL", "T20", 0.74),
]

# Explicit curated Cricsheet identifier pins for players whose scorecard names use unusual spellings/initials
EXPLICIT_CRICSHEET_PINS: dict[str, str] = {
    "Rohit Sharma": "740742ef",          # RG Sharma (MI, 281 IPL matches)
    "Prashant Veer": "e148e6bd",         # PR Veer (CSK)
    "Satyanarayana Raju": "c27b5a0e",    # PVSN Raju (MI)
    "Vaibhav Sooryavanshi": "470f446b",  # V Suryavanshi (RR)
    "Nitish Kumar Reddy": "aad0c365",    # Nithish Kumar Reddy (SRH)
    "Will Sutherland": "bc2d4f2e",       # W Sutherland
    "Andries Gous": "d1305df0",          # AGS Gous
    "Paul Walter": "57590dbb",           # PI Walter
    "Jordan Thompson": "1d2f290a",       # JA Thompson
    "Auqib Dar": "7c3c0337",             # Auqib Nabi (DC)
    "Kartik Sharma": "7b679de5",         # Kartik Sharma (CSK)
    "Salil Arora": "d7423da1",           # Salil Arora (SRH)
    "Smaran Ravichandran": "c1e53c3f",   # R Smaran (SRH)
}

IPL_TEAM_FULL = {
    "CSK": "Chennai Super Kings",
    "DC": "Delhi Capitals",
    "GT": "Gujarat Titans",
    "KKR": "Kolkata Knight Riders",
    "LSG": "Lucknow Super Giants",
    "MI": "Mumbai Indians",
    "PBKS": "Punjab Kings",
    "RR": "Rajasthan Royals",
    "RCB": "Royal Challengers Bengaluru",
    "SRH": "Sunrisers Hyderabad",
}

BOWLER_WICKET_KINDS = {
    "bowled",
    "caught",
    "caught and bowled",
    "lbw",
    "stumped",
    "hit wicket",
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


def blank_or_round(val: float | None, digits: int = 2) -> Any:
    if val is None or (isinstance(val, float) and (math.isnan(val) or math.isinf(val))):
        return ""
    return round(val, digits)


def new_bucket() -> dict[str, Any]:
    return {
        "matches": set(),
        "bat_innings": 0,
        "bat_not_outs": 0,
        "bat_runs": 0,
        "bat_balls": 0,
        "bat_fours": 0,
        "bat_sixes": 0,
        "bat_fifties": 0,
        "bat_hundreds": 0,
        "bat_dismissals": 0,
        "bat_inning_scores": [],
        "bat_pp_runs": 0, "bat_pp_balls": 0, "bat_pp_outs": 0,
        "bat_mid_runs": 0, "bat_mid_balls": 0, "bat_mid_outs": 0,
        "bat_death_runs": 0, "bat_death_balls": 0, "bat_death_outs": 0,
        "bowl_innings": 0,
        "bowl_balls": 0,
        "bowl_runs": 0,
        "bowl_wickets": 0,
        "bowl_dots": 0,
        "bowl_boundaries": 0,
        "bowl_spell_econs": [],
        "bowl_pp_balls": 0, "bowl_pp_runs": 0, "bowl_pp_wkts": 0,
        "bowl_mid_balls": 0, "bowl_mid_runs": 0, "bowl_mid_wkts": 0,
        "bowl_death_balls": 0, "bowl_death_runs": 0, "bowl_death_wkts": 0,
        "catches": 0,
        "run_outs": 0,
        "stumpings": 0,
        # Competition-weighted accumulators
        "w_bat_runs": 0.0, "w_bat_balls": 0.0, "w_bat_outs": 0.0,
        "w_bowl_runs": 0.0, "w_bowl_balls": 0.0, "w_bowl_wkts": 0.0,
    }


def summarize_bucket(b: dict[str, Any]) -> dict[str, Any]:
    matches = len(b["matches"])
    if matches == 0:
        return {}
    bat_inn = b["bat_innings"]
    bat_runs = b["bat_runs"]
    bat_balls = b["bat_balls"]
    bat_outs = b["bat_dismissals"]
    bat_avg = (bat_runs / bat_outs) if bat_outs > 0 else (float(bat_runs) if bat_inn > 0 and bat_runs > 0 else None)
    bat_sr = (bat_runs * 100.0 / bat_balls) if bat_balls > 0 else None
    bnd_pct = ((b["bat_fours"] + b["bat_sixes"]) * 100.0 / bat_balls) if bat_balls > 0 else None
    six_pct = (b["bat_sixes"] * 100.0 / bat_balls) if bat_balls > 0 else None
    dism_freq = (bat_outs / bat_balls) if bat_balls > 0 else None

    # Batting consistency: fraction of innings >= 25 runs & std dev
    scores = b["bat_inning_scores"]
    bat_25_plus_rate = (sum(1 for s in scores if s >= 25) * 100.0 / len(scores)) if scores else None
    if len(scores) >= 3:
        mean_s = sum(scores) / len(scores)
        var_s = sum((x - mean_s) ** 2 for x in scores) / len(scores)
        bat_std = math.sqrt(var_s)
        bat_cv = (bat_std / mean_s) if mean_s > 0 else None
    else:
        bat_std = None
        bat_cv = None

    bowl_balls = b["bowl_balls"]
    bowl_runs = b["bowl_runs"]
    bowl_wkts = b["bowl_wickets"]
    bowl_overs_dec = (bowl_balls / 6.0) if bowl_balls > 0 else None
    bowl_econ = (bowl_runs * 6.0 / bowl_balls) if bowl_balls > 0 else None
    bowl_avg = (bowl_runs / bowl_wkts) if bowl_wkts > 0 else None
    bowl_sr = (bowl_balls / bowl_wkts) if bowl_wkts > 0 else None
    dot_pct = (b["bowl_dots"] * 100.0 / bowl_balls) if bowl_balls > 0 else None
    bnd_conc_pct = (b["bowl_boundaries"] * 100.0 / bowl_balls) if bowl_balls > 0 else None

    econs = b["bowl_spell_econs"]
    bowl_econ_std = None
    if len(econs) >= 3:
        me = sum(econs) / len(econs)
        bowl_econ_std = math.sqrt(sum((x - me) ** 2 for x in econs) / len(econs))

    w_bat_sr = (b["w_bat_runs"] * 100.0 / b["w_bat_balls"]) if b["w_bat_balls"] > 0 else None
    w_bat_avg = (b["w_bat_runs"] / b["w_bat_outs"]) if b["w_bat_outs"] > 0 else None
    w_bowl_econ = (b["w_bowl_runs"] * 6.0 / b["w_bowl_balls"]) if b["w_bowl_balls"] > 0 else None
    w_bowl_sr = (b["w_bowl_balls"] / b["w_bowl_wkts"]) if b["w_bowl_wkts"] > 0 else None

    return {
        "matches": matches,
        "bat_innings": bat_inn if bat_inn > 0 else "",
        "bat_not_outs": b["bat_not_outs"] if bat_inn > 0 else "",
        "bat_runs": bat_runs if bat_inn > 0 else "",
        "bat_balls": bat_balls if bat_inn > 0 else "",
        "bat_average": blank_or_round(bat_avg, 2),
        "bat_strike_rate": blank_or_round(bat_sr, 2),
        "bat_boundary_pct": blank_or_round(bnd_pct, 2),
        "bat_six_pct": blank_or_round(six_pct, 2),
        "bat_fifties": b["bat_fifties"] if bat_inn > 0 else "",
        "bat_hundreds": b["bat_hundreds"] if bat_inn > 0 else "",
        "bat_dismissal_freq": blank_or_round(dism_freq, 4),
        "bat_25_plus_rate": blank_or_round(bat_25_plus_rate, 1),
        "bat_score_std": blank_or_round(bat_std, 2),
        "bat_cv": blank_or_round(bat_cv, 3),
        "bowl_innings": b["bowl_innings"] if bowl_balls > 0 else "",
        "bowl_balls": bowl_balls if bowl_balls > 0 else "",
        "bowl_overs": blank_or_round(bowl_overs_dec, 1),
        "bowl_runs": bowl_runs if bowl_balls > 0 else "",
        "bowl_wickets": bowl_wkts if bowl_balls > 0 else "",
        "bowl_economy": blank_or_round(bowl_econ, 2),
        "bowl_average": blank_or_round(bowl_avg, 2),
        "bowl_strike_rate": blank_or_round(bowl_sr, 2),
        "bowl_dot_ball_pct": blank_or_round(dot_pct, 2),
        "bowl_boundary_conceded_pct": blank_or_round(bnd_conc_pct, 2),
        "bowl_econ_std": blank_or_round(bowl_econ_std, 2),
        "field_catches": b["catches"],
        "field_run_outs": b["run_outs"],
        "field_stumpings": b["stumpings"],
        "comp_adj_bat_sr": blank_or_round(w_bat_sr, 2),
        "comp_adj_bat_avg": blank_or_round(w_bat_avg, 2),
        "comp_adj_bowl_econ": blank_or_round(w_bowl_econ, 2),
        "comp_adj_bowl_sr": blank_or_round(w_bowl_sr, 2),
        # Phase stats
        "bat_pp_runs": b["bat_pp_runs"] if b["bat_pp_balls"] > 0 else "",
        "bat_pp_balls": b["bat_pp_balls"] if b["bat_pp_balls"] > 0 else "",
        "bat_pp_sr": blank_or_round((b["bat_pp_runs"] * 100.0 / b["bat_pp_balls"]) if b["bat_pp_balls"] > 0 else None, 2),
        "bat_mid_runs": b["bat_mid_runs"] if b["bat_mid_balls"] > 0 else "",
        "bat_mid_balls": b["bat_mid_balls"] if b["bat_mid_balls"] > 0 else "",
        "bat_mid_sr": blank_or_round((b["bat_mid_runs"] * 100.0 / b["bat_mid_balls"]) if b["bat_mid_balls"] > 0 else None, 2),
        "bat_death_runs": b["bat_death_runs"] if b["bat_death_balls"] > 0 else "",
        "bat_death_balls": b["bat_death_balls"] if b["bat_death_balls"] > 0 else "",
        "bat_death_sr": blank_or_round((b["bat_death_runs"] * 100.0 / b["bat_death_balls"]) if b["bat_death_balls"] > 0 else None, 2),
        "bowl_pp_balls": b["bowl_pp_balls"] if b["bowl_pp_balls"] > 0 else "",
        "bowl_pp_econ": blank_or_round((b["bowl_pp_runs"] * 6.0 / b["bowl_pp_balls"]) if b["bowl_pp_balls"] > 0 else None, 2),
        "bowl_pp_wkts": b["bowl_pp_wkts"] if b["bowl_pp_balls"] > 0 else "",
        "bowl_mid_balls": b["bowl_mid_balls"] if b["bowl_mid_balls"] > 0 else "",
        "bowl_mid_econ": blank_or_round((b["bowl_mid_runs"] * 6.0 / b["bowl_mid_balls"]) if b["bowl_mid_balls"] > 0 else None, 2),
        "bowl_mid_wkts": b["bowl_mid_wkts"] if b["bowl_mid_balls"] > 0 else "",
        "bowl_death_balls": b["bowl_death_balls"] if b["bowl_death_balls"] > 0 else "",
        "bowl_death_econ": blank_or_round((b["bowl_death_runs"] * 6.0 / b["bowl_death_balls"]) if b["bowl_death_balls"] > 0 else None, 2),
        "bowl_death_wkts": b["bowl_death_wkts"] if b["bowl_death_balls"] > 0 else "",
    }


def phase_for_over(over_idx: int, fmt: str) -> str:
    # In T20/T20I: overs 0-5 = PP, 6-14 = Middle, 15-19 = Death
    # In HUNDRED (20 five-ball sets or 100 balls; Cricsheet uses over 0..19 for 5-ball sets)
    if fmt == "HUNDRED":
        if over_idx <= 4:
            return "pp"
        if over_idx <= 14:
            return "mid"
        return "death"
    if over_idx <= 5:
        return "pp"
    if over_idx <= 14:
        return "mid"
    return "death"


def main() -> None:
    master = read_csv(MASTER_DIR / "player_master.csv")
    aliases = read_csv(MASTER_DIR / "player_aliases.csv")
    alias_by_pid: dict[str, list[str]] = defaultdict(list)
    for a in aliases:
        alias_by_pid[a["player_id"]].append(a["alias_name"])

    # PASS 1: Scan Cricsheet archives to build active registry index (names, teams, comps, max_date)
    cs_names: dict[str, set[str]] = defaultdict(set)
    cs_teams: dict[str, set[str]] = defaultdict(set)
    cs_comps: dict[str, set[str]] = defaultdict(set)
    cs_ipl_matches: dict[str, int] = defaultdict(int)
    cs_max_date: dict[str, str] = {}

    print("Pass 1: Indexing Cricsheet player registries across 14 competitions...")
    for zname, comp, fmt, _w in COMP_SPECS:
        zpath = CRICSHEET_DIR / zname
        if not zpath.exists():
            continue
        with zipfile.ZipFile(zpath) as zf:
            for fn in zf.namelist():
                if not fn.endswith(".json"):
                    continue
                d = json.loads(zf.read(fn))
                info = d.get("info", {})
                dt = (info.get("dates") or [""])[0]
                if not dt or dt > CUTOFF_DATE:
                    continue
                reg = info.get("registry", {}).get("people", {})
                seen_in_match_cids = set()
                for team, plist in info.get("players", {}).items():
                    for pname in plist:
                        cid = reg.get(pname)
                        if not cid:
                            continue
                        cs_names[cid].add(pname)
                        cs_teams[cid].add(team)
                        cs_comps[cid].add(comp)
                        if comp == "IPL" and cid not in seen_in_match_cids:
                            cs_ipl_matches[cid] += 1
                            seen_in_match_cids.add(cid)
                        if dt > cs_max_date.get(cid, ""):
                            cs_max_date[cid] = dt

    by_exact: dict[str, set[str]] = defaultdict(set)
    by_surname: dict[str, set[str]] = defaultdict(set)
    for cid, nms in cs_names.items():
        for nm in nms:
            by_exact[nm.casefold()].add(cid)
            parts = nm.strip().split()
            if parts:
                by_surname[parts[-1].casefold()].add(cid)

    # Resolve canonical player_id -> cricsheet_id without collisions
    pid_to_cid: dict[str, str] = {}
    cid_to_pid: dict[str, str] = {}
    mapping_rows: list[dict[str, Any]] = []

    # Prioritize retained + capped + IPL experienced players first when claiming a cid
    def sort_priority(m: dict[str, str]) -> tuple[int, int]:
        cat_rank = 0 if m["pool_category"] == "RETAINED_2027" else (1 if m["pool_category"] == "AUCTION_2027" else 2)
        exp = int(m["ipl_appearances_listed"] or 0) + (200 if m["capped_status"] == "Capped" else 0)
        return (cat_rank, -exp)

    for m in sorted(master, key=sort_priority):
        pid = m["player_id"]
        cname = m["player_name"]
        chosen_cid = None
        method = "unmatched"

        # 0. Curated pin
        if cname in EXPLICIT_CRICSHEET_PINS:
            pin = EXPLICIT_CRICSHEET_PINS[cname]
            if pin in cs_names and pin not in cid_to_pid:
                chosen_cid = pin
                method = "curated_pin"

        def ipl_guard_ok(cid: str) -> bool:
            if m["pool_category"] == "AUCTION_2027":
                listed = int(m["ipl_appearances_listed"] or 0)
                cs_ipl = cs_ipl_matches.get(cid, 0)
                if listed == 0 and cs_ipl > 5:
                    return False
                if listed > 0 and abs(listed - cs_ipl) > max(12, int(listed * 0.35)):
                    return False
            return True

        # 1. Exact full name / alias match
        if not chosen_cid:
            cands = [cname] + alias_by_pid[pid]
            hits = set()
            for c in cands:
                hits |= by_exact.get(c.casefold(), set())
            hits = {h for h in hits if h not in cid_to_pid and ipl_guard_ok(h)}
            if len(hits) == 1:
                chosen_cid = list(hits)[0]
                method = "exact"
            elif len(hits) > 1:
                recent = [h for h in hits if cs_max_date.get(h, "") >= "2021-01-01"]
                if len(recent) == 1:
                    chosen_cid = recent[0]
                    method = "exact_recent"
                else:
                    comp_hits = [h for h in recent if "IPL" in cs_comps[h] or m["country"] in cs_teams[h]]
                    if len(comp_hits) == 1:
                        chosen_cid = comp_hits[0]
                        method = "exact_comp"

        # 2. Initials + surname + team/country verified match
        if not chosen_cid:
            parts = cname.replace(".", " ").split()
            if len(parts) >= 2:
                first_initial = parts[0][0].casefold()
                surname = parts[-1].casefold()
                possible = {
                    c for c in by_surname.get(surname, set())
                    if c not in cid_to_pid and cs_max_date.get(c, "") >= "2019-01-01" and ipl_guard_ok(c)
                }
                scored = []
                for cid in possible:
                    for nm in cs_names[cid]:
                        np = nm.replace(".", " ").split()
                        if len(np) < 2 or np[-1].casefold() != surname:
                            continue
                        ft = np[0].casefold()
                        is_init = len(ft) <= 3 and ft.startswith(first_initial) and np[0].isupper()
                        is_first = ft == parts[0].casefold()
                        mid_match = len(np) >= 3 and np[1].casefold() == parts[0].casefold()
                        if not (is_init or is_first or mid_match):
                            continue
                        score = 0
                        if m["country"] in cs_teams[cid]:
                            score += 5
                        if m["country"] == "India" and ("IPL" in cs_comps[cid] or "SMAT" in cs_comps[cid]):
                            score += 4
                        if "IPL" in cs_comps[cid]:
                            score += 3
                        team_hint = IPL_TEAM_FULL.get(m["retained_team_2027"] or m["ipl_2026_team"] or "", "")
                        if team_hint and (team_hint in cs_teams[cid] or (team_hint == "Royal Challengers Bengaluru" and "Royal Challengers Bangalore" in cs_teams[cid])):
                            score += 6
                        if cs_max_date.get(cid, "") >= "2024-01-01":
                            score += 2
                        if is_first or mid_match:
                            score += 4
                        if score >= 6:
                            scored.append((score, cid, nm))
                if scored:
                    scored.sort(reverse=True)
                    top_score = scored[0][0]
                    top_cids = {c for sc, c, _ in scored if sc == top_score}
                    if len(top_cids) == 1:
                        chosen_cid = scored[0][1]
                        method = f"initials_verified:{scored[0][2]}"

        if chosen_cid:
            pid_to_cid[pid] = chosen_cid
            cid_to_pid[chosen_cid] = pid
        mapping_rows.append({
            "player_id": pid,
            "player_name": cname,
            "pool_category": m["pool_category"],
            "cricsheet_id": chosen_cid or "",
            "cricsheet_names": "; ".join(sorted(cs_names[chosen_cid])) if chosen_cid else "",
            "competitions_seen": "; ".join(sorted(cs_comps[chosen_cid])) if chosen_cid else "",
            "latest_match_date": cs_max_date.get(chosen_cid, "") if chosen_cid else "",
            "match_method": method,
        })

    mapping_rows.sort(key=lambda r: r["player_id"])
    write_csv(MASTER_DIR / "cricsheet_player_mapping.csv", list(mapping_rows[0].keys()), mapping_rows)
    print(f"Resolved {len(pid_to_cid)}/{len(master)} canonical players unambiguously (0 collisions).")

    # PASS 2: Ball-by-ball aggregation strictly <= 2026-12-15
    career_all: dict[str, dict[str, Any]] = defaultdict(new_bucket)      # T20 + T20I (excludes HUNDRED to avoid mixing formats)
    career_ipl: dict[str, dict[str, Any]] = defaultdict(new_bucket)      # IPL only
    recent3_all: dict[str, dict[str, Any]] = defaultdict(new_bucket)     # 2024-2026 T20/T20I
    recent3_ipl: dict[str, dict[str, Any]] = defaultdict(new_bucket)     # 2024-2026 IPL only
    latest_2026: dict[str, dict[str, Any]] = defaultdict(new_bucket)     # 2026 T20/T20I
    hundred_career: dict[str, dict[str, Any]] = defaultdict(new_bucket)  # Separate HUNDRED format
    comp_season_buckets: dict[tuple[str, str, str, int], dict[str, Any]] = defaultdict(new_bucket)

    total_matches_parsed = 0
    total_deliveries_parsed = 0

    print("Pass 2: Aggregating ball-by-ball statistics across 14 competitions...")
    for zname, comp, fmt, weight in COMP_SPECS:
        zpath = CRICSHEET_DIR / zname
        if not zpath.exists():
            continue
        comp_matches = 0
        with zipfile.ZipFile(zpath) as zf:
            for fn in zf.namelist():
                if not fn.endswith(".json"):
                    continue
                d = json.loads(zf.read(fn))
                info = d.get("info", {})
                dt = (info.get("dates") or [""])[0]
                if not dt or dt > CUTOFF_DATE:
                    continue
                year = int(dt[:4])
                reg = info.get("registry", {}).get("people", {})

                # Check if any tracked player appears in this match
                tracked_in_match: dict[str, str] = {}  # scorecard_name -> pid
                for pname, cid in reg.items():
                    pid = cid_to_pid.get(cid)
                    if pid:
                        tracked_in_match[pname] = pid
                if not tracked_in_match:
                    continue

                match_id = f"{comp}:{fn[:-5]}"
                comp_matches += 1
                total_matches_parsed += 1

                # Which buckets does this match feed?
                def target_buckets_for(pid: str) -> list[dict[str, Any]]:
                    out = [comp_season_buckets[(pid, comp, fmt, year)]]
                    if fmt == "HUNDRED":
                        out.append(hundred_career[pid])
                    else:
                        out.append(career_all[pid])
                        if comp == "IPL":
                            out.append(career_ipl[pid])
                        if year >= 2024:
                            out.append(recent3_all[pid])
                            if comp == "IPL":
                                out.append(recent3_ipl[pid])
                        if year == 2026:
                            out.append(latest_2026[pid])
                    return out

                # Register match appearances
                for pid in set(tracked_in_match.values()):
                    for b in target_buckets_for(pid):
                        b["matches"].add(match_id)

                # Per-innings accumulators to compute innings, not-outs, 50s, 100s, spell economies
                for inning in d.get("innings", []):
                    bat_match_runs: dict[str, int] = defaultdict(int)
                    bat_match_balls: dict[str, int] = defaultdict(int)
                    bat_batted: set[str] = set()
                    bat_out: set[str] = set()
                    bowl_match_balls: dict[str, int] = defaultdict(int)
                    bowl_match_runs: dict[str, int] = defaultdict(int)

                    for over_obj in inning.get("overs", []):
                        over_idx = int(over_obj.get("over", 0))
                        ph = phase_for_over(over_idx, fmt)
                        for deliv in over_obj.get("deliveries", []):
                            total_deliveries_parsed += 1
                            batter = deliv.get("batter", "")
                            bowler = deliv.get("bowler", "")
                            runs_obj = deliv.get("runs", {})
                            bat_r = int(runs_obj.get("batter", 0))
                            tot_r = int(runs_obj.get("total", 0))
                            extras = deliv.get("extras", {})
                            is_wide = "wides" in extras
                            is_noball = "noballs" in extras
                            is_bye_or_legbye = "byes" in extras or "legbyes" in extras
                            legal_ball_bat = not is_wide
                            legal_ball_bowl = (not is_wide) and (not is_noball)
                            bowl_r = tot_r - int(extras.get("byes", 0)) - int(extras.get("legbyes", 0)) - int(extras.get("penalty", 0))

                            # Batting stats
                            bpid = tracked_in_match.get(batter)
                            if bpid:
                                bat_batted.add(bpid)
                                if legal_ball_bat:
                                    bat_match_balls[bpid] += 1
                                bat_match_runs[bpid] += bat_r
                                for b in target_buckets_for(bpid):
                                    b["bat_runs"] += bat_r
                                    b["w_bat_runs"] += bat_r * weight
                                    if legal_ball_bat:
                                        b["bat_balls"] += 1
                                        b["w_bat_balls"] += weight
                                        b[f"bat_{ph}_balls"] += 1
                                    b[f"bat_{ph}_runs"] += bat_r
                                    if bat_r == 4 and not deliv.get("non_boundary"):
                                        b["bat_fours"] += 1
                                    elif bat_r == 6 and not deliv.get("non_boundary"):
                                        b["bat_sixes"] += 1

                            # Bowling stats
                            wpid = tracked_in_match.get(bowler)
                            if wpid:
                                bowl_match_runs[wpid] += bowl_r
                                if legal_ball_bowl:
                                    bowl_match_balls[wpid] += 1
                                for b in target_buckets_for(wpid):
                                    b["bowl_runs"] += bowl_r
                                    b["w_bowl_runs"] += bowl_r * weight
                                    b[f"bowl_{ph}_runs"] += bowl_r
                                    if legal_ball_bowl:
                                        b["bowl_balls"] += 1
                                        b["w_bowl_balls"] += weight
                                        b[f"bowl_{ph}_balls"] += 1
                                        if bowl_r == 0:
                                            b["bowl_dots"] += 1
                                    if bat_r in (4, 6) and not is_bye_or_legbye:
                                        b["bowl_boundaries"] += 1

                            # Wickets & fielding
                            for w in deliv.get("wickets", []):
                                kind = (w.get("kind") or "").lower()
                                player_out = w.get("player_out", "")
                                out_pid = tracked_in_match.get(player_out)
                                if out_pid:
                                    bat_batted.add(out_pid)
                                    bat_out.add(out_pid)
                                    for b in target_buckets_for(out_pid):
                                        b["bat_dismissals"] += 1
                                        b["w_bat_outs"] += weight
                                        b[f"bat_{ph}_outs"] += 1
                                if wpid and kind in BOWLER_WICKET_KINDS:
                                    for b in target_buckets_for(wpid):
                                        b["bowl_wickets"] += 1
                                        b["w_bowl_wkts"] += weight
                                        b[f"bowl_{ph}_wkts"] += 1
                                for fld in w.get("fielders", []):
                                    fname = fld.get("name", "")
                                    fpid = tracked_in_match.get(fname)
                                    if fpid:
                                        for b in target_buckets_for(fpid):
                                            if kind in ("caught", "caught and bowled"):
                                                b["catches"] += 1
                                            elif kind == "run out":
                                                b["run_outs"] += 1
                                            elif kind == "stumped":
                                                b["stumpings"] += 1
                                if kind == "caught and bowled" and wpid:
                                    for b in target_buckets_for(wpid):
                                        b["catches"] += 1

                    # Finalize per-innings batting & bowling tallies
                    for bpid in bat_batted:
                        sc = bat_match_runs[bpid]
                        is_no = bpid not in bat_out
                        for b in target_buckets_for(bpid):
                            b["bat_innings"] += 1
                            if is_no:
                                b["bat_not_outs"] += 1
                            b["bat_inning_scores"].append(sc)
                            if sc >= 100:
                                b["bat_hundreds"] += 1
                            elif sc >= 50:
                                b["bat_fifties"] += 1
                    for wpid, balls in bowl_match_balls.items():
                        if balls > 0:
                            sp_econ = bowl_match_runs[wpid] * 6.0 / balls
                            for b in target_buckets_for(wpid):
                                b["bowl_innings"] += 1
                                if balls >= 6:
                                    b["bowl_spell_econs"].append(sp_econ)

        print(f"  Parsed {comp:12s} ({fmt:7s}): {comp_matches:4d} matches with tracked players")

    # Export 1: data/processed/player_performance.csv (one row per canonical player)
    perf_rows: list[dict[str, Any]] = []
    recent_rows: list[dict[str, Any]] = []
    phase_rows: list[dict[str, Any]] = []

    for m in master:
        pid = m["player_id"]
        c_all = summarize_bucket(career_all[pid])
        c_ipl = summarize_bucket(career_ipl[pid])
        r3_all = summarize_bucket(recent3_all[pid])
        r3_ipl = summarize_bucket(recent3_ipl[pid])
        y26 = summarize_bucket(latest_2026[pid])
        hnd = summarize_bucket(hundred_career[pid])
        has_data = bool(c_all or hnd)

        perf_rows.append({
            "player_id": pid,
            "player_name": m["player_name"],
            "pool_category": m["pool_category"],
            "primary_role": m["primary_role"],
            "country": m["country"],
            "cricsheet_id": pid_to_cid.get(pid, ""),
            "has_ball_by_ball_data": has_data,
            "t20_matches": c_all.get("matches", ""),
            "t20_bat_innings": c_all.get("bat_innings", ""),
            "t20_bat_runs": c_all.get("bat_runs", ""),
            "t20_bat_balls": c_all.get("bat_balls", ""),
            "t20_bat_average": c_all.get("bat_average", ""),
            "t20_bat_strike_rate": c_all.get("bat_strike_rate", ""),
            "t20_bat_boundary_pct": c_all.get("bat_boundary_pct", ""),
            "t20_bat_six_pct": c_all.get("bat_six_pct", ""),
            "t20_bat_fifties": c_all.get("bat_fifties", ""),
            "t20_bat_hundreds": c_all.get("bat_hundreds", ""),
            "t20_bat_dismissal_freq": c_all.get("bat_dismissal_freq", ""),
            "t20_bat_25_plus_rate": c_all.get("bat_25_plus_rate", ""),
            "t20_bat_cv": c_all.get("bat_cv", ""),
            "t20_bowl_innings": c_all.get("bowl_innings", ""),
            "t20_bowl_overs": c_all.get("bowl_overs", ""),
            "t20_bowl_wickets": c_all.get("bowl_wickets", ""),
            "t20_bowl_economy": c_all.get("bowl_economy", ""),
            "t20_bowl_average": c_all.get("bowl_average", ""),
            "t20_bowl_strike_rate": c_all.get("bowl_strike_rate", ""),
            "t20_bowl_dot_ball_pct": c_all.get("bowl_dot_ball_pct", ""),
            "t20_bowl_boundary_conceded_pct": c_all.get("bowl_boundary_conceded_pct", ""),
            "t20_bowl_econ_std": c_all.get("bowl_econ_std", ""),
            "t20_catches": c_all.get("field_catches", ""),
            "t20_run_outs": c_all.get("field_run_outs", ""),
            "t20_stumpings": c_all.get("field_stumpings", ""),
            "comp_adj_bat_sr": c_all.get("comp_adj_bat_sr", ""),
            "comp_adj_bat_avg": c_all.get("comp_adj_bat_avg", ""),
            "comp_adj_bowl_econ": c_all.get("comp_adj_bowl_econ", ""),
            "comp_adj_bowl_sr": c_all.get("comp_adj_bowl_sr", ""),
            # IPL career strictly separated
            "ipl_matches": c_ipl.get("matches", ""),
            "ipl_bat_innings": c_ipl.get("bat_innings", ""),
            "ipl_bat_runs": c_ipl.get("bat_runs", ""),
            "ipl_bat_balls": c_ipl.get("bat_balls", ""),
            "ipl_bat_average": c_ipl.get("bat_average", ""),
            "ipl_bat_strike_rate": c_ipl.get("bat_strike_rate", ""),
            "ipl_bowl_overs": c_ipl.get("bowl_overs", ""),
            "ipl_bowl_wickets": c_ipl.get("bowl_wickets", ""),
            "ipl_bowl_economy": c_ipl.get("bowl_economy", ""),
            "ipl_bowl_strike_rate": c_ipl.get("bowl_strike_rate", ""),
            # Hundred format kept strictly separate
            "hundred_matches": hnd.get("matches", ""),
            "hundred_bat_runs": hnd.get("bat_runs", ""),
            "hundred_bowl_wickets": hnd.get("bowl_wickets", ""),
        })

        recent_rows.append({
            "player_id": pid,
            "player_name": m["player_name"],
            "pool_category": m["pool_category"],
            "recent3_t20_matches": r3_all.get("matches", ""),
            "recent3_t20_bat_runs": r3_all.get("bat_runs", ""),
            "recent3_t20_bat_balls": r3_all.get("bat_balls", ""),
            "recent3_t20_bat_avg": r3_all.get("bat_average", ""),
            "recent3_t20_bat_sr": r3_all.get("bat_strike_rate", ""),
            "recent3_t20_bat_boundary_pct": r3_all.get("bat_boundary_pct", ""),
            "recent3_t20_bowl_overs": r3_all.get("bowl_overs", ""),
            "recent3_t20_bowl_wkts": r3_all.get("bowl_wickets", ""),
            "recent3_t20_bowl_econ": r3_all.get("bowl_economy", ""),
            "recent3_t20_bowl_dot_pct": r3_all.get("bowl_dot_ball_pct", ""),
            "recent3_comp_adj_bat_sr": r3_all.get("comp_adj_bat_sr", ""),
            "recent3_comp_adj_bowl_econ": r3_all.get("comp_adj_bowl_econ", ""),
            "recent3_ipl_matches": r3_ipl.get("matches", ""),
            "recent3_ipl_bat_runs": r3_ipl.get("bat_runs", ""),
            "recent3_ipl_bat_sr": r3_ipl.get("bat_strike_rate", ""),
            "recent3_ipl_bowl_wkts": r3_ipl.get("bowl_wickets", ""),
            "recent3_ipl_bowl_econ": r3_ipl.get("bowl_economy", ""),
            "latest_2026_matches": y26.get("matches", ""),
            "latest_2026_bat_runs": y26.get("bat_runs", ""),
            "latest_2026_bat_avg": y26.get("bat_average", ""),
            "latest_2026_bat_sr": y26.get("bat_strike_rate", ""),
            "latest_2026_bowl_overs": y26.get("bowl_overs", ""),
            "latest_2026_bowl_wkts": y26.get("bowl_wickets", ""),
            "latest_2026_bowl_econ": y26.get("bowl_economy", ""),
        })

        phase_rows.append({
            "player_id": pid,
            "player_name": m["player_name"],
            "pool_category": m["pool_category"],
            "t20_bat_pp_runs": c_all.get("bat_pp_runs", ""),
            "t20_bat_pp_balls": c_all.get("bat_pp_balls", ""),
            "t20_bat_pp_sr": c_all.get("bat_pp_sr", ""),
            "t20_bat_mid_runs": c_all.get("bat_mid_runs", ""),
            "t20_bat_mid_balls": c_all.get("bat_mid_balls", ""),
            "t20_bat_mid_sr": c_all.get("bat_mid_sr", ""),
            "t20_bat_death_runs": c_all.get("bat_death_runs", ""),
            "t20_bat_death_balls": c_all.get("bat_death_balls", ""),
            "t20_bat_death_sr": c_all.get("bat_death_sr", ""),
            "t20_bowl_pp_balls": c_all.get("bowl_pp_balls", ""),
            "t20_bowl_pp_econ": c_all.get("bowl_pp_econ", ""),
            "t20_bowl_pp_wkts": c_all.get("bowl_pp_wkts", ""),
            "t20_bowl_mid_balls": c_all.get("bowl_mid_balls", ""),
            "t20_bowl_mid_econ": c_all.get("bowl_mid_econ", ""),
            "t20_bowl_mid_wkts": c_all.get("bowl_mid_wkts", ""),
            "t20_bowl_death_balls": c_all.get("bowl_death_balls", ""),
            "t20_bowl_death_econ": c_all.get("bowl_death_econ", ""),
            "t20_bowl_death_wkts": c_all.get("bowl_death_wkts", ""),
            "recent3_bat_pp_sr": r3_all.get("bat_pp_sr", ""),
            "recent3_bat_mid_sr": r3_all.get("bat_mid_sr", ""),
            "recent3_bat_death_sr": r3_all.get("bat_death_sr", ""),
            "recent3_bowl_pp_econ": r3_all.get("bowl_pp_econ", ""),
            "recent3_bowl_mid_econ": r3_all.get("bowl_mid_econ", ""),
            "recent3_bowl_death_econ": r3_all.get("bowl_death_econ", ""),
        })

    write_csv(PROC_DIR / "player_performance.csv", list(perf_rows[0].keys()), perf_rows)
    write_csv(PROC_DIR / "player_recent_form.csv", list(recent_rows[0].keys()), recent_rows)
    write_csv(PROC_DIR / "player_phase_stats.csv", list(phase_rows[0].keys()), phase_rows)

    # Granular competition x season export preserving competition & format
    cs_rows: list[dict[str, Any]] = []
    name_by_pid = {m["player_id"]: m["player_name"] for m in master}
    for (pid, comp, fmt, yr), b in sorted(comp_season_buckets.items()):
        s = summarize_bucket(b)
        if not s:
            continue
        cs_rows.append({
            "player_id": pid,
            "player_name": name_by_pid[pid],
            "competition": comp,
            "format": fmt,
            "season_year": yr,
            "matches": s["matches"],
            "bat_innings": s["bat_innings"],
            "bat_runs": s["bat_runs"],
            "bat_balls": s["bat_balls"],
            "bat_average": s["bat_average"],
            "bat_strike_rate": s["bat_strike_rate"],
            "bowl_overs": s["bowl_overs"],
            "bowl_wickets": s["bowl_wickets"],
            "bowl_economy": s["bowl_economy"],
            "catches": s["field_catches"],
            "run_outs": s["field_run_outs"],
            "stumpings": s["field_stumpings"],
        })
    write_csv(PROC_DIR / "player_competition_seasons.csv", list(cs_rows[0].keys()), cs_rows)

    # Also persist summary table into SQLite DB
    conn = sqlite3.connect(MASTER_DIR / "beyond_the_gavel.db")
    cur = conn.cursor()
    cur.execute("DROP TABLE IF EXISTS player_performance")
    cur.execute("""
        CREATE TABLE player_performance (
            player_id TEXT PRIMARY KEY REFERENCES players(player_id),
            cricsheet_id TEXT,
            has_ball_by_ball_data INTEGER NOT NULL,
            t20_matches INTEGER,
            t20_bat_runs INTEGER,
            t20_bat_average REAL,
            t20_bat_strike_rate REAL,
            t20_bowl_wickets INTEGER,
            t20_bowl_economy REAL,
            ipl_matches INTEGER,
            ipl_bat_runs INTEGER,
            ipl_bat_strike_rate REAL,
            ipl_bowl_wickets INTEGER,
            ipl_bowl_economy REAL
        )
    """)
    def _int(v: Any) -> int | None: return int(v) if v != "" else None
    def _flt(v: Any) -> float | None: return float(v) if v != "" else None
    for pr in perf_rows:
        cur.execute(
            "INSERT INTO player_performance VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (
                pr["player_id"], pr["cricsheet_id"], int(pr["has_ball_by_ball_data"]),
                _int(pr["t20_matches"]), _int(pr["t20_bat_runs"]), _flt(pr["t20_bat_average"]),
                _flt(pr["t20_bat_strike_rate"]), _int(pr["t20_bowl_wickets"]), _flt(pr["t20_bowl_economy"]),
                _int(pr["ipl_matches"]), _int(pr["ipl_bat_runs"]), _flt(pr["ipl_bat_strike_rate"]),
                _int(pr["ipl_bowl_wickets"]), _flt(pr["ipl_bowl_economy"]),
            ),
        )
    conn.commit()
    conn.close()

    with_data = sum(1 for r in perf_rows if r["has_ball_by_ball_data"])
    auc_with_data = sum(1 for r in perf_rows if r["pool_category"] == "AUCTION_2027" and r["has_ball_by_ball_data"])
    ret_with_data = sum(1 for r in perf_rows if r["pool_category"] == "RETAINED_2027" and r["has_ball_by_ball_data"])
    print(
        json.dumps(
            {
                "stage": "Stage 3 Historical Cricket Data Pipeline",
                "cutoff_date": CUTOFF_DATE,
                "total_matches_parsed": total_matches_parsed,
                "total_deliveries_parsed": total_deliveries_parsed,
                "players_with_ball_by_ball": f"{with_data}/{len(perf_rows)}",
                "auction_players_with_data": f"{auc_with_data}/282",
                "active_retained_with_data": f"{ret_with_data}/182",
                "competition_season_rows": len(cs_rows),
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
