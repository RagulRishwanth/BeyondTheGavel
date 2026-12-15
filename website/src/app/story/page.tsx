import React from "react";
import { AuctionStoryClient } from "@/components/AuctionStoryClient";

export const metadata = {
  title: "IPL 2027: The Auction That Could Change Everything — The Auction Story | BEYOND THE GAVEL",
  description:
    "Beyond the Gavel's magazine-style interactive preview of the TATA IPL 2027 auction: marquee buys, bidding wars, hidden gems, wildcards, unsold watch, franchise report cards, and Dream XIs.",
};

export default function StoryPage() {
  return <AuctionStoryClient />;
}
