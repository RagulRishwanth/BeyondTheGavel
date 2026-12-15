"use client";

import React, { useState } from "react";
import { getTeamColor, TEAM_BY_CODE } from "@/lib/data";

/**
 * Reusable Official IPL Franchise Logo component.
 * Renders verified local transparent PNG franchise marks (/images/logos/<code>.png)
 * with consistent aspect ratio, object-contain (zero distortion), and contrast-safe framing.
 */
export function TeamLogo({
  code,
  size = "md",
  showName = false,
  className = "",
}: {
  code: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  showName?: boolean;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);
  const upper = code.toUpperCase();
  const team = TEAM_BY_CODE[upper];
  const { primary, secondary } = getTeamColor(upper);

  const dims =
    size === "xs"
      ? "h-6 w-6 p-0.5 rounded-md"
      : size === "sm"
      ? "h-9 w-9 p-1 rounded-xl"
      : size === "md"
      ? "h-12 w-12 p-1.5 rounded-xl"
      : size === "lg"
      ? "h-16 w-16 p-2 rounded-2xl"
      : "h-20 w-20 p-2.5 rounded-2xl";

  // Dark-colored logos (GT, KKR, MI, DC) read crisply against a subtle frosted light-tinted pill;
  // bright logos (CSK, SRH, RR, PBKS, RCB, LSG) pop on subtle translucent dark-slate glass.
  const needsLightTint = upper === "GT" || upper === "KKR" || upper === "DC";
  const bgStyle = needsLightTint
    ? "bg-white/90 border-white/40"
    : "bg-white/[0.08] border-white/15 backdrop-blur-sm";

  const logoEl = imgError ? (
    <span
      className={`inline-flex shrink-0 items-center justify-center font-mono text-[10px] font-bold tracking-wider ${dims}`}
      style={{
        background: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`,
        color: primary === "#F9CD05" ? "#080D18" : "#F2F4F8",
      }}
      aria-label={`${team?.name || upper} logo`}
    >
      {upper}
    </span>
  ) : (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border shadow-md ${bgStyle} ${dims} ${className}`}
      title={team?.name || upper}
    >
      <img
        src={`/images/logos/${upper.toLowerCase()}.png`}
        alt={`${team?.name || upper} official logo`}
        loading="lazy"
        onError={() => setImgError(true)}
        className="h-full w-full object-contain"
      />
    </span>
  );

  if (!showName) return logoEl;

  return (
    <span className="inline-flex items-center gap-2">
      {logoEl}
      <span className="font-semibold text-offwhite">{team?.name || upper}</span>
    </span>
  );
}
