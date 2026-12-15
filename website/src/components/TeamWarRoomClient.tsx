"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Gavel,
  Globe2,
  ShieldAlert,
  Target,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TeamRecord } from "@/lib/types";
import { ALL_TEAMS, IMAGE_BY_ASSET_ID, PLAYER_BY_ID } from "@/lib/data";
import { TeamLogo } from "./TeamLogo";
import { BlueprintReveal } from "./BlueprintReveal";
import { PlayerAvatar } from "./PlayerAvatar";
import { CricketPitchXI } from "./CricketPitchXI";
import { confidenceColor, formatCrore, formatProjectedReason } from "@/lib/format";

export function TeamWarRoomClient({ team }: { team: TeamRecord }) {
  const warRoomImg = IMAGE_BY_ASSET_ID["IMG-EDITORIAL-WARROOM"];

  const needChartData = [
    { role: "Death Pace", need: team.needs.deathPace },
    { role: "Frontline Pace", need: team.needs.pace },
    { role: "Frontline Spin", need: team.needs.spin },
    { role: "Finishers", need: team.needs.finisher },
    { role: "Openers", need: team.needs.opener },
    { role: "Middle Order", need: team.needs.middleOrder },
    { role: "Pace AR", need: team.needs.paceAllRounder },
    { role: "Spin AR", need: team.needs.spinAllRounder },
    { role: "Wicketkeeper", need: team.needs.wicketkeeper },
  ].sort((a, b) => b.need - a.need);

  return (
    <div className="bg-midnight pb-20">
      {/* Team Quick Switcher Strip */}
      <div className="border-b border-white/10 bg-[#070C16]">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/teams"
            className="mr-2 inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slateMuted hover:text-electric"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Teams
          </Link>
          {ALL_TEAMS.map((t) => (
            <Link
              key={t.code}
              href={`/teams/${t.code}`}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                t.code === team.code
                  ? "border-electric bg-electric/15 text-offwhite"
                  : "border-white/10 bg-navy/50 text-slateMuted hover:border-white/25 hover:text-offwhite"
              }`}
            >
              <TeamLogo code={t.code} size="xs" />
              <span>{t.code}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* War Room Hero with Blueprint Reveal */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-4">
              <TeamLogo code={team.code} size="xl" />
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-[0.22em]"
                  style={{ color: team.primaryColor === "#1B2133" ? "#D4AF37" : team.primaryColor }}
                >
                  Franchise War Room · IPL 2027
                </p>
                <h1 className="mt-1 font-serif text-3xl font-semibold text-offwhite sm:text-5xl">
                  {team.name}
                </h1>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-offwhite/85 sm:text-base">
              {team.strategySummary}
            </p>
            <p className="mt-2 text-xs text-slateMuted">Home Deck: {team.homeVenue}</p>

            {/* Purse & Vacancy Grid */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-navy/80 p-3.5">
                <div className="text-[10px] uppercase tracking-wider text-slateMuted">15 Dec Purse</div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-gavel">
                  {formatCrore(team.purse.workingBaselineCr)}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-navy/80 p-3.5">
                <div className="text-[10px] uppercase tracking-wider text-slateMuted">Open Slots</div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-offwhite">
                  {team.slots.available}
                  <span className="ml-1 text-xs font-normal text-electric">
                    ({team.slots.availableOverseas} OS)
                  </span>
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-navy/80 p-3.5">
                <div className="text-[10px] uppercase tracking-wider text-slateMuted">Projected Spend</div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-electric">
                  {formatCrore(team.purse.expectedAuctionSpendCr)}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-navy/80 p-3.5">
                <div className="text-[10px] uppercase tracking-wider text-slateMuted">Purse Left Post</div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-emerald-300">
                  {formatCrore(team.purse.projectedRemainingCr)}
                </div>
              </div>
            </div>

            <p className="mt-3 text-[11px] text-slateMuted">
              Purse Audit Note: {team.purse.reconciliationNote}
            </p>

            {/* Unavailable since retention callout (LSG Marsh / PBKS Jansen) */}
            {team.unavailableSinceRetention.length > 0 && (
              <div className="mt-4 rounded-xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-100">
                <div className="flex items-center gap-2 font-semibold text-amber-300">
                  <ShieldAlert className="h-4 w-4" />
                  Unavailable Since Official Retention (Removed from Active Squad)
                </div>
                {team.unavailableSinceRetention.map((u) => (
                  <p key={u.playerId} className="mt-1">
                    <strong>{u.name}</strong> ({u.role}) — {u.note} (Fee restored: +{formatCrore(u.salaryRestoredCr)}).
                  </p>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <BlueprintReveal
              src="/images/generated/war-room-editorial.webp"
              alt={`${team.name} tactical war room visual`}
              blueprintTitle={`${team.code} TACTICAL BLUEPRINT`}
              blueprintMeta={`${team.slots.activeRetained} RETAINED · ${team.slots.available} SLOTS`}
              credit={
                warRoomImg
                  ? {
                      subject: warRoomImg.subject,
                      creator: warRoomImg.creator,
                      source: warRoomImg.source,
                      licence: warRoomImg.licence,
                      retrievalDate: warRoomImg.retrieval_date,
                    }
                  : undefined
              }
              className="h-72 sm:h-96"
            />
          </div>
        </div>
      </section>

      {/* Squad Gaps + Role-Wise Distribution + Urgency Chart */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Role-Wise Squad Distribution (Active Retained + Predicted Buys) */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[
            [
              "Batters",
              team.activeRetainedSquad.filter((p) =>
                ["Opener", "Top-Order Batter", "Middle-Order Batter", "Finisher", "Specialist Batter"].includes(p.role)
              ).length,
              team.predictedBuys.filter((p) =>
                ["Opener", "Top-Order Batter", "Middle-Order Batter", "Finisher", "Specialist Batter"].includes(p.role)
              ).length,
            ],
            [
              "Wicketkeepers",
              team.activeRetainedSquad.filter((p) => p.isSpecialistWk).length,
              team.predictedBuys.filter((p) => p.role === "Wicketkeeper-Batter").length,
            ],
            [
              "All-Rounders",
              team.activeRetainedSquad.filter((p) => p.role.includes("All-Rounder")).length,
              team.predictedBuys.filter((p) => p.role.includes("All-Rounder")).length,
            ],
            [
              "Fast Bowlers",
              team.activeRetainedSquad.filter((p) =>
                ["Fast Bowler", "Death-Over Specialist"].includes(p.role)
              ).length,
              team.predictedBuys.filter((p) =>
                ["Fast Bowler", "Death-Over Specialist"].includes(p.role)
              ).length,
            ],
            [
              "Spinners",
              team.activeRetainedSquad.filter((p) => p.role === "Spinner").length,
              team.predictedBuys.filter((p) => p.role === "Spinner").length,
            ],
          ].map(([label, retCnt, buyCnt]) => (
            <div key={String(label)} className="rounded-xl border border-white/10 bg-navy/60 px-4 py-3">
              <div className="text-[11px] uppercase tracking-wider text-slateMuted">{String(label)}</div>
              <div className="mt-1 flex items-baseline gap-2 font-mono tabular-nums">
                <span className="text-xl font-bold text-offwhite">{Number(retCnt) + Number(buyCnt)}</span>
                <span className="text-[11px] text-slateMuted">
                  {retCnt} ret{Number(buyCnt) > 0 ? ` + ${buyCnt} new` : ""}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-white/10 bg-navy/60 p-6 lg:col-span-5">
            <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-electric">
              <Target className="h-4 w-4" />
              What {team.code} Needs in Goa
            </h2>
            <div className="mt-4 space-y-4 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                  Essential Requirements
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {team.essentialRequirements.map((r) => (
                    <span
                      key={r}
                      className="rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-200"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Optional Upgrades &amp; Depth
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {team.optionalRequirements.map((r) => (
                    <span
                      key={r}
                      className="rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-200"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Strongest Retained Departments
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {team.strongestAreas.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-navy/60 p-6 lg:col-span-7">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-slateMuted">
              Department Gap Urgency Index (0–100 · Higher = Greater Auction Priority)
            </h2>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={needChartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <XAxis type="number" domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                  <YAxis dataKey="role" type="category" stroke="#F2F4F8" fontSize={11} width={96} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#080D18",
                      border: "1px solid rgba(255,255,255,0.15)",
                      borderRadius: "10px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="need" name="Gap Urgency" radius={[0, 6, 6, 0]}>
                    {needChartData.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={entry.need >= 78 ? "#F43F5E" : entry.need >= 60 ? "#F2B84B" : "#16B9E8"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* PREDICTED PLAYING XI (Interactive Cricket Pitch!) */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <CricketPitchXI
          bestXI={team.predictedXI.best_xi}
          alternativeXI={team.predictedXI.alternative_xi}
          teamColor={team.primaryColor}
          teamCode={team.code}
        />
      </section>

      {/* Predicted Auction Acquisitions + Alternative Targets */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gavel">
                  <Gavel className="h-4 w-4" />
                  Model Projections · Balanced Scenario
                </p>
                <h2 className="mt-1 font-serif text-3xl font-semibold text-offwhite">
                  Predicted Acquisitions ({team.predictedBuys.length})
                </h2>
              </div>
              <span className="font-mono text-sm font-bold text-gavel">
                Total: {formatCrore(team.purse.expectedAuctionSpendCr)}
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {team.predictedBuys.map((b) => {
                const full = PLAYER_BY_ID[b.playerId];
                return (
                  <Link
                    key={b.playerId}
                    href={`/players/${b.playerId}`}
                    className="block rounded-2xl border border-white/10 bg-navy/70 p-4 transition hover:border-gavel/50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <PlayerAvatar
                          name={b.name}
                          country={b.country}
                          role={b.role}
                          image={full?.image}
                          accentColor={team.primaryColor}
                          size="sm"
                          showCredit={false}
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-serif text-xl font-semibold text-offwhite">
                              {b.name}
                            </h3>
                            {b.isOverseas && (
                              <span className="inline-flex items-center gap-0.5 rounded bg-electric/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-electric">
                                <Globe2 className="h-2.5 w-2.5" />
                                OS
                              </span>
                            )}
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${confidenceColor(b.confidence)}`}>
                              {b.confidence}
                            </span>
                          </div>
                          <p className="text-xs text-slateMuted">
                            {b.role} · {b.country} · Overall Rating {b.quality}/100 · {b.numBidders} bidder(s)
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right font-mono tabular-nums">
                        <div className="text-lg font-bold text-gavel">{formatCrore(b.priceCr)}</div>
                        <div className="text-[10px] text-slateMuted">
                          {formatCrore(b.priceLowCr)}–{formatCrore(b.priceHighCr)}
                        </div>
                      </div>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-offwhite/80">
                      {formatProjectedReason(b.reason, team.code)}
                    </p>
                    {b.buybackExplanation && (
                      <p className="mt-1.5 text-[11px] text-electric">{b.buybackExplanation}</p>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric">
              Contingency Board
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-offwhite">
              Alternative Targets
            </h2>
            <p className="mt-1 text-xs text-slateMuted">
              High-compatibility backup options if primary bidding wars exceed {team.code}’s ceiling.
            </p>

            <div className="mt-5 space-y-3">
              {team.alternativeTargets.map((alt) => {
                const full = PLAYER_BY_ID[alt.playerId];
                return (
                  <Link
                    key={alt.playerId}
                    href={`/players/${alt.playerId}`}
                    className="block rounded-xl border border-white/10 bg-navy/50 p-4 transition hover:border-electric/50"
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5">
                        <PlayerAvatar
                          name={alt.name}
                          country={full?.country || "India"}
                          role={alt.role}
                          image={full?.image}
                          size="xs"
                          showCredit={false}
                        />
                        <div>
                          <span className="font-semibold text-offwhite">{alt.name}</span>
                          <span className="ml-2 text-xs text-slateMuted">{alt.role}</span>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-bold text-electric">
                        Team Fit {alt.fitIndex}/100 · {formatCrore(alt.estPriceCr)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] text-slateMuted">{alt.explanation}</p>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Current Active Retained Squad Grid */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
              <Users className="h-4 w-4" />
              Verified Active Roster (As of 15 Dec 2026)
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-offwhite">
              Active Retained Squad ({team.activeRetainedSquad.length} Players · {team.slots.activeOverseas} Overseas)
            </h2>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {team.activeRetainedSquad.map((p) => {
            const full = PLAYER_BY_ID[p.playerId];
            return (
              <Link
                key={p.playerId}
                href={`/players/${p.playerId}`}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-navy/60 p-3 transition hover:border-electric/50"
              >
                <PlayerAvatar
                  name={p.name}
                  country={full?.country || "India"}
                  role={p.role}
                  image={full?.image}
                  accentColor={team.primaryColor}
                  size="sm"
                  showCredit={false}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <span className="truncate text-sm font-semibold text-offwhite">{p.name}</span>
                    {p.isOverseas && (
                      <span className="rounded bg-electric/20 px-1 font-mono text-[9px] font-bold text-electric">
                        OS
                      </span>
                    )}
                    {p.isTraded && (
                      <span className="rounded bg-gavel/20 px-1 font-mono text-[9px] font-bold text-gavel">
                        T
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slateMuted">{p.role}</div>
                  <div className="mt-0.5 flex items-center justify-between font-mono text-[11px] tabular-nums">
                    <span className="text-emerald-300">{formatCrore(p.salaryCr)}</span>
                    <span className="text-slateMuted">Rating {p.quality}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
