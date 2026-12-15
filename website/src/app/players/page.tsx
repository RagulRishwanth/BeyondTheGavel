import React from "react";
import { PlayersDirectoryClient } from "@/components/PlayersDirectoryClient";

export const metadata = {
  title: "Players Scouting Room — BEYOND THE GAVEL",
  description:
    "Search, filter, and compare all 282 official IPL 2027 auction players and active retained squads with verified eligibility, Cricsheet performance ratings, and predicted auction destinations.",
};

export default function PlayersPage() {
  return <PlayersDirectoryClient />;
}
