import React from "react";
import { AuctionStoryClient } from "@/components/AuctionStoryClient";

export const metadata = {
  title: "IPL 2027: The Auction That Could Change Everything — The Auction Story | BEYOND THE GAVEL",
  description:
    "Beyond the Gavel's magazine-style interactive preview of the TATA IPL 2027 auction: projected marquee buys, bidding wars, hidden gems, wildcards, unsold watch, franchise report cards, and projected Dream XIs.",
  openGraph: {
    title: "IPL 2027: The Auction That Could Change Everything",
    description:
      "Beyond the Gavel's data-driven magazine feature covering projected marquee buys, bidding wars, bargains, and franchise report cards for auction day in Goa (16 December 2026).",
    url: "https://beyond-the-gavel.vercel.app/story",
    siteName: "BEYOND THE GAVEL",
    type: "article",
    images: [
      {
        url: "/images/generated/auction-story-cover.jpg",
        width: 1200,
        height: 630,
        alt: "The Auction Story — IPL 2027: The Auction That Could Change Everything",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "IPL 2027: The Auction That Could Change Everything — The Auction Story",
    description:
      "Data-driven auction-day projections for TATA IPL 2027: marquee buys, bidding wars, hidden gems, and projected Dream XIs.",
    images: ["/images/generated/auction-story-cover.jpg"],
  },
};

export default function StoryPage() {
  return <AuctionStoryClient />;
}
