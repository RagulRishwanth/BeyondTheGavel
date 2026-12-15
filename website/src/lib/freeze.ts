/**
 * Pre-auction freeze anchor.
 *
 * `FREEZE_MANIFEST_SHA256` is the SHA-256 of `FREEZE_MANIFEST.json` exactly as listed in
 * `predictions/pre_auction/v1.0_2026-12-15/SHA256SUMS.txt`. The manifest itself records the
 * SHA-256 of every frozen prediction file, so this single hash anchors the whole release.
 * Do not edit: any change to the frozen release must create a new version instead.
 */
export const FREEZE_VERSION = "v1.0_2026-12-15";
export const FREEZE_MANIFEST_FILE = "FREEZE_MANIFEST.json";
export const FREEZE_MANIFEST_SHA256 =
  "9766114529ff7ca1424e59f4bd5a47409c5dc8ef53737947498d51a73810c891";
