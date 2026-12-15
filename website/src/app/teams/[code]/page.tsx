import React from "react";
import { notFound } from "next/navigation";
import { ALL_TEAMS, TEAM_BY_CODE } from "@/lib/data";
import { TeamWarRoomClient } from "@/components/TeamWarRoomClient";

export function generateStaticParams() {
  return ALL_TEAMS.map((t) => ({ code: t.code }));
}

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const team = TEAM_BY_CODE[code.toUpperCase()];
  if (!team) return { title: "Franchise Not Found — BEYOND THE GAVEL" };
  return {
    title: `${team.name} (${team.code}) War Room — IPL 2027 | BEYOND THE GAVEL`,
    description: `${team.name} IPL 2027 auction strategy, ₹${team.purse.workingBaselineCr.toFixed(2)} Cr purse, active retained squad, top targets, and Predicted Playing XI.`,
  };
}

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const team = TEAM_BY_CODE[code.toUpperCase()];
  if (!team) notFound();
  return <TeamWarRoomClient team={team} />;
}
