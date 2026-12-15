"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Database,
  ExternalLink,
  FileCheck2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AUCTION_PLAYERS, SUMMARY } from "@/lib/data";
import { FREEZE_MANIFEST_SHA256 } from "@/lib/freeze";
import { eligibilityBadgeStyle } from "@/lib/format";
import type { ImageRegistryItem } from "@/lib/types";

function AccordionSection({
  title,
  subtitle,
  defaultOpen = false,
  children,
}: {
  title: string;
  subtitle: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-2xl border border-white/10 bg-navy/55">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
      >
        <div>
          <h3 className="font-serif text-xl font-semibold text-offwhite">{title}</h3>
          <p className="mt-0.5 text-xs text-slateMuted">{subtitle}</p>
        </div>
        {open ? (
          <ChevronUp className="h-5 w-5 shrink-0 text-electric" />
        ) : (
          <ChevronDown className="h-5 w-5 shrink-0 text-slateMuted" />
        )}
      </button>
      {open && <div className="border-t border-white/10 p-6 text-sm leading-relaxed text-offwhite/85">{children}</div>}
    </div>
  );
}

export function ResearchClient() {
  const cvModels = Object.entries(SUMMARY.valuationBenchmarks.five_fold_cv.models).map(
    ([name, m]) => ({
      name: name.replace("Regression", "").replace("Baseline", " Base"),
      mae: m.mae_crore,
      rmse: m.rmse_crore,
      logR2: m.r2_log_scale,
      r2: m.r2_crore,
    })
  );

  const tempModels = Object.entries(SUMMARY.valuationBenchmarks.temporal_split.models);
  const roleBench = Object.entries(SUMMARY.valuationBenchmarks.cv_by_role);
  const bracketBench = Object.entries(SUMMARY.valuationBenchmarks.cv_by_price_bracket);

  const withdrawn = AUCTION_PLAYERS.filter((p) => p.eligibility.status === "AUCTION_WITHDRAWN");
  const partial = AUCTION_PLAYERS.filter((p) => p.eligibility.status === "PARTIALLY_AVAILABLE");
  const unverified = AUCTION_PLAYERS.filter((p) => p.eligibility.status === "AVAILABILITY_UNVERIFIED");

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-white/10 pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-electric">
          The Credibility Centre · Pre-Auction Snapshot 15 Dec 2026
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-offwhite sm:text-5xl">
          Research, Methodology &amp; Data Audit
        </h1>
        <p className="mt-3 max-w-3xl text-sm text-slateMuted sm:text-base">
          How Beyond the Gavel evaluates 282 auction players, audits last-minute PSL withdrawals,
          calibrates franchise valuations, and freezes predictions before the first bid in Goa.
          Plain-language explanations come first; expand any technical drawer for full statistical diagnostics.
        </p>
      </div>

      {/* Plain-Language Overview Strip */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Database,
            label: "Cricsheet Corpus",
            val: `${SUMMARY.meta.cricsheetMatchesParsed.toLocaleString()} Matches`,
            sub: `${(SUMMARY.meta.cricsheetDeliveriesParsed / 1e6).toFixed(2)}M balls across 14 leagues <= 15 Dec`,
          },
          {
            icon: ShieldCheck,
            label: "Hard Eligibility Gate",
            val: `${SUMMARY.meta.predictionEligibleCount} / 282`,
            sub: `${withdrawn.length} withdrawn · ${partial.length} partial · ${unverified.length} unverified`,
          },
          {
            icon: FileCheck2,
            label: "Valuation Model CV",
            val: `Log R² ${SUMMARY.valuationBenchmarks.five_fold_cv.models.Ridge_RF_Blend.r2_log_scale}`,
            sub: `MAE ₹${SUMMARY.valuationBenchmarks.five_fold_cv.models.Ridge_RF_Blend.mae_crore} Cr (n=273 real contracts)`,
          },
          {
            icon: Lock,
            label: "Prediction Freeze",
            val: "Immutable v1.0",
            sub: `SHA-256: ${FREEZE_MANIFEST_SHA256.slice(0, 16)}…`,
          },
        ].map((card) => {
          const Ic = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-white/10 bg-navy/65 p-5">
              <Ic className="h-5 w-5 text-electric" />
              <div className="mt-3 text-[11px] uppercase tracking-wider text-slateMuted">{card.label}</div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-offwhite">{card.val}</div>
              <div className="mt-1 text-xs text-slateMuted">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Plain-Language + Expandable Technical Sections */}
      <div className="mt-10 space-y-4">
        <AccordionSection
          title="1. How We Rate Players (Plain Language & Empirical Bayes Shrinkage)"
          subtitle="Why a player with two quick cameos never outranks an established IPL performer"
          defaultOpen
        >
          <p>
            Every player receives an interpretable <strong>Overall Quality Index (0–100)</strong> —
            strictly a performance index, never a probability. Rather than using raw strike rates or
            economies (which can mislead on small samples), every metric is pulled gently toward a
            T20 replacement baseline using <strong>Empirical Bayes shrinkage</strong> (prior weight:
            240–260 deliveries). Competitions are explicitly weighted by quality tier (IPL 1.00,
            T20I 0.92, SA20 0.88, BBL/PSL/ILT20/MLC 0.84, SMAT/CPL/Blast/LPL 0.78, Super Smash/BPL 0.74),
            while <em>The Hundred</em> (100-ball) is kept strictly separate to avoid mixing formats.
          </p>
          <p className="mt-3">
            Players with no Cricsheet ball-by-ball record are never coerced to zero; they receive an
            explicit <code className="text-electric">INSUFFICIENT</code> sample confidence tag and a
            conservative domestic prospect prior (32–48).
          </p>
        </AccordionSection>

        <AccordionSection
          title="2. Valuation Models, Time-Aware Backtesting & Honest Error Diagnostics"
          subtitle="Benchmarking Median Baseline, Ridge Regression, Random Forest & Gradient Boosting on 273 verified BCCI contracts"
          defaultOpen
        >
          <p>
            We trained four model families on <strong>273 verified BCCI IPL contracts</strong> (184
            official retentions + 89 official releases from 18 Nov 2026) targeting{" "}
            <code className="text-electric">log1p(salary_crore)</code>. We evaluated both{" "}
            <strong>5-fold cross-validation</strong> and a strict{" "}
            <strong>time-aware temporal split</strong> (training on 2025 mega-cycle contracts,
            testing out-of-time on 2026 mini-auction contracts).
          </p>

          {/* Chart comparing RMSE across models */}
          <div className="mt-5 h-56 w-full rounded-xl border border-white/10 bg-midnight/70 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cvModels}>
                <XAxis dataKey="name" stroke="#F2F4F8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} unit=" Cr" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#080D18",
                    border: "1px solid rgba(255,255,255,0.15)",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="mae" name="5-Fold CV MAE (₹ Cr)" fill="#16B9E8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="rmse" name="5-Fold CV RMSE (₹ Cr)" fill="#F2B84B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-electric">
                Time-Aware Holdout (Train 2025 → Test 2026 Mini Cycle, n={SUMMARY.valuationBenchmarks.temporal_split.test_n})
              </h4>
              <table className="mt-2 w-full text-left text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-white/10 text-slateMuted">
                    <th className="py-1.5">Model</th>
                    <th className="py-1.5">MAE</th>
                    <th className="py-1.5">RMSE</th>
                    <th className="py-1.5">Log R²</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {tempModels.map(([mname, vals]) => (
                    <tr key={mname}>
                      <td className="py-1.5 font-medium text-offwhite">{mname}</td>
                      <td className="py-1.5">₹{vals.mae_crore.toFixed(2)} Cr</td>
                      <td className="py-1.5">₹{vals.rmse_crore.toFixed(2)} Cr</td>
                      <td className="py-1.5 font-mono text-electric">{vals.r2_log_scale.toFixed(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-gavel">
                Performance by Role &amp; Price Bracket (5-Fold CV Blend)
              </h4>
              <table className="mt-2 w-full text-left text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-white/10 text-slateMuted">
                    <th className="py-1.5">Segment</th>
                    <th className="py-1.5">n</th>
                    <th className="py-1.5">MAE</th>
                    <th className="py-1.5">RMSE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {roleBench.map(([rk, rv]) => (
                    <tr key={rk}>
                      <td className="py-1.5 text-offwhite">{rk}</td>
                      <td className="py-1.5">{rv.n}</td>
                      <td className="py-1.5">₹{rv.mae_crore.toFixed(2)} Cr</td>
                      <td className="py-1.5">₹{rv.rmse_crore.toFixed(2)} Cr</td>
                    </tr>
                  ))}
                  {bracketBench.map(([bk, bv]) => (
                    <tr key={bk} className="bg-white/[0.02]">
                      <td className="py-1.5 text-amber-200">{bk}</td>
                      <td className="py-1.5">{bv.n}</td>
                      <td className="py-1.5">₹{bv.mae_crore.toFixed(2)} Cr</td>
                      <td className="py-1.5">₹{bv.rmse_crore.toFixed(2)} Cr</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="mt-4 rounded-xl border border-amber-400/25 bg-amber-500/5 p-3.5 text-xs text-amber-100">
            <strong>Honest Limitation:</strong> Statistical models alone cannot predict sudden
            two-franchise ego wars for uncapped domestic prospects (e.g., ₹14.20 Cr IPL 2026 spikes)
            or surprise set-order shifts. That is why every prediction separates <em>Player Quality</em>,{" "}
            <em>Destination Confidence</em>, and <em>Price Uncertainty Range</em>.
          </p>
        </AccordionSection>

        <AccordionSection
          title="3. Ascending Bidding Engine, Constrained Optimization & Playing XI Rules"
          subtitle="Why we simulate set-by-set bidding rather than sorting a static compatibility table"
        >
          <p>
            Our auction prediction engine walks through the official BCCI 39-set order (Sets 1–39)
            using an ascending second-price bidding mechanism. Every franchise recalculates live
            remaining purse, open slots, overseas slots, and dynamic role urgency after each purchase
            — ensuring teams stop chasing a role once filled and realistically leave slots vacant
            when reserve prices exceed fair value. Allocations are cross-checked with a global{" "}
            <strong>SciPy HiGHS MILP constrained optimizer</strong> across all 10 franchises, and
            every Predicted Playing XI is solved via exact integer programming enforcing ≤4 overseas
            players, ≥1 genuine specialist wicketkeeper (never occasional keepers), ≥2 openers, ≥2
            finishers, ≥5 genuine bowling options, ≥2 pace, ≥1 frontline spin, and ≥1 death bowler.
          </p>
        </AccordionSection>
      </div>

      {/* Eligibility & Withdrawal Audit Table */}
      <section id="eligibility" className="mt-14 scroll-mt-24">
        <h2 className="font-serif text-3xl font-semibold text-offwhite">
          Eligibility &amp; Status Events Audit (Hard Gate)
        </h2>
        <p className="mt-2 text-sm text-slateMuted">
          Every retirement, PSL withdrawal, partial availability window, and non-listed opt-out
          audited independently as of 15 December 2026. No unavailable or unverified player enters
          predictions or Playing XIs.
        </p>

        <div className="mt-5 overflow-x-auto rounded-2xl border border-white/10 bg-navy/60">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slateMuted">
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3">Event Type</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Team / Purse Impact</th>
                <th className="px-4 py-3">Model Treatment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {SUMMARY.statusEvents.map((ev) => (
                <tr key={ev.event_id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-semibold text-offwhite">{ev.player_name}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-amber-300">
                    {ev.event_type.replace(/_/g, " ")}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-slateMuted">{ev.event_date}</td>
                  <td className="px-4 py-3 text-offwhite/85">
                    {ev.team_code || "Auction Pool"}
                    {Number(ev.purse_effect_crore) > 0 && ` (+₹${ev.purse_effect_crore} Cr restored)`}
                  </td>
                  <td className="px-4 py-3 text-slateMuted">
                    {ev.auction_pool_effect.replace(/_/g, " ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-navy/40 p-4 text-xs text-slateMuted">
          <strong className="text-offwhite">Flagged Availability Unverified ({unverified.length}):</strong>{" "}
          {unverified.map((p) => p.name).join(", ")}. Present on 3 Dec PDF without individual 15 Dec
          NOC confirmation — visibly badged &ldquo;Needs Confirmation&rdquo; and blocked from silent selection.
        </div>
      </section>

      {/* POST-AUCTION EVALUATION SCORECARD (Awaiting Actual Results) */}
      <section
        id="post-auction"
        className="mt-14 scroll-mt-24 rounded-3xl border border-gavel/35 bg-gradient-to-br from-navy to-midnight p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gavel/40 bg-gavel/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-gavel">
              <Clock className="h-3.5 w-3.5" />
              Awaiting Actual Auction Results · 16 Dec 2026 (11:00 AM IST, Goa)
            </span>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-offwhite">
              Post-Auction Evaluation Scorecard
            </h2>
          </div>
          <span className="rounded-xl border border-white/10 bg-midnight/80 px-4 py-2 font-mono text-xs text-slateMuted">
            Pre-Auction Release: Frozen &amp; Immutable
          </span>
        </div>

        <p className="mt-3 max-w-3xl text-sm text-slateMuted">
          No fictional auction outcomes are displayed here. Once the official BCCI TATA IPL 2027
          auction results conclude in Goa on 16 December 2026, our immutable pre-auction prediction
          freeze (<code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-electric">predictions/pre_auction/</code>) will be graded transparently across eight public metrics:
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "Predicted vs. Actual Destination Accuracy",
            "Hammer Price MAE & Within-Range Calibration",
            "Sold vs. Unsold Classification Precision",
            "Franchise Target Hit Rate (Top-5 Lists)",
            "Unsold Watch Precision",
            "Predicted XI Starter Overlap",
            "Team-Wise Budget Spend Error",
            "Scenario Envelope Coverage (Con / Bal / Agg)",
          ].map((metric) => (
            <div key={metric} className="rounded-xl border border-white/10 bg-midnight/70 p-4">
              <div className="text-xs font-semibold text-offwhite">{metric}</div>
              <div className="mt-2 font-mono text-xs text-amber-300">Pending Actual Results</div>
            </div>
          ))}
        </div>
      </section>

      {/* Sources & Verified Image Credit Registry */}
      <section id="sources" className="mt-14 scroll-mt-24 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-offwhite">
            Verified Source Registry ({SUMMARY.sources.length})
          </h2>
          <div className="mt-4 max-h-96 space-y-2 overflow-y-auto pr-1">
            {SUMMARY.sources.map((s) => (
              <div key={s.source_id} className="rounded-xl border border-white/10 bg-navy/50 p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-electric">{s.source_id}</span>
                  <span className="tabular-nums text-slateMuted">{s.publication_date}</span>
                </div>
                <div className="mt-1 font-semibold text-offwhite">{s.title}</div>
                <div className="mt-0.5 text-slateMuted">{s.publisher}</div>
                {s.url.startsWith("http") && (
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-electric hover:underline"
                  >
                    Reference link <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-serif text-2xl font-semibold text-offwhite">
            Image &amp; Visual Asset Credits ({SUMMARY.imageRegistry.length})
          </h2>
          <p className="mt-2 text-xs text-slateMuted">
            Official franchise logos are trademarks of their respective IPL franchises / BCCI (nominative editorial use). Atmospheric stadium, gavel, match, and war-room cover visuals are original generated artwork.
          </p>
          <div className="mt-3 max-h-96 space-y-2 overflow-y-auto pr-1">
            {(SUMMARY.imageRegistry as ImageRegistryItem[]).map((img) => (
              <div key={img.asset_id} className="rounded-xl border border-white/10 bg-navy/50 p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-offwhite">{img.subject}</span>
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                    {img.verification_status === "verified_original" ? "Original Generated Artwork" : img.licence}
                  </span>
                </div>
                <div className="mt-1 text-slateMuted">Creator: {img.creator}</div>
                <div className="mt-0.5 text-[11px] text-slateMuted">
                  Source: {img.source} · Placement: {img.placement}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
