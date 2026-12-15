import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Flame,
  Globe2,
  Scale,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { ParticleScatterHero } from "@/components/ParticleScatterHero";
import { BlueprintReveal } from "@/components/BlueprintReveal";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { TeamLogo } from "@/components/TeamLogo";
import {
  ALL_TEAMS,
  AUCTION_PLAYERS,
  IMAGE_BY_ASSET_ID,
  PLAYER_BY_ID,
  SUMMARY,
} from "@/lib/data";
import {
  confidenceColor,
  eligibilityBadgeStyle,
  formatCrore,
  formatProjectedReason,
} from "@/lib/format";

export default function HomePage() {
  // Featured marquee players everyone is watching (verified top 6 eligible auction stars)
  const featuredIds = [
    "IPL27-006", // Shimron Hetmyer
    "IPL27-026", // Trent Boult
    "IPL27-025", // Matheesha Pathirana
    "IPL27-015", // Wanindu Hasaranga
    "IPL27-023", // Deepak Chahar
    "IPL27-022", // Avesh Khan
  ];
  const featuredPlayers = featuredIds
    .map((id) => PLAYER_BY_ID[id])
    .filter(Boolean);

  const battles = SUMMARY.biddingBattles.slice(0, 4);
  const topPurchases = SUMMARY.biggestBuys.slice(0, 6);
  const bargains = SUMMARY.potentialBargains.slice(0, 4);
  const unsold = SUMMARY.unsoldWatch.slice(0, 4);

  const gavelImg = IMAGE_BY_ASSET_ID["IMG-EDITORIAL-GAVEL"];

  const withdrawnList = AUCTION_PLAYERS.filter(
    (p) => p.eligibility.status === "AUCTION_WITHDRAWN"
  );
  const partialList = AUCTION_PLAYERS.filter(
    (p) => p.eligibility.status === "PARTIALLY_AVAILABLE"
  );

  return (
    <div className="bg-midnight">
      {/* HERO: Full-bleed Night Stadium + Signature Animation 01 (Particle Scatter) */}
      <ParticleScatterHero />

      {/* A. FEATURED PLAYERS EVERYONE IS WATCHING */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-electric">
              01 · The Scouting Spotlight
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-offwhite sm:text-5xl">
              The Players Everyone Is Watching
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-slateMuted sm:text-base">
              Six headline auction names verified eligible as of 15 December 2026 — scored across
              1.6 million Cricsheet T20 deliveries and matched to live franchise gaps.
            </p>
          </div>
          <Link
            href="/players"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric hover:underline"
          >
            Browse all 282 auction names
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredPlayers.map((p) => {
            const pred = p.predictions?.balanced;
            const eligBadge = eligibilityBadgeStyle(p.eligibility.status);
            return (
              <Link
                key={p.id}
                href={`/players/${p.id}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-navy/70 p-4 transition duration-300 hover:-translate-y-1 hover:border-electric/45 hover:bg-navy"
              >
                <div className="relative">
                  <PlayerAvatar
                    name={p.name}
                    country={p.country}
                    role={p.primaryRole}
                    image={p.image}
                    size="md"
                  />
                  <span
                    className={`absolute bottom-2.5 left-2.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-md ${eligBadge.classes}`}
                  >
                    {eligBadge.shortLabel}
                  </span>
                  <span className="absolute left-2.5 top-2.5 rounded-full border border-white/15 bg-midnight/75 px-2.5 py-0.5 font-mono text-[10px] font-bold text-gavel backdrop-blur-md">
                    SET {p.auctionSet} · BASE {formatCrore(p.basePriceCr)}
                  </span>
                </div>

                <div className="mt-4 flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-xl font-semibold text-offwhite group-hover:text-electric">
                          {p.name}
                        </h3>
                        <p className="text-xs text-slateMuted">
                          {p.country} · {p.primaryRole}
                        </p>
                      </div>
                      <div className="rounded-xl border border-electric/25 bg-midnight/80 px-2.5 py-1 text-right font-mono tabular-nums">
                        <div className="text-sm font-bold text-electric">{p.ratings.overall}</div>
                        <div className="text-[9px] uppercase text-slateMuted">Overall</div>
                      </div>
                    </div>

                    {p.stats.t20Matches && (
                      <p className="mt-3 text-xs text-offwhite/80 tabular-nums">
                        {p.stats.t20Matches} T20s ·{" "}
                        {p.primaryRole.includes("Bowler") ||
                        p.primaryRole === "Death-Over Specialist" ||
                        p.primaryRole === "Spinner"
                          ? `${p.stats.t20Wickets} wkts · Econ ${p.stats.t20BowlEcon}`
                          : p.primaryRole.includes("All-Rounder")
                          ? `${p.stats.t20Runs} runs · ${p.stats.t20Wickets} wkts`
                          : `${p.stats.t20Runs} runs · SR ${p.stats.t20BatSr}`}
                      </p>
                    )}
                  </div>

                  {pred && (
                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase tracking-wider text-slateMuted">
                          Projected Destination
                        </span>
                        <TeamLogo code={pred.destination} size="xs" />
                        <span className="text-xs font-bold text-offwhite">{pred.destination}</span>
                      </div>
                      <span className="font-mono text-sm font-bold tabular-nums text-gavel">
                        {formatCrore(pred.estimatedPriceCr)}
                      </span>
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Eligibility Transparency Ribbon */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/20 bg-amber-500/5 px-5 py-3.5 text-xs">
          <div className="flex items-center gap-2 text-amber-200">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              <strong>Eligibility Gate Active:</strong>{" "}
              {withdrawnList.map((p) => p.name).join(", ")} excluded as confirmed PSL withdrawals;{" "}
              {partialList.map((p) => p.name).join(" & ")} flagged partial availability (post-2 May 2027).
            </span>
          </div>
          <Link href="/research#eligibility" className="font-semibold text-electric hover:underline">
            Inspect full audit →
          </Link>
        </div>
      </section>

      {/* B. BIGGEST PREDICTED AUCTION BATTLES */}
      <section className="border-y border-white/10 bg-[#0B1424] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-gavel">
                <Flame className="h-3.5 w-3.5" />
                02 · Bidding Room Flashpoints
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-offwhite sm:text-5xl">
                The Biggest Predicted Bidding Wars
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-slateMuted sm:text-base">
                Where multiple well-funded war rooms share the exact same tactical hole — driving
                ascending bids far past base reserve prices.
              </p>
            </div>
            <Link
              href="/predictions#battles"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric hover:underline"
            >
              See all {SUMMARY.biddingBattles.length} battles
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {battles.map((b) => (
              <div
                key={b.playerId}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-midnight/85 p-6 transition hover:border-gavel/40"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-gavel">
                        {b.numBidders}-Franchise Contest · {b.escalationMultiple}× Base Price
                      </span>
                      <Link
                        href={`/players/${b.playerId}`}
                        className="mt-1 block font-serif text-2xl font-semibold text-offwhite hover:text-electric"
                      >
                        {b.name}
                      </Link>
                      <p className="text-xs text-slateMuted">
                        {b.role} · {b.country} · Reserve {formatCrore(b.basePriceCr)}
                      </p>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <div className="text-xl font-bold text-gavel">{formatCrore(b.priceCr)}</div>
                      <div className="text-[11px] text-slateMuted">
                        Range {formatCrore(b.priceLowCr)}–{formatCrore(b.priceHighCr)}
                      </div>
                    </div>
                  </div>

                  {/* Competing Franchise Crests */}
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <span className="mr-1 text-[11px] uppercase tracking-wider text-slateMuted">
                      Suitors:
                    </span>
                    {b.competingBidders.map((code, idx) => (
                      <Link
                        key={code}
                        href={`/teams/${code}`}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                          idx === 0
                            ? "border-gavel/50 bg-gavel/15 text-gavel"
                            : "border-white/10 bg-navy/70 text-offwhite/85 hover:border-electric/50"
                        }`}
                      >
                        <TeamLogo code={code} size="xs" />
                        <span>{code}</span>
                        {idx === 0 && <span className="text-[9px] uppercase">Fav</span>}
                      </Link>
                    ))}
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-slateMuted">
                  {formatProjectedReason(b.narrative, b.predictedWinner)}
                </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${confidenceColor(
                      b.confidence
                    )}`}
                  >
                    Prediction Confidence: {b.confidence}
                  </span>
                  <Link
                    href={`/players/${b.playerId}`}
                    className="font-semibold text-electric hover:underline"
                  >
                    Inspect player dossier →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* C. TEN FRANCHISE WATCH CARDS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-electric">
              03 · Franchise Watch
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-offwhite sm:text-5xl">
              Ten Franchises. Ten Different Blueprints.
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-slateMuted sm:text-base">
              From Lucknow’s ₹50.85 Cr war chest to Gujarat’s surgical ₹8.75 Cr purse — enter any
              war room to inspect active retentions, squad gaps, targets, and our predicted Playing XI.
            </p>
          </div>
          <Link
            href="/teams"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric hover:underline"
          >
            Compare all 10 franchises
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ALL_TEAMS.map((t) => (
            <Link
              key={t.code}
              href={`/teams/${t.code}`}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-navy/75 p-4 transition duration-300 hover:-translate-y-1 hover:border-white/30"
              style={{
                borderTopWidth: "3px",
                borderTopColor: t.primaryColor,
              }}
            >
              <div>
                <div className="flex items-center justify-between">
                  <TeamLogo code={t.code} size="md" />
                  <span className="font-mono text-base font-bold tabular-nums text-offwhite">
                    {formatCrore(t.purse.workingBaselineCr)}
                  </span>
                </div>
                <h3 className="mt-3 font-serif text-base font-semibold leading-snug text-offwhite group-hover:text-electric">
                  {t.name}
                </h3>
                <div className="mt-2 flex items-center gap-2 text-[11px] tabular-nums text-slateMuted">
                  <span>{t.slots.available} slots</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 text-electric">
                    <Globe2 className="h-3 w-3" />
                    {t.slots.availableOverseas} OS
                  </span>
                </div>
              </div>

              <div className="mt-4 border-t border-white/10 pt-3">
                <p className="text-[10px] uppercase tracking-wider text-slateMuted">Top Need</p>
                <p className="mt-0.5 text-xs font-medium text-offwhite/90">
                  {t.essentialRequirements[0]}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* D, E, F. TOP PREDICTED PURCHASES · POTENTIAL BARGAINS · UNSOLD WATCH */}
      <section className="border-y border-white/10 bg-[#0B1424] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            {/* D. Top Predicted Purchases */}
            <div className="rounded-2xl border border-white/10 bg-midnight/85 p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gavel">
                  <TrendingUp className="h-4 w-4" />
                  Top Predicted Buys
                </span>
                <Link href="/predictions" className="text-xs text-electric hover:underline">
                  Full board →
                </Link>
              </div>
              <div className="mt-5 space-y-3">
                {topPurchases.map((p, idx) => {
                  const full = PLAYER_BY_ID[p.playerId];
                  return (
                    <Link
                      key={p.playerId}
                      href={`/players/${p.playerId}`}
                      className="flex items-center justify-between rounded-xl border border-white/5 bg-navy/60 px-3 py-2.5 transition hover:border-gavel/40"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[11px] text-slateMuted">0{idx + 1}</span>
                        <PlayerAvatar
                          name={p.name}
                          country={p.country}
                          role={p.role}
                          image={full?.image}
                          size="xs"
                          showCredit={false}
                        />
                        <div>
                          <div className="text-sm font-semibold text-offwhite">{p.name}</div>
                          <div className="text-[11px] text-slateMuted">{p.role}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-right font-mono tabular-nums">
                        <TeamLogo code={p.destination} size="xs" />
                        <span className="text-sm font-bold text-gavel">
                          {formatCrore(p.priceCr)}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* E. Potential Bargains */}
            <div className="rounded-2xl border border-white/10 bg-midnight/85 p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
                  <Sparkles className="h-4 w-4" />
                  Potential Bargains
                </span>
                <Link href="/predictions#bargains" className="text-xs text-electric hover:underline">
                  All value picks →
                </Link>
              </div>
              <div className="mt-5 space-y-3">
                {bargains.map((p) => (
                  <Link
                    key={p.playerId}
                    href={`/players/${p.playerId}`}
                    className="block rounded-xl border border-white/5 bg-navy/60 p-3.5 transition hover:border-emerald-400/40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-offwhite">{p.name}</span>
                      <span className="font-mono text-xs font-bold text-emerald-300">
                        {formatCrore(p.priceCr)} → {p.destination}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slateMuted">
                      Overall Rating {p.quality}/100 · {p.role} · Base {formatCrore(p.basePriceCr)}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            {/* F. Potential Unsold Watch */}
            <div className="rounded-2xl border border-white/10 bg-midnight/85 p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-rose-300">
                  <Scale className="h-4 w-4" />
                  Potential Unsold Watch
                </span>
                <Link href="/predictions#unsold" className="text-xs text-electric hover:underline">
                  Full watchlist →
                </Link>
              </div>
              <div className="mt-5 space-y-3">
                {unsold.map((u) => (
                  <Link
                    key={u.playerId}
                    href={`/players/${u.playerId}`}
                    className="block rounded-xl border border-white/5 bg-navy/60 p-3.5 transition hover:border-rose-400/40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-offwhite">{u.name}</span>
                      <span className="font-mono text-xs text-rose-300">
                        Base {formatCrore(u.basePriceCr)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-slateMuted">
                    {formatProjectedReason(u.reason)}
                  </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* H. FEATURED EDITORIAL STORY — Signature Animation 02 (Blueprint Reveal) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <BlueprintReveal
              src="/images/generated/auction-story-cover.webp"
              alt="IPL 2027 Auction Gavel on illuminated podium"
              blueprintTitle="THE AUCTION STORY // MAGAZINE EDITION"
              blueprintMeta="10 CHAPTERS · INTERACTIVE"
              credit={
                gavelImg
                  ? {
                      subject: gavelImg.subject,
                      creator: gavelImg.creator,
                      source: gavelImg.source,
                      licence: gavelImg.licence,
                      retrievalDate: gavelImg.retrieval_date,
                    }
                  : undefined
              }
              className="h-80 sm:h-[430px]"
            />
          </div>

          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gavel/35 bg-gavel/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-gavel">
              <BookOpen className="h-3.5 w-3.5" />
              Separate Magazine Publication
            </span>
            <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight text-offwhite sm:text-5xl">
              IPL 2027: The Auction That Could Change Everything
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slateMuted sm:text-base">
              Beyond the Gavel’s ten-chapter interactive feature — dissecting the PSL talent tug-of-war,
              projected ₹20 Cr+ marquee bidding battles, hidden Indian gems, surprise franchise pivots,
              and all ten Dream XIs.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/story"
                className="inline-flex items-center gap-2 rounded-full bg-gavel px-6 py-3.5 text-sm font-bold text-midnight shadow-lg shadow-gavel/20 transition hover:bg-amber-300"
              >
                <span>Read The Auction Story</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/research"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3.5 text-sm font-semibold text-offwhite hover:border-electric"
              >
                Methodology
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
