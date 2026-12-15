import React from "react";
import Link from "next/link";
import { TeamLogo } from "./TeamLogo";

/**
 * Shows the top three suitors (favourite first) plus a "+N more" chip instead of every logo.
 */
export function SuitorLogos({
  codes,
  max = 3,
}: {
  codes: string[];
  max?: number;
}) {
  const shown = codes.slice(0, max);
  const rest = codes.slice(max);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {shown.map((code, idx) => (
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
      {rest.length > 0 && (
        <span
          title={`Also interested: ${rest.join(", ")}`}
          className="inline-flex items-center rounded-full border border-white/15 bg-midnight px-2.5 py-1 font-mono text-[11px] font-semibold text-slateMuted"
        >
          +{rest.length} more
        </span>
      )}
    </div>
  );
}
