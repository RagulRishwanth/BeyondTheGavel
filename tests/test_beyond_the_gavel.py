"""Comprehensive Stage 9 Automated Quality Assurance Test Suite for Beyond the Gavel.

Covers DATA, ELIGIBILITY, FINANCES, PREDICTIONS, PLAYING XIs, ARTICLE, and ASSETS.
Never marks failed assertions as passed.
"""
from __future__ import annotations

import csv
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = ROOT / "data" / "raw"
MASTER_DIR = ROOT / "data" / "master"
PROC_DIR = ROOT / "data" / "processed"
MODELS_DIR = ROOT / "data" / "models"
PRED_DIR = ROOT / "data" / "predictions"
WEB_DATA = ROOT / "website" / "src" / "data"
WEB_PUBLIC = ROOT / "website" / "public"
ASSETS_DIR = ROOT / "assets"
ARTICLE_PATH = ROOT / "article" / "article.md"


def read_csv(path: Path) -> list[dict[str, str]]:
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


# ==============================================================================
# 1. DATA INTEGRITY TESTS
# ==============================================================================


def test_original_282_auction_records_and_base_prices():
    master = read_csv(MASTER_DIR / "player_master.csv")
    auc = [r for r in master if r["in_official_auction_list"] == "True"]
    assert len(auc) == 282
    assert len({r["auction_list_serial"] for r in auc}) == 282
    assert len({r["player_name"].casefold() for r in auc}) == 282

    dist = Counter(r["base_price_lakh"] for r in auc)
    assert dict(dist) == {
        "30": 196, "40": 4, "50": 6, "75": 26,
        "100": 16, "125": 2, "150": 7, "200": 25,
    }


def test_unique_player_identities_and_no_cricsheet_collisions():
    master = read_csv(MASTER_DIR / "player_master.csv")
    ids = [r["player_id"] for r in master]
    assert len(ids) == len(set(ids)), "Duplicate player_id found"

    mp = read_csv(MASTER_DIR / "cricsheet_player_mapping.csv")
    cids = [r["cricsheet_id"] for r in mp if r["cricsheet_id"]]
    assert len(cids) == len(set(cids)), "Duplicate Cricsheet ID collision detected"


def test_source_provenance_and_registry_uniqueness():
    sources = read_csv(MASTER_DIR / "source_registry_verified.csv")
    sids = [s["source_id"] for s in sources]
    assert len(sids) == len(set(sids)), "Duplicate source_id in verified source registry"

    elig = read_csv(MASTER_DIR / "player_eligibility.csv")
    valid_sids = set(sids)
    for row in elig:
        assert row["source_id"] in valid_sids, f"Unknown source_id {row['source_id']} for {row['player_name']}"
        assert row["verification_timestamp_utc"], f"Missing timestamp for {row['player_name']}"
        assert row["supporting_evidence"], f"Missing evidence for {row['player_name']}"
        assert row["confidence_level"] in {"HIGH", "MEDIUM", "LOW"}


def test_original_raw_pdfs_preserved():
    for fn in [
        "TATA_IPL_2027_Auction_List_3rd_December.pdf",
        "TATA_IPL_2027_Retained_Player_List.pdf",
        "TATA_IPL_2027_Released_Player_List.pdf",
    ]:
        p = RAW_DIR / fn
        assert p.exists() and p.stat().st_size > 10000


# ==============================================================================
# 2. ELIGIBILITY HARD GATE TESTS
# ==============================================================================


def test_no_retired_players_in_active_squads():
    rosters = read_csv(MASTER_DIR / "team_rosters.csv")
    active = [r for r in rosters if r["is_active_squad"] == "True"]
    active_names = {r["player_name"] for r in active}
    assert len(active) == 182
    for retired in ["Mitchell Marsh", "Marco Jansen", "MS Dhoni", "Ajinkya Rahane"]:
        assert retired not in active_names, f"Retired player {retired} found in active squad!"


def test_no_withdrawn_or_unverified_in_any_auction_predictions():
    elig = {r["player_id"]: r for r in read_csv(MASTER_DIR / "player_eligibility.csv")}
    withdrawn_ids = {pid for pid, e in elig.items() if e["eligibility_status"] == "AUCTION_WITHDRAWN"}
    unverified_ids = {pid for pid, e in elig.items() if e["eligibility_status"] == "AVAILABILITY_UNVERIFIED"}
    retired_ids = {pid for pid, e in elig.items() if e["eligibility_status"] == "RETIRED_FROM_IPL"}

    # Confirm known withdrawals are strictly flagged
    by_name = {e["player_name"]: e["eligibility_status"] for e in elig.values()}
    assert by_name["Jake Fraser-McGurk"] == "AUCTION_WITHDRAWN"
    assert by_name["Kusal Mendis"] == "AUCTION_WITHDRAWN"
    assert by_name["Daryl Mitchell"] == "AUCTION_WITHDRAWN"
    assert by_name["Pathum Nissanka"] == "PARTIALLY_AVAILABLE"
    assert by_name["Michael Bracewell"] == "PARTIALLY_AVAILABLE"

    for sc in ["conservative", "balanced", "aggressive"]:
        preds = read_csv(PRED_DIR / f"{sc}.csv")
        for r in preds:
            pid = r["player_id"]
            assert pid not in withdrawn_ids, f"Withdrawn {r['player_name']} in {sc} predictions!"
            assert pid not in unverified_ids, f"Unverified {r['player_name']} silently in {sc} predictions!"
            assert pid not in retired_ids, f"Retired {r['player_name']} in {sc} predictions!"


def test_all_13_investigation_players_audited():
    elig = {r["player_name"]: r for r in read_csv(MASTER_DIR / "player_eligibility.csv")}
    required = [
        "Mitchell Marsh", "Marco Jansen", "Jake Fraser-McGurk", "Kusal Mendis",
        "Pathum Nissanka", "Travis Head", "Mitchell Starc", "Jacob Bethell",
        "Matthew Short", "Lockie Ferguson", "Matt Henry", "Kamindu Mendis", "Sikandar Raza",
    ]
    for nm in required:
        assert nm in elig, f"Investigation player missing: {nm}"
        assert elig[nm]["supporting_evidence"]


# ==============================================================================
# 3. FINANCIAL & SLOT RECONCILIATION TESTS
# ==============================================================================


def test_purse_and_slot_reconciliation_baseline():
    purses = read_csv(MASTER_DIR / "team_purses.csv")
    assert len(purses) == 10
    total_purse = round(sum(float(p["working_baseline_purse_crore"]) for p in purses), 2)
    total_slots = sum(int(p["available_slots"]) for p in purses)
    total_os = sum(int(p["available_overseas_slots"]) for p in purses)
    assert total_purse == 306.0
    assert total_slots == 68
    assert total_os == 27
    for p in purses:
        assert int(p["active_retained_count"]) + int(p["available_slots"]) == 25
        assert int(p["active_overseas_count"]) + int(p["available_overseas_slots"]) == 8


def test_all_scenarios_respect_purse_slots_and_overseas_limits():
    purses = {p["team_code"]: p for p in read_csv(MASTER_DIR / "team_purses.csv")}
    for sc in ["conservative", "balanced", "aggressive"]:
        preds = read_csv(PRED_DIR / f"{sc}.csv")
        sold = [r for r in preds if r["predicted_status"] == "SOLD"]
        # Unique assignment check
        pids = [r["player_id"] for r in sold]
        assert len(pids) == len(set(pids)), f"Duplicate player sold in {sc}"

        by_team: dict[str, list[dict[str, str]]] = {tc: [] for tc in purses}
        for r in sold:
            by_team[r["predicted_destination"]].append(r)

        for tc, buys in by_team.items():
            pr = purses[tc]
            spend = round(sum(float(b["estimated_price_crore"]) for b in buys), 2)
            os_buys = sum(1 for b in buys if b["is_overseas"] == "True")
            assert spend <= float(pr["working_baseline_purse_crore"]) + 1e-6, f"{sc} {tc} purse overrun: {spend}"
            assert len(buys) <= int(pr["available_slots"]), f"{sc} {tc} slot overrun"
            assert os_buys <= int(pr["available_overseas_slots"]), f"{sc} {tc} OS slot overrun"


# ==============================================================================
# 4. PREDICTION QUALITY & INTEGRITY TESTS
# ==============================================================================


def test_predictions_prices_explanations_and_non_forced_destinations():
    for sc in ["conservative", "balanced", "aggressive"]:
        preds = read_csv(PRED_DIR / f"{sc}.csv")
        sold = [r for r in preds if r["predicted_status"] == "SOLD"]
        unsold = [r for r in preds if r["predicted_status"] == "UNSOLD"]
        assert len(sold) > 0 and len(unsold) > 100, f"Unrealistic sold/unsold split in {sc}"
        assert len(sold) < 68, f"Forced all 68 slots filled in {sc} (vacant slots should be allowed)"
        for r in sold:
            price = float(r["estimated_price_crore"])
            base = float(r["base_price_crore"])
            lo = float(r["price_low_crore"])
            hi = float(r["price_high_crore"])
            assert price >= base - 1e-6, f"{r['player_name']} sold below base price"
            assert lo <= price <= hi + 1e-6, f"{r['player_name']} price outside uncertainty band"
            assert r["selection_reason"].strip(), f"Missing explanation for {r['player_name']}"


# ==============================================================================
# 5. PREDICTED PLAYING XIs TESTS
# ==============================================================================


def test_all_ten_predicted_xis_pass_cricketing_and_eligibility_rules():
    xis = json.loads((PRED_DIR / "predicted_playing_xis.json").read_text(encoding="utf-8"))
    elig = {r["player_id"]: r for r in read_csv(MASTER_DIR / "player_eligibility.csv")}
    master = {r["player_id"]: r for r in read_csv(MASTER_DIR / "player_master.csv")}
    assert len(xis) == 10

    os_counts = []
    for tc, obj in xis.items():
        for variant_key in ["best_xi", "alternative_xi"]:
            xi = obj[variant_key]
            order = xi["batting_order"]
            assert len(order) == 11, f"{tc} {variant_key} does not have 11 players"
            assert [p["batting_position"] for p in order] == list(range(1, 12))
            assert len({p["player_id"] for p in order}) == 11, f"Duplicate player in {tc} {variant_key}"

            # Max 4 overseas
            os_n = sum(1 for p in order if p["is_overseas"])
            assert os_n <= 4, f"{tc} {variant_key} exceeds 4 overseas ({os_n})"
            if variant_key == "best_xi":
                os_counts.append(os_n)

            # Valid genuine specialist wicketkeeper (never occasional keeper!)
            wks = [p for p in order if p["is_designated_wk"]]
            assert len(wks) == 1, f"{tc} {variant_key} missing single designated WK"
            assert master[wks[0]["player_id"]]["is_specialist_wk"] == "True", f"{tc} designated non-specialist WK!"

            # Realistic bowling resources
            assert xi["genuine_bowling_options"] >= 5, f"{tc} {variant_key} < 5 bowlers"
            assert len(xi["pace_options"]) >= 2, f"{tc} {variant_key} < 2 pace options"
            assert len(xi["spin_options"]) >= 1, f"{tc} {variant_key} < 1 spin option"
            assert len(xi["bowling_phases"]["death_overs"]) >= 1

            # Strict eligibility gate: 100% ELIGIBLE in starting XI!
            for p in order:
                st = elig[p["player_id"]]["eligibility_status"]
                assert st == "ELIGIBLE", f"Ineligible/partial/unverified {p['player_name']} ({st}) in {tc} {variant_key}"

    # Verify we did NOT artificially force 4 overseas into every single team
    assert any(c < 4 for c in os_counts), "Expected at least one franchise XI to choose <4 overseas naturally"


# ==============================================================================
# 6. ARTICLE, EXPORTS & VISUAL ASSETS TESTS
# ==============================================================================


def test_editorial_article_validity_and_grounding():
    assert ARTICLE_PATH.exists()
    txt = ARTICLE_PATH.read_text(encoding="utf-8")
    assert "IPL 2027: The Auction That Could Change Everything" in txt
    for chapter in ["01.", "02.", "03.", "04.", "05.", "06.", "07.", "08.", "09.", "10."]:
        assert chapter in txt, f"Missing chapter {chapter} in article/article.md"
    assert "/predictions" in txt and "/players/" in txt and "/teams/" in txt

    # Cross-check top 5 balanced prices in article match balanced.csv exactly!
    bal = read_csv(PRED_DIR / "balanced.csv")
    sold_top5 = sorted(
        [r for r in bal if r["predicted_status"] == "SOLD"],
        key=lambda x: float(x["estimated_price_crore"]),
        reverse=True,
    )[:5]
    for r in sold_top5:
        assert r["player_name"] in txt
        assert f"₹{float(r['estimated_price_crore']):.2f} Cr" in txt


def test_image_registry_and_public_files_exist():
    reg = json.loads((ASSETS_DIR / "image_registry.json").read_text(encoding="utf-8"))
    assert len(reg) >= 14
    for item in reg:
        for req in ["asset_id", "subject", "creator", "source", "licence", "verification_status", "public_path"]:
            assert item.get(req), f"Missing {req} in image registry item {item.get('asset_id')}"
        rel = item["public_path"].lstrip("/")
        assert (WEB_PUBLIC / rel).exists(), f"Missing public image file: {WEB_PUBLIC / rel}"


def test_all_ten_official_team_logos_exist_and_unique():
    import hashlib
    codes = ["csk", "dc", "gt", "kkr", "lsg", "mi", "pbks", "rr", "rcb", "srh"]
    hashes = set()
    for c in codes:
        p1 = ASSETS_DIR / "logos" / f"{c}.png"
        p2 = WEB_PUBLIC / "images" / "logos" / f"{c}.png"
        assert p1.exists() and p1.stat().st_size > 1000, f"Missing asset logo {p1}"
        assert p2.exists() and p2.stat().st_size > 1000, f"Missing public logo {p2}"
        h = hashlib.sha256(p1.read_bytes()).hexdigest()
        assert h not in hashes, f"Duplicate logo hash for {c}"
        hashes.add(h)


def test_canonical_player_image_mapping_464_and_no_duplicates():
    mp = read_csv(MASTER_DIR / "player_image_mapping.csv")
    assert len(mp) == 464, f"Expected 464 canonical auction+retained players, got {len(mp)}"
    paths = [r["image_path"] for r in mp if r["image_path"]]
    assert len(paths) == len(set(paths)), "Duplicate image path assigned to multiple players!"


def test_auction_simulator_completely_removed():
    assert not (ROOT / "website" / "src" / "components" / "AuctionSimulator.tsx").exists()
    for p in (ROOT / "website" / "src").rglob("*.tsx"):
        txt = p.read_text(encoding="utf-8")
        assert "AuctionSimulator" not in txt, f"Simulator reference left in {p}"
        assert "#simulator" not in txt, f"Simulator anchor left in {p}"
    assert "#simulator" not in ARTICLE_PATH.read_text(encoding="utf-8")


def test_immutable_pre_auction_freeze_untouched():
    import hashlib
    freeze_dir = ROOT / "predictions" / "pre_auction" / "v1.0_2026-12-15"
    sums = (freeze_dir / "SHA256SUMS.txt").read_text(encoding="utf-8").splitlines()
    assert len(sums) >= 14
    for line in sums:
        h, fn = line.split("  ", 1)
        assert hashlib.sha256((freeze_dir / fn).read_bytes()).hexdigest() == h, f"Freeze tampered: {fn}"
