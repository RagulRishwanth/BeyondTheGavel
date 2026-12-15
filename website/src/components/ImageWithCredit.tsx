"use client";

import React, { useState } from "react";
import { Info, X, ExternalLink, ShieldCheck } from "lucide-react";

export interface CreditInfo {
  subject: string;
  creator: string;
  source: string;
  sourceUrl?: string;
  licence: string;
  retrievalDate?: string;
  verificationStatus?: string;
}

export function ImageCreditButton({
  credit,
  className = "",
}: {
  credit: CreditInfo;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        aria-label={`View image credit and licence for ${credit.subject}`}
        title="Image credit & licence"
        className={`inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-midnight/65 text-offwhite/85 backdrop-blur-md transition hover:border-electric/60 hover:bg-midnight/90 hover:text-electric focus:outline-none focus:ring-2 focus:ring-electric ${className}`}
      >
        <Info className="h-3.5 w-3.5" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Image Credit Details"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/15 bg-navy p-6 text-left shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-electric">
                  Asset Provenance & Credit
                </p>
                <h3 className="mt-1 font-serif text-xl font-semibold text-offwhite">
                  {credit.subject}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close credit dialog"
                className="rounded-lg p-1.5 text-slateMuted hover:bg-white/10 hover:text-offwhite"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wider text-slateMuted">Creator / Studio</dt>
                <dd className="mt-0.5 text-offwhite">{credit.creator}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-slateMuted">Source</dt>
                <dd className="mt-0.5 text-offwhite">{credit.source}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-slateMuted">Licence / Permission</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 text-emerald-300">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>{credit.licence}</span>
                </dd>
              </div>
              {credit.retrievalDate && (
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slateMuted">Verified Date</dt>
                  <dd className="mt-0.5 tabular-nums text-offwhite/85">{credit.retrievalDate}</dd>
                </div>
              )}
              {credit.sourceUrl && credit.sourceUrl.startsWith("http") && (
                <div className="pt-1">
                  <a
                    href={credit.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-electric hover:underline"
                  >
                    Inspect original Wikimedia Commons record
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </dl>
          </div>
        </div>
      )}
    </>
  );
}
