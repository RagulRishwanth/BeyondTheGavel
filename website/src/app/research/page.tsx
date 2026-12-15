import React from "react";
import { ResearchClient } from "@/components/ResearchClient";

export const metadata = {
  title: "Research, Methodology & Post-Auction Evaluation — BEYOND THE GAVEL",
  description:
    "Plain-language and technical documentation of Beyond the Gavel's Cricsheet data pipeline, player eligibility audit, valuation model benchmarks, prediction freeze, and post-auction evaluation scorecard.",
};

export default function ResearchPage() {
  return <ResearchClient />;
}
