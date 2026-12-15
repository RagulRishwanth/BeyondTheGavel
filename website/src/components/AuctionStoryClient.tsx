"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  Flame,
  Gavel,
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
import {
  ALL_TEAMS,
  IMAGE_BY_ASSET_ID,
  PLAYER_BY_ID,
  SUMMARY,
} from "@/lib/data";
import { BlueprintReveal } from "./BlueprintReveal";
import { PlayerAvatar } from "./PlayerAvatar";
import { TeamLogo } from "./TeamLogo";
import { formatCrore, formatProjectedReason } from "@/lib/format";

const CHAPTERS = [
  { id: "ch-01", num: "01", title: "The Big Picture", shortTitle: "Big Picture" },
  { id: "ch-02", num: "02", title: "The Big Money", shortTitle: "Big Money" },
  { id: "ch-03", num: "03", title: "The Bidding Wars", shortTitle: "Bidding Wars" },
  { id: "ch-04", num: "04", title: "The Hidden Gems", shortTitle: "Hidden Gems" },
  { id: "ch-05", num: "05", title: "The Wildcards", shortTitle: "Wildcards" },
  { id: "ch-06", num: "06", title: "The Unsold Watch", shortTitle: "Unsold Watch" },
  { id: "ch-07", num: "07", title: "Boom or Bust?", shortTitle: "Boom or Bust" },
  { id: "ch-08", num: "08", title: "Franchise Report Cards", shortTitle: "Report Cards" },
  { id: "ch-09", num: "09", title: "The Dream XIs", shortTitle: "Dream XIs" },
  { id: "ch-10", num: "10", title: "How We Predicted It", shortTitle: "Methodology" },
];

function MobileSwipeHint({ count, label }: { count: number; label: string }) {
  return (
    <div className="mt-4 flex items-center justify-between text-[11px] font-medium text-slateMuted sm:hidden">
      <span>
        {count} {label}
      </span>
      <span className="inline-flex items-center gap-0.5 text-electric">
        Swipe cards <ChevronRight className="h-3.5 w-3.5" />
      </span>
    </div>
  );
}

export function AuctionStoryClient() {
  const [selectedDreamTeam, setSelectedDreamTeam] = useState("MI");
  const [activeChapter, setActiveChapter] = useState("ch-01");
  const [readProgress, setReadProgress] = useState(0);

  // Track active chapter & reading progress for the mobile sticky chapter jumper
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setReadProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
      }
      let current = "ch-01";
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el && el.getBoundingClientRect().top <= 160) {
          current = ch.id;
        }
      }
      setActiveChapter(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const gavelImg = IMAGE_BY_ASSET_ID["IMG-EDITORIAL-GAVEL"];
  const matchImg = IMAGE_BY_ASSET_ID["IMG-EDITORIAL-MATCH"];
  const warRoomImg = IMAGE_BY_ASSET_ID["IMG-EDITORIAL-WARROOM"];

  const topMoney = SUMMARY.biggestBuys.slice(0, 5);
  const topWars = SUMMARY.biddingBattles.slice(0, 4);
  const gems = SUMMARY.potentialBargains.slice(0, 6);
  const wildcards = SUMMARY.unexpectedDestinations.slice(0, 4);
  const unsold = SUMMARY.unsoldWatch.slice(0, 6);

  // High-variance boom-or-bust picks: widest uncertainty spread or high escalation/age/availability risk
  const boomOrBust = [...SUMMARY.biggestBuys]
    .filter((p) => p.priceHighCr - p.priceLowCr >= 4.0)
    .slice(0, 4);

  const purseData = ALL_TEAMS.map((t) => ({
    team: t.code,
    purse: t.purse.workingBaselineCr,
    xiQuality: t.predictedXI.best_xi.xi_average_quality,
  })).sort((a, b) => b.purse - a.purse);

  const dreamTeam =
    ALL_TEAMS.find((t) => t.code === selectedDreamTeam) || ALL_TEAMS[0];

  return (
    <article className="bg-midnight pb-16 sm:pb-24">
      {/* FULL-WIDTH MAGAZINE COVER HERO */}
      <header className="relative overflow-hidden border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 sm:pb-16 sm:pt-12 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gavel/40 bg-gavel/15 px-3 py-1 font-semibold uppercase tracking-[0.2em] text-gavel sm:tracking-[0.22em]">
              <BookOpen className="h-3.5 w-3.5" />
              The Auction Story · Magazine Feature
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-slateMuted sm:gap-2 sm:text-xs">
              <Clock className="h-3.5 w-3.5" />
              12 min interactive read · Data Cutoff 15 Dec 2026
            </span>
          </div>

          <h1 className="mt-4 max-w-5xl font-serif text-3xl font-semibold leading-[1.08] tracking-tight text-offwhite sm:mt-6 sm:text-6xl sm:leading-[1.06] lg:text-[4.25rem]">
            IPL 2027: The Auction That Could Change Everything
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-offwhite/80 sm:mt-5 sm:text-xl">
            Beyond the Gavel’s data-driven predictions for the biggest buys, unexpected bargains,
            franchise gambles, and potential disappointments heading into Goa.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slateMuted sm:mt-6 sm:gap-4">
            <span>By <strong className="text-offwhite">Beyond the Gavel Editorial &amp; Analytics Desk</strong></span>
            <span className="hidden sm:inline">·</span>
            <span className="text-[11px] sm:text-xs">6,915 Cricsheet Matches · 10 Franchises · ₹306.00 Cr Remaining</span>
            <Link
              href="/predictions"
              className="inline-flex items-center gap-1.5 rounded-full border border-electric/40 bg-electric/10 px-4 py-1.5 text-xs font-semibold text-electric hover:bg-electric hover:text-midnight sm:ml-auto sm:py-2"
            >
              Open Interactive Dashboard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 sm:mt-8">
            <BlueprintReveal
              src="/images/generated/auction-story-cover.webp"
              alt="Spotlight on the auction gavel ahead of IPL 2027 in Goa"
              blueprintTitle="COVER // ITC GRAND GOA · 16 DEC 2026"
              blueprintMeta="₹306 CR · 68 SLOTS · 264 ELIGIBLE"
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
              className="h-52 sm:h-[460px]"
            />
          </div>
        </div>
      </header>

      {/* MOBILE-ONLY STICKY CHAPTER JUMPER & READING PROGRESS BAR */}
      <div className="sticky top-16 z-30 w-full max-w-full border-b border-white/10 bg-midnight/95 backdrop-blur-md lg:hidden">
        <nav
          aria-label="Mobile article chapters"
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-4 py-2.5"
        >
          {CHAPTERS.map((ch) => {
            const isActive = activeChapter === ch.id;
            return (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                onClick={() => setActiveChapter(ch.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                  isActive
                    ? "border-electric bg-electric text-midnight shadow-sm"
                    : "border-white/10 bg-navy/70 text-slateMuted hover:text-offwhite"
                }`}
              >
                <span className={`font-mono text-[10px] ${isActive ? "text-midnight/80" : "text-electric"}`}>
                  {ch.num}
                </span>
                <span>{ch.shortTitle}</span>
              </a>
            );
          })}
        </nav>
        <div className="h-[2px] w-full bg-white/5">
          <div
            className="h-full bg-gradient-to-r from-electric to-gavel transition-[width] duration-150"
            style={{ width: `${readProgress}%` }}
          />
        </div>
      </div>

      {/* MAGAZINE LAYOUT: STICKY CHAPTER NAVIGATION + LONGFORM EDITORIAL BODY */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Sticky Chapter Nav Rail (Desktop untouched) */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-2xl border border-white/10 bg-navy/50 p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gavel">
                In This Feature
              </p>
              <nav aria-label="Article chapters" className="mt-4 space-y-1">
                {CHAPTERS.map((ch) => (
                  <a
                    key={ch.id}
                    href={`#${ch.id}`}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-slateMuted transition hover:bg-white/5 hover:text-offwhite"
                  >
                    <span className="font-mono text-[10px] text-electric">{ch.num}</span>
                    <span>{ch.title}</span>
                  </a>
                ))}
              </nav>
              <div className="mt-6 border-t border-white/10 pt-4">
                <Link
                  href="/predictions"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-electric px-3 py-2.5 text-xs font-bold text-midnight hover:bg-sky-300"
                >
                  <Gavel className="h-3.5 w-3.5" />
                  Explore All Predictions
                </Link>
              </div>
            </div>
          </aside>

          {/* Editorial Main Column */}
          <div className="min-w-0 space-y-12 sm:space-y-20 lg:col-span-9">
            {/* 01. THE BIG PICTURE */}
            <section id="ch-01" className="min-w-0 scroll-mt-32 lg:scroll-mt-24">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-electric">
                01 · The Big Picture
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-offwhite sm:mt-2 sm:text-4xl">
                Why This Mini-Auction Feels Like a Market Reset
              </h2>
              <div className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-offwhite/85 sm:mt-5 sm:space-y-4 sm:text-base">
                <p>
                  Mini-auctions rarely reshape an entire IPL cycle — except when a rival T20 market
                  suddenly pulls headline overseas talent off the board days before the gavel falls.
                  When ten franchises assemble at ITC Grand Goa on 16 December 2026, they bring{" "}
                  <strong className="text-gavel">₹306.00 crore</strong> to chase just{" "}
                  <strong>68 open slots (27 overseas)</strong>. That averages{" "}
                  <strong className="text-electric">₹4.50 crore per vacancy</strong> — extraordinary
                  liquidity chasing a compressed pool of elite finishers and death bowlers.
                </p>
                <p>
                  Two post-retention IPL retirements reshaped the table overnight:{" "}
                  <strong>Mitchell Marsh</strong> walked away from Lucknow Super Giants (+₹3.40 Cr
                  restored, pushing LSG to an auction-high ₹50.85 Cr) and{" "}
                  <strong>Marco Jansen</strong> stepped back from Punjab Kings (+₹7.00 Cr restored,
                  lifting PBKS to ₹25.60 Cr). Meanwhile, <strong>Jake Fraser-McGurk</strong>,{" "}
                  <strong>Kusal Mendis</strong>, and <strong>Daryl Mitchell</strong> withdrew from
                  the 282-name auction shortlist for PSL 12 deals, while <strong>Pathum Nissanka</strong>{" "}
                  and <strong>Michael Bracewell</strong> carry post-2 May partial availability caveats.
                </p>
              </div>

              <blockquote className="my-5 border-l-2 border-gavel pl-4 font-serif text-xl italic leading-snug text-offwhite sm:my-8 sm:pl-6 sm:text-3xl">
                &ldquo;When four franchises hold ₹39 crore or more in a mini-auction, you are not
                pricing a cricketer’s career average — you are pricing scarcity.&rdquo;
              </blockquote>

              <div className="rounded-2xl border border-white/10 bg-navy/60 p-4 sm:p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slateMuted sm:text-xs sm:tracking-[0.18em]">
                  Purse Power Entering Goa (15 Dec 2026 Working Baseline, ₹ Crore)
                </p>
                <div className="mt-3 h-48 w-full sm:mt-4 sm:h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={purseData}>
                      <XAxis dataKey="team" stroke="#F2F4F8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={10} unit=" Cr" width={48} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#080D18",
                          border: "1px solid rgba(255,255,255,0.15)",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="purse" name="Remaining Purse (₹ Cr)" fill="#F2B84B" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            {/* 02. THE BIG MONEY */}
            <section id="ch-02" className="min-w-0 scroll-mt-32 lg:scroll-mt-24">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-gavel">
                02 · The Big Money
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-offwhite sm:mt-2 sm:text-4xl">
                Five Acquisitions Projected to Break the Bank
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-offwhite/85 sm:mt-4 sm:text-base">
                In our Balanced scenario, six players reach ₹12 crore or more (five strictly above ₹12 crore, with Wanindu Hasaranga projected at ₹12.00 crore). Every single one
                solves an acute, irreplaceable role bottleneck: explosive left-handed finishing,
                powerplay swing, 145 km/h death-overs slinging, or frontline wrist spin.
              </p>

              <MobileSwipeHint count={topMoney.length} label="headline buys" />

              {/* Mobile: horizontal snap deck | Desktop (sm+): untouched stacked 12-col feature cards */}
              <div className="no-scrollbar -mx-4 mt-2.5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-6 sm:block sm:space-y-4 sm:overflow-visible sm:px-0 sm:pb-0">
                {topMoney.map((p, idx) => {
                  const full = PLAYER_BY_ID[p.playerId];
                  return (
                    <div
                      key={p.playerId}
                      className="flex w-[84vw] max-w-[330px] shrink-0 snap-center flex-col justify-between rounded-2xl border border-white/10 bg-navy/70 p-4 sm:grid sm:w-auto sm:max-w-none sm:grid-cols-12 sm:items-center sm:gap-5 sm:p-5"
                    >
                      {/* Desktop portrait column (unchanged) */}
                      <div className="hidden sm:col-span-3 sm:block">
                        <PlayerAvatar
                          name={p.name}
                          country={p.country}
                          role={p.role}
                          image={full?.image}
                          size="md"
                        />
                      </div>

                      {/* Content column */}
                      <div className="sm:col-span-9">
                        {/* Mobile compact header with portrait beside name & price */}
                        <div className="flex items-start gap-3 sm:hidden">
                          <Link href={`/players/${p.playerId}`} className="w-16 shrink-0">
                            <PlayerAvatar
                              name={p.name}
                              country={p.country}
                              role={p.role}
                              image={full?.image}
                              size="md"
                              showCredit={false}
                            />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[10px] font-semibold text-gavel">
                                #{idx + 1} · {p.numBidders} TEAMS
                              </span>
                              <TeamLogo code={p.destination} size="xs" />
                            </div>
                            <Link
                              href={`/players/${p.playerId}`}
                              className="mt-0.5 block truncate font-serif text-lg font-semibold text-offwhite hover:text-electric"
                            >
                              {p.name}
                            </Link>
                            <div className="mt-1 flex items-baseline gap-2">
                              <span className="font-mono text-lg font-bold tabular-nums text-gavel">
                                {formatCrore(p.priceCr)}
                              </span>
                              <span className="text-[10px] text-slateMuted">
                                → {p.destination}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-slateMuted">
                              {p.role} · Rating <strong className="text-electric">{p.quality}/100</strong>
                            </p>
                          </div>
                        </div>

                        {/* Desktop header (unchanged) */}
                        <div className="hidden sm:block">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-xs text-gavel">
                              PROJECTED #{idx + 1} · {p.numBidders} FRANCHISES IN CONTENTION
                            </span>
                            <span className="font-mono text-2xl font-bold tabular-nums text-gavel">
                              {formatCrore(p.priceCr)}
                            </span>
                          </div>
                          <Link
                            href={`/players/${p.playerId}`}
                            className="mt-1 block font-serif text-2xl font-semibold text-offwhite hover:text-electric"
                          >
                            {p.name} → {p.destination}
                          </Link>
                          <p className="mt-1 text-xs text-slateMuted">
                            {p.role} · {p.country} · Overall Rating {p.quality}/100 · Expected Range{" "}
                            {formatCrore(p.priceLowCr)}–{formatCrore(p.priceHighCr)}
                          </p>
                        </div>

                        <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-offwhite/85 sm:line-clamp-none sm:text-sm">
                          {formatProjectedReason(p.reason, p.destination)}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs sm:justify-start sm:gap-3 sm:border-0 sm:pt-0">
                          <Link href={`/players/${p.playerId}`} className="font-semibold text-electric hover:underline">
                            Inspect scouting dossier →
                          </Link>
                          <Link href={`/teams/${p.destination}`} className="font-semibold text-gavel hover:underline">
                            {p.destination} War Room →
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 03. THE BIDDING WARS */}
            <section id="ch-03" className="min-w-0 scroll-mt-32 lg:scroll-mt-24">
              <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.24em] text-gavel">
                <Flame className="h-3.5 w-3.5" />
                03 · The Bidding Wars
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-offwhite sm:mt-2 sm:text-4xl">
                Where Paddles Won’t Stop Rising
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-offwhite/85 sm:mt-4 sm:text-base">
                Look at the overlap between <strong>LSG (₹50.85 Cr)</strong>,{" "}
                <strong>KKR (₹41.65 Cr)</strong>, <strong>SRH (₹40.15 Cr)</strong>, and{" "}
                <strong>DC (₹39.50 Cr)</strong>. When Set 1 (BA1), Set 2 (AL1), and Set 4 (FA1) open,
                these four tables hold over ₹172 crore combined — creating genuine seven-franchise
                firestorms for <strong>Shimron Hetmyer</strong>, <strong>Matheesha Pathirana</strong>,
                and <strong>Wanindu Hasaranga</strong>.
              </p>

              <MobileSwipeHint count={topWars.length} label="bidding wars" />

              <div className="no-scrollbar -mx-4 mt-2.5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0">
                {topWars.map((w) => (
                  <div
                    key={w.playerId}
                    className="w-[82vw] max-w-[320px] shrink-0 snap-center rounded-2xl border border-gavel/25 bg-navy/60 p-4 sm:w-auto sm:max-w-none sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Link href={`/players/${w.playerId}`} className="font-serif text-lg font-semibold text-offwhite hover:text-electric sm:text-xl">
                        {w.name}
                      </Link>
                      <span className="shrink-0 font-mono text-xs font-bold text-gavel sm:text-sm">
                        {w.escalationMultiple}× base
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5 sm:mt-3">
                      {w.competingBidders.map((tc) => (
                        <Link key={tc} href={`/teams/${tc}`}>
                          <TeamLogo code={tc} size="xs" />
                        </Link>
                      ))}
                    </div>
                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-slateMuted sm:mt-3 sm:line-clamp-none">
                      {formatProjectedReason(w.narrative, w.predictedWinner)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 sm:mt-8">
                <BlueprintReveal
                  src="/images/generated/match-atmosphere.webp"
                  alt="Night cricket pitch face-off under stadium floodlights"
                  blueprintTitle="MATCHUP PHYSICS // DEATH BOWLING PREMIUM"
                  blueprintMeta="CRICSHEET PHASE SPLITS"
                  credit={
                    matchImg
                      ? {
                          subject: matchImg.subject,
                          creator: matchImg.creator,
                          source: matchImg.source,
                          licence: matchImg.licence,
                          retrievalDate: matchImg.retrieval_date,
                        }
                      : undefined
                  }
                  className="h-44 sm:h-80"
                />
              </div>
            </section>

            {/* 04. THE HIDDEN GEMS */}
            <section id="ch-04" className="min-w-0 scroll-mt-32 lg:scroll-mt-24">
              <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.24em] text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                04 · The Hidden Gems
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-offwhite sm:mt-2 sm:text-4xl">
                Championships Are Won Between ₹1 Crore and ₹4.5 Crore
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-offwhite/85 sm:mt-4 sm:text-base">
                Headlines chase ₹15 crore paddles, but title squads are cemented by mid-afternoon
                efficiency: experienced Indian left-handers, undervalued overseas match-winners, and
                domestic seamers whose Cricsheet phase numbers punch far above their reserve bracket.
              </p>

              <MobileSwipeHint count={gems.length} label="value picks" />

              <div className="no-scrollbar -mx-4 mt-2.5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
                {gems.map((g) => {
                  const full = PLAYER_BY_ID[g.playerId];
                  return (
                    <Link
                      key={g.playerId}
                      href={`/players/${g.playerId}`}
                      className="w-[74vw] max-w-[280px] shrink-0 snap-center rounded-2xl border border-emerald-400/20 bg-navy/65 p-4 transition hover:border-emerald-400/50 sm:w-auto sm:max-w-none"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <PlayerAvatar
                            name={g.name}
                            country={g.country}
                            role={g.role}
                            image={full?.image}
                            size="xs"
                            showCredit={false}
                          />
                          <span className="truncate font-serif text-base font-semibold text-offwhite sm:text-lg">
                            {g.name}
                          </span>
                        </div>
                        <TeamLogo code={g.destination} size="xs" />
                      </div>
                      <p className="mt-1.5 text-xs text-slateMuted">{g.role} · {g.country}</p>
                      <div className="mt-3 flex items-baseline justify-between font-mono text-xs tabular-nums">
                        <span className="font-bold text-emerald-300">{formatCrore(g.priceCr)}</span>
                        <span className="text-slateMuted">Overall Rating {g.quality}/100</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* 05. THE WILDCARDS */}
            <section id="ch-05" className="min-w-0 scroll-mt-32 lg:scroll-mt-24">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-electric">
                05 · The Wildcards
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-offwhite sm:mt-2 sm:text-4xl">
                Unexpected Destinations &amp; Bold Franchise Swings
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-offwhite/85 sm:mt-4 sm:text-base">
                Every auction produces moves nobody drew on their whiteboard in November. Our
                compatibility engine flags high-leverage relocations where a released star switches
                colours rather than returning home — or where a tight-purse team uses its lone
                overseas slot surgically.
              </p>

              <MobileSwipeHint count={wildcards.length} label="wildcard moves" />

              <div className="no-scrollbar -mx-4 mt-2.5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0">
                {wildcards.map((w) => (
                  <Link
                    key={w.playerId}
                    href={`/players/${w.playerId}`}
                    className="w-[82vw] max-w-[320px] shrink-0 snap-center rounded-2xl border border-white/10 bg-navy/60 p-4 transition hover:border-electric/50 sm:w-auto sm:max-w-none sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-lg font-semibold text-offwhite sm:text-xl">
                        {w.name} → {w.destination}
                      </span>
                      <span className="shrink-0 font-mono text-xs font-bold text-gavel sm:text-sm">
                        {formatCrore(w.priceCr)}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slateMuted sm:line-clamp-none">
                      {w.buybackExplanation || formatProjectedReason(w.reason, w.destination)}
                    </p>
                  </Link>
                ))}
              </div>
            </section>

            {/* 06. THE UNSOLD WATCH */}
            <section id="ch-06" className="min-w-0 scroll-mt-32 lg:scroll-mt-24">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-rose-300">
                06 · The Unsold Watch
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-offwhite sm:mt-2 sm:text-4xl">
                Famous Names Facing a Silent Room
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-offwhite/85 sm:mt-4 sm:text-base">
                With 264 model-eligible candidates (262 full availability plus 2 flagged partial-availability players, out of 282 shortlisted) competing for at most 68 contracts, more than 200
                players will hear the auctioneer move on. High ₹2 crore base prices combined with
                PSL partial-availability penalties (notably <strong>Pathum Nissanka</strong> and{" "}
                <strong>Michael Bracewell</strong>, unavailable until after 2 May 2027) put several
                household internationals squarely on unsold watch.
              </p>

              <MobileSwipeHint count={unsold.length} label="players at risk" />

              <div className="no-scrollbar -mx-4 mt-2.5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
                {unsold.map((u) => (
                  <Link
                    key={u.playerId}
                    href={`/players/${u.playerId}`}
                    className="w-[76vw] max-w-[290px] shrink-0 snap-center rounded-xl border border-rose-400/20 bg-navy/55 p-4 hover:border-rose-400/50 sm:w-auto sm:max-w-none"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-base font-semibold text-offwhite sm:text-lg">{u.name}</span>
                      <span className="shrink-0 font-mono text-xs text-rose-300">{formatCrore(u.basePriceCr)}</span>
                    </div>
                    <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-slateMuted sm:line-clamp-none">
                      {formatProjectedReason(u.reason)}
                    </p>
                  </Link>
                ))}
              </div>
            </section>

            {/* 07. BOOM OR BUST */}
            <section id="ch-07" className="min-w-0 scroll-mt-32 lg:scroll-mt-24">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-amber-300">
                07 · Boom or Bust?
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-offwhite sm:mt-2 sm:text-4xl">
                High-Variance Gambles With the Widest Price Swings
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-offwhite/85 sm:mt-4 sm:text-base">
                These are the players whose empirical price uncertainty intervals stretch widest —
                meaning a single extra rival bidder can turn a clever ₹9 crore coup into a budget-crushing
                ₹18 crore overpay.
              </p>

              <MobileSwipeHint count={boomOrBust.length} label="high-variance picks" />

              <div className="no-scrollbar -mx-4 mt-2.5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0">
                {boomOrBust.map((b) => (
                  <div
                    key={b.playerId}
                    className="w-[82vw] max-w-[320px] shrink-0 snap-center rounded-2xl border border-amber-400/25 bg-navy/60 p-4 sm:w-auto sm:max-w-none sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <Link href={`/players/${b.playerId}`} className="font-serif text-lg font-semibold text-offwhite hover:text-electric sm:text-xl">
                        {b.name}
                      </Link>
                      <span className="font-mono text-[11px] text-amber-300 sm:text-xs">
                        Swing: {formatCrore(b.priceLowCr)} → {formatCrore(b.priceHighCr)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slateMuted">
                      Predicted: {b.destination} @ {formatCrore(b.priceCr)} ({b.numBidders} bidders) ·{" "}
                      Price Confidence: <strong>{b.priceConfidence}</strong>
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 08. FRANCHISE REPORT CARDS */}
            <section id="ch-08" className="min-w-0 scroll-mt-32 lg:scroll-mt-24">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-electric">
                08 · Franchise Report Cards
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-offwhite sm:mt-2 sm:text-4xl">
                All Ten War Rooms Graded Before Day One
              </h2>

              <MobileSwipeHint count={ALL_TEAMS.length} label="franchise grades" />

              <div className="no-scrollbar -mx-4 mt-2.5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0">
                {ALL_TEAMS.map((t) => {
                  const xiQ = t.predictedXI.best_xi.xi_average_quality;
                  const grade = xiQ >= 72 ? "A+" : xiQ >= 70.5 ? "A" : xiQ >= 69 ? "A-" : "B+";
                  return (
                    <Link
                      key={t.code}
                      href={`/teams/${t.code}`}
                      className="w-[82vw] max-w-[320px] shrink-0 snap-center rounded-2xl border border-white/10 bg-navy/65 p-4 transition hover:border-electric/50 sm:w-auto sm:max-w-none sm:p-5"
                      style={{ borderLeftWidth: "3px", borderLeftColor: t.primaryColor }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <TeamLogo code={t.code} size="sm" />
                          <div className="min-w-0">
                            <h3 className="truncate font-serif text-base font-semibold text-offwhite sm:text-lg">{t.name}</h3>
                            <p className="font-mono text-[10px] text-slateMuted sm:text-[11px]">
                              Purse {formatCrore(t.purse.workingBaselineCr)} · Spend {formatCrore(t.purse.expectedAuctionSpendCr)}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-xl border border-electric/35 bg-midnight px-2.5 py-1 font-mono text-base font-bold text-electric sm:px-3 sm:text-lg">
                          {grade}
                        </span>
                      </div>
                      <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slateMuted sm:mt-3 sm:line-clamp-none">
                        Top modeled additions:{" "}
                        <strong className="text-offwhite">
                          {t.predictedBuys
                            .slice(0, 3)
                            .map((b) => `${b.name} (${formatCrore(b.priceCr)})`)
                            .join(", ")}
                        </strong>
                        .
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* 09. THE DREAM XIs */}
            <section id="ch-09" className="min-w-0 scroll-mt-32 lg:scroll-mt-24">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-emerald-300">
                09 · The Dream XIs
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-offwhite sm:mt-2 sm:text-4xl">
                Our Strongest Validated Playing Combinations
              </h2>
              <p className="mt-2.5 text-sm text-slateMuted sm:mt-3">
                Switch franchises below to preview our eligibility-gated Best XI, then click into
                the full interactive cricket pitch inside each war room.
              </p>

              {/* Mobile: single horizontal scrollable pill strip | Desktop: flex-wrap unchanged */}
              <div className="no-scrollbar -mx-4 mt-4 flex flex-nowrap gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-5 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:px-0 sm:pb-0">
                {ALL_TEAMS.map((t) => (
                  <button
                    key={t.code}
                    type="button"
                    onClick={() => setSelectedDreamTeam(t.code)}
                    className={`shrink-0 rounded-full border px-3 py-1.5 font-mono text-xs font-semibold transition sm:px-3.5 ${
                      selectedDreamTeam === t.code
                        ? "border-electric bg-electric text-midnight"
                        : "border-white/15 bg-navy text-slateMuted hover:text-offwhite"
                    }`}
                  >
                    {t.code}
                  </button>
                ))}
              </div>

              <div className="mt-4 rounded-2xl border border-emerald-400/25 bg-[#08251C] p-4 sm:mt-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5 sm:pb-4">
                  <div className="flex items-center gap-3">
                    <TeamLogo code={dreamTeam.code} size="md" />
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-offwhite sm:text-2xl">
                        {dreamTeam.name} — Projected Best XI (Model Projection)
                      </h3>
                      <p className="text-[11px] text-emerald-200/80 sm:text-xs">
                        XI Overall Rating {dreamTeam.predictedXI.best_xi.xi_average_quality}/100 ·{" "}
                        {dreamTeam.predictedXI.best_xi.overseas_count}/4 Overseas ·{" "}
                        {dreamTeam.predictedXI.best_xi.genuine_bowling_options} Bowling Options
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/teams/${dreamTeam.code}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-electric px-3.5 py-1.5 text-xs font-bold text-midnight hover:bg-sky-300 sm:px-4 sm:py-2"
                  >
                    Open Interactive Pitch <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <ol className="mt-3.5 grid gap-1.5 sm:mt-4 sm:grid-cols-2 sm:gap-2">
                  {dreamTeam.predictedXI.best_xi.batting_order.map((p) => (
                    <li key={p.player_id}>
                      <Link
                        href={`/players/${p.player_id}`}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-midnight/75 px-3 py-2 text-xs hover:border-electric/50 sm:px-3.5 sm:py-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                          <span className="font-mono text-slateMuted">
                            {String(p.batting_position).padStart(2, "0")}
                          </span>
                          <span className="truncate font-semibold text-offwhite">{p.player_name}</span>
                          {p.is_designated_wk && (
                            <span className="rounded bg-gavel/20 px-1 text-[9px] font-bold text-gavel">WK</span>
                          )}
                          {p.is_overseas && (
                            <span className="rounded bg-electric/20 px-1 text-[9px] font-bold text-electric">OS</span>
                          )}
                        </div>
                        <span
                          className={`shrink-0 text-[10px] font-semibold ${
                            p.acquisition_type === "PREDICTED_AUCTION_BUY"
                              ? "text-gavel"
                              : "text-emerald-300"
                          }`}
                        >
                          {p.acquisition_type === "PREDICTED_AUCTION_BUY" ? "NEW BUY" : "RETAINED"}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* 10. HOW WE PREDICTED IT */}
            <section id="ch-10" className="min-w-0 scroll-mt-32 lg:scroll-mt-24">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-gavel">
                10 · How We Predicted It
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-offwhite sm:mt-2 sm:text-4xl">
                Data Science Meets the War Room — Without the Hype
              </h2>
              <div className="mt-3.5 space-y-3.5 text-[15px] leading-relaxed text-offwhite/85 sm:mt-4 sm:space-y-4 sm:text-base">
                <p>
                  Every figure in this story traces back to an auditable pipeline frozen before the
                  auction: direct BCCI PDF extraction (282 auction players, 184 retentions, 89
                  releases), an independent 15 December withdrawal audit, 1.59 million Cricsheet
                  deliveries across 14 leagues, Empirical Bayes sample-size ratings, time-aware
                  Ridge + Random Forest valuation models trained on 273 real IPL contracts, and a
                  live set-by-set ascending bidding simulation cross-checked with integer programming.
                </p>
                <p>
                  Cricket auctions will always surprise us — one unexpected paddle in Goa can ripple
                  through five tables. That is why our predictions are frozen with SHA-256 hashes
                  before the hammer falls, ready to be graded honestly once the real results arrive.
                </p>
              </div>

              <div className="mt-5 sm:mt-8">
                <BlueprintReveal
                  src="/images/generated/war-room-editorial.webp"
                  alt="War room overlooking night cricket stadium"
                  blueprintTitle="BEYOND THE GAVEL // INTERACTIVE PLATFORM"
                  blueprintMeta="EXPLORE ALL 491 PROFILES"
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
                  className="h-44 sm:h-80"
                />
              </div>

              {/* Final CTA into Beyond the Gavel Interactive Dashboard */}
              <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-electric/30 bg-navy p-5 sm:mt-8 sm:p-6">
                <div className="flex-1">
                  <h3 className="font-serif text-xl font-semibold text-offwhite sm:text-2xl">
                    Ready to Challenge the Model?
                  </h3>
                  <p className="mt-1 text-xs text-slateMuted sm:text-sm">
                    Inspect every player profile, enter all ten franchise war rooms, and compare
                    scenarios across the full Beyond the Gavel dashboard.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 sm:gap-3">
                  <Link
                    href="/predictions"
                    className="inline-flex items-center gap-2 rounded-full bg-electric px-5 py-2.5 text-xs font-bold text-midnight hover:bg-sky-300 sm:px-6 sm:py-3 sm:text-sm"
                  >
                    Explore Predictions <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </Link>
                  <Link
                    href="/research"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-xs font-semibold text-offwhite hover:border-electric sm:px-5 sm:py-3 sm:text-sm"
                  >
                    Read Full Methodology
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </article>
  );
}
