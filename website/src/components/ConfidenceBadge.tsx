"use client";

import React, { useId, useState } from "react";
import { Info } from "lucide-react";
import { confidenceColor } from "@/lib/format";

const TOOLTIPS = {
  prediction:
    "How clearly one team stands out as the likely buyer: HIGH means a clear favourite, LOW means several teams could win him.",
  price:
    "How narrow the projected price range is: HIGH means a tight range, LOW means the final price could swing widely.",
} as const;

const LABELS = {
  prediction: "Prediction Confidence",
  price: "Price Confidence",
} as const;

/**
 * One confidence scale (HIGH / MEDIUM / LOW) for both "Prediction Confidence" and
 * "Price Confidence". The explanation opens on tap, keyboard focus or hover, so it also
 * works on touch screens.
 */
export function ConfidenceBadge({
  kind,
  level,
  className = "",
}: {
  kind: "prediction" | "price";
  level: string | null | undefined;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const tipId = useId();
  const value = (level || "").toUpperCase();
  if (value !== "HIGH" && value !== "MEDIUM" && value !== "LOW") return null;

  return (
    <span className={`relative inline-flex ${className}`}>
      <span
        className={`inline-flex items-center gap-1 rounded-full border py-0.5 pl-2.5 pr-1 text-[10px] font-semibold ${confidenceColor(
          value
        )}`}
      >
        {LABELS[kind]}: {value}
        <button
          type="button"
          aria-label={`What does ${LABELS[kind]} mean?`}
          aria-describedby={open ? tipId : undefined}
          aria-expanded={open}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen((o) => !o);
          }}
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          onBlur={() => setOpen(false)}
          className="inline-flex h-4 w-4 items-center justify-center rounded-full opacity-80 transition hover:opacity-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-electric"
        >
          <Info className="h-3 w-3" />
        </button>
      </span>
      {open && (
        <span
          id={tipId}
          role="tooltip"
          className="absolute left-0 top-full z-40 mt-1 w-60 rounded-lg border border-white/15 bg-midnight px-3 py-2 text-[11px] font-normal normal-case leading-snug text-offwhite shadow-xl"
        >
          {TOOLTIPS[kind]}
        </span>
      )}
    </span>
  );
}
