"""Stage 10: Create Immutable Pre-Auction Prediction Freeze Release (v1.0).

Packages complete player destinations, price estimates, team acquisitions, predicted XIs,
scenario configurations, model configuration & benchmarks, verified source registry,
UTC & IST timestamps, and SHA-256 checksums into predictions/pre_auction/v1.0_2026-12-15/.
Never overwrites an existing frozen release directory.
"""
from __future__ import annotations

import hashlib
import json
import shutil
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FREEZE_BASE = ROOT / "predictions" / "pre_auction"
RELEASE_VERSION = "v1.0_2026-12-15"
RELEASE_DIR = FREEZE_BASE / RELEASE_VERSION


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> None:
    if RELEASE_DIR.exists():
        print(f"Frozen release {RELEASE_DIR} already exists — never overwriting immutable release.")
        return

    RELEASE_DIR.mkdir(parents=True, exist_ok=False)

    files_to_freeze = [
        ("conservative.csv", ROOT / "data" / "predictions" / "conservative.csv"),
        ("balanced.csv", ROOT / "data" / "predictions" / "balanced.csv"),
        ("aggressive.csv", ROOT / "data" / "predictions" / "aggressive.csv"),
        ("bidding_battles.csv", ROOT / "data" / "predictions" / "bidding_battles.csv"),
        ("unsold_watch.csv", ROOT / "data" / "predictions" / "unsold_watch.csv"),
        ("predicted_playing_xis.json", ROOT / "data" / "predictions" / "predicted_playing_xis.json"),
        ("player_ratings.csv", ROOT / "data" / "models" / "player_ratings.csv"),
        ("player_valuations.csv", ROOT / "data" / "models" / "player_valuations.csv"),
        ("valuation_benchmarks.json", ROOT / "data" / "models" / "valuation_benchmarks.json"),
        ("team_requirements.csv", ROOT / "data" / "models" / "team_requirements.csv"),
        ("team_purses.csv", ROOT / "data" / "master" / "team_purses.csv"),
        ("player_eligibility.csv", ROOT / "data" / "master" / "player_eligibility.csv"),
        ("source_registry_verified.csv", ROOT / "data" / "master" / "source_registry_verified.csv"),
        ("predictions_summary.json", ROOT / "website" / "src" / "data" / "predictions_summary.json"),
    ]

    checksums: dict[str, str] = {}
    for target_name, src_path in files_to_freeze:
        dst = RELEASE_DIR / target_name
        shutil.copy2(src_path, dst)
        checksums[target_name] = sha256_file(dst)

    now_utc = datetime.now(timezone.utc)
    ist = timezone(timedelta(hours=5, minutes=30))
    now_ist = now_utc.astimezone(ist)

    manifest = {
        "release_version": RELEASE_VERSION,
        "product": "BEYOND THE GAVEL — IPL 2027 Pre-Auction Prediction Freeze",
        "immutable": True,
        "dataset_snapshot_date": "2026-12-15",
        "auction_event": "TATA IPL 2027 Mini-Auction — 16 December 2026, 11:00 AM IST, ITC Grand Goa",
        "frozen_at_utc": now_utc.isoformat(),
        "frozen_at_ist": now_ist.isoformat(),
        "dataset_version": "foundation_v1.0_plus_cricsheet_2026-12-15",
        "model_configuration": {
            "rating_engine": "Empirical Bayes sample-size shrunk multi-phase role index (0-100)",
            "valuation_model": "Ridge_RF_Blend on log1p(salary_crore) trained on n=273 BCCI contracts + mini-auction scarcity/availability adjustment",
            "auction_simulator": "Set-order ascending multi-franchise English auction + SciPy HiGHS MILP cross-check",
            "playing_xi_optimizer": "SciPy HiGHS Integer Programming with hard eligibility, <=4 overseas, specialist WK, and >=5 bowling constraints",
            "scenarios": {
                "conservative": {"wtp_scale": 0.83, "marquee_premium": 0.90, "max_purse_share_single": 0.34},
                "balanced": {"wtp_scale": 1.00, "marquee_premium": 1.12, "max_purse_share_single": 0.42},
                "aggressive": {"wtp_scale": 1.18, "marquee_premium": 1.32, "max_purse_share_single": 0.50},
            },
        },
        "file_count": len(checksums),
        "sha256_checksums": checksums,
    }
    manifest_path = RELEASE_DIR / "FREEZE_MANIFEST.json"
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    # Write standard SHA256SUMS.txt for the frozen release
    sums_lines = [f"{h}  {fn}" for fn, h in sorted(checksums.items())]
    sums_lines.append(f"{sha256_file(manifest_path)}  FREEZE_MANIFEST.json")
    (RELEASE_DIR / "SHA256SUMS.txt").write_text("\n".join(sums_lines) + "\n", encoding="utf-8")

    print(json.dumps({"frozen_release": str(RELEASE_DIR), "files_frozen": len(checksums), "frozen_at_ist": manifest["frozen_at_ist"]}, indent=2))


if __name__ == "__main__":
    main()
