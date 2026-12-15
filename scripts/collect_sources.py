"""Stage 3A: Download Cricsheet ball-by-ball JSON archives and people registry.

Downloads verified public cricket datasets from https://cricsheet.org/ into
data/raw/cricsheet/ without touching any original BCCI source files.
"""
from __future__ import annotations

import hashlib
import json
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "data" / "raw" / "cricsheet"

COMPETITIONS = [
    ("IPL", "T20", "https://cricsheet.org/downloads/ipl_male_json.zip"),
    ("SMAT", "T20", "https://cricsheet.org/downloads/sma_male_json.zip"),
    ("T20I", "T20I", "https://cricsheet.org/downloads/t20s_male_json.zip"),
    ("BBL", "T20", "https://cricsheet.org/downloads/bbl_male_json.zip"),
    ("PSL", "T20", "https://cricsheet.org/downloads/psl_male_json.zip"),
    ("CPL", "T20", "https://cricsheet.org/downloads/cpl_male_json.zip"),
    ("SA20", "T20", "https://cricsheet.org/downloads/sat_male_json.zip"),
    ("HUNDRED", "HUNDRED", "https://cricsheet.org/downloads/hnd_male_json.zip"),
    ("SUPER_SMASH", "T20", "https://cricsheet.org/downloads/ssm_male_json.zip"),
    ("ILT20", "T20", "https://cricsheet.org/downloads/ilt_male_json.zip"),
    ("MLC", "T20", "https://cricsheet.org/downloads/mlc_male_json.zip"),
    ("T20_BLAST", "T20", "https://cricsheet.org/downloads/ntb_male_json.zip"),
    ("LPL", "T20", "https://cricsheet.org/downloads/lpl_male_json.zip"),
    ("BPL", "T20", "https://cricsheet.org/downloads/bpl_male_json.zip"),
]

PEOPLE_URL = "https://cricsheet.org/register/people.csv"


def download_file(label: str, fmt: str, url: str) -> dict:
    fname = url.rsplit("/", 1)[-1]
    dest = OUT_DIR / fname
    if dest.exists() and dest.stat().st_size > 1000:
        sha = hashlib.sha256(dest.read_bytes()).hexdigest()
        return {
            "competition": label,
            "format": fmt,
            "filename": fname,
            "url": url,
            "bytes": dest.stat().st_size,
            "sha256": sha,
            "status": "cached",
        }
    resp = requests.get(url, timeout=90, headers={"User-Agent": "BeyondTheGavel/1.0"})
    resp.raise_for_status()
    dest.write_bytes(resp.content)
    sha = hashlib.sha256(resp.content).hexdigest()
    return {
        "competition": label,
        "format": fmt,
        "filename": fname,
        "url": url,
        "bytes": len(resp.content),
        "sha256": sha,
        "status": "downloaded",
    }


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tasks = [("PEOPLE_REGISTRY", "REGISTRY", PEOPLE_URL)] + COMPETITIONS
    manifest = []
    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = {ex.submit(download_file, lbl, fmt, url): lbl for lbl, fmt, url in tasks}
        for fut in as_completed(futs):
            lbl = futs[fut]
            try:
                res = fut.result()
                manifest.append(res)
                print(f"[OK] {lbl:16s} | {res['bytes']/1024/1024:6.2f} MB | {res['status']}")
            except Exception as exc:
                manifest.append({"competition": lbl, "status": "failed", "error": str(exc)})
                print(f"[ERR] {lbl}: {exc}")

    manifest.sort(key=lambda x: x["competition"])
    meta = {
        "fetched_at_utc": datetime.now(timezone.utc).isoformat(),
        "cutoff_date": "2026-12-15",
        "files": manifest,
    }
    (OUT_DIR / "cricsheet_manifest.json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    ok = sum(1 for m in manifest if m.get("status") in {"downloaded", "cached"})
    print(f"\nCompleted Cricsheet collection: {ok}/{len(tasks)} sources ready.")


if __name__ == "__main__":
    main()
