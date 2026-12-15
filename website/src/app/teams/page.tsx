import React from "react";
import Link from "next/link";
import { ArrowRight, Globe2, ShieldAlert, Users } from "lucide-react";
import { ALL_TEAMS, SUMMARY } from "@/lib/data";
import { TeamLogo } from "@/components/TeamLogo";
import { formatCrore } from "@/lib/format";

export const metadata = {
  title: "Ten Franchise War Rooms — BEYOND THE GAVEL",
  description:
    "Enter all ten IPL 2027 franchise war rooms with verified 15 December 2026 purses, active retained squads, tactical gaps, predicted auction buys, and Predicted Playing XIs.",
};

export default function TeamsIndexPage() {
  const sortedByPurse = [...ALL_TEAMS].sort(
    (a, b) => b.purse.workingBaselineCr - a.purse.workingBaselineCr
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-white/10 pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-electric">
          Ten Franchise War Rooms · 15 Dec 2026 Verified Purses
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-offwhite sm:text-5xl">
          The Ten Franchises
        </h1>
        <p className="mt-3 max-w-3xl text-sm text-slateMuted sm:text-base">
          ₹{SUMMARY.meta.totalPurseCr.toFixed(2)} Cr across {SUMMARY.meta.totalOpenSlots} open roster slots
          ({SUMMARY.meta.totalOverseasSlots} overseas). Ordered below from largest war chest to tightest
          budget — select any franchise to enter its tactical war room and inspect its Predicted Playing XI.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {sortedByPurse.map((t) => {
          const purseShare = (t.purse.workingBaselineCr / 55) * 100;
          return (
            <Link
              key={t.code}
              href={`/teams/${t.code}`}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-navy/70 p-6 transition duration-300 hover:-translate-y-1 hover:border-white/30 hover:bg-navy"
              style={{ borderLeftWidth: "4px", borderLeftColor: t.primaryColor }}
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <TeamLogo code={t.code} size="lg" />
                    <div>
                      <h2 className="font-serif text-2xl font-semibold text-offwhite group-hover:text-electric">
                        {t.name}
                      </h2>
                      <p className="text-xs text-slateMuted">{t.homeVenue}</p>
                    </div>
                  </div>

                  <div className="text-right font-mono tabular-nums">
                    <div className="text-2xl font-bold text-gavel">
                      {formatCrore(t.purse.workingBaselineCr)}
                    </div>
                    <div className="text-[11px] text-slateMuted">Remaining Purse</div>
                  </div>
                </div>

                {/* Purse bar */}
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-midnight">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(100, purseShare)}%`, backgroundColor: t.primaryColor }}
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-offwhite/85 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-electric" />
                    {t.slots.activeRetained} Retained · <strong>{t.slots.available} Open</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Globe2 className="h-3.5 w-3.5 text-gavel" />
                    <strong>{t.slots.availableOverseas} Overseas Slots</strong>
                  </span>
                  <span className="text-slateMuted">
                    XI Overall Rating: <strong className="text-electric">{t.predictedXI.best_xi.xi_average_quality}</strong>/100
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slateMuted">{t.strategySummary}</p>

                {t.unavailableSinceRetention.length > 0 && (
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-200">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Post-retention exit: {t.unavailableSinceRetention.map((u) => `${u.name} (+${formatCrore(u.salaryRestoredCr)})`).join(", ")}
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {t.essentialRequirements.slice(0, 2).map((req) => (
                    <span
                      key={req}
                      className="rounded-full border border-white/10 bg-midnight/75 px-2.5 py-0.5 text-[11px] text-offwhite/90"
                    >
                      Need: {req}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-electric group-hover:translate-x-0.5 transition">
                  Enter War Room <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
