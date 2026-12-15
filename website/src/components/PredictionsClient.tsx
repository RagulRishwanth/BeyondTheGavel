"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Flame,
  Scale,
  Shuffle,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ALL_TEAMS, PLAYER_BY_ID, SUMMARY } from "@/lib/data";
import { TeamLogo } from "./TeamLogo";
import { PlayerAvatar } from "./PlayerAvatar";
import { ConfidenceBadge } from "./ConfidenceBadge";
import { SuitorLogos } from "./SuitorLogos";
import { FreezeBadge } from "./FreezeBadge";
import { PredictedVsActual, type ActualResult } from "./PredictedVsActual";
import {
  formatBuyback,
  formatCrore,
  formatProjectedReason,
  setCodeToPlain,
} from "@/lib/format";
import { unsoldWatchReason } from "@/lib/editorial";
import type { CompactPrediction } from "@/lib/types";

type ViewTab = "biggest" | "battles" | "bargains" | "unsold" | "wildcards" | "strategy" | "scenarios";

interface Filterable {
  playerId: string;
  basePriceCr: number;
  priceCr?: number;
  isOverseas?: boolean;
  destinationConfidence?: string;
  confidence?: string;
}

export function PredictionsClient({ actualResults = null }: { actualResults?: ActualResult[] | null }) {
  const [tab, setTab] = useState<ViewTab>("biggest");
  const [scenario, setScenario] = useState<"conservative" | "balanced" | "aggressive">("balanced");
  const [onlyOverseas, setOnlyOverseas] = useState(false);
  const [under2, setUnder2] = useState(false);
  const [highConf, setHighConf] = useState(false);
  const anyFilter = onlyOverseas || under2 || highConf;

  // Filters combine (AND) and update the list instantly.
  const applyFilters = <T extends Filterable>(items: T[]): T[] =>
    items.filter((it) => {
      const overseas = it.isOverseas ?? PLAYER_BY_ID[it.playerId]?.isOverseas ?? false;
      if (onlyOverseas && !overseas) return false;
      const price = it.priceCr ?? it.basePriceCr;
      if (under2 && !(price < 2)) return false;
      const conf = it.destinationConfidence ?? it.confidence;
      if (highConf && conf !== "HIGH") return false;
      return true;
    });

  const renderEmpty = (message?: string) => (
    <div className="rounded-2xl border border-white/10 bg-navy/50 p-6 text-sm text-slateMuted">
      {message || "No players match these filters."}{" "}
      <button
        type="button"
        onClick={() => {
          setOnlyOverseas(false);
          setUnder2(false);
          setHighConf(false);
        }}
        className="font-semibold text-electric hover:underline"
      >
        Clear filters
      </button>
    </div>
  );

  const renderFilterBar = (shown: number, total: number) => (
    <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Filter predictions">
      <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slateMuted">Filter</span>
      {(
        [
          ["Overseas only", onlyOverseas, setOnlyOverseas, "Show only overseas players"],
          ["Under ₹2 Cr", under2, setUnder2, "Projected price under ₹2 Cr (base price for unsold-watch players)"],
          ["High confidence", highConf, setHighConf, "Only players with HIGH Prediction Confidence"],
        ] as Array<[string, boolean, (v: boolean) => void, string]>
      ).map(([label, on, set, hint]) => (
        <button
          key={label}
          type="button"
          aria-pressed={on}
          title={hint}
          onClick={() => set(!on)}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            on
              ? "border-gavel bg-gavel text-midnight shadow"
              : "border-white/15 bg-navy/60 text-slateMuted hover:border-white/30 hover:text-offwhite"
          }`}
        >
          {label}
        </button>
      ))}
      <span className="ml-auto text-[11px] tabular-nums text-slateMuted">
        Showing {shown} of {total}
        {anyFilter && (
          <button
            type="button"
            onClick={() => {
              setOnlyOverseas(false);
              setUnder2(false);
              setHighConf(false);
            }}
            className="ml-2 font-semibold text-electric hover:underline"
          >
            Clear
          </button>
        )}
      </span>
    </div>
  );

  const strategyChartData = ALL_TEAMS.map((t) => ({
    team: t.code,
    startingPurse: t.purse.workingBaselineCr,
    expectedSpend: t.purse.expectedAuctionSpendCr,
    remaining: t.purse.projectedRemainingCr,
  })).sort((a, b) => b.startingPurse - a.startingPurse);

  const battlesShown = applyFilters(SUMMARY.biddingBattles);
  const unsoldShown = applyFilters(SUMMARY.unsoldWatch);

  const renderPredictionCards = (allItems: CompactPrediction[]) => {
    const items = applyFilters(allItems);
    return (
    <div>
    {renderFilterBar(items.length, allItems.length)}
    {items.length === 0 ? renderEmpty() : (
    <div className="grid gap-4 lg:grid-cols-2">
      {items.map((p) => {
        const full = PLAYER_BY_ID[p.playerId];
        return (
          <div
            key={p.playerId}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-navy/70 p-5 transition hover:border-electric/45"
          >
            <div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3.5">
                  <Link href={`/players/${p.playerId}`} className="shrink-0">
                    <PlayerAvatar
                      name={p.name}
                      country={p.country}
                      role={p.role}
                      image={full?.image}
                      size="sm"
                      showCredit={false}
                    />
                  </Link>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/players/${p.playerId}`}
                        className="font-serif text-xl font-semibold text-offwhite hover:text-electric sm:text-2xl"
                      >
                        {p.name}
                      </Link>
                    </div>
                    <p className="mt-0.5 text-xs text-slateMuted">
                      {setCodeToPlain(p.set, p.basePriceCr)} · {p.country} · Overall Rating{" "}
                      <strong className="text-electric">{p.quality}/100</strong>
                    </p>
                  </div>
                </div>

                <Link
                  href={`/teams/${p.destination}`}
                  className="flex self-start shrink-0 items-center gap-2.5 rounded-xl border border-gavel/30 bg-midnight/85 px-3 py-2 transition hover:border-gavel"
                >
                  <TeamLogo code={p.destination} size="sm" />
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-base font-bold text-gavel">{formatCrore(p.priceCr)}</div>
                    <div className="text-[10px] text-slateMuted">
                      {formatCrore(p.priceLowCr)}–{formatCrore(p.priceHighCr)}
                    </div>
                  </div>
                </Link>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-offwhite/85">
                {formatProjectedReason(p.reason, p.destination, p.playerId)}
              </p>
              {p.buybackExplanation && (
                <p className="mt-2 rounded-lg border border-electric/20 bg-electric/5 px-3 py-1.5 text-[11px] text-electric">
                  {formatBuyback(p.buybackExplanation)}
                </p>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <ConfidenceBadge kind="prediction" level={p.destinationConfidence} />
                <ConfidenceBadge kind="price" level={p.priceConfidence} />
              </div>
              {p.alternatives.length > 0 && (
                <div className="flex items-center gap-1.5 text-[11px] text-slateMuted">
                  <span>Other Suitors:</span>
                  {p.alternatives.map((a) => (
                    <Link
                      key={a}
                      href={`/teams/${a}`}
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-midnight px-2 py-0.5 font-mono text-[10px] font-semibold text-offwhite hover:border-electric"
                    >
                      <TeamLogo code={a} size="xs" />
                      {a}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
    )}
    </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-white/10 pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gavel">
          IPL 2027 Auction Intelligence · Pre-Auction Snapshot (15 Dec 2026)
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-offwhite sm:text-5xl">
          IPL 2027 Auction Predictions
        </h1>
        <p className="mt-3 max-w-3xl text-sm text-slateMuted sm:text-base">
          Where the marquee signings are headed, which players could spark multi-franchise bidding
          wars, and who represents the sharpest value across all 264 verified eligible candidates.
        </p>
        <FreezeBadge />

        {/* Sub-view Navigation Pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            ["biggest", "Biggest Buys", TrendingUp],
            ["battles", "Bidding Battles", Flame],
            ["bargains", "Potential Bargains", Sparkles],
            ["unsold", "Unsold Watch", Scale],
            ["wildcards", "Unexpected Destinations", Shuffle],
            ["strategy", "Franchise Spend Strategy", TrendingUp],
            ["scenarios", "Scenario Comparison", Scale],
          ].map(([key, label, Icon]) => {
            const Ic = Icon as React.ElementType;
            const active = tab === key;
            return (
              <button
                key={String(key)}
                type="button"
                onClick={() => setTab(key as ViewTab)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "border-electric bg-electric text-midnight shadow"
                    : "border-white/15 bg-navy/60 text-slateMuted hover:border-white/30 hover:text-offwhite"
                }`}
              >
                <Ic className="h-3.5 w-3.5" />
                {String(label)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Prediction Board */}
      <div className="mt-8">
        {tab === "biggest" && (
          <div>
            <h2 className="mb-5 font-serif text-2xl font-semibold text-offwhite">
              Biggest Predicted Acquisitions
            </h2>
            {renderPredictionCards(SUMMARY.biggestBuys as CompactPrediction[])}
          </div>
        )}

        {tab === "battles" && (
          <div id="battles" className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-offwhite">
              Bidding Battles ({SUMMARY.biddingBattles.length} Contested Players)
            </h2>
            {renderFilterBar(battlesShown.length, SUMMARY.biddingBattles.length)}
            {battlesShown.length === 0 && renderEmpty()}
            <div className="grid gap-4 lg:grid-cols-2">
              {battlesShown.map((b) => {
                const full = PLAYER_BY_ID[b.playerId];
                const escPct = Math.min(100, (b.escalationMultiple / 11) * 100);
                return (
                  <div
                    key={b.playerId}
                    className="rounded-2xl border border-gavel/25 bg-navy/75 p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5">
                        <Link href={`/players/${b.playerId}`} className="shrink-0">
                          <PlayerAvatar
                            name={b.name}
                            country={b.country}
                            role={b.role}
                            image={full?.image}
                            size="sm"
                            showCredit={false}
                          />
                        </Link>
                        <div>
                          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-gavel">
                            {b.numBidders} Franchises Battling · {b.escalationMultiple}× Base
                          </span>
                          <Link
                            href={`/players/${b.playerId}`}
                            className="mt-1 block font-serif text-2xl font-semibold text-offwhite hover:text-electric"
                          >
                            {b.name}
                          </Link>
                          <p className="text-xs text-slateMuted">
                            {b.role} · {b.country} · Base {formatCrore(b.basePriceCr)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-xl font-bold text-gavel">{formatCrore(b.priceCr)}</div>
                        <div className="text-[10px] text-slateMuted">
                          {formatCrore(b.priceLowCr)}–{formatCrore(b.priceHighCr)}
                        </div>
                      </div>
                    </div>

                    {/* Visual Bid Escalation Bar */}
                    <div className="mt-4">
                      <div className="flex justify-between text-[10px] font-mono text-slateMuted">
                        <span>Base {formatCrore(b.basePriceCr)}</span>
                        <span>Estimated Auction Value {formatCrore(b.priceCr)}</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-midnight">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-electric via-gavel to-rose-400"
                          style={{ width: `${escPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Top three suitors + "+N more" */}
                    <div className="mt-4">
                      <SuitorLogos codes={b.competingBidders} />
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slateMuted">
                      {formatProjectedReason(b.narrative, b.predictedWinner, b.playerId)}
                    </p>
                    <div className="mt-3 border-t border-white/10 pt-3">
                      <ConfidenceBadge kind="prediction" level={b.confidence} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "bargains" && (
          <div id="bargains">
            <h2 className="mb-5 font-serif text-2xl font-semibold text-offwhite">
              Potential Bargains &amp; High-Value Picks
            </h2>
            {renderPredictionCards(SUMMARY.potentialBargains as CompactPrediction[])}
          </div>
        )}

        {tab === "unsold" && (
          <div id="unsold">
            <h2 className="mb-2 font-serif text-2xl font-semibold text-offwhite">
              Potential Unsold Watch ({SUMMARY.unsoldWatch.length} Notable Names)
            </h2>
            <p className="mb-5 text-xs text-slateMuted">
              With only 68 slots (27 overseas) across 264 eligible candidates, high base prices or
              partial-season PSL availability put several recognizable names at real unsold risk.
            </p>
            {renderFilterBar(unsoldShown.length, SUMMARY.unsoldWatch.length)}
            {unsoldShown.length === 0 &&
              renderEmpty(
                highConf
                  ? "Unsold-watch players have no projected destination, so they have no Prediction Confidence to filter on."
                  : undefined
              )}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {unsoldShown.map((u) => {
                const full = PLAYER_BY_ID[u.playerId];
                return (
                  <Link
                    key={u.playerId}
                    href={`/players/${u.playerId}`}
                    className="rounded-2xl border border-white/10 bg-navy/60 p-4 transition hover:border-rose-400/45"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <PlayerAvatar
                          name={u.name}
                          country={u.country}
                          role={u.role}
                          image={full?.image}
                          size="sm"
                          showCredit={false}
                        />
                        <div>
                          <h3 className="font-serif text-lg font-semibold text-offwhite">{u.name}</h3>
                          <p className="text-xs text-slateMuted">
                            {u.role} · {u.country}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-rose-400/30 bg-rose-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-rose-200">
                        {formatCrore(u.basePriceCr)}
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-slateMuted">
                      {unsoldWatchReason(u)}
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-slateMuted tabular-nums">
                      <span>Overall Rating: <strong className="text-offwhite">{u.quality}</strong>/100</span>
                      <span>Closest Fits: {u.closestFitTeams.join(", ") || "—"}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {tab === "wildcards" && (
          <div>
            <h2 className="mb-5 font-serif text-2xl font-semibold text-offwhite">
              Unexpected Destinations &amp; Franchise Pivots
            </h2>
            {renderPredictionCards(SUMMARY.unexpectedDestinations as CompactPrediction[])}
          </div>
        )}

        {tab === "strategy" && (
          <div className="rounded-2xl border border-white/10 bg-navy/60 p-6">
            <h2 className="font-serif text-2xl font-semibold text-offwhite">
              Franchise Purse Allocation &amp; Spending Forecast
            </h2>
            <p className="mt-1 text-xs text-slateMuted">
              Comparison of 15 December 2026 starting purses vs. expected auction spend across all ten franchises.
            </p>
            <div className="mt-6 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={strategyChartData}>
                  <XAxis dataKey="team" stroke="#F2F4F8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={11} unit=" Cr" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#080D18",
                      border: "1px solid rgba(255,255,255,0.15)",
                      borderRadius: "10px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="startingPurse" name="15 Dec Purse (₹ Cr)" fill="#334155" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expectedSpend" name="Expected Spend (₹ Cr)" fill="#16B9E8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {tab === "scenarios" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif text-2xl font-semibold text-offwhite">
                Conservative / Balanced / Aggressive Scenario Comparison
              </h2>
              <div className="inline-flex rounded-full border border-white/15 bg-navy p-1">
                {(["conservative", "balanced", "aggressive"] as const).map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => setScenario(sc)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition ${
                      scenario === sc
                        ? "bg-gavel text-midnight shadow"
                        : "text-slateMuted hover:text-offwhite"
                    }`}
                  >
                    {sc}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {(["conservative", "balanced", "aggressive"] as const).map((sc) => {
                const d = SUMMARY.scenarios[sc];
                return (
                  <div
                    key={sc}
                    className={`rounded-2xl border p-5 ${
                      scenario === sc
                        ? "border-gavel bg-navy"
                        : "border-white/10 bg-navy/50"
                    }`}
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gavel">
                      {sc} Scenario
                    </p>
                    <div className="mt-3 font-mono text-2xl font-bold tabular-nums text-offwhite">
                      {formatCrore(d.totalSpendCr)}
                    </div>
                    <p className="mt-1 text-xs text-slateMuted tabular-nums">
                      {d.soldCount} sold · {d.unsoldCount} unsold · Avg {formatCrore(d.avgPriceCr)} ·{" "}
                      {d.vacantSlotsLeft} vacant slots
                    </p>
                  </div>
                );
              })}
            </div>

            {renderPredictionCards(SUMMARY.scenarios[scenario].topBuys as CompactPrediction[])}
          </div>
        )}
      </div>

      <PredictedVsActual results={actualResults} />
    </div>
  );
}

