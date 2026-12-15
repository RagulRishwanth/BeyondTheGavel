"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin, ShieldCheck, Users } from "lucide-react";
import { useMotionPrefs } from "./MotionContext";
import { ImageCreditButton } from "./ImageWithCredit";
import { IMAGE_BY_ASSET_ID, SUMMARY } from "@/lib/data";

const AUCTION_TIMESTAMP_MS = Date.parse(SUMMARY.meta.auctionDateIso);

export function ParticleScatterHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reducedMotion } = useMotionPrefs();
  const [webglActive, setWebglActive] = useState(false);
  const [countdown, setCountdown] = useState<{ d: number; h: number; m: number; s: number } | null>(null);

  // Verified auction countdown (only active when before confirmed 16 Dec 2026 11:00 AM IST start)
  useEffect(() => {
    const update = () => {
      const diff = AUCTION_TIMESTAMP_MS - Date.now();
      if (diff <= 0) {
        setCountdown(null);
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown({ d, h, m, s });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Signature Animation 01: Three.js Particle Scatter Hero
  useEffect(() => {
    if (reducedMotion) {
      setWebglActive(false);
      return;
    }
    // Mobile/touch fallback: static optimized hero photo for crisp performance
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const isSmallScreen = window.innerWidth < 768;
    if (isCoarsePointer || isSmallScreen) {
      setWebglActive(false);
      return;
    }

    let disposed = false;
    let rafId = 0;
    let renderer: import("three").WebGLRenderer | null = null;
    let cleanupListeners: (() => void) | null = null;

    async function initParticleField() {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas || disposed) return;

      try {
        const THREE = await import("three");
        if (disposed) return;

        // Sample stadium hero image on an offscreen canvas
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = "/images/generated/stadium-hero.webp";
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error("Hero image load failed"));
        });
        if (disposed) return;

        // Adaptive quality tiers: desktop ~96x54 (~5,184 particles), tablet ~68x38 (~2,584 particles)
        const cols = window.innerWidth >= 1280 ? 96 : 68;
        const rows = window.innerWidth >= 1280 ? 54 : 38;
        const off = document.createElement("canvas");
        off.width = cols;
        off.height = rows;
        const ctx = off.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, cols, rows);
        const pixels = ctx.getImageData(0, 0, cols, rows).data;

        const width = container.clientWidth;
        const height = container.clientHeight;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        camera.position.z = 110;

        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
        renderer.setSize(width, height, false);

        const count = cols * rows;
        const positions = new Float32Array(count * 3);
        const origins = new Float32Array(count * 3);
        const velocities = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        const spreadX = 162;
        const spreadY = 92;

        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const idx = y * cols + x;
            const pIdx = idx * 4;
            const r = pixels[pIdx] / 255;
            const g = pixels[pIdx + 1] / 255;
            const b = pixels[pIdx + 2] / 255;

            const px = (x / (cols - 1) - 0.5) * spreadX;
            const py = (0.5 - y / (rows - 1)) * spreadY;
            const pz = (r * 0.3 + g * 0.5 + b * 0.2) * 8.0 - 4.0;

            positions[idx * 3] = px;
            positions[idx * 3 + 1] = py;
            positions[idx * 3 + 2] = pz;

            origins[idx * 3] = px;
            origins[idx * 3 + 1] = py;
            origins[idx * 3 + 2] = pz;

            // Boost floodlight highlights gently for luminous stadium sparkle
            colors[idx * 3] = Math.min(1, r * 1.18 + 0.04);
            colors[idx * 3 + 1] = Math.min(1, g * 1.18 + 0.05);
            colors[idx * 3 + 2] = Math.min(1, b * 1.24 + 0.07);
          }
        }

        const geom = new THREE.BufferGeometry();
        geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));

        const mat = new THREE.PointsMaterial({
          size: window.innerWidth >= 1280 ? 1.85 : 2.1,
          vertexColors: true,
          transparent: true,
          opacity: 0.84,
          depthWrite: false,
        });

        const points = new THREE.Points(geom, mat);
        scene.add(points);
        renderer.render(scene, camera);
        setWebglActive(true);

        // Interaction & idle-sleep state
        let pointerX = 9999;
        let pointerY = 9999;
        let pointerActive = false;
        let isVisible = true;
        let isRunning = false;

        const step = () => {
          if (disposed || !renderer || !isVisible || document.hidden) {
            isRunning = false;
            return;
          }
          const posAttr = geom.getAttribute("position") as import("three").BufferAttribute;
          const arr = posAttr.array as Float32Array;
          let maxMotion = 0;

          const radius = 22.0;
          const radiusSq = radius * radius;

          for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            let px = arr[i3];
            let py = arr[i3 + 1];
            let pz = arr[i3 + 2];

            const ox = origins[i3];
            const oy = origins[i3 + 1];
            const oz = origins[i3 + 2];

            let vx = velocities[i3];
            let vy = velocities[i3 + 1];
            let vz = velocities[i3 + 2];

            if (pointerActive) {
              const dx = px - pointerX;
              const dy = py - pointerY;
              const dSq = dx * dx + dy * dy;
              if (dSq < radiusSq && dSq > 0.001) {
                const dist = Math.sqrt(dSq);
                const force = (1 - dist / radius) * 2.4;
                vx += (dx / dist) * force;
                vy += (dy / dist) * force;
                vz += force * 1.1;
              }
            }

            // Spring back to source stadium pixel position
            vx += (ox - px) * 0.075;
            vy += (oy - py) * 0.075;
            vz += (oz - pz) * 0.075;

            vx *= 0.84;
            vy *= 0.84;
            vz *= 0.84;

            px += vx;
            py += vy;
            pz += vz;

            arr[i3] = px;
            arr[i3 + 1] = py;
            arr[i3 + 2] = pz;
            velocities[i3] = vx;
            velocities[i3 + 1] = vy;
            velocities[i3 + 2] = vz;

            const disp = Math.abs(ox - px) + Math.abs(oy - py) + Math.abs(vx) + Math.abs(vy);
            if (disp > maxMotion) maxMotion = disp;
          }

          posAttr.needsUpdate = true;
          renderer.render(scene, camera);

          // Pause loop cleanly once particles settle and pointer is idle!
          if (pointerActive || maxMotion > 0.04) {
            rafId = window.requestAnimationFrame(step);
          } else {
            isRunning = false;
          }
        };

        const wake = () => {
          if (!isRunning && isVisible && !document.hidden && !disposed) {
            isRunning = true;
            rafId = window.requestAnimationFrame(step);
          }
        };

        const onPointerMove = (e: PointerEvent) => {
          const rect = container.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
          pointerX = nx * (spreadX * 0.5);
          pointerY = ny * (spreadY * 0.5);
          pointerActive = true;
          wake();
        };

        const onPointerLeave = () => {
          pointerActive = false;
          pointerX = 9999;
          pointerY = 9999;
          wake();
        };

        const onResize = () => {
          if (!renderer || !container) return;
          const nw = container.clientWidth;
          const nh = container.clientHeight;
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh, false);
          renderer.render(scene, camera);
        };

        const io = new IntersectionObserver(
          (entries) => {
            isVisible = entries[0]?.isIntersecting ?? true;
            if (!isVisible && rafId) {
              window.cancelAnimationFrame(rafId);
              isRunning = false;
            }
          },
          { threshold: 0.05 }
        );
        io.observe(container);

        container.addEventListener("pointermove", onPointerMove, { passive: true });
        container.addEventListener("pointerleave", onPointerLeave, { passive: true });
        window.addEventListener("resize", onResize, { passive: true });

        cleanupListeners = () => {
          io.disconnect();
          container.removeEventListener("pointermove", onPointerMove);
          container.removeEventListener("pointerleave", onPointerLeave);
          window.removeEventListener("resize", onResize);
          geom.dispose();
          mat.dispose();
          renderer?.dispose();
        };
      } catch {
        setWebglActive(false);
      }
    }

    initParticleField();

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      cleanupListeners?.();
    };
  }, [reducedMotion]);

  const heroCredit = IMAGE_BY_ASSET_ID["IMG-HERO-STADIUM"];

  return (
    <section
      ref={containerRef}
      className="relative min-h-[82vh] w-full overflow-hidden border-b border-white/10 bg-midnight sm:min-h-[88vh]"
    >
      {/* Always-ready crisp night stadium photograph (static fallback + depth base under particles) */}
      <picture>
        <source media="(max-width: 767px)" srcSet="/images/generated/stadium-hero-mobile.webp" type="image/webp" />
        <img
          src="/images/generated/stadium-hero.webp"
          alt="Floodlit night cricket stadium preparing for the IPL 2027 auction"
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
            webglActive ? "opacity-45" : "opacity-80"
          }`}
        />
      </picture>

      {/* Three.js Particle Scatter Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700 ${
          webglActive ? "opacity-95" : "opacity-0"
        }`}
      />

      {/* Editorial vignette for pristine text contrast */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-midnight/85 via-midnight/50 to-midnight" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-midnight/85 via-midnight/30 to-transparent" />

      {/* Translucent Image Credit button */}
      {heroCredit && (
        <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
          <ImageCreditButton
            credit={{
              subject: heroCredit.subject,
              creator: heroCredit.creator,
              source: heroCredit.source,
              sourceUrl: heroCredit.source_url,
              licence: heroCredit.licence,
              retrievalDate: heroCredit.retrieval_date,
            }}
          />
        </div>
      )}

      {/* Hero Editorial Content */}
      <div className="relative z-10 mx-auto flex min-h-[82vh] max-w-7xl flex-col justify-between px-4 pb-12 pt-14 sm:min-h-[88vh] sm:px-6 lg:px-8">
        {/* Top Metadata Bar */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-electric/35 bg-midnight/75 px-3 py-1 font-medium text-electric backdrop-blur-md">
            <ShieldCheck className="h-3.5 w-3.5" />
            Data Snapshot: {SUMMARY.meta.snapshotLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-midnight/70 px-3 py-1 text-slateMuted backdrop-blur-md">
            <MapPin className="h-3.5 w-3.5 text-gavel" />
            ITC Grand Goa · 16 Dec 2026, 11:00 AM IST
          </span>
          {webglActive && (
            <span className="hidden rounded-full border border-white/10 bg-midnight/60 px-2.5 py-1 text-[11px] text-slateMuted backdrop-blur-md lg:inline-block">
              Move cursor across stadium to scatter particles
            </span>
          )}
        </div>

        {/* Main Headline & CTAs */}
        <div className="my-auto max-w-4xl py-10">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gavel">
            BEYOND THE GAVEL · IPL 2027 AUCTION INTELLIGENCE
          </p>
          <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.04] tracking-tight text-offwhite sm:text-6xl lg:text-[4.4rem]">
            THE NEXT BIG AUCTION STARTS BEFORE THE FIRST BID.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-offwhite/85 sm:text-xl">
            10 franchises. 282 names on the original list. One auction. Thousands of possibilities.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/predictions"
              className="inline-flex items-center gap-2 rounded-full bg-electric px-7 py-3.5 text-sm font-semibold text-midnight shadow-lg shadow-electric/25 transition hover:bg-sky-300 focus:outline-none focus:ring-2 focus:ring-electric focus:ring-offset-2 focus:ring-offset-midnight"
            >
              <span>Explore Predictions</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/players"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-midnight/70 px-7 py-3.5 text-sm font-semibold text-offwhite backdrop-blur-md transition hover:border-electric/60 hover:bg-navy"
            >
              <Users className="h-4 w-4 text-electric" />
              <span>Meet the Players</span>
            </Link>
          </div>
        </div>

        {/* Bottom Strip: Verified Auction Countdown + Key Verified Snapshot Facts */}
        <div className="grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {countdown ? (
            <div className="rounded-xl border border-gavel/30 bg-midnight/75 px-4 py-3 backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gavel">
                <Calendar className="h-3.5 w-3.5" />
                Verified Auction Countdown
              </div>
              <div className="mt-1.5 font-mono text-xl font-bold tabular-nums text-offwhite">
                {countdown.d}d : {String(countdown.h).padStart(2, "0")}h :{" "}
                {String(countdown.m).padStart(2, "0")}m : {String(countdown.s).padStart(2, "0")}s
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-white/15 bg-midnight/75 px-4 py-3 backdrop-blur-md">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gavel">
                Verified BCCI Schedule
              </div>
              <div className="mt-1 text-sm font-semibold text-offwhite">
                16 Dec 2026 · 11:00 AM IST
              </div>
              <div className="text-xs text-slateMuted">Pre-Auction Frozen Forecast</div>
            </div>
          )}

          <div className="rounded-xl border border-white/10 bg-midnight/70 px-4 py-3 backdrop-blur-md">
            <div className="text-[11px] uppercase tracking-[0.18em] text-slateMuted">
              Combined Remaining Purse
            </div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-offwhite">
              ₹{SUMMARY.meta.totalPurseCr.toFixed(2)} Cr
            </div>
            <div className="text-xs text-slateMuted">Across 10 franchises (15 Dec baseline)</div>
          </div>

          <div className="rounded-xl border border-white/10 bg-midnight/70 px-4 py-3 backdrop-blur-md">
            <div className="text-[11px] uppercase tracking-[0.18em] text-slateMuted">
              Open Roster Vacancies
            </div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-offwhite">
              {SUMMARY.meta.totalOpenSlots} Slots{" "}
              <span className="text-sm font-normal text-electric">
                ({SUMMARY.meta.totalOverseasSlots} Overseas)
              </span>
            </div>
            <div className="text-xs text-slateMuted">182 active retained · 2 post-retention retirements</div>
          </div>

          <div className="rounded-xl border border-white/10 bg-midnight/70 px-4 py-3 backdrop-blur-md">
            <div className="text-[11px] uppercase tracking-[0.18em] text-slateMuted">
              Ball-by-Ball Evidence Base
            </div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-offwhite">
              {(SUMMARY.meta.cricsheetDeliveriesParsed / 1_000_000).toFixed(2)}M Balls
            </div>
            <div className="text-xs text-slateMuted">
              {SUMMARY.meta.cricsheetMatchesParsed.toLocaleString()} Cricsheet matches across 14 leagues
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
