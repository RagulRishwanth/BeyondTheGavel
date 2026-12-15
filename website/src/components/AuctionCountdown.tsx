"use client";

import React, { useEffect, useState } from "react";
import { CalendarClock } from "lucide-react";
import { SUMMARY } from "@/lib/data";

const AUCTION_TIMESTAMP_MS = Date.parse(SUMMARY.meta.auctionDateIso);

interface Parts {
  d: number;
  h: number;
  m: number;
  s: number;
}

function compute(): Parts | null {
  const diff = AUCTION_TIMESTAMP_MS - Date.now();
  if (diff <= 0) return null;
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff % 86400000) / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
  };
}

/**
 * Live countdown to the confirmed auction start (16 Dec 2026, 11:00 AM IST, ITC Grand Goa).
 * Switches to "Auction live" once the start time passes.
 */
export function AuctionCountdown() {
  const [mounted, setMounted] = useState(false);
  const [parts, setParts] = useState<Parts | null>(null);

  useEffect(() => {
    setMounted(true);
    const tick = () => setParts(compute());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const live = mounted && parts === null;
  const cells: Array<[string, string]> = [
    ["Days", parts ? String(parts.d) : "--"],
    ["Hours", parts ? String(parts.h).padStart(2, "0") : "--"],
    ["Minutes", parts ? String(parts.m).padStart(2, "0") : "--"],
    ["Seconds", parts ? String(parts.s).padStart(2, "0") : "--"],
  ];

  return (
    <div
      className="mt-6 inline-block max-w-full rounded-2xl border border-gavel/30 bg-midnight/75 px-4 py-3 backdrop-blur-md"
      role="timer"
      aria-label={live ? "Auction live" : "Countdown to the IPL 2027 auction"}
    >
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gavel">
        <CalendarClock className="h-3.5 w-3.5" />
        {live ? "IPL 2027 Auction" : "Auction starts · 16 Dec 2026, 11:00 AM IST · ITC Grand Goa"}
      </div>
      {live ? (
        <div className="mt-2 inline-flex items-center gap-2 font-serif text-2xl font-semibold text-offwhite">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500" />
          </span>
          Auction live
        </div>
      ) : (
        <div className="mt-2 grid grid-cols-4 gap-2 sm:gap-3">
          {cells.map(([label, value]) => (
            <div key={label} className="min-w-[3.6rem] rounded-xl border border-white/10 bg-navy/80 px-2 py-2 text-center sm:min-w-[4.4rem]">
              <div className="font-mono text-2xl font-bold tabular-nums text-offwhite sm:text-3xl">{value}</div>
              <div className="mt-0.5 text-[10px] uppercase tracking-wider text-slateMuted">{label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
