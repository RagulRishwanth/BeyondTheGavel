"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Gavel,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PlayerRecord } from "@/lib/types";
import { PlayerAvatar } from "./PlayerAvatar";
import { TeamLogo } from "./TeamLogo";
import { ConfidenceBadge } from "./ConfidenceBadge";
import {
  eligibilityBadgeStyle,
  formatBuyback,
  formatCrore,
  formatProjectedReason,
  formatStat,
  setCodeToPlain,
} from "@/lib/format";

export function PlayerProfileClient({ player }: { player: PlayerRecord }) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const badge = eligibilityBadgeStyle(player.eligibility.status);
  const bal = player.predictions?.balanced;
  const con = player.predictions?.conservative;
  const agg = player.predictions?.aggressive;

  const phaseData = [
    {
      phase: "Powerplay",
      batSr: player.stats.phase.batPpSr ?? 0,
      bowlEcon: player.stats.phase.bowlPpEcon ?? 0,
    },
    {
      phase: "Middle",
      batSr: player.stats.phase.batMidSr ?? 0,
      bowlEcon: player.stats.phase.bowlMidEcon ?? 0,
    },
    {
      phase: "Death",
      batSr: player.stats.phase.batDeathSr ?? 0,
      bowlEcon: player.stats.phase.bowlDeathEcon ?? 0,
    },
  ];

  const ratingBars = [
    { label: "Overall Rating", value: player.ratings.overall ?? 0 },
    { label: "Batting", value: player.ratings.batting ?? 0 },
    { label: "Bowling", value: player.ratings.bowling ?? 0 },
    { label: "Recent Form", value: player.ratings.recentForm ?? 0 },
    { label: "Consistency", value: player.ratings.consistency ?? 0 },
    { label: "Experience", value: player.ratings.experience ?? 0 },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/players"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-slateMuted hover:text-electric"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Scouting Room
      </Link>

      {/* Hero Bio & Portrait */}
      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <PlayerAvatar
            name={player.name}
            country={player.country}
            role={player.primaryRole}
            image={player.image}
            size="hero"
          />
        </div>

        <div className="flex flex-col justify-between lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${badge.classes}`}
              >
                {badge.label}
              </span>
              {player.inOfficialAuctionList && (
                <span className="rounded-full border border-white/15 bg-navy px-3 py-1 font-mono text-xs text-offwhite">
                  {setCodeToPlain(player.auctionSet, player.basePriceCr)} · Serial #{player.auctionSerial}
                </span>
              )}
              {player.isSpecialistWk && (
                <span className="rounded-full border border-gavel/35 bg-gavel/15 px-3 py-1 text-xs font-semibold text-gavel">
                  Specialist Wicketkeeper
                </span>
              )}
              {!player.isSpecialistWk && player.canKeepWickets && (
                <span className="rounded-full border border-white/15 bg-navy px-3 py-1 text-xs text-slateMuted">
                  Occasional Keeper (Not Specialist WK)
                </span>
              )}
            </div>

            <h1 className="mt-4 font-serif text-4xl font-semibold text-offwhite sm:text-5xl">
              {player.name}
            </h1>
            <p className="mt-2 text-base text-slateMuted">
              {player.country}
              {player.stateAssociation ? ` (${player.stateAssociation})` : ""} ·{" "}
              <strong className="text-offwhite">{player.primaryRole}</strong>
              {player.secondaryRole ? ` / ${player.secondaryRole}` : ""} ·{" "}
              {player.battingHand || "RHB"}
              {player.bowlingStyle ? ` · ${player.bowlingStyle}` : ""}
            </p>

            {/* Quick Facts Grid: Four Clearly Distinct Public Metrics */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-navy/70 p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-slateMuted">
                  Overall Rating
                </div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-electric">
                  {formatStat(player.ratings.overall)}
                  <span className="text-xs font-normal text-slateMuted">/100</span>
                </div>
                <div className="text-[10px] text-slateMuted">
                  {player.ratings.hasBallByBall ? "Performance rating" : "Limited data prior"}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-navy/70 p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-slateMuted">
                  {player.inOfficialAuctionList ? "Base Price" : "Retained Salary"}
                </div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-offwhite">
                  {player.inOfficialAuctionList
                    ? formatCrore(player.basePriceCr)
                    : formatCrore(player.retainedSalaryCr)}
                </div>
                <div className="text-[10px] text-slateMuted">{player.cappedStatus}</div>
              </div>

              <div className="rounded-xl border border-white/10 bg-navy/70 p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-slateMuted">
                  IPL Matches
                </div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-offwhite">
                  {player.stats.iplMatches ?? player.iplAppearancesListed ?? "0"}
                </div>
                <div className="text-[10px] text-slateMuted">
                  {player.ipl2026Team ? `2026 Team: ${player.ipl2026Team}` : "IPL Career"}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-navy/70 p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-slateMuted">
                  Recent Form (24–26)
                </div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-gavel">
                  {formatStat(player.ratings.recentForm)}
                  <span className="text-xs font-normal text-slateMuted">/100</span>
                </div>
                <div className="text-[10px] text-slateMuted">
                  {player.stats.recent3Matches ? `${player.stats.recent3Matches} recent T20s` : "No recent T20"}
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slateMuted">
              <strong className="text-offwhite/90">About Overall Rating:</strong> An overall
              assessment of the player&apos;s recent and historical cricketing performance, adjusted
              for their playing role.
              {!player.ratings.hasBallByBall &&
                " (Limited historical T20 data is available for this player; score reflects a conservative baseline.)"}
            </p>
          </div>

          {/* Our Prediction Card */}
          {bal && (
            <div className="mt-6 rounded-2xl border border-gavel/30 bg-gradient-to-r from-navy to-[#142038] p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gavel">
                    <Gavel className="h-3.5 w-3.5" />
                    Projected Destination
                  </span>
                  <div className="mt-2 flex items-center gap-3">
                    {bal.status === "SOLD" ? (
                      <>
                        <TeamLogo code={bal.destination} size="md" />
                        <div>
                          <div className="font-serif text-2xl font-semibold text-offwhite">
                            {bal.destination} · {formatCrore(bal.estimatedPriceCr)}
                          </div>
                          <div className="font-mono text-xs text-slateMuted tabular-nums">
                            Estimated Auction Value Range: {formatCrore(bal.priceLowCr)} – {formatCrore(bal.priceHighCr)}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="font-serif text-2xl font-semibold text-amber-200">
                        Predicted Status: Unsold Watch
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-end gap-1.5">
                  <ConfidenceBadge kind="prediction" level={bal.destinationConfidence} />
                  {bal.status === "SOLD" && (
                    <ConfidenceBadge kind="price" level={bal.priceConfidence} />
                  )}
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-offwhite/85">
                {formatProjectedReason(bal.selectionReason, bal.destination, player.id)}
              </p>
              {bal.buybackExplanation && (
                <p className="mt-2 rounded-lg border border-white/10 bg-midnight/60 px-3 py-2 text-xs text-electric">
                  {formatBuyback(bal.buybackExplanation)}
                </p>
              )}

              {bal.alternatives.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slateMuted">Other Interested Teams:</span>
                  {bal.alternatives.map((tc) => (
                    <Link
                      key={tc}
                      href={`/teams/${tc}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-midnight px-2.5 py-1 font-semibold text-offwhite hover:border-electric"
                    >
                      <TeamLogo code={tc} size="xs" />
                      {tc}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Simple Cricket Summary: Batting & Bowling + Strengths & Weaknesses */}
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-navy/60 p-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-electric">
            Career T20 &amp; IPL Snapshot
          </h2>
          {player.ratings.hasBallByBall ? (
            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs tabular-nums">
              <div>
                <dt className="text-slateMuted">T20 Matches</dt>
                <dd className="mt-0.5 font-mono text-base font-bold text-offwhite">{player.stats.t20Matches ?? "N/A"}</dd>
              </div>
              <div>
                <dt className="text-slateMuted">T20 Runs / SR</dt>
                <dd className="mt-0.5 font-mono text-base font-bold text-offwhite">
                  {player.stats.t20Runs !== null ? `${player.stats.t20Runs} (${formatStat(player.stats.t20BatSr)})` : "N/A"}
                </dd>
              </div>
              <div>
                <dt className="text-slateMuted">T20 Wkts / Econ</dt>
                <dd className="mt-0.5 font-mono text-base font-bold text-offwhite">
                  {player.stats.t20Wickets !== null ? `${player.stats.t20Wickets} (${formatStat(player.stats.t20BowlEcon, 2)})` : "N/A"}
                </dd>
              </div>
              <div>
                <dt className="text-slateMuted">IPL Runs / Wkts</dt>
                <dd className="mt-0.5 font-mono text-base font-bold text-offwhite">
                  {player.stats.iplMatches
                    ? `${player.stats.iplRuns ?? 0}r / ${player.stats.iplWickets ?? 0}w`
                    : "No IPL record"}
                </dd>
              </div>
              <div>
                <dt className="text-slateMuted">2026 Season</dt>
                <dd className="mt-0.5 font-mono text-sm text-offwhite">
                  {player.stats.y2026Matches
                    ? `${player.stats.y2026Matches}m · ${player.stats.y2026Runs ?? 0}r · ${player.stats.y2026Wickets ?? 0}w`
                    : "No 2026 Cricsheet"}
                </dd>
              </div>
              <div>
                <dt className="text-slateMuted">Fielding (Ct / St)</dt>
                <dd className="mt-0.5 font-mono text-sm text-offwhite">
                  {player.stats.t20Catches ?? 0} / {player.stats.t20Stumpings ?? 0}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-4 text-xs leading-relaxed text-slateMuted">
              No Cricsheet ball-by-ball T20 dataset record exists for this player through 15 Dec 2026.
              Missing metrics are shown honestly as unavailable rather than coerced to zero.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-white/10 bg-navy/60 p-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
            Role Strengths &amp; Watchouts
          </h2>
          <div className="mt-4 space-y-2 text-xs">
            {player.ratings.strengths.map((s, i) => (
              <p key={i} className="rounded-lg bg-emerald-500/10 px-3 py-2 text-emerald-200">
                + {s}
              </p>
            ))}
            {player.ratings.weaknesses.map((w, i) => (
              <p key={i} className="rounded-lg bg-amber-500/10 px-3 py-2 text-amber-200">
                − {w}
              </p>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-navy/60 p-5">
          <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gavel">
            <ShieldCheck className="h-4 w-4" />
            Verified Eligibility Provenance
          </h2>
          <p className="mt-3 text-xs font-semibold text-offwhite">{player.eligibility.availabilityWindow}</p>
          <p className="mt-2 text-xs leading-relaxed text-slateMuted">{player.eligibility.evidence}</p>
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-slateMuted">
            <span>Confidence: {player.eligibility.confidence}</span>
            {player.eligibility.sourceUrl?.startsWith("http") && (
              <a
                href={player.eligibility.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-electric hover:underline"
              >
                Source ({player.eligibility.sourceDate})
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Advanced Statistics & Scenario Breakdown */}
      <div className="mt-8 rounded-2xl border border-white/15 bg-navy/40">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          aria-expanded={showAdvanced}
          className="flex w-full items-center justify-between px-6 py-4 text-left"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-electric" />
            <span className="font-serif text-lg font-semibold text-offwhite">
              See the Advanced Statistics &amp; Scenario Analysis
            </span>
          </div>
          {showAdvanced ? (
            <ChevronUp className="h-5 w-5 text-electric" />
          ) : (
            <ChevronDown className="h-5 w-5 text-slateMuted" />
          )}
        </button>

        {showAdvanced && (
          <div className="space-y-8 border-t border-white/10 p-6">
            {/* Rating Breakdown + Phase Chart */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slateMuted">
                  Skill Breakdown (0–100 Rating)
                </h3>
                <div className="mt-4 space-y-2.5">
                  {ratingBars.map((rb) => (
                    <div key={rb.label}>
                      <div className="flex justify-between text-xs">
                        <span className="text-offwhite/85">{rb.label}</span>
                        <span className="font-mono font-semibold text-electric">{rb.value.toFixed(1)}</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-midnight">
                        <div className="h-full rounded-full bg-electric" style={{ width: `${rb.value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slateMuted">
                  T20 Match Phase Impact (Powerplay / Middle / Death)
                </h3>
                <div className="mt-4 h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={phaseData}>
                      <XAxis dataKey="phase" stroke="#94A3B8" fontSize={12} />
                      <YAxis stroke="#94A3B8" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#080D18",
                          border: "1px solid rgba(255,255,255,0.15)",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="batSr" name="Batting Strike Rate" fill="#16B9E8" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="mt-2 text-[11px] text-slateMuted tabular-nums">
                  Bowling Phase Econ — PP: {formatStat(player.stats.phase.bowlPpEcon, 2)} · Mid:{" "}
                  {formatStat(player.stats.phase.bowlMidEcon, 2)} · Death:{" "}
                  {formatStat(player.stats.phase.bowlDeathEcon, 2)}
                </p>
              </div>
            </div>

            {/* Scenario Comparison (Conservative / Balanced / Aggressive) */}
            {bal && con && agg && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slateMuted">
                  Auction Scenario Sensitivity
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {[
                    ["Conservative", con],
                    ["Balanced (Primary)", bal],
                    ["Aggressive", agg],
                  ].map(([lbl, sc]) => {
                    const s = sc as NonNullable<typeof bal>;
                    return (
                      <div key={String(lbl)} className="rounded-xl border border-white/10 bg-midnight/70 p-4 text-xs">
                        <div className="font-semibold uppercase tracking-wider text-slateMuted">{String(lbl)}</div>
                        <div className="mt-1.5 font-mono text-lg font-bold text-gavel">
                          {s.destination} {s.estimatedPriceCr ? `· ${formatCrore(s.estimatedPriceCr)}` : ""}
                        </div>
                        <div className="mt-1 text-slateMuted">Bidders: {s.numBidders} ({s.competingBidders.join(", ") || "None"})</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Recent Competition-Season Table */}
            {player.stats.recentCompetitions.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slateMuted">
                  Recent Competition-by-Competition Record (Formats Explicitly Separated)
                </h3>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead>
                      <tr className="border-b border-white/10 text-slateMuted">
                        <th className="py-2 pr-4">Competition</th>
                        <th className="px-2 py-2">Format</th>
                        <th className="px-2 py-2">Season</th>
                        <th className="px-2 py-2">M</th>
                        <th className="px-2 py-2">Runs</th>
                        <th className="px-2 py-2">SR</th>
                        <th className="px-2 py-2">Wkts</th>
                        <th className="px-2 py-2">Econ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {player.stats.recentCompetitions.map((c, idx) => (
                        <tr key={idx}>
                          <td className="py-2 pr-4 font-semibold text-offwhite">{c.competition}</td>
                          <td className="px-2 py-2 text-electric">{c.format}</td>
                          <td className="px-2 py-2">{c.season}</td>
                          <td className="px-2 py-2">{c.matches}</td>
                          <td className="px-2 py-2">{c.runs ?? "—"}</td>
                          <td className="px-2 py-2">{c.sr !== null ? c.sr.toFixed(1) : "—"}</td>
                          <td className="px-2 py-2">{c.wickets ?? "—"}</td>
                          <td className="px-2 py-2">{c.econ !== null ? c.econ.toFixed(2) : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
