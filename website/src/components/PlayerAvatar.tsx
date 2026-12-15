"use client";

import React, { useState } from "react";
import { ImageCreditButton } from "./ImageWithCredit";
import type { PlayerImage } from "@/lib/types";
import { countryFlagCode } from "@/lib/format";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const COUNTRY_ACCENT: Record<string, string> = {
  India: "#16B9E8",
  Australia: "#F2B84B",
  England: "#3B82F6",
  "New Zealand": "#94A3B8",
  "South Africa": "#10B981",
  "West Indies": "#E11D48",
  "Sri Lanka": "#2563EB",
  Afghanistan: "#0EA5E9",
  Zimbabwe: "#EF4444",
  USA: "#6366F1",
};

export function PlayerAvatar({
  name,
  country,
  role,
  image,
  accentColor,
  size = "md",
  showCredit = true,
}: {
  name: string;
  country: string;
  role: string;
  image?: PlayerImage | null;
  accentColor?: string;
  size?: "xs" | "sm" | "md" | "lg" | "hero";
  showCredit?: boolean;
}) {
  const [imgErr, setImgErr] = useState(false);
  const color = accentColor || COUNTRY_ACCENT[country] || "#16B9E8";
  const initials = getInitials(name);

  // Consistent 5:6 portrait framing for card/profile views; square rounded portrait for compact rows
  const dims =
    size === "xs"
      ? "h-10 w-10 rounded-full"
      : size === "sm"
      ? "h-14 w-12 rounded-xl"
      : size === "md"
      ? "aspect-[5/6] w-full rounded-xl"
      : size === "lg"
      ? "aspect-[5/6] w-full rounded-2xl"
      : "aspect-[5/6] w-full max-w-sm rounded-2xl mx-auto";

  if (image?.url && !imgErr) {
    return (
      <div className={`relative shrink-0 overflow-hidden bg-navy ${dims}`}>
        <img
          src={image.url}
          alt={name}
          loading="lazy"
          onError={() => setImgErr(true)}
          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight/80 via-transparent to-transparent" />
        {showCredit && size !== "sm" && size !== "xs" && (
          <div className="absolute right-2.5 top-2.5 z-10">
            <ImageCreditButton
              credit={{
                subject: name,
                creator: image.creator,
                source: image.source,
                sourceUrl: image.sourceUrl,
                licence: image.licence,
                retrievalDate: "2026-12-15",
              }}
            />
          </div>
        )}
      </div>
    );
  }

  // Premium initials-based fallback portrait when verified photo is unavailable
  return (
    <div
      className={`relative flex shrink-0 flex-col items-center justify-center overflow-hidden border border-white/10 ${dims}`}
      style={{
        background: `radial-gradient(circle at 30% 20%, ${color}33 0%, #101D30 60%, #080D18 100%)`,
      }}
    >
      <svg
        viewBox="0 0 120 144"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
        aria-hidden="true"
      >
        <circle cx="60" cy="46" r="22" fill={color} />
        <path d="M18 142 C18 96 102 96 102 142 Z" fill={color} />
      </svg>
      <span
        className={`relative z-10 font-serif font-semibold tracking-tight text-offwhite ${
          size === "xs"
            ? "text-xs"
            : size === "sm"
            ? "text-sm"
            : size === "md"
            ? "text-5xl"
            : "text-6xl"
        }`}
      >
        {initials}
      </span>
      {size !== "sm" && size !== "xs" && (
        <span className="relative z-10 mt-2.5 rounded-full border border-white/10 bg-midnight/65 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-slateMuted">
          {countryFlagCode(country)} · {role.split("-")[0]}
        </span>
      )}
    </div>
  );
}
