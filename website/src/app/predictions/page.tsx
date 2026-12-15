import React from "react";
import fs from "node:fs";
import path from "node:path";
import { PredictionsClient } from "@/components/PredictionsClient";
import type { ActualResult } from "@/components/PredictedVsActual";

export const metadata = {
  title: "IPL 2027 Auction Predictions — BEYOND THE GAVEL",
  description:
    "Explore IPL 2027 projected marquee buys, bidding battles, potential bargains, unsold watch, unexpected destinations, franchise spend strategies, and scenario comparisons.",
};

/**
 * Real auction results are only shown if `website/src/data/actual_results.json` exists.
 * Accepted shape: an array, or `{ "results": [...] }`, of
 * `{ "playerId": "IPL27-006", "status": "SOLD" | "UNSOLD", "team": "LSG", "priceCr": 18.5 }`.
 * Until then the page shows "Results pending". Outcomes are never invented.
 */
function loadActualResults(): ActualResult[] | null {
  const file = path.join(process.cwd(), "src", "data", "actual_results.json");
  if (!fs.existsSync(file)) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(file, "utf-8"));
    const list: unknown[] = Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : [];
    const valid = list.filter(
      (r): r is ActualResult =>
        !!r &&
        typeof (r as ActualResult).playerId === "string" &&
        ((r as ActualResult).status === "SOLD" || (r as ActualResult).status === "UNSOLD")
    );
    return valid.length ? valid : null;
  } catch {
    return null;
  }
}

export default function PredictionsPage() {
  return <PredictionsClient actualResults={loadActualResults()} />;
}
