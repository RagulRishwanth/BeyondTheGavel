export function formatCrore(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return `₹${val.toFixed(2)} Cr`;
}

export function formatLakh(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  if (val >= 100) return `₹${(val / 100).toFixed(2)} Cr`;
  return `₹${val} L`;
}

export function formatStat(val: number | null | undefined, digits = 1): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "N/A";
  return Number.isInteger(val) && digits === 0 ? String(val) : val.toFixed(digits);
}

export function eligibilityBadgeStyle(status: string): {
  label: string;
  shortLabel: string;
  classes: string;
} {
  switch (status) {
    case "ELIGIBLE":
      return {
        label: "Available",
        shortLabel: "Available",
        classes: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
      };
    case "PARTIALLY_AVAILABLE":
      return {
        label: "Partial Availability (Post-May 2)",
        shortLabel: "Partial",
        classes: "bg-amber-500/15 text-amber-300 border-amber-400/30",
      };
    case "AUCTION_WITHDRAWN":
      return {
        label: "Withdrawn (PSL)",
        shortLabel: "Withdrawn",
        classes: "bg-rose-500/15 text-rose-300 border-rose-400/30",
      };
    case "RETIRED_FROM_IPL":
      return {
        label: "Retired from IPL",
        shortLabel: "Retired",
        classes: "bg-rose-500/15 text-rose-300 border-rose-400/30",
      };
    case "AVAILABILITY_UNVERIFIED":
      return {
        label: "Needs Confirmation",
        shortLabel: "Unverified",
        classes: "bg-slate-500/20 text-slate-300 border-slate-400/30",
      };
    default:
      return {
        label: "Not in Auction List",
        shortLabel: "Not Listed",
        classes: "bg-slate-600/20 text-slate-400 border-slate-500/30",
      };
  }
}

export function confidenceColor(conf: string): string {
  if (conf === "HIGH") return "text-emerald-300 bg-emerald-500/15 border-emerald-400/30";
  if (conf === "MEDIUM") return "text-sky-300 bg-sky-500/15 border-sky-400/30";
  return "text-amber-300 bg-amber-500/15 border-amber-400/30";
}

export function countryFlagCode(country: string): string {
  const map: Record<string, string> = {
    India: "IND",
    Australia: "AUS",
    England: "ENG",
    "New Zealand": "NZ",
    "South Africa": "SA",
    "West Indies": "WI",
    "Sri Lanka": "SL",
    Afghanistan: "AFG",
    Zimbabwe: "ZIM",
    USA: "USA",
    Bangladesh: "BAN",
  };
  return map[country] || country.slice(0, 3).toUpperCase();
}

/**
 * Ensures model-generated selection explanations use clear projection language
 * rather than past-tense auction outcomes, and normalizes team/cricket casing
 * without altering the frozen pre-auction prediction datasets.
 */
export function formatProjectedReason(
  reason: string | null | undefined,
  teamCode?: string | null
): string {
  if (!reason) return "";
  let out = reason.trim();
  const team = teamCode ? teamCode.toUpperCase() : "this franchise";

  if (/^Outbid\b/i.test(out)) {
    out = out.replace(/^Outbid\b/i, `Our model projects ${team} to outbid`);
  } else if (/^Secured\b/i.test(out)) {
    out = out.replace(/^Secured\b/i, `Our model projects ${team} to acquire this player`);
  } else if (/^Won\b/i.test(out)) {
    out = out.replace(/^Won\b/i, `Our model projects ${team} to win`);
  }

  // Normalize lowercase team codes & cricket abbreviations inside narrative text
  out = out.replace(
    /\b(csk|dc|gt|kkr|lsg|mi|pbks|rr|rcb|srh)('s)?\b/gi,
    (_, code: string, poss?: string) => `${code.toUpperCase()}${poss || ""}`
  );
  out = out.replace(/\bstarting xi\b/gi, "starting XI");
  out = out.replace(/\bplaying xi\b/gi, "playing XI");
  out = out.replace(/\bipl\b/gi, "IPL");
  out = out.replace(/\bt20\b/gi, "T20");
  return out;
}
