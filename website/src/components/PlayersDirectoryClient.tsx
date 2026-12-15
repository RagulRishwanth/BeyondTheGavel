"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpDown, Columns3, Search, SlidersHorizontal, X } from "lucide-react";
import { ALL_PLAYERS, AUCTION_PLAYERS } from "@/lib/data";
import { PlayerAvatar } from "./PlayerAvatar";
import { TeamLogo } from "./TeamLogo";
import { eligibilityBadgeStyle, formatCrore, formatStat, setCodeToPlain } from "@/lib/format";
import type { PlayerRecord } from "@/lib/types";

export function PlayersDirectoryClient() {
  const [poolTab, setPoolTab] = useState<"AUCTION" | "RETAINED" | "ALL">("AUCTION");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("ALL");
  const [country, setCountry] = useState("ALL");
  const [baseBand, setBaseBand] = useState("ALL");
  const [capped, setCapped] = useState("ALL");
  const [eligibility, setEligibility] = useState("ALL");
  const [prevTeam, setPrevTeam] = useState("ALL");
  const [predTeam, setPredTeam] = useState("ALL");
  const [sortBy, setSortBy] = useState<"quality" | "price" | "base" | "serial">("quality");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [pageSize, setPageSize] = useState(36);

  const poolSource = useMemo(() => {
    if (poolTab === "AUCTION") return AUCTION_PLAYERS;
    if (poolTab === "RETAINED") return ALL_PLAYERS.filter((p) => p.poolCategory === "RETAINED_2027");
    return ALL_PLAYERS;
  }, [poolTab]);

  const roles = useMemo(
    () => Array.from(new Set(ALL_PLAYERS.map((p) => p.primaryRole))).sort(),
    []
  );
  const countries = useMemo(
    () => Array.from(new Set(AUCTION_PLAYERS.map((p) => p.country))).sort(),
    []
  );
  const teamCodes = ["CSK", "DC", "GT", "KKR", "LSG", "MI", "PBKS", "RR", "RCB", "SRH"];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return poolSource
      .filter((p) => {
        if (q && !p.name.toLowerCase().includes(q) && !p.country.toLowerCase().includes(q) && !p.primaryRole.toLowerCase().includes(q)) {
          return false;
        }
        if (role !== "ALL" && p.primaryRole !== role) return false;
        if (country !== "ALL") {
          if (country === "OVERSEAS" && !p.isOverseas) return false;
          if (country !== "OVERSEAS" && p.country !== country) return false;
        }
        if (baseBand !== "ALL") {
          const bp = p.basePriceLakh || 0;
          if (baseBand === "200" && bp < 200) return false;
          if (baseBand === "100-150" && (bp < 100 || bp > 150)) return false;
          if (baseBand === "50-75" && (bp < 50 || bp > 75)) return false;
          if (baseBand === "30-40" && (bp <= 0 || bp > 40)) return false;
        }
        if (capped !== "ALL") {
          if (capped === "Capped" && p.cappedStatus !== "Capped") return false;
          if (capped === "Uncapped" && p.cappedStatus === "Capped") return false;
        }
        if (eligibility !== "ALL" && p.eligibility.status !== eligibility) return false;
        if (prevTeam !== "ALL" && p.ipl2026Team !== prevTeam && p.releasedFromTeam !== prevTeam && p.retainedTeam !== prevTeam) {
          return false;
        }
        if (predTeam !== "ALL") {
          const dest = p.predictions?.balanced?.destination || "";
          if (dest !== predTeam) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price") {
          const pa = a.predictions?.balanced?.estimatedPriceCr ?? a.retainedSalaryCr ?? -1;
          const pb = b.predictions?.balanced?.estimatedPriceCr ?? b.retainedSalaryCr ?? -1;
          return pb - pa;
        }
        if (sortBy === "base") {
          return (b.basePriceLakh || 0) - (a.basePriceLakh || 0);
        }
        if (sortBy === "serial") {
          return (a.auctionSerial || 999) - (b.auctionSerial || 999);
        }
        return (b.ratings.overall || 0) - (a.ratings.overall || 0);
      });
  }, [poolSource, search, role, country, baseBand, capped, eligibility, prevTeam, predTeam, sortBy]);

  const comparePlayers = useMemo(
    () =>
      compareIds
        .map((id) => ALL_PLAYERS.find((p) => p.id === id))
        .filter((p): p is PlayerRecord => Boolean(p)),
    [compareIds]
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const resetFilters = () => {
    setSearch("");
    setRole("ALL");
    setCountry("ALL");
    setBaseBand("ALL");
    setCapped("ALL");
    setEligibility("ALL");
    setPrevTeam("ALL");
    setPredTeam("ALL");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-electric">
            The Scouting Room · 15 Dec 2026 Snapshot
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-offwhite sm:text-5xl">
            Player Intelligence Database
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slateMuted sm:text-base">
            Explore all 282 official IPL 2027 auction entries alongside 182 active retained squad
            members. Filter by role, country, availability, or predicted destination — and compare
            up to three players side by side.
          </p>
        </div>

        {/* Pool Switcher */}
        <div className="inline-flex rounded-full border border-white/15 bg-navy p-1">
          {[
            ["AUCTION", "Auction List (282)"],
            ["RETAINED", "Active Retained (182)"],
            ["ALL", "All Master (491)"],
          ].map(([key, lbl]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setPoolTab(key as "AUCTION" | "RETAINED" | "ALL");
                setPageSize(36);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                poolTab === key
                  ? "bg-electric text-midnight shadow"
                  : "text-slateMuted hover:text-offwhite"
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Side-by-Side Player Comparison Panel (2 or 3 players) */}
      {comparePlayers.length > 0 && (
        <div className="mt-8 rounded-2xl border border-electric/35 bg-navy/90 p-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-electric">
              <Columns3 className="h-4 w-4" />
              Head-to-Head Scouting Comparison ({comparePlayers.length}/3)
            </div>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs text-slateMuted hover:text-rose-300"
            >
              Clear comparison
            </button>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slateMuted">
                  <th className="py-2 pr-4 font-medium">Metric</th>
                  {comparePlayers.map((cp) => (
                    <th key={cp.id} className="px-3 py-2 font-serif text-base font-semibold text-offwhite">
                      <div className="flex items-center justify-between gap-2">
                        <Link href={`/players/${cp.id}`} className="hover:text-electric">
                          {cp.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleCompare(cp.id)}
                          aria-label={`Remove ${cp.name} from comparison`}
                          className="rounded p-0.5 text-slateMuted hover:text-rose-300"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 tabular-nums">
                <tr>
                  <td className="py-2 pr-4 text-slateMuted">Role &amp; Country</td>
                  {comparePlayers.map((cp) => (
                    <td key={cp.id} className="px-3 py-2 text-offwhite">
                      {cp.primaryRole} · {cp.country}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-slateMuted">Eligibility Status</td>
                  {comparePlayers.map((cp) => (
                    <td key={cp.id} className="px-3 py-2">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${eligibilityBadgeStyle(cp.eligibility.status).classes}`}>
                        {eligibilityBadgeStyle(cp.eligibility.status).shortLabel}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-slateMuted">Overall Rating (0–100)</td>
                  {comparePlayers.map((cp) => (
                    <td key={cp.id} className="px-3 py-2 font-mono font-bold text-electric">
                      {formatStat(cp.ratings.overall)}/100{!cp.ratings.hasBallByBall ? " (Limited Data)" : ""}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-slateMuted">T20 Batting (Runs / SR / Avg)</td>
                  {comparePlayers.map((cp) => (
                    <td key={cp.id} className="px-3 py-2 font-mono text-offwhite">
                      {cp.stats.t20Runs !== null
                        ? `${cp.stats.t20Runs} / ${formatStat(cp.stats.t20BatSr)} / ${formatStat(cp.stats.t20BatAvg)}`
                        : "Unavailable"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-slateMuted">T20 Bowling (Wkts / Econ)</td>
                  {comparePlayers.map((cp) => (
                    <td key={cp.id} className="px-3 py-2 font-mono text-offwhite">
                      {cp.stats.t20Wickets !== null
                        ? `${cp.stats.t20Wickets} wkts / ${formatStat(cp.stats.t20BowlEcon, 2)}`
                        : "Unavailable"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-slateMuted">Recent Form Rating (2024–26)</td>
                  {comparePlayers.map((cp) => (
                    <td key={cp.id} className="px-3 py-2 font-mono text-offwhite">
                      {formatStat(cp.ratings.recentForm)}/100
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-slateMuted">Projected Destination &amp; Est. Value</td>
                  {comparePlayers.map((cp) => (
                    <td key={cp.id} className="px-3 py-2 font-mono font-semibold text-gavel">
                      {cp.predictions?.balanced
                        ? `${cp.predictions.balanced.destination}${
                            cp.predictions.balanced.estimatedPriceCr
                              ? ` · ${formatCrore(cp.predictions.balanced.estimatedPriceCr)}`
                              : ""
                          }`
                        : cp.retainedTeam
                        ? `Retained (${cp.retainedTeam} · ${formatCrore(cp.retainedSalaryCr)})`
                        : "Excluded / Not Listed"}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Search & Multi-Facet Filter Bar */}
      <div className="mt-8 rounded-2xl border border-white/10 bg-navy/60 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slateMuted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search player name, country, or role..."
              aria-label="Search players"
              className="w-full rounded-xl border border-white/15 bg-midnight py-2.5 pl-10 pr-4 text-sm text-offwhite placeholder:text-slateMuted focus:border-electric focus:outline-none"
            />
          </div>

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            aria-label="Filter by role"
            className="rounded-xl border border-white/15 bg-midnight px-3 py-2.5 text-xs text-offwhite focus:border-electric focus:outline-none md:col-span-2"
          >
            <option value="ALL">All Roles</option>
            {roles.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            aria-label="Filter by country"
            className="rounded-xl border border-white/15 bg-midnight px-3 py-2.5 text-xs text-offwhite focus:border-electric focus:outline-none md:col-span-2"
          >
            <option value="ALL">All Countries</option>
            <option value="India">India Only</option>
            <option value="OVERSEAS">All Overseas</option>
            {countries.filter((c) => c !== "India").map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={eligibility}
            onChange={(e) => setEligibility(e.target.value)}
            aria-label="Filter by eligibility status"
            className="rounded-xl border border-white/15 bg-midnight px-3 py-2.5 text-xs text-offwhite focus:border-electric focus:outline-none md:col-span-2"
          >
            <option value="ALL">All Eligibility</option>
            <option value="ELIGIBLE">Available (Eligible)</option>
            <option value="PARTIALLY_AVAILABLE">Partial Availability</option>
            <option value="AUCTION_WITHDRAWN">Withdrawn</option>
            <option value="AVAILABILITY_UNVERIFIED">Needs Confirmation</option>
            <option value="RETIRED_FROM_IPL">Retired from IPL</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "quality" | "price" | "base" | "serial")}
            aria-label="Sort players"
            className="rounded-xl border border-white/15 bg-midnight px-3 py-2.5 text-xs text-offwhite focus:border-electric focus:outline-none md:col-span-2"
          >
            <option value="quality">Sort: Overall Rating</option>
            <option value="price">Sort: Estimated Auction Value</option>
            <option value="base">Sort: Base Price</option>
            <option value="serial">Sort: Auction Set Order</option>
          </select>
        </div>

        {/* Secondary filter row */}
        <div className="mt-3 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-3 text-xs">
          <span className="inline-flex items-center gap-1 text-slateMuted">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Refine:
          </span>
          <select
            value={baseBand}
            onChange={(e) => setBaseBand(e.target.value)}
            aria-label="Filter by base price"
            className="rounded-lg border border-white/10 bg-midnight px-2.5 py-1.5 text-xs text-offwhite"
          >
            <option value="ALL">Any Base Price</option>
            <option value="200">₹2.00 Cr Marquee</option>
            <option value="100-150">₹1.00–1.50 Cr</option>
            <option value="50-75">₹50L–75L</option>
            <option value="30-40">₹30L–40L Uncapped</option>
          </select>

          <select
            value={capped}
            onChange={(e) => setCapped(e.target.value)}
            aria-label="Filter by capped status"
            className="rounded-lg border border-white/10 bg-midnight px-2.5 py-1.5 text-xs text-offwhite"
          >
            <option value="ALL">Capped &amp; Uncapped</option>
            <option value="Capped">Capped Only</option>
            <option value="Uncapped">Uncapped Only</option>
          </select>

          <select
            value={prevTeam}
            onChange={(e) => setPrevTeam(e.target.value)}
            aria-label="Filter by previous franchise"
            className="rounded-lg border border-white/10 bg-midnight px-2.5 py-1.5 text-xs text-offwhite"
          >
            <option value="ALL">Any Previous Team</option>
            {teamCodes.map((tc) => (
              <option key={tc} value={tc}>Prev: {tc}</option>
            ))}
          </select>

          <select
            value={predTeam}
            onChange={(e) => setPredTeam(e.target.value)}
            aria-label="Filter by predicted destination"
            className="rounded-lg border border-white/10 bg-midnight px-2.5 py-1.5 text-xs text-offwhite"
          >
            <option value="ALL">Any Predicted Dest.</option>
            <option value="UNSOLD">Predicted Unsold</option>
            {teamCodes.map((tc) => (
              <option key={tc} value={tc}>Dest: {tc}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={resetFilters}
            className="ml-auto text-xs font-medium text-electric hover:underline"
          >
            Reset all filters
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-6 flex items-center justify-between text-xs text-slateMuted">
        <span className="tabular-nums">
          Showing <strong className="text-offwhite">{Math.min(pageSize, filtered.length)}</strong> of{" "}
          <strong className="text-offwhite">{filtered.length}</strong> players
        </span>
        <span className="inline-flex items-center gap-1">
          <ArrowUpDown className="h-3 w-3" />
          Click &ldquo;Compare&rdquo; on up to 3 cards for side-by-side analysis
        </span>
      </div>

      {/* Player Portrait Grid */}
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.slice(0, pageSize).map((p) => {
          const badge = eligibilityBadgeStyle(p.eligibility.status);
          const pred = p.predictions?.balanced;
          const isCompared = compareIds.includes(p.id);
          return (
            <div
              key={p.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-navy/65 p-4 transition hover:border-electric/45 hover:bg-navy"
            >
              <Link href={`/players/${p.id}`} className="block">
                <div className="relative">
                  <PlayerAvatar
                    name={p.name}
                    country={p.country}
                    role={p.primaryRole}
                    image={p.image}
                    size="md"
                  />
                  <span
                    className={`absolute bottom-2.5 left-2.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-md ${badge.classes}`}
                  >
                    {badge.shortLabel}
                  </span>
                  {p.inOfficialAuctionList ? (
                    <span className="absolute left-2.5 top-2.5 rounded-full border border-white/15 bg-midnight/75 px-2.5 py-0.5 font-mono text-[10px] text-offwhite backdrop-blur-md">
                      {setCodeToPlain(p.auctionSet, p.basePriceCr)}
                    </span>
                  ) : (
                    p.retainedTeam && (
                      <span className="absolute left-2.5 top-2.5 rounded-full border border-emerald-400/30 bg-midnight/80 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300 backdrop-blur-md">
                        Retained · {p.retainedTeam}
                      </span>
                    )
                  )}
                </div>

                <div className="mt-3.5 flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-offwhite group-hover:text-electric">
                      {p.name}
                    </h2>
                    <p className="text-xs text-slateMuted">
                      {p.country} · {p.primaryRole}
                      {p.age ? ` · Age ${p.age}` : ""}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-midnight/80 px-2.5 py-1 text-right font-mono tabular-nums">
                    <div className="text-sm font-bold text-electric">{formatStat(p.ratings.overall)}</div>
                    <div className="text-[9px] uppercase text-slateMuted">
                      {p.ratings.hasBallByBall ? "Overall" : "Limited"}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] tabular-nums text-offwhite/80">
                  <span>Form: <strong className="text-offwhite">{formatStat(p.ratings.recentForm)}</strong></span>
                  <span>·</span>
                  <span>
                    {p.stats.t20Matches
                      ? `${p.stats.t20Matches} T20s`
                      : "Limited ball-by-ball"}
                  </span>
                  {p.releasedFromTeam && (
                    <>
                      <span>·</span>
                      <span className="text-amber-300">Rel: {p.releasedFromTeam}</span>
                    </>
                  )}
                </div>
              </Link>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                <div className="flex items-center gap-2 text-xs">
                  {pred ? (
                    pred.status === "SOLD" ? (
                      <>
                        <TeamLogo code={pred.destination} size="xs" />
                        <span className="font-semibold text-offwhite">{pred.destination}</span>
                        <span className="font-mono font-bold text-gavel">
                          {formatCrore(pred.estimatedPriceCr)}
                        </span>
                      </>
                    ) : (
                      <span className="font-mono text-xs text-slateMuted">Projected: Unsold</span>
                    )
                  ) : p.retainedTeam ? (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-300">
                      <TeamLogo code={p.retainedTeam} size="xs" />
                      {formatCrore(p.retainedSalaryCr)}
                    </span>
                  ) : (
                    <span className="text-xs text-rose-300">{badge.shortLabel}</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => toggleCompare(p.id)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    isCompared
                      ? "border-electric bg-electric text-midnight"
                      : "border-white/15 text-slateMuted hover:border-electric/50 hover:text-offwhite"
                  }`}
                >
                  {isCompared ? "Comparing ✓" : "+ Compare"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length > pageSize && (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => setPageSize((s) => s + 36)}
            className="rounded-full border border-electric/40 bg-electric/10 px-6 py-3 text-sm font-semibold text-electric transition hover:bg-electric hover:text-midnight"
          >
            Load more players ({filtered.length - pageSize} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
