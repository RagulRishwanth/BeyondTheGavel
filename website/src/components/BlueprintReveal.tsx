"use client";

import React, { useEffect, useRef, useState } from "react";
import { useMotionPrefs } from "./MotionContext";
import { ImageCreditButton, type CreditInfo } from "./ImageWithCredit";

/**
 * Signature Animation 02: Blueprint Reveal
 * Scroll-triggered reveal that works the same on desktop and touch screens
 * (no hover- or cursor-dependent behaviour). The photograph opens up from a
 * soft circular mask over a faint schematic backdrop when it scrolls into view.
 * Reduced motion: the photograph is simply shown in full.
 */
export function BlueprintReveal({
  src,
  alt,
  credit,
  className = "h-72 sm:h-96",
}: {
  src: string;
  alt: string;
  credit?: CreditInfo;
  className?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useMotionPrefs();
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  const clip: React.CSSProperties = reducedMotion
    ? {}
    : { clipPath: revealed ? "circle(150% at 50% 50%)" : "circle(22% at 50% 50%)" };

  return (
    <div
      ref={boxRef}
      className={`relative overflow-hidden rounded-2xl border border-white/15 bg-navy ${className}`}
    >
      {/* Faint schematic backdrop (decorative, no text) */}
      <div className="blueprint-grid absolute inset-0 flex items-center justify-center" aria-hidden="true">
        <svg viewBox="0 0 600 220" className="w-3/4 opacity-20">
          <ellipse cx="300" cy="110" rx="220" ry="88" fill="none" stroke="#16B9E8" strokeWidth="1.2" strokeDasharray="6 6" />
          <ellipse cx="300" cy="110" rx="115" ry="48" fill="none" stroke="#16B9E8" strokeWidth="1" />
          <rect x="288" y="84" width="24" height="52" fill="none" stroke="#F2B84B" strokeWidth="1.2" />
        </svg>
      </div>

      <img
        src={src}
        alt={alt}
        loading="lazy"
        style={clip}
        className="relative z-10 h-full w-full object-cover transition-[clip-path] duration-[1100ms] ease-out"
      />

      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-midnight/80 via-transparent to-midnight/25" />

      {credit && (
        <div className="absolute right-3 top-3 z-20">
          <ImageCreditButton credit={credit} />
        </div>
      )}
    </div>
  );
}
