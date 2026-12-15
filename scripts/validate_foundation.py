"""Reproducible foundation integrity validator for Beyond the Gavel.

Produces strictly unique check keys and writes a clean machine-readable report
to reports/foundation_validation_report.json without modifying any source data.
"""
from __future__ import annotations

import csv
import hashlib
import json
import sys
from collections import OrderedDict
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PROCESSED_DIR = ROOT / "data" / "processed"
REF_DIR = ROOT / "data" / "reference"
REPORTS_DIR = ROOT / "reports"


def read_csv(path: Path) -> list[dict[str, str]]:
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def main() -> int:
    players = read_csv(PROCESSED_DIR / "auction_player_master.csv")
    active = read_csv(PROCESSED_DIR / "auction_candidates_active_as_of_2026-12-15.csv")
    retained = read_csv(PROCESSED_DIR / "retained_squad_events.csv")
    active_retained = read_csv(PROCESSED_DIR / "active_retained_squads_as_of_2026-12-15.csv")
    released = read_csv(PROCESSED_DIR / "released_squad_master.csv")
    purses = read_csv(PROCESSED_DIR / "team_purse_baseline_2026-12-15.csv")
    sources = read_csv(REF_DIR / "source_registry.csv")

    source_ids = [r["source_id"] for r in sources]
    duplicate_source_ids = sorted({sid for sid in source_ids if source_ids.count(sid) > 1})

    # Verify original source PDFs exist and are non-empty
    raw_pdfs = [
        ROOT / "data" / "raw" / "TATA_IPL_2027_Auction_List_3rd_December.pdf",
        ROOT / "data" / "raw" / "TATA_IPL_2027_Retained_Player_List.pdf",
        ROOT / "data" / "raw" / "TATA_IPL_2027_Released_Player_List.pdf",
    ]
    raw_pdfs_present = all(p.exists() and p.stat().st_size > 0 for p in raw_pdfs)

    # Strictly unique ordered check map (guards against repeated keys)
    check_items: list[tuple[str, bool]] = [
        ("raw_official_pdfs_present", raw_pdfs_present),
        ("auction_rows_282", len(players) == 282),
        ("unique_serials_282", len({r["auction_list_serial"] for r in players}) == 282),
        ("unique_names_282", len({r["player_name"].casefold() for r in players}) == 282),
        (
            "core_fields_complete",
            all(
                all(
                    r.get(k)
                    for k in [
                        "player_name",
                        "country",
                        "date_of_birth",
                        "age_as_printed_in_official_pdf",
                        "primary_specialism_as_listed",
                        "base_price_lakh",
                        "auction_set_code",
                    ]
                )
                for r in players
            ),
        ),
        (
            "base_price_distribution_matches_bcci",
            {
                k: sum(r["base_price_lakh"] == k for r in players)
                for k in ["30", "40", "50", "75", "100", "125", "150", "200"]
            }
            == {
                "30": 196,
                "40": 4,
                "50": 6,
                "75": 26,
                "100": 16,
                "125": 2,
                "150": 7,
                "200": 25,
            },
        ),
        (
            "country_counts_208_india_74_overseas",
            sum(r["country"] == "India" for r in players) == 208
            and sum(r["country"] != "India" for r in players) == 74,
        ),
        ("retained_rows_184", len(retained) == 184),
        ("active_retained_182", len(active_retained) == 182),
        ("released_rows_89", len(released) == 89),
        (
            "foundation_withdrawals_excluded",
            not any(r["player_name"] in ["Jake Fraser-McGurk", "Kusal Mendis"] for r in active),
        ),
        (
            "nissanka_partial_not_removed",
            any(
                r["player_name"] == "Pathum Nissanka"
                and r["availability_status_as_of_2026_12_15"] == "partial_after_2027-05-02"
                for r in active
            ),
        ),
        ("purse_total_306", round(sum(float(r["remaining_purse_crore"]) for r in purses), 2) == 306.0),
        ("slots_total_68", sum(int(r["available_slots"]) for r in purses) == 68),
        ("overseas_slots_total_27", sum(int(r["available_overseas_slots"]) for r in purses) == 27),
        ("ten_franchises", len(purses) == 10 and len({r["team_code"] for r in purses}) == 10),
    ]

    checks: OrderedDict[str, bool] = OrderedDict()
    for key, val in check_items:
        if key in checks:
            raise ValueError(f"Duplicate validation check key detected: {key}")
        checks[key] = bool(val)

    report = {
        "schema_version": "1.1",
        "validated_at_utc": datetime.now(timezone.utc).isoformat(),
        "snapshot_date": "2026-12-15",
        "total_checks": len(checks),
        "passed_checks": sum(1 for v in checks.values() if v),
        "all_passed": all(checks.values()),
        "checks": checks,
        "audit_advisories": {
            "duplicate_source_ids_in_raw_registry": duplicate_source_ids,
            "note": (
                "Raw foundation files are preserved read-only. "
                "Resolved duplicates and expanded 15 Dec 2026 audit records live in data/master/."
            ),
        },
    }

    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    report_path = REPORTS_DIR / "foundation_validation_report.json"
    report_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    print(json.dumps(report, indent=2))
    if not report["all_passed"]:
        return 1
    print("\nAll foundation integrity checks passed (unique keys verified).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
