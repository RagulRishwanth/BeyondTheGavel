"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, Lock } from "lucide-react";
import { FREEZE_MANIFEST_FILE, FREEZE_MANIFEST_SHA256, FREEZE_VERSION } from "@/lib/freeze";

/** "Predictions locked" badge with the freeze SHA-256 and a copy button. */
export function FreezeBadge() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(FREEZE_MANIFEST_SHA256);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = FREEZE_MANIFEST_SHA256;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mt-5 inline-flex max-w-full flex-col gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-500/5 px-3.5 py-2.5 text-xs">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-emerald-200">
        <Lock className="h-3.5 w-3.5 shrink-0" />
        <strong className="font-semibold">Predictions locked</strong>
        <span className="text-emerald-200/70">
          · Pre-auction release {FREEZE_VERSION} ·{" "}
          <Link href="/research#post-auction" className="underline decoration-dotted hover:text-emerald-100">
            How this works
          </Link>
        </span>
      </div>
      <div className="flex min-w-0 items-center gap-2">
        <span className="shrink-0 text-[10px] uppercase tracking-wider text-slateMuted">
          SHA-256 ({FREEZE_MANIFEST_FILE})
        </span>
      </div>
      <div className="flex min-w-0 items-center gap-2">
        <code
          title={FREEZE_MANIFEST_SHA256}
          className="min-w-0 flex-1 break-all rounded bg-midnight/80 px-2 py-1 font-mono text-[10px] leading-snug text-offwhite/90"
        >
          {FREEZE_MANIFEST_SHA256}
        </code>
        <button
          type="button"
          onClick={copy}
          aria-label="Copy SHA-256 hash"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-navy px-2.5 py-1.5 text-[11px] font-semibold text-offwhite transition hover:border-electric"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
