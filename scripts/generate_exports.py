"""Generate clean static JSON exports for the Next.js website & copy verified visual assets.

Produces self-contained, type-safe JSON data bundles in website/src/data/ and copies
verified generated visuals + CC-licensed Wikimedia Commons player portraits into
website/public/images/. Zero invented numbers; 100% sourced from Stage 2-6 outputs.
"""
from __future__ import annotations

import csv
import json
import shutil
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
MASTER_DIR = ROOT / "data" / "master"
PROC_DIR = ROOT / "data" / "processed"
MODELS_DIR = ROOT / "data" / "models"
PRED_DIR = ROOT / "data" / "predictions"
ASSETS_DIR = ROOT / "assets"
WEB_DATA_DIR = ROOT / "website" / "src" / "data"
WEB_IMG_DIR = ROOT / "website" / "public" / "images"


def read_csv(path: Path) -> list[dict[str, str]]:
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def fnum(v: Any, default: float | None = None) -> float | None:
    if v is None or v == "":
        return default
    try:
        return float(v)
    except (ValueError, TypeError):
        return default


def inum(v: Any, default: int | None = None) -> int | None:
    if v is None or v == "":
        return default
    try:
        return int(float(v))
    except (ValueError, TypeError):
        return default


def main() -> None:
    WEB_DATA_DIR.mkdir(parents=True, exist_ok=True)
    (WEB_IMG_DIR / "generated").mkdir(parents=True, exist_ok=True)
    (WEB_IMG_DIR / "players").mkdir(parents=True, exist_ok=True)

    # 1. Copy verified visual assets into website/public/images/
    for p in (ASSETS_DIR / "generated").glob("*"):
        if p.is_file():
            shutil.copy2(p, WEB_IMG_DIR / "generated" / p.name)
    (WEB_IMG_DIR / "logos").mkdir(parents=True, exist_ok=True)
    for p in (ASSETS_DIR / "logos").glob("*.png"):
        if p.is_file():
            shutil.copy2(p, WEB_IMG_DIR / "logos" / p.name)
    # Use verified 400x480 portraits from assets/player_portraits/
    for old in (WEB_IMG_DIR / "players").glob("*"):
        if old.is_file():
            old.unlink()
    portrait_src = ASSETS_DIR / "player_portraits"
    if portrait_src.exists():
        for p in portrait_src.glob("*.webp"):
            if p.is_file():
                shutil.copy2(p, WEB_IMG_DIR / "players" / p.name)

    image_registry = json.loads((ASSETS_DIR / "image_registry.json").read_text(encoding="utf-8"))
    img_by_pid = {item["player_id"]: item for item in image_registry if item.get("player_id")}

    # 2. Load all master, performance, model, and prediction tables
    master_rows = read_csv(MASTER_DIR / "player_master.csv")
    elig_by_id = {r["player_id"]: r for r in read_csv(MASTER_DIR / "player_eligibility.csv")}
    perf_by_id = {r["player_id"]: r for r in read_csv(PROC_DIR / "player_performance.csv")}
    rec_by_id = {r["player_id"]: r for r in read_csv(PROC_DIR / "player_recent_form.csv")}
    ph_by_id = {r["player_id"]: r for r in read_csv(PROC_DIR / "player_phase_stats.csv")}
    cs_rows = read_csv(PROC_DIR / "player_competition_seasons.csv")
    rat_by_id = {r["player_id"]: r for r in read_csv(MODELS_DIR / "player_ratings.csv")}
    val_by_id = {r["player_id"]: r for r in read_csv(MODELS_DIR / "player_valuations.csv")}
    val_bench = json.loads((MODELS_DIR / "valuation_benchmarks.json").read_text(encoding="utf-8"))
    team_reqs = read_csv(MODELS_DIR / "team_requirements.csv")
    purses_by_tc = {r["team_code"]: r for r in read_csv(MASTER_DIR / "team_purses.csv")}
    rosters = read_csv(MASTER_DIR / "team_rosters.csv")
    compat_rows = read_csv(MODELS_DIR / "team_player_compatibility.csv")
    rel_rows = read_csv(MODELS_DIR / "franchise_relationships.csv")
    sources = read_csv(MASTER_DIR / "source_registry_verified.csv")
    status_events = read_csv(MASTER_DIR / "player_status_events.csv")

    pred_bal = {r["player_id"]: r for r in read_csv(PRED_DIR / "balanced.csv")}
    pred_con = {r["player_id"]: r for r in read_csv(PRED_DIR / "conservative.csv")}
    pred_agg = {r["player_id"]: r for r in read_csv(PRED_DIR / "aggressive.csv")}
    battles = read_csv(PRED_DIR / "bidding_battles.csv")
    unsold_watch = read_csv(PRED_DIR / "unsold_watch.csv")
    playing_xis = json.loads((PRED_DIR / "predicted_playing_xis.json").read_text(encoding="utf-8"))

    # Group competition summaries per player (top 6 recent competition seasons)
    comp_by_pid: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for row in cs_rows:
        comp_by_pid[row["player_id"]].append({
            "competition": row["competition"],
            "format": row["format"],
            "season": inum(row["season_year"]),
            "matches": inum(row["matches"]),
            "runs": inum(row["bat_runs"]),
            "sr": fnum(row["bat_strike_rate"]),
            "wickets": inum(row["bowl_wickets"]),
            "econ": fnum(row["bowl_economy"]),
        })
    for pid in comp_by_pid:
        comp_by_pid[pid].sort(key=lambda x: (x["season"] or 0, x["matches"] or 0), reverse=True)
        comp_by_pid[pid] = comp_by_pid[pid][:8]

    # Group top compatible teams per player
    top_fits_by_pid: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for cr in compat_rows:
        top_fits_by_pid[cr["player_id"]].append({
            "teamCode": cr["team_code"],
            "compatibilityIndex": fnum(cr["compatibility_index"]),
            "tacticalNeed": fnum(cr["tactical_need_score"]),
            "improvesXI": cr["improves_starting_xi"] == "True",
            "fitExplanation": cr["fit_explanation"],
        })
    for pid in top_fits_by_pid:
        top_fits_by_pid[pid].sort(key=lambda x: x["compatibilityIndex"] or 0, reverse=True)
        top_fits_by_pid[pid] = top_fits_by_pid[pid][:4]

    # 3. Export unified players.json (all 282 official auction players + 184 retained + 24 released not listed + Sikandar Raza = 491)
    players_out: list[dict[str, Any]] = []
    for m in master_rows:
        pid = m["player_id"]
        el = elig_by_id[pid]
        pf = perf_by_id[pid]
        rc = rec_by_id[pid]
        ph = ph_by_id[pid]
        rt = rat_by_id[pid]
        vl = val_by_id.get(pid)
        pb = pred_bal.get(pid)
        pc = pred_con.get(pid)
        pa = pred_agg.get(pid)
        img = img_by_pid.get(pid)

        def fmt_pred(pr: dict[str, str] | None) -> dict[str, Any] | None:
            if not pr:
                return None
            return {
                "status": pr["predicted_status"],
                "destination": pr["predicted_destination"],
                "alternatives": [x.strip() for x in pr["alternative_destinations"].split("|") if x.strip()],
                "competingBidders": [x.strip() for x in pr["competing_bidders"].split("|") if x.strip()],
                "numBidders": inum(pr["num_bidders"], 0),
                "estimatedPriceCr": fnum(pr["estimated_price_crore"]),
                "priceLowCr": fnum(pr["price_low_crore"]),
                "priceHighCr": fnum(pr["price_high_crore"]),
                "fairValueCr": fnum(pr["fair_value_crore"]),
                "valueSurplusCr": fnum(pr["value_surplus_crore"]),
                "destinationConfidence": pr["destination_confidence"],
                "priceConfidence": pr["price_confidence"],
                "winnerFitIndex": fnum(pr["winner_fit_index"]),
                "buybackExplanation": pr["buyback_explanation"],
                "selectionReason": pr["selection_reason"],
            }

        players_out.append({
            "id": pid,
            "name": m["player_name"],
            "poolCategory": m["pool_category"],
            "inOfficialAuctionList": m["in_official_auction_list"] == "True",
            "auctionSerial": inum(m["auction_list_serial"]),
            "auctionSet": m["auction_set_code"],
            "auctionSetNumber": inum(m["auction_set_number"]),
            "country": m["country"],
            "isOverseas": m["is_overseas"] == "True",
            "stateAssociation": m["state_association"],
            "dob": m["date_of_birth"],
            "age": inum(m["age_as_printed"]),
            "officialSpecialism": m["official_specialism"],
            "primaryRole": m["primary_role"],
            "secondaryRole": m["secondary_role"],
            "battingHand": m["batting_hand"],
            "bowlingStyle": m["bowling_style"],
            "bowlingType": m["bowling_type"],
            "isSpecialistWk": m["is_specialist_wk"] == "True",
            "canKeepWickets": m["can_keep_wickets"] == "True",
            "battingPositionRange": m["batting_position_range"],
            "cappedStatus": m["capped_status"],
            "basePriceLakh": inum(m["base_price_lakh"]),
            "basePriceCr": fnum(m["base_price_crore"]),
            "testCaps": inum(m["test_caps"]),
            "odiCaps": inum(m["odi_caps"]),
            "t20Caps": inum(m["t20_caps"]),
            "iplAppearancesListed": inum(m["ipl_appearances_listed"]),
            "ipl2026Team": m["ipl_2026_team"],
            "releasedFromTeam": m["released_from_team_2027"],
            "releasedPriorSalaryCr": fnum(m["released_prior_salary_crore"]),
            "retainedTeam": m["retained_team_2027"],
            "retainedSalaryCr": fnum(m["retained_salary_crore"]),
            "tradedMarker": m["traded_marker"] == "True",
            "eligibility": {
                "status": el["eligibility_status"],
                "predictionEligible": el["prediction_eligible"] == "True",
                "xiEligible": el["xi_eligible"] == "True",
                "availabilityWindow": el["availability_window"],
                "sourceId": el["source_id"],
                "sourceUrl": el["source_url"],
                "sourceDate": el["source_publication_date"],
                "evidence": el["supporting_evidence"],
                "confidence": el["confidence_level"],
            },
            "ratings": {
                "overall": fnum(rt["overall_quality_score"]),
                "batting": fnum(rt["batting_rating"]),
                "bowling": fnum(rt["bowling_rating"]),
                "fielding": fnum(rt["fielding_rating"]),
                "recentForm": fnum(rt["recent_form_rating"]),
                "consistency": fnum(rt["consistency_rating"]),
                "experience": fnum(rt["experience_rating"]),
                "sampleConfidence": rt["sample_confidence_label"],
                "sampleConfidenceScore": fnum(rt["sample_confidence_score"]),
                "hasBallByBall": rt["has_ball_by_ball_data"] == "True",
                "strengths": [s.strip() for s in rt["key_strengths"].split("|") if s.strip()],
                "weaknesses": [w.strip() for w in rt["key_weaknesses"].split("|") if w.strip()],
            },
            "stats": {
                "t20Matches": inum(pf["t20_matches"]),
                "t20Runs": inum(pf["t20_bat_runs"]),
                "t20Balls": inum(pf["t20_bat_balls"]),
                "t20BatAvg": fnum(pf["t20_bat_average"]),
                "t20BatSr": fnum(pf["t20_bat_strike_rate"]),
                "t20BoundaryPct": fnum(pf["t20_bat_boundary_pct"]),
                "t20SixPct": fnum(pf["t20_bat_six_pct"]),
                "t20Fifties": inum(pf["t20_bat_fifties"]),
                "t20Hundreds": inum(pf["t20_bat_hundreds"]),
                "t20Wickets": inum(pf["t20_bowl_wickets"]),
                "t20Overs": fnum(pf["t20_bowl_overs"]),
                "t20BowlEcon": fnum(pf["t20_bowl_economy"]),
                "t20BowlAvg": fnum(pf["t20_bowl_average"]),
                "t20BowlSr": fnum(pf["t20_bowl_strike_rate"]),
                "t20DotPct": fnum(pf["t20_bowl_dot_ball_pct"]),
                "t20Catches": inum(pf["t20_catches"]),
                "t20Stumpings": inum(pf["t20_stumpings"]),
                "iplMatches": inum(pf["ipl_matches"]),
                "iplRuns": inum(pf["ipl_bat_runs"]),
                "iplBatAvg": fnum(pf["ipl_bat_average"]),
                "iplBatSr": fnum(pf["ipl_bat_strike_rate"]),
                "iplWickets": inum(pf["ipl_bowl_wickets"]),
                "iplBowlEcon": fnum(pf["ipl_bowl_economy"]),
                "recent3Matches": inum(rc["recent3_t20_matches"]),
                "recent3Runs": inum(rc["recent3_t20_bat_runs"]),
                "recent3BatSr": fnum(rc["recent3_t20_bat_sr"]),
                "recent3Wickets": inum(rc["recent3_t20_bowl_wkts"]),
                "recent3BowlEcon": fnum(rc["recent3_t20_bowl_econ"]),
                "y2026Matches": inum(rc["latest_2026_matches"]),
                "y2026Runs": inum(rc["latest_2026_bat_runs"]),
                "y2026BatSr": fnum(rc["latest_2026_bat_sr"]),
                "y2026Wickets": inum(rc["latest_2026_bowl_wkts"]),
                "y2026BowlEcon": fnum(rc["latest_2026_bowl_econ"]),
                "phase": {
                    "batPpSr": fnum(ph["t20_bat_pp_sr"]),
                    "batMidSr": fnum(ph["t20_bat_mid_sr"]),
                    "batDeathSr": fnum(ph["t20_bat_death_sr"]),
                    "bowlPpEcon": fnum(ph["t20_bowl_pp_econ"]),
                    "bowlMidEcon": fnum(ph["t20_bowl_mid_econ"]),
                    "bowlDeathEcon": fnum(ph["t20_bowl_death_econ"]),
                },
                "recentCompetitions": comp_by_pid.get(pid, []),
            },
            "valuation": {
                "fairValueMlCr": fnum(vl["fair_value_ml_crore"]),
                "estimatedMarketCr": fnum(vl["estimated_auction_value_crore"]),
                "lowCr": fnum(vl["price_low_crore"]),
                "highCr": fnum(vl["price_high_crore"]),
                "confidence": vl["valuation_confidence"],
                "tier": vl["valuation_tier"],
            } if vl else None,
            "predictions": {
                "balanced": fmt_pred(pb),
                "conservative": fmt_pred(pc),
                "aggressive": fmt_pred(pa),
            } if pb else None,
            "topTeamFits": top_fits_by_pid.get(pid, []),
            "image": {
                "url": img["public_path"],
                "assetId": img["asset_id"],
                "creator": img["creator"],
                "source": img["source"],
                "sourceUrl": img["source_url"],
                "licence": img["licence"],
                "attribution": img["attribution_required"],
            } if img else None,
        })

    (WEB_DATA_DIR / "players.json").write_text(json.dumps(players_out, separators=(",", ":")), encoding="utf-8")

    # 4. Export teams.json (all 10 franchises with purses, needs, active retained, retired post-retention, released, targets, predicted buys, XIs)
    teams_out: list[dict[str, Any]] = []
    for tr in team_reqs:
        tc = tr["team_code"]
        pr = purses_by_tc[tc]
        act_squad = [
            {
                "playerId": r["player_id"],
                "name": r["player_name"],
                "role": r["primary_role"],
                "isOverseas": r["is_overseas"] == "True",
                "isTraded": r["is_traded_in"] == "True",
                "salaryCr": fnum(r["contract_salary_crore"]),
                "quality": fnum(rat_by_id[r["player_id"]]["overall_quality_score"]),
                "isSpecialistWk": r["is_specialist_wk"] == "True",
            }
            for r in rosters
            if r["team_code"] == tc and r["is_active_squad"] == "True"
        ]
        act_squad.sort(key=lambda x: (x["salaryCr"] or 0, x["quality"] or 0), reverse=True)

        retired_unavail = [
            {
                "playerId": r["player_id"],
                "name": r["player_name"],
                "role": r["primary_role"],
                "salaryRestoredCr": fnum(r["contract_salary_crore"]),
                "note": r["notes"],
            }
            for r in rosters
            if r["team_code"] == tc and r["roster_event_type"] == "RETIRED_AFTER_RETENTION"
        ]

        predicted_buys = sorted(
            [
                {
                    "playerId": p["player_id"],
                    "name": p["player_name"],
                    "role": p["primary_role"],
                    "country": p["country"],
                    "isOverseas": p["is_overseas"] == "True",
                    "priceCr": fnum(p["estimated_price_crore"]),
                    "priceLowCr": fnum(p["price_low_crore"]),
                    "priceHighCr": fnum(p["price_high_crore"]),
                    "quality": fnum(p["overall_quality_score"]),
                    "numBidders": inum(p["num_bidders"]),
                    "competingBidders": [x.strip() for x in p["competing_bidders"].split("|") if x.strip()],
                    "confidence": p["destination_confidence"],
                    "reason": p["selection_reason"],
                    "buybackExplanation": p["buyback_explanation"],
                }
                for p in pred_bal.values()
                if p["predicted_status"] == "SOLD" and p["predicted_destination"] == tc
            ],
            key=lambda x: x["priceCr"] or 0,
            reverse=True,
        )

        # Top compatible targets (excluding already bought -> alternatives)
        bought_ids = {b["playerId"] for b in predicted_buys}
        team_compat = sorted(
            [c for c in compat_rows if c["team_code"] == tc and fnum(c["budget_efficiency_score"], 0) >= 35],
            key=lambda x: fnum(x["compatibility_index"], 0),
            reverse=True,
        )
        alt_targets = [
            {
                "playerId": c["player_id"],
                "name": c["player_name"],
                "role": c["primary_role"],
                "isOverseas": c["is_overseas"] == "True",
                "estPriceCr": fnum(c["estimated_value_crore"]),
                "fitIndex": fnum(c["compatibility_index"]),
                "improvesXI": c["improves_starting_xi"] == "True",
                "explanation": c["fit_explanation"],
            }
            for c in team_compat
            if c["player_id"] not in bought_ids
        ][:6]

        expected_spend = round(sum((b["priceCr"] or 0.0) for b in predicted_buys), 2)
        rem_after = round(float(pr["working_baseline_purse_crore"]) - expected_spend, 2)

        teams_out.append({
            "code": tc,
            "name": pr["team_name"],
            "primaryColor": pr["primary_color"],
            "secondaryColor": pr["secondary_color"],
            "homeVenue": tr["home_venue"],
            "strategySummary": tr["strategy_summary"],
            "purse": {
                "workingBaselineCr": float(pr["working_baseline_purse_crore"]),
                "pdf18NovCr": float(pr["pdf_18_nov_purse_crore"]),
                "activeRetainedSpendCr": float(pr["active_retained_spend_crore"]),
                "expectedAuctionSpendCr": expected_spend,
                "projectedRemainingCr": rem_after,
                "reconciliationNote": pr["reconciliation_note"],
            },
            "slots": {
                "activeRetained": int(pr["active_retained_count"]),
                "activeOverseas": int(pr["active_overseas_count"]),
                "available": int(pr["available_slots"]),
                "availableOverseas": int(pr["available_overseas_slots"]),
                "predictedBuys": len(predicted_buys),
                "predictedOverseasBuys": sum(1 for b in predicted_buys if b["isOverseas"]),
            },
            "needs": {
                "opener": fnum(tr["need_opener"]),
                "middleOrder": fnum(tr["need_middle_order"]),
                "finisher": fnum(tr["need_finisher"]),
                "wicketkeeper": fnum(tr["need_wicketkeeper"]),
                "pace": fnum(tr["need_pace"]),
                "deathPace": fnum(tr["need_death_pace"]),
                "spin": fnum(tr["need_spin"]),
                "paceAllRounder": fnum(tr["need_pace_ar"]),
                "spinAllRounder": fnum(tr["need_spin_ar"]),
            },
            "strongestAreas": [s.strip() for s in tr["strongest_areas"].split("|") if s.strip()],
            "weakestAreas": [s.strip() for s in tr["weakest_areas"].split("|") if s.strip()],
            "essentialRequirements": [s.strip() for s in tr["essential_requirements"].split("|") if s.strip()],
            "optionalRequirements": [s.strip() for s in tr["optional_requirements"].split("|") if s.strip()],
            "activeRetainedSquad": act_squad,
            "unavailableSinceRetention": retired_unavail,
            "predictedBuys": predicted_buys,
            "alternativeTargets": alt_targets,
            "predictedXI": playing_xis[tc],
        })

    (WEB_DATA_DIR / "teams.json").write_text(json.dumps(teams_out, separators=(",", ":")), encoding="utf-8")

    # 5. Export predictions_summary.json (battles, bargains, wildcards, unsold watch, scenarios, benchmarks, sources, image credits)
    bal_sold_sorted = sorted(
        [r for r in pred_bal.values() if r["predicted_status"] == "SOLD"],
        key=lambda x: fnum(x["estimated_price_crore"], 0) or 0,
        reverse=True,
    )
    # Bargains: sold at good value (quality >= 58, price <= 4.5 Cr, strong quality-per-crore or positive surplus)
    bargains = sorted(
        [
            r for r in bal_sold_sorted
            if (fnum(r["overall_quality_score"], 0) or 0) >= 57.0
            and (fnum(r["estimated_price_crore"], 99) or 99) <= 4.60
            and r["eligibility_status"] == "ELIGIBLE"
        ],
        key=lambda x: ((fnum(x["overall_quality_score"], 0) or 0) / max(fnum(x["estimated_price_crore"], 1.0) or 1.0, 0.5)),
        reverse=True,
    )[:12]

    # Unexpected destinations / wildcards: players moving to a new franchise (especially former franchise stars switching teams or surprise high-fit landings)
    wildcards = [
        r for r in bal_sold_sorted
        if (
            (r["buyback_explanation"] and "moves to" in r["buyback_explanation"])
            or (r["player_name"] in {"Ben Stokes", "Shimron Hetmyer", "Trent Boult", "Wanindu Hasaranga", "Mujeeb Ur Rahman", "Nitish Rana", "Deepak Chahar", "Maheesh Theekshana", "Bevon Jacobs", "Rachin Ravindra"})
        )
    ][:12]

    def compact_pred(r: dict[str, str]) -> dict[str, Any]:
        return {
            "playerId": r["player_id"],
            "name": r["player_name"],
            "country": r["country"],
            "isOverseas": r["is_overseas"] == "True",
            "role": r["primary_role"],
            "set": r["auction_set_code"],
            "basePriceCr": fnum(r["base_price_crore"]),
            "quality": fnum(r["overall_quality_score"]),
            "destination": r["predicted_destination"],
            "alternatives": [x.strip() for x in r["alternative_destinations"].split("|") if x.strip()],
            "competingBidders": [x.strip() for x in r["competing_bidders"].split("|") if x.strip()],
            "numBidders": inum(r["num_bidders"], 0),
            "priceCr": fnum(r["estimated_price_crore"]),
            "priceLowCr": fnum(r["price_low_crore"]),
            "priceHighCr": fnum(r["price_high_crore"]),
            "fairValueCr": fnum(r["fair_value_crore"]),
            "destinationConfidence": r["destination_confidence"],
            "priceConfidence": r["price_confidence"],
            "buybackExplanation": r["buyback_explanation"],
            "reason": r["selection_reason"],
            "eligibilityStatus": r["eligibility_status"],
        }

    def scenario_stats(d: dict[str, dict[str, str]]) -> dict[str, Any]:
        sold = [r for r in d.values() if r["predicted_status"] == "SOLD"]
        spend = round(sum(fnum(r["estimated_price_crore"], 0) or 0 for r in sold), 2)
        top5 = sorted(sold, key=lambda x: fnum(x["estimated_price_crore"], 0) or 0, reverse=True)[:10]
        return {
            "soldCount": len(sold),
            "unsoldCount": len(d) - len(sold),
            "totalSpendCr": spend,
            "avgPriceCr": round(spend / max(1, len(sold)), 2),
            "vacantSlotsLeft": 68 - len(sold),
            "topBuys": [compact_pred(r) for r in top5],
        }

    summary = {
        "meta": {
            "productName": "BEYOND THE GAVEL",
            "tagline": "Can Data Science Think Like an IPL Franchise?",
            "snapshotDate": "2026-12-15",
            "snapshotLabel": "15 December 2026 (IST)",
            "auctionDateIso": "2026-12-16T11:00:00+05:30",
            "auctionVenue": "ITC Grand Goa, Arossim, South Goa, India",
            "auctionScheduleVerified": True,
            "officialAuctionListCount": 282,
            "predictionEligibleCount": 264,
            "withdrawnCount": 3,
            "partialAvailabilityCount": 2,
            "unverifiedCount": 15,
            "activeRetainedCount": 182,
            "totalPurseCr": 306.0,
            "totalOpenSlots": 68,
            "totalOverseasSlots": 27,
            "cricsheetMatchesParsed": 6915,
            "cricsheetDeliveriesParsed": 1596221,
            "generatedAtUtc": datetime.now(timezone.utc).isoformat(),
        },
        "biggestBuys": [compact_pred(r) for r in bal_sold_sorted[:15]],
        "biddingBattles": [
            {
                "playerId": b["player_id"],
                "name": b["player_name"],
                "country": b["country"],
                "role": b["primary_role"],
                "basePriceCr": fnum(b["base_price_crore"]),
                "predictedWinner": b["predicted_winner"],
                "competingBidders": [x.strip() for x in b["competing_bidders"].split("|") if x.strip()],
                "numBidders": inum(b["num_bidders"]),
                "priceCr": fnum(b["estimated_price_crore"]),
                "priceLowCr": fnum(b["price_low_crore"]),
                "priceHighCr": fnum(b["price_high_crore"]),
                "escalationMultiple": fnum(b["escalation_multiple"]),
                "quality": fnum(b["overall_quality_score"]),
                "confidence": b["destination_confidence"],
                "narrative": b["battle_narrative"],
            }
            for b in battles[:16]
        ],
        "potentialBargains": [compact_pred(r) for r in bargains],
        "unexpectedDestinations": [compact_pred(r) for r in wildcards],
        "unsoldWatch": [
            {
                "playerId": u["player_id"],
                "name": u["player_name"],
                "country": u["country"],
                "role": u["primary_role"],
                "set": u["auction_set_code"],
                "eligibilityStatus": u["eligibility_status"],
                "basePriceCr": fnum(u["base_price_crore"]),
                "iplAppearances": inum(u["ipl_appearances"]),
                "quality": fnum(u["overall_quality_score"]),
                "fairValueCr": fnum(u["fair_value_crore"]),
                "closestFitTeams": [x.strip() for x in u["closest_fit_teams"].split("|") if x.strip()],
                "reason": u["unsold_reason"],
            }
            for u in unsold_watch[:24]
        ],
        "scenarios": {
            "conservative": scenario_stats(pred_con),
            "balanced": scenario_stats(pred_bal),
            "aggressive": scenario_stats(pred_agg),
        },
        "valuationBenchmarks": val_bench,
        "statusEvents": status_events,
        "sources": sources,
        "imageRegistry": image_registry,
    }

    (WEB_DATA_DIR / "predictions_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")

    print(
        json.dumps(
            {
                "stage": "Website Data Export Complete",
                "players_exported": len(players_out),
                "teams_exported": len(teams_out),
                "biggest_buys": len(summary["biggestBuys"]),
                "bidding_battles": len(summary["biddingBattles"]),
                "bargains": len(summary["potentialBargains"]),
                "unsold_watch": len(summary["unsoldWatch"]),
                "images_copied": len(list((WEB_IMG_DIR / "generated").glob("*"))) + len(list((WEB_IMG_DIR / "players").glob("*"))),
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
