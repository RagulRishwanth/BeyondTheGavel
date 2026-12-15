"use client";

import React, { useEffect, useRef, useState } from "react";
import { useMotionPrefs } from "./MotionContext";
import { ImageCreditButton, type CreditInfo } from "./ImageWithCredit";

/**
 * Signature Animation 02: Blueprint Reveal
 * Selectively applied to featured editorial / franchise / player spotlight panels.
 * - Desktop: cursor-driven soft radial liquid mask unveiling photograph beneath a tactical blueprint overlay.
 * - Mobile/Touch: scroll-triggered progressive reveal.
 * - Reduced Motion: crisp static photograph immediately visible.
 */
export function BlueprintReveal({
  src,
  alt,
  blueprintTitle,
  blueprintMeta,
  credit,
  className = "h-72 sm:h-96",
}: {
  src: string;
  alt: string;
  blueprintTitle: string;
  blueprintMeta: string;
  credit?: CreditInfo;
  className?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useMotionPrefs();
  const [pos, setPos] = useState({ x: 52, y: 48, active: false });
  const [scrollReveal, setScrollReveal] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const el = boxRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setScrollReveal(1);
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPos({ x, y, active: true });
  };

  const handleLeave = () => {
    setPos((prev) => ({ ...prev, active: false }));
  };

  // Mask radius expands smoothly on hover (desktop) or full reveal on scroll/reduced-motion
  const maskStyle: React.CSSProperties = reducedMotion
    ? {}
    : pos.active
    ? {
        WebkitMaskImage: `radial-gradient(circle 230px at ${pos.x}% ${pos.y}%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 55%, rgba(0,0,0,0.28) 100%)`,
        maskImage: `radial-gradient(circle 230px at ${pos.x}% ${pos.y}%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 55%, rgba(0,0,0,0.28) 100%)`,
      }
    : {
        WebkitMaskImage: scrollReveal
          ? "radial-gradient(circle 125% at 50% 50%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 70%, rgba(0,0,0,0.58) 100%)"
          : "radial-gradient(circle 35% at 50% 50%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 100%)",
        maskImage: scrollReveal
          ? "radial-gradient(circle 125% at 50% 50%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 70%, rgba(0,0,0,0.58) 100%)"
          : "radial-gradient(circle 35% at 50% 50%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 100%)",
      };

  return (
    <div
      ref={boxRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`group relative overflow-hidden rounded-2xl border border-white/15 bg-navy ${className}`}
    >
      {/* Underlying Blueprint Schematic Layer */}
      <div className="blueprint-grid absolute inset-0 flex flex-col justify-between p-5">
        <div className="flex items-center justify-between gap-2 pr-10 text-[10px] font-mono uppercase tracking-[0.22em] text-electric/75">
          <span>BLUEPRINT // {blueprintTitle}</span>
          <span>{blueprintMeta}</span>
        </div>
        <svg
          viewBox="0 0 600 220"
          className="mx-auto w-3/4 opacity-20"
          aria-hidden="true"
        >
          <ellipse cx="300" cy="110" rx="220" ry="88" fill="none" stroke="#16B9E8" strokeWidth="1.2" strokeDasharray="6 6" />
          <ellipse cx="300" cy="110" rx="115" ry="48" fill="none" stroke="#16B9E8" strokeWidth="1" />
          <rect x="288" y="84" width="24" height="52" fill="none" stroke="#F2B84B" strokeWidth="1.2" />
        </svg>
        <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-electric/60">
          MOVE CURSOR TO INSPECT TACTICAL LAYER
        </div>
      </div>

      {/* Liquid-Masked High-Resolution Photograph */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        style={maskStyle}
        className="relative z-10 h-full w-full object-cover transition-all duration-700 ease-out"
      />

      {/* Subtle Bottom Editorial Gradient */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-midnight/80 via-transparent to-midnight/25" />

      {credit && (
        <div className="absolute right-3 top-3 z-20">
          <ImageCreditButton credit={credit} />
        </div>
      )}
    </div>
  );
}
