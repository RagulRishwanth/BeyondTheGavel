import { AUCTION_PLAYERS, PLAYER_BY_ID } from "./data";
import { formatCrore, plainJoin } from "./format";

export interface UnsoldItemLike {
  playerId: string;
  role: string;
  basePriceCr: number;
  fairValueCr?: number | null;
  quality?: number | null;
  iplAppearances?: number | null;
  eligibilityStatus?: string;
  closestFitTeams?: string[];
}

export const NEUTRAL_UNSOLD_REASON = "Reserve price above projected market value.";

/** Rank of a player among eligible auction players with the same role, by Overall Rating. */
function roleRank(playerId: string): { rank: number; total: number } | null {
  const rec = PLAYER_BY_ID[playerId];
  if (!rec || rec.ratings?.overall == null) return null;
  const peers = AUCTION_PLAYERS.filter(
    (p) =>
      p.eligibility.predictionEligible &&
      p.primaryRole === rec.primaryRole &&
      p.ratings?.overall != null
  ).sort((a, b) => (b.ratings.overall as number) - (a.ratings.overall as number));
  const idx = peers.findIndex((p) => p.id === playerId);
  if (idx < 0) return null;
  return { rank: idx + 1, total: peers.length };
}

/**
 * One specific sentence per unsold-watch player, built only from fields already in the
 * player's record (availability, age, rating rank in role, reserve vs. fair value,
 * IPL experience, closest team fits). Falls back to a neutral line when no data exists.
 */
export function unsoldWatchReason(item: UnsoldItemLike): string {
  const rec = PLAYER_BY_ID[item.playerId];
  if (!rec) return NEUTRAL_UNSOLD_REASON;

  const role = (rec.primaryRole || item.role || "player").toLowerCase();
  const base = formatCrore(item.basePriceCr);
  const fits = (item.closestFitTeams || []).filter(Boolean);
  const fitText = fits.length ? plainJoin(fits) : null;
  const rr = roleRank(item.playerId);
  const fair = item.fairValueCr ?? null;
  const ipl = item.iplAppearances ?? rec.iplAppearancesListed ?? null;

  if (item.eligibilityStatus === "PARTIALLY_AVAILABLE") {
    return "Only available after PSL ends on 2 May 2027, so most teams cannot plan around him for the full season.";
  }
  if (rec.isOverseas && rr && rr.rank > rr.total / 2) {
    return `Ranks ${rr.rank} of ${rr.total} eligible ${role}s on Overall Rating, and there are only 27 overseas places league-wide.`;
  }
  if (fair != null && item.basePriceCr > 0 && fair <= item.basePriceCr * 1.1) {
    return `Our fair-value estimate of ${formatCrore(fair)} sits barely above his ${base} reserve, leaving little room for a bidding premium.`;
  }
  if (rec.age != null && rec.age >= 35) {
    return `At ${rec.age}, he is among the older ${role}s on the list${fitText ? `, with ${fitText} the closest team fits` : ""}.`;
  }
  if (rec.isOverseas && (ipl == null || ipl === 0)) {
    return `Yet to play in the IPL, so he is an unproven overseas ${role} at a ${base} reserve.`;
  }
  if (rr && rr.rank > rr.total * 0.4) {
    return `Ranks ${rr.rank} of ${rr.total} eligible ${role}s on Overall Rating${fitText ? `; closest team fits are ${fitText}` : ""}.`;
  }
  if (rr && fitText) {
    return `Rated ${rr.rank} of ${rr.total} among eligible ${role}s, but only ${fitText} show a clear need for his role.`;
  }
  return NEUTRAL_UNSOLD_REASON;
}
