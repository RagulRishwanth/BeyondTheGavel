import React from "react";
import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import { PLAYER_BY_ID } from "@/lib/data";
import { formatCrore } from "@/lib/format";
import { TeamLogo } from "./TeamLogo";

/**
 * One real auction outcome. Supplied by `website/src/data/actual_results.json`, which does not
 * exist until real results are published (see /predictions/page.tsx). No outcomes are ever invented.
 */
export interface ActualResult {
  playerId: string;
  status: "SOLD" | "UNSOLD";
  team?: string;
  priceCr?: number;
}

export function PredictedVsActual({ results }: { results: ActualResult[] | null }) {
  const rows = (results || [])
    .map((r) => ({ r, player: PLAYER_BY_ID[r.playerId] }))
    .filter((x) => x.player);

  return (
    <section id="predicted-vs-actual" className="mt-16 scroll-mt-24 border-t border-white/10 pt-10">
      <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-gavel">
        <ClipboardCheck className="h-3.5 w-3.5" />
        Predicted vs Actual
      </p>
      <h2 className="mt-1 font-serif text-2xl font-semibold text-offwhite sm:text-3xl">
        How Our Projections Compare With the Real Auction
      </h2>

      {rows.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-amber-400/25 bg-amber-500/5 p-5">
          <div className="font-mono text-sm font-semibold uppercase tracking-wider text-amber-300">
            Results pending
          </div>
          <p className="mt-1.5 max-w-2xl text-sm text-slateMuted">
            The auction starts on 16 December 2026. Once real results are published, this section
            will show our projected team and price next to the actual team and price for each
            player. Nothing is shown until real results exist.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {rows.map(({ r, player }) => {
            const pred = player.predictions?.balanced;
            const predictedSold = pred?.status === "SOLD";
            const actualSold = r.status === "SOLD";
            const teamMatch = predictedSold && actualSold && pred?.destination === r.team;
            const unsoldMatch = !predictedSold && !actualSold;
            const priceDiff =
              predictedSold && actualSold && pred?.estimatedPriceCr != null && r.priceCr != null
                ? r.priceCr - pred.estimatedPriceCr
                : null;
            return (
              <div key={r.playerId} className="rounded-2xl border border-white/10 bg-navy/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={`/players/${player.id}`} className="font-serif text-lg font-semibold text-offwhite hover:text-electric">
                    {player.name}
                  </Link>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                      teamMatch || unsoldMatch
                        ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
                        : "border-amber-400/30 bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {teamMatch ? "Team matched" : unsoldMatch ? "Unsold, as projected" : "Different outcome"}
                  </span>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-midnight/70 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-slateMuted">Projected</div>
                    {predictedSold && pred?.destination ? (
                      <div className="mt-1 flex items-center gap-2 font-mono text-sm tabular-nums text-offwhite">
                        <TeamLogo code={pred.destination} size="xs" />
                        {pred.destination} · {formatCrore(pred.estimatedPriceCr)}
                      </div>
                    ) : (
                      <div className="mt-1 font-mono text-sm text-offwhite">Unsold</div>
                    )}
                  </div>
                  <div className="rounded-xl bg-midnight/70 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-slateMuted">Actual</div>
                    {actualSold && r.team ? (
                      <div className="mt-1 flex items-center gap-2 font-mono text-sm tabular-nums text-offwhite">
                        <TeamLogo code={r.team} size="xs" />
                        {r.team} · {formatCrore(r.priceCr)}
                        {priceDiff != null && (
                          <span className="text-[11px] text-slateMuted">
                            ({priceDiff >= 0 ? "+" : "−"}
                            {formatCrore(Math.abs(priceDiff))} vs projection)
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="mt-1 font-mono text-sm text-offwhite">Unsold</div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
