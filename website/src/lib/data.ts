import playersRaw from "@/data/players.json";
import teamsRaw from "@/data/teams.json";
import summaryRaw from "@/data/predictions_summary.json";
import type { ImageRegistryItem, PlayerRecord, TeamRecord } from "./types";

export const ALL_PLAYERS: PlayerRecord[] = playersRaw as unknown as PlayerRecord[];
export const AUCTION_PLAYERS: PlayerRecord[] = ALL_PLAYERS.filter((p) => p.inOfficialAuctionList);
export const ELIGIBLE_AUCTION_PLAYERS: PlayerRecord[] = AUCTION_PLAYERS.filter(
  (p) => p.eligibility.predictionEligible
);

export const ALL_TEAMS: TeamRecord[] = teamsRaw as unknown as TeamRecord[];
export const SUMMARY = summaryRaw;

export const TEAM_BY_CODE: Record<string, TeamRecord> = Object.fromEntries(
  ALL_TEAMS.map((t) => [t.code, t])
);

export const PLAYER_BY_ID: Record<string, PlayerRecord> = Object.fromEntries(
  ALL_PLAYERS.map((p) => [p.id, p])
);

export const IMAGE_BY_ASSET_ID: Record<string, ImageRegistryItem> = Object.fromEntries(
  (SUMMARY.imageRegistry as ImageRegistryItem[]).map((img) => [img.asset_id, img])
);

export function getTeamColor(code: string): { primary: string; secondary: string } {
  const t = TEAM_BY_CODE[code];
  return t ? { primary: t.primaryColor, secondary: t.secondaryColor } : { primary: "#16B9E8", secondary: "#101D30" };
}
