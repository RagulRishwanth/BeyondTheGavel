"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Gavel, Menu, Sparkles, X } from "lucide-react";
import { useMotionPrefs } from "./MotionContext";

const PRIMARY_NAV = [
  { href: "/", label: "Home" },
  { href: "/players", label: "Players" },
  { href: "/teams", label: "Teams" },
  { href: "/predictions", label: "Predictions" },
  { href: "/research", label: "Research" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { reducedMotion, toggleReducedMotion } = useMotionPrefs();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-midnight/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand mark */}
        <Link href="/" className="group flex items-center gap-2.5 focus:outline-none">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-gavel/35 bg-gradient-to-br from-navy to-midnight text-gavel shadow-lg shadow-gavel/10 transition group-hover:border-electric/50 group-hover:text-electric">
            <Gavel className="h-4 w-4" />
          </span>
          <div className="leading-none">
            <span className="block font-serif text-base font-semibold tracking-wide text-offwhite sm:text-lg">
              BEYOND THE GAVEL
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.22em] text-slateMuted sm:block">
              IPL 2027 Intelligence
            </span>
          </div>
        </Link>

        {/* Exactly 5 primary nav sections */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {PRIMARY_NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? "text-offwhite"
                    : "text-slateMuted hover:bg-white/5 hover:text-offwhite"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-electric" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right actions: Motion toggle + Separate Editorial Publication CTA */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleReducedMotion}
            aria-pressed={reducedMotion}
            title={reducedMotion ? "Animations paused — click to enable" : "Reduce motion"}
            className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-navy/70 px-2.5 py-1.5 text-[11px] font-medium text-slateMuted transition hover:border-electric/40 hover:text-offwhite lg:inline-flex"
          >
            <Sparkles className={`h-3 w-3 ${reducedMotion ? "text-slate-500" : "text-electric"}`} />
            {reducedMotion ? "Motion Off" : "Motion On"}
          </button>

          <Link
            href="/story"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold tracking-wide transition sm:text-sm ${
              pathname.startsWith("/story")
                ? "border-gavel bg-gavel text-midnight"
                : "border-gavel/40 bg-gavel/15 text-gavel hover:bg-gavel hover:text-midnight"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>The Auction Story</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-offwhite md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-midnight px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-4 py-3 text-sm font-medium ${
                  isActive(item.href)
                    ? "bg-electric/15 text-electric"
                    : "text-slateMuted hover:bg-white/5 hover:text-offwhite"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={toggleReducedMotion}
              className="mt-2 flex items-center justify-between rounded-xl border border-white/10 bg-navy/60 px-4 py-2.5 text-xs text-slateMuted"
            >
              <span>Signature Animations</span>
              <span className="font-semibold text-electric">{reducedMotion ? "Off" : "On"}</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#050912]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-gavel/35 bg-navy text-gavel">
                <Gavel className="h-4 w-4" />
              </span>
              <span className="font-serif text-lg font-semibold tracking-wide text-offwhite">
                BEYOND THE GAVEL
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slateMuted">
              Can Data Science Think Like an IPL Franchise? An independent, source-audited cricket
              intelligence and editorial publication built for the TATA IPL 2027 Mini-Auction in Goa.
            </p>
            <p className="mt-4 text-xs text-slate-400">
              Pre-Auction Data Snapshot: <span className="tabular-nums text-offwhite/85">15 December 2026 (IST)</span> ·
              Official Auction: <span className="tabular-nums text-offwhite/85">16 December 2026, 11:00 AM IST · ITC Grand Goa</span>
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-offwhite">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slateMuted">
              <li><Link href="/players" className="hover:text-electric">Player Scouting Room (282)</Link></li>
              <li><Link href="/teams" className="hover:text-electric">Ten Franchise War Rooms</Link></li>
              <li><Link href="/predictions" className="hover:text-electric">Auction Predictions</Link></li>
              <li><Link href="/story" className="text-gavel hover:underline">The Auction Story (Magazine)</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-offwhite">Credibility</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slateMuted">
              <li><Link href="/research" className="hover:text-electric">Methodology &amp; Valuation Models</Link></li>
              <li><Link href="/research#eligibility" className="hover:text-electric">Eligibility &amp; Withdrawal Audit</Link></li>
              <li><Link href="/research#sources" className="hover:text-electric">Sources &amp; Image Credits</Link></li>
              <li><Link href="/research#post-auction" className="hover:text-electric">Post-Auction Evaluation</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p>
              All player ratings (0–100), destination forecasts, and projected XIs are pre-auction model estimates, clearly separated from BCCI source PDFs, Cricsheet match records, and 15 December 2026 media-reported working purse baselines.
            </p>
            <p className="text-[11px] text-slate-500">
              Official IPL franchise logos are trademarks of their respective franchises / BCCI, used solely for nominative editorial identification. Atmospheric stadium, gavel, match, and war-room cover visuals are original generated artwork created for Beyond the Gavel.
            </p>
          </div>
          <p className="shrink-0 tabular-nums">Beyond the Gavel v1.0 · Pre-Auction Freeze</p>
        </div>
      </div>
    </footer>
  );
}
