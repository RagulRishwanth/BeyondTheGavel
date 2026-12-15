"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Globe2, Shield, Sparkles, Zap } from "lucide-react";
import type { XIConfig, XIPlayer } from "@/lib/types";
import { PLAYER_BY_ID } from "@/lib/data";
import { formatCrore } from "@/lib/format";
import { useMotionPrefs } from "./MotionContext";

function PitchPlayerNode({
  player,
  teamColor,
  reducedMotion,
}: {
  player: XIPlayer;
  teamColor: string;
  reducedMotion: boolean;
}) {
  const full = PLAYER_BY_ID[player.player_id];
  const imgUrl = full?.image?.url;
  const initials = player.player_name
    .split(/\s+/)
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <motion.div
      layout={!reducedMotion}
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Link
        href={`/players/${player.player_id}`}
        className="group flex items-center gap-2.5 rounded-xl border border-white/15 bg-midnight/88 px-3 py-2 shadow-lg backdrop-blur-md transition hover:-translate-y-0.5 hover:border-electric/70 hover:bg-navy"
      >
        {/* Batting Position + Portrait/Monogram */}
        <div className="relative shrink-0">
          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-white/25 bg-navy shadow">
            {imgUrl ? (
              <img
                src={imgUrl}
                alt={player.player_name}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <span className="font-serif text-xs font-bold text-offwhite">{initials}</span>
            )}
          </div>
          <span
            className="absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10px] font-bold shadow"
            style={{
              backgroundColor: teamColor,
              color: teamColor === "#F9CD05" ? "#080D18" : "#F2F4F8",
            }}
          >
            {player.batting_position}
          </span>
        </div>

        {/* Untruncated Player Name + Cricket Badges */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-xs font-semibold leading-tight text-offwhite group-hover:text-electric sm:text-[13px]">
              {player.player_name}
            </span>
            {player.is_designated_wk && (
              <span className="rounded bg-gavel/20 px-1 py-0.5 font-mono text-[9px] font-bold text-gavel">
                WK
              </span>
            )}
            {player.is_overseas && (
              <span
                title={`Overseas (${player.country})`}
                className="inline-flex items-center gap-0.5 rounded bg-electric/20 px-1 py-0.5 font-mono text-[9px] font-bold text-electric"
              >
                <Globe2 className="h-2.5 w-2.5" />
                OS
              </span>
            )}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-slateMuted">
            <span>{player.primary_role}</span>
            <span>·</span>
            <span
              className={
                player.acquisition_type === "PREDICTED_AUCTION_BUY"
                  ? "font-semibold text-gavel"
                  : "text-emerald-300/90"
              }
            >
              {player.acquisition_type === "PREDICTED_AUCTION_BUY"
                ? `Predicted Buy (${formatCrore(player.price_crore)})`
                : "Retained"}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function CricketPitchXI({
  bestXI,
  alternativeXI,
  teamColor,
  teamCode,
}: {
  bestXI: XIConfig;
  alternativeXI: XIConfig;
  teamColor: string;
  teamCode: string;
}) {
  const [mode, setMode] = useState<"best" | "alt">("best");
  const { reducedMotion } = useMotionPrefs();
  const active = mode === "best" ? bestXI : alternativeXI;

  const openers = active.batting_order.slice(0, 2);
  const middle = active.batting_order.slice(2, 5);
  const finishers = active.batting_order.slice(5, 8);
  const bowlers = active.batting_order.slice(8, 11);

  return (
    <div className="space-y-6">
      {/* Header + Best / Alternative XI Switcher */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric">
            Model Projection · Eligibility-Checked Predicted Combination
          </p>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-offwhite sm:text-3xl">
            {active.label}
          </h3>
        </div>
        <div className="inline-flex rounded-full border border-white/15 bg-navy p-1">
          <button
            type="button"
            onClick={() => setMode("best")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              mode === "best"
                ? "bg-electric text-midnight shadow"
                : "text-slateMuted hover:text-offwhite"
            }`}
          >
            Primary Predicted XI
          </button>
          <button
            type="button"
            onClick={() => setMode("alt")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              mode === "alt"
                ? "bg-gavel text-midnight shadow"
                : "text-slateMuted hover:text-offwhite"
            }`}
          >
            Alternative XI
          </button>
        </div>
      </div>

      {/* Interactive Top-Down Cricket Ground Pitch */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-400/25 bg-[#08291E] p-4 shadow-2xl sm:p-8">
        {/* Crisp SVG Stadium Oval + 30-Yard Inner Circle + 22-Yard Pitch */}
        <svg
          viewBox="0 0 1000 680"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`pitch-bg-${teamCode}`} cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#135A43" />
              <stop offset="65%" stopColor="#0C3A2B" />
              <stop offset="100%" stopColor="#061D15" />
            </radialGradient>
          </defs>
          <rect width="1000" height="680" fill={`url(#pitch-bg-${teamCode})`} />
          {/* Boundary rope */}
          <ellipse cx="500" cy="340" rx="465" ry="310" fill="none" stroke="rgba(242,244,248,0.22)" strokeWidth="2.5" />
          {/* 30-yard circle */}
          <ellipse cx="500" cy="340" rx="285" ry="190" fill="none" stroke="rgba(242,244,248,0.18)" strokeWidth="2" strokeDasharray="8 8" />
          {/* Central 22-yard cricket strip */}
          <rect x="472" y="210" width="56" height="260" rx="6" fill="rgba(210,180,126,0.20)" stroke="rgba(242,184,75,0.4)" strokeWidth="1.5" />
          {/* Crease markings */}
          <line x1="464" y1="242" x2="536" y2="242" stroke="rgba(242,244,248,0.45)" strokeWidth="1.5" />
          <line x1="464" y1="438" x2="536" y2="438" stroke="rgba(242,244,248,0.45)" strokeWidth="1.5" />
        </svg>

        {/* Quick XI Balance Badges */}
        <div className="relative z-10 mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/15 bg-midnight/75 px-3 py-1 font-mono tabular-nums text-offwhite">
              XI Overall Rating: <strong className="text-electric">{active.xi_average_quality}</strong>/100
            </span>
            <span className="rounded-full border border-white/15 bg-midnight/75 px-3 py-1 font-mono tabular-nums text-offwhite">
              Overseas: <strong className="text-gavel">{active.overseas_count}/4</strong>
            </span>
            <span className="rounded-full border border-white/15 bg-midnight/75 px-3 py-1 font-mono tabular-nums text-offwhite">
              Bowling Options: <strong className="text-emerald-300">{active.genuine_bowling_options}</strong>
            </span>
            <span className="rounded-full border border-white/15 bg-midnight/75 px-3 py-1 text-offwhite">
              Primary WK: <strong className="text-gavel">{active.primary_wicketkeeper}</strong>
            </span>
          </div>
          <span className="text-[11px] text-emerald-200/80">
            Click any player to open full scouting profile
          </span>
        </div>

        {/* Tactical Formation Rows on the Pitch */}
        <div className="relative z-10 space-y-6">
          <div>
            <p className="mb-2.5 text-center font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-emerald-200/75">
              Opening Pair (#1 – #2)
            </p>
            <div className="mx-auto grid max-w-2xl gap-3 sm:grid-cols-2">
              {openers.map((p) => (
                <PitchPlayerNode key={p.player_id} player={p} teamColor={teamColor} reducedMotion={reducedMotion} />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2.5 text-center font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-emerald-200/75">
              Middle Order Core (#3 – #5)
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {middle.map((p) => (
                <PitchPlayerNode key={p.player_id} player={p} teamColor={teamColor} reducedMotion={reducedMotion} />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2.5 text-center font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-emerald-200/75">
              Finishers &amp; All-Rounders (#6 – #8)
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {finishers.map((p) => (
                <PitchPlayerNode key={p.player_id} player={p} teamColor={teamColor} reducedMotion={reducedMotion} />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2.5 text-center font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-emerald-200/75">
              Specialist Bowlers (#9 – #11)
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {bowlers.map((p) => (
                <PitchPlayerNode key={p.player_id} player={p} teamColor={teamColor} reducedMotion={reducedMotion} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bowling Phases + Impact Player Candidates + Tactical Selection Notes */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Bowling Phases */}
        <div className="rounded-2xl border border-white/10 bg-navy/70 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-electric">
            <Zap className="h-4 w-4" />
            20-Over Bowling Phase Plan
          </div>
          <div className="mt-4 space-y-3 text-sm">
            <div>
              <span className="text-xs uppercase tracking-wider text-slateMuted">Powerplay (Overs 1–6)</span>
              <p className="mt-0.5 font-medium text-offwhite">{active.bowling_phases.powerplay.join(" · ")}</p>
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-slateMuted">Middle Overs (7–15)</span>
              <p className="mt-0.5 font-medium text-offwhite">{active.bowling_phases.middle_overs.join(" · ")}</p>
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-slateMuted">Death Overs (16–20)</span>
              <p className="mt-0.5 font-medium text-gavel">{active.bowling_phases.death_overs.join(" · ")}</p>
            </div>
          </div>
        </div>

        {/* Impact Player Rule Candidates */}
        <div className="rounded-2xl border border-white/10 bg-navy/70 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gavel">
            <Sparkles className="h-4 w-4" />
            Impact Player Sub Candidates
          </div>
          <p className="mt-1 text-xs text-slateMuted">
            {active.overseas_count >= 4
              ? "4 overseas starters in XI → Impact Player must be an Indian player."
              : `${active.overseas_count} overseas starters → both Indian and overseas Impact Subs available.`}
          </p>
          <ul className="mt-3 space-y-2">
            {active.impact_player_candidates.map((imp) => (
              <li key={imp.player_id}>
                <Link
                  href={`/players/${imp.player_id}`}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-midnight/60 px-3 py-2 text-xs transition hover:border-electric/40"
                >
                  <div>
                    <span className="font-semibold text-offwhite">{imp.player_name}</span>
                    <span className="ml-2 text-slateMuted">{imp.impact_role}</span>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-electric" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Selection Explanation + Strengths / Weaknesses */}
        <div className="rounded-2xl border border-white/10 bg-navy/70 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
            <Shield className="h-4 w-4" />
            Combination Audit
          </div>
          <p className="mt-3 text-xs leading-relaxed text-offwhite/85">{active.selection_explanation}</p>
          <div className="mt-3 space-y-1.5 text-xs">
            {active.strengths.slice(0, 2).map((s, i) => (
              <p key={i} className="text-emerald-300">+ {s}</p>
            ))}
            {active.weaknesses.slice(0, 2).map((w, i) => (
              <p key={i} className="text-amber-300/90">− {w}</p>
            ))}
          </div>
          {active.backup_wicketkeepers.length > 0 && (
            <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] text-slateMuted">
              Backup WK depth: <span className="text-offwhite">{active.backup_wicketkeepers.join(", ")}</span>
            </p>
          )}
        </div>
      </div>

      {/* Bench List */}
      <div className="rounded-2xl border border-white/10 bg-navy/40 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slateMuted">
          Squad Bench ({active.bench.length} Players)
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {active.bench.map((b) => (
            <Link
              key={b.player_id}
              href={`/players/${b.player_id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-midnight/70 px-3 py-1 text-xs text-offwhite/85 transition hover:border-electric/50 hover:text-electric"
            >
              <span>{b.player_name}</span>
              <span className="text-[10px] text-slateMuted">({b.primary_role.split(" ")[0]})</span>
              {b.is_overseas && <span className="text-[10px] font-bold text-electric">OS</span>}
              {b.acquisition_type === "PREDICTED_AUCTION_BUY" && (
                <span className="text-[10px] font-semibold text-gavel">NEW</span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
