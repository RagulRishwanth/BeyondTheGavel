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

/** One confidence scale (HIGH / MEDIUM / LOW) used for both Prediction and Price Confidence. */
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

/* ------------------------------------------------------------------ */
/* Plain-English presentation helpers (presentation layer only)        */
/* ------------------------------------------------------------------ */

/** Formats a crore value without trailing zeros, e.g. 2 -> "₹2 Cr", 0.5 -> "₹0.5 Cr". */
export function formatCroreShort(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return `₹${Number(val.toFixed(2))} Cr`;
}

const SET_PREFIX_LABELS: Array<[string, string]> = [
  ["UBA", "Uncapped batter"],
  ["UAL", "Uncapped all-rounder"],
  ["UFA", "Uncapped fast bowler"],
  ["UWK", "Uncapped wicketkeeper"],
  ["USP", "Uncapped spinner"],
  ["BA", "Batter"],
  ["AL", "All-rounder"],
  ["FA", "Fast bowler"],
  ["WK", "Wicketkeeper"],
  ["SP", "Spinner"],
];

/** "BA1" + 2.0 -> "Batter, base ₹2 Cr" (replaces internal auction-set codes in card text). */
export function setCodeToPlain(
  code: string | null | undefined,
  baseCr: number | null | undefined
): string {
  const c = (code || "").toUpperCase();
  const hit = SET_PREFIX_LABELS.find(([prefix]) => c.startsWith(prefix));
  const label = hit ? hit[1] : "Player";
  return `${label}, base ${formatCroreShort(baseCr)}`;
}

export function plainJoin(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const TEAM_CODES = "csk|dc|gt|kkr|lsg|mi|pbks|rr|rcb|srh";

function normaliseCasing(text: string): string {
  return text
    .replace(new RegExp(`\\b(${TEAM_CODES})(\\u2019s|'s)?\\b`, "gi"), (_m, code: string, poss?: string) =>
      `${code.toUpperCase()}${poss ? "'s" : ""}`
    )
    .replace(/\bstarting xi\b/gi, "starting XI")
    .replace(/\bplaying xi\b/gi, "playing XI")
    .replace(/\bipl\b/gi, "IPL")
    .replace(/\bt20\b/gi, "T20")
    .replace(/(\d)\s*cr\b/g, "$1 Cr");
}

/**
 * Turns model-generated selection explanations into varied, plain-English projection wording.
 * Presentation only: every fact (teams, bidder counts, rating gain, buyback note) is preserved,
 * and the underlying prediction data is never modified. The sentence template is chosen
 * deterministically from `seed` (defaults to the text itself) so cards do not all read alike.
 */
export function formatProjectedReason(
  reason: string | null | undefined,
  teamCode?: string | null,
  seed?: string
): string {
  if (!reason) return "";
  let out = normaliseCasing(reason.trim());
  const T = teamCode ? teamCode.toUpperCase() : "the projected buyer";
  const h = hashString(seed ?? out);

  // Lead clause --------------------------------------------------------
  const outbid = out.match(/^Outbid ([A-Z, ]+?) in an? (\d+)-franchise bidding contest\.\s*/);
  const edged = out.match(/^Edged out ([A-Z]+) in a head-to-head duel\.\s*/);
  const secured = out.match(/^Secured cleanly at base price with limited direct competition\.\s*/);

  if (outbid) {
    const rivals = plainJoin(outbid[1].split(/,\s*/).filter(Boolean));
    const k = outbid[2];
    const lead = [
      `Our model projects ${T} to outbid ${rivals} in a ${k}-franchise bidding contest.`,
      `In a ${k}-franchise contest, our model has ${T} beating ${rivals} to the signing.`,
      `${T} is projected to see off ${rivals}, with ${k} franchises in the hunt.`,
      `Our model sees ${T} winning out over ${rivals} among ${k} interested franchises.`,
      `${k} franchises are in the mix, but our model gives ${T} the edge over ${rivals}.`,
    ][h % 5];
    out = lead + " " + out.slice(outbid[0].length);
  } else if (edged) {
    const rival = edged[1];
    const lead = [
      `Our model projects ${T} to edge out ${rival} in a head-to-head contest.`,
      `It comes down to ${T} and ${rival}, and our model gives ${T} the edge.`,
      `In a two-team contest with ${rival}, ${T} is projected to win.`,
    ][h % 3];
    out = lead + " " + out.slice(edged[0].length);
  } else if (secured) {
    const lead = [
      `Our model projects ${T} to sign him at base price with little competition.`,
      `${T} is projected to land him at base price, with few rivals.`,
      `Few rivals are expected, so our model has ${T} signing him at base price.`,
    ][h % 3];
    out = lead + " " + out.slice(secured[0].length);
  }

  // Squad-need sentence -------------------------------------------------
  out = out
    .replace(/Addresses ([A-Z]+)'s priority (.+?) gap/g, (_m, team: string, need: string) =>
      h % 2 === 0 ? `Fills ${team}'s top priority: ${need}` : `Answers ${team}'s biggest need: ${need}`
    )
    .replace(/Strengthens ([A-Z]+)'s (.+?) pool/g, "Adds depth to $1's $2 options")
    .replace(/Provides (.+?) squad backup/g, "Provides backup cover as a $1")
    .replace(/\(nos\. (\d+)[–-](\d+)\)/g, "(batting positions $1–$2)")
    .replace(
      /projects as an immediate starting XI upgrade \(\+([\d.]+) vs current baseline\)/g,
      "expected to start straight away, a +$1 rating-point upgrade on the current XI"
    )
    .replace(
      /viable price-reset buyback after ₹([\d.]+) Cr release/g,
      "a sensible reunion at a lower price after his ₹$1 Cr release"
    );

  return out;
}

/** Plain-English version of the buyback note (drops internal verdict labels). */
export function formatBuyback(text: string | null | undefined): string {
  if (!text) return "";
  const t = normaliseCasing(text.trim());
  const moved = t.match(/^Released by ([A-Z]+) \((₹[\d.]+ Cr)\); moves to ([A-Z]+) instead \([^)]*\)\.?$/);
  if (moved) return `Released by ${moved[1]} (${moved[2]}); projected to join ${moved[3]} instead.`;
  return t.replace(/^BUYBACK by ([A-Z]+):/, "Reunion with $1:");
}
