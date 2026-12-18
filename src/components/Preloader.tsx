"use client";

import React, { useEffect, useRef, useState } from "react";
import { COPY } from "@/data/i18n";
import { useEcorceStore } from "@/store/useEcorceStore";

interface PreloaderProps {
  onSprayChange: (spraying: boolean) => void;
  onProgressChange: (progress: number) => void;
}

export const Preloader: React.FC<PreloaderProps> = ({
  onSprayChange,
  onProgressChange,
}) => {
  const introDone = useEcorceStore((s) => s.introDone);
  const setIntroDone = useEcorceStore((s) => s.setIntroDone);
  const locale = useEcorceStore((s) => s.locale);
  const t = COPY[locale];

  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  const holdingRef = useRef(false);
  const progressRef = useRef(0);
  const exitingRef = useRef(false);

  useEffect(() => {
    holdingRef.current = holding;
    onSprayChange(holding);
  }, [holding, onSprayChange]);

  useEffect(() => {
    if (introDone) return;

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (exitingRef.current) {
        progressRef.current = Math.min(1, progressRef.current + dt * 2.4);
      } else if (holdingRef.current) {
        progressRef.current = Math.min(1, progressRef.current + dt * 0.72);
      } else {
        progressRef.current = Math.max(0, progressRef.current - dt * 0.35);
      }

      setProgress(progressRef.current);
      onProgressChange(progressRef.current);

      if (progressRef.current >= 1) {
        setHolding(false);
        onSprayChange(false);
        setExiting(true);
        setTimeout(() => {
          setIntroDone(true);
          setUnmounted(true);
        }, 380);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [introDone, onSprayChange, onProgressChange, setIntroDone]);

  if (introDone && unmounted) return null;

  const radius = 42;
  const circ = 2 * Math.PI * radius;
  const dashOffset = circ * (1 - progress);

  // Dark oxblood-espresso backdrop fades away progressively as user sprays (1 -> 0)
  const veilOpacity = Math.max(0, Math.pow(1 - progress, 1.25));
  const veilBlur = Math.max(0, (1 - progress) * 10);

  const handleSkip = (e: React.MouseEvent) => {
    e.stopPropagation();
    exitingRef.current = true;
    setExiting(true);
    onSprayChange(false);
  };

  return (
    <>
      {/* Dark Backdrop Veil that fades away smoothly during spraying to reveal the next section */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 25,
          opacity: veilOpacity,
          backdropFilter: `blur(${veilBlur.toFixed(1)}px)`,
          background:
            "radial-gradient(circle at 50% 42%, rgba(62, 26, 28, 0.88) 0%, rgba(36, 14, 16, 0.95) 68%, rgba(22, 8, 10, 0.98) 100%)",
        }}
      />

      {/* Transparent Interactive Preloader Controls ABOVE the 3D Canvas (z-40) */}
      <div
        className={`fixed inset-0 flex flex-col items-center justify-between py-9 sm:py-11 px-6 select-none transition-opacity duration-400 ${
          exiting ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
        style={{ zIndex: 40, backgroundColor: "transparent" }}
      >
        {/* Top Maison Title (fades out gently as next header takes over) */}
        <div
          className="text-center pointer-events-none transition-opacity duration-200"
          style={{ opacity: Math.max(0, 1 - progress * 1.4) }}
        >
          <div className="text-[12px] tracking-[0.38em] font-semibold text-[#eee4da]">
            C O N S E I
          </div>
          <div className="font-display-serif italic text-sm text-[#c9a04e] mt-1">
            Grasse — France
          </div>
        </div>

        {/* Bottom Interactive Hold-to-Spray Button & Ring */}
        <div
          className="flex flex-col items-center gap-3 transition-opacity duration-200"
          style={{ opacity: Math.max(0.15, 1 - progress * 0.85) }}
        >
          <button
            type="button"
            onPointerDown={() => setHolding(true)}
            onPointerUp={() => setHolding(false)}
            onPointerLeave={() => setHolding(false)}
            onPointerCancel={() => setHolding(false)}
            className="flex flex-col items-center gap-3 cursor-pointer group focus:outline-none"
          >
            <div className="relative w-24 h-24 flex items-center justify-center transition-transform duration-200 group-active:scale-95">
              <svg
                width="96"
                height="96"
                viewBox="0 0 96 96"
                className="-rotate-90"
              >
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="rgba(22, 8, 10, 0.55)"
                  stroke="rgba(238, 228, 218, 0.3)"
                  strokeWidth="1.5"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="#c9a04e"
                  strokeWidth="3"
                  strokeDasharray={circ}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-[11px] tracking-[0.2em] font-semibold text-[#eee4da]">
                  {Math.round(progress * 100)}%
                </span>
              </div>
            </div>

            <span className="text-[11px] tracking-[0.26em] font-semibold text-[#eee4da] group-hover:text-[#c9a04e] transition-colors uppercase">
              {t.holdToSpray}
            </span>
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="mt-0.5 px-4 py-1.5 rounded-full border border-[#eee4da]/30 bg-[#2b1416]/75 text-[10px] tracking-[0.22em] text-[#eee4da]/90 hover:border-[#c9a04e] hover:text-[#c9a04e] transition-colors cursor-pointer uppercase"
          >
            {t.skipIntro} →
          </button>
        </div>
      </div>
    </>
  );
};
