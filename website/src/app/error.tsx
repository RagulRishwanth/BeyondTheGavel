"use client";

import React from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gavel">
        Beyond the Gavel · Recovery
      </p>
      <h1 className="mt-3 font-serif text-3xl font-semibold text-offwhite">
        Something interrupted this view.
      </h1>
      <p className="mt-3 text-sm text-slateMuted">
        {error?.message || "An unexpected rendering error occurred."}
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-electric px-5 py-2.5 text-sm font-semibold text-midnight hover:bg-sky-300"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-offwhite hover:border-electric"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
