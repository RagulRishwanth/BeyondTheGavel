import React from "react";
import { notFound } from "next/navigation";
import { ALL_PLAYERS, PLAYER_BY_ID } from "@/lib/data";
import { PlayerProfileClient } from "@/components/PlayerProfileClient";

export function generateStaticParams() {
  return ALL_PLAYERS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const player = PLAYER_BY_ID[id];
  if (!player) return { title: "Player Not Found — BEYOND THE GAVEL" };
  return {
    title: `${player.name} (${player.country}) — IPL 2027 Scouting Profile | BEYOND THE GAVEL`,
    description: `${player.primaryRole} scouting dossier, verified eligibility, Cricsheet T20/IPL performance, and auction prediction for ${player.name}.`,
  };
}

export default async function PlayerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const player = PLAYER_BY_ID[id];
  if (!player) notFound();
  return <PlayerProfileClient player={player} />;
}
