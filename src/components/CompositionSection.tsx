"use client";

import React, { useEffect, useRef, useState } from "react";
import { CAMPAIGN_PHOTOS, type Fragrance } from "@/data/fragrances";
import { COPY } from "@/data/i18n";
import { useEcorceStore } from "@/store/useEcorceStore";
import { bottleRegistry } from "@/three/bottleRegistry";

interface CompositionSectionProps {
  fragrance: Fragrance;
}

type Movement = "top" | "heart" | "base";

export const CompositionSection: React.FC<CompositionSectionProps> = ({
  fragrance,
}) => {
  const locale = useEcorceStore((s) => s.locale);
  const t = COPY[locale];

  const [activeMovement, setActiveMovement] = useState<Movement>("top");
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!slotRef.current) return;
    return bottleRegistry.register(
      "composition",
      slotRef.current,
      10,
      (_, time) => ({
        rotX: 0.03,
        rotY: Math.sin(time * 0.55) * 0.16,
        rotZ: 0,
        scaleMult: 1.32,
      })
    );
  }, []);

  const notes = fragrance.notes[locale];
  const allNotesString = [...notes.base, ...notes.top, ...notes.heart]
    .join("  •  ")
    .toUpperCase();

  const leftCard = CAMPAIGN_PHOTOS[6]; // Morning sheets
  const rightCard = CAMPAIGN_PHOTOS[7]; // Cypress

  const barOffset =
    activeMovement === "top"
      ? "0%"
      : activeMovement === "heart"
      ? "33.33%"
      : "66.66%";

  return (
    <section
      className="relative w-full py-20 sm:py-28 px-5 sm:px-10 overflow-hidden border-t border-[#2b1416]/10"
      style={{
        background:
          "radial-gradient(circle at 50% 50%, #e8d9c8 0%, #dfcebc 72%, #d5c1ac 100%)",
      }}
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-6 relative">
        {/* Left Column: Heading + Polaroid + I. TOP NOTES */}
        <div
          className="lg:col-span-4 flex flex-col justify-between space-y-12"
          style={{ zIndex: 20 }}
        >
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <div className="text-[10px] tracking-[0.24em] font-semibold text-[#6e1a1e] uppercase">
                {t.theComposition}
              </div>
              <h2 className="mt-2 leading-[0.95]">
                <span className="block font-display-condensed uppercase text-4xl sm:text-5xl text-[#2b1416] tracking-tight">
                  {t.threeMovements}
                </span>
                <span className="block font-display-serif italic font-semibold text-4xl sm:text-5xl text-[#b3261e] mt-1">
                  {t.oneSignature}
                </span>
              </h2>
            </div>

            {/* Small Side-Lane Polaroid */}
            <div
              className="hidden sm:block w-28 bg-[#faf5ef] p-1.5 pb-2.5 shadow-md border border-[#2b1416]/10 shrink-0 rotate-[2deg] -mr-6"
              style={{ zIndex: 10 }}
            >
              <div className="aspect-[4/4.4] overflow-hidden bg-[#2b1416]/10">
                <img
                  src={leftCard.image}
                  alt={leftCard.title[locale]}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-[7px] tracking-[0.16em] text-[#2b1416]/55">
                  N° {leftCard.number}
                </span>
                <span className="text-[6px] tracking-[0.16em] text-[#6e1a1e]">
                  {leftCard.category}
                </span>
              </div>
              <div className="font-display-serif italic text-[10px] text-[#2b1416]">
                {leftCard.title[locale]}
              </div>
            </div>
          </div>

          {/* Movement I: Top Notes */}
          <div
            onMouseEnter={() => setActiveMovement("top")}
            className={`transition-opacity duration-300 ${
              activeMovement === "top" ? "opacity-100" : "opacity-65 hover:opacity-100"
            }`}
          >
            <div className="flex items-center gap-3 text-[10px] tracking-[0.22em] font-semibold text-[#6e1a1e] uppercase">
              <span>I</span>
              <span className="text-[#2b1416]">{t.movementTopTitle}</span>
            </div>
            <div className="w-full h-[1px] bg-[#2b1416]/15 my-3" />
            <div className="font-display-serif italic text-3xl sm:text-[36px] leading-[1.12] text-[#2b1416]">
              {notes.top.map((n) => (
                <div key={n}>{n}</div>
              ))}
            </div>
            <p className="text-[11px] text-[#2b1416]/60 mt-2">
              {t.movementTopSub}
            </p>
          </div>
        </div>

        {/* Center: Orbiting Note Ring + Large 3D Bottle Placeholder */}
        <div className="lg:col-span-4 relative flex flex-col items-center justify-center py-6">
          <div className="relative w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] flex items-center justify-center">
            <svg
              viewBox="0 0 460 460"
              className="absolute inset-0 w-full h-full pointer-events-none spin-slow"
              style={{ zIndex: 15 }}
            >
              <defs>
                <path
                  id={`compOrbit-${fragrance.id}`}
                  d="M 230,230 m -188,0 a 188,188 0 1,1 376,0 a 188,188 0 1,1 -376,0"
                />
              </defs>
              <circle
                cx="230"
                cy="230"
                r="212"
                fill="none"
                stroke="#2b1416"
                strokeOpacity="0.14"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              <circle
                cx="230"
                cy="230"
                r="164"
                fill="none"
                stroke="#2b1416"
                strokeOpacity="0.12"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              <text
                fill="#6e1a1e"
                fontSize="11.5"
                letterSpacing="4.6"
                className="font-ui font-semibold"
              >
                <textPath href={`#compOrbit-${fragrance.id}`} startOffset="0%">
                  {`${allNotesString}  •  ${allNotesString}`}
                </textPath>
              </text>
            </svg>

            <div
              ref={slotRef}
              className="w-56 h-72 sm:w-68 sm:h-84 pointer-events-none relative"
            />
          </div>

          {/* Interactive TOP / HEART / BASE Selector Bar */}
          <div className="mt-2 w-64 sm:w-72" style={{ zIndex: 20 }}>
            <div className="grid grid-cols-3 text-center text-[9px] tracking-[0.22em] font-semibold">
              {(["top", "heart", "base"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setActiveMovement(m)}
                  className={`py-2 uppercase cursor-pointer transition-colors ${
                    activeMovement === m
                      ? "text-[#6e1a1e]"
                      : "text-[#2b1416]/45 hover:text-[#2b1416]"
                  }`}
                >
                  {m === "top"
                    ? t.topLabel
                    : m === "heart"
                    ? t.heartLabel
                    : t.baseLabel}
                </button>
              ))}
            </div>
            <div className="relative w-full h-[2px] bg-[#2b1416]/15 overflow-hidden">
              <div
                className="absolute top-0 bottom-0 w-1/3 bg-[#2b1416] transition-all duration-300"
                style={{ left: barOffset }}
              />
            </div>
          </div>
        </div>

        {/* Right Column: II. HEART NOTES + Side Polaroid + III. BASE NOTES */}
        <div
          className="lg:col-span-4 flex flex-col justify-between space-y-10 lg:text-right"
          style={{ zIndex: 20 }}
        >
          <div className="flex items-start justify-between lg:justify-end gap-6">
            {/* Side-Lane Polaroid */}
            <div
              className="hidden sm:block w-28 bg-[#faf5ef] p-1.5 pb-2.5 shadow-md border border-[#2b1416]/10 shrink-0 -rotate-[2deg] self-end text-left translate-y-16 -ml-4"
              style={{ zIndex: 10 }}
            >
              <div className="aspect-[4/4.6] overflow-hidden bg-[#2b1416]/10">
                <img
                  src={rightCard.image}
                  alt={rightCard.title[locale]}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-[7px] tracking-[0.16em] text-[#2b1416]/55">
                  N° {rightCard.number}
                </span>
                <span className="text-[6px] tracking-[0.16em] text-[#6e1a1e]">
                  {rightCard.category}
                </span>
              </div>
              <div className="font-display-serif italic text-[10px] text-[#2b1416]">
                {rightCard.title[locale]}
              </div>
            </div>

            {/* Movement II: Heart Notes */}
            <div
              onMouseEnter={() => setActiveMovement("heart")}
              className={`flex-1 transition-opacity duration-300 ${
                activeMovement === "heart"
                  ? "opacity-100"
                  : "opacity-65 hover:opacity-100"
              }`}
            >
              <div className="flex items-center lg:justify-end gap-3 text-[10px] tracking-[0.22em] font-semibold text-[#6e1a1e] uppercase">
                <span>II</span>
                <span className="text-[#2b1416]">{t.movementHeartTitle}</span>
              </div>
              <div className="w-full h-[1px] bg-[#2b1416]/15 my-3" />
              <div className="font-display-serif italic text-3xl sm:text-[36px] leading-[1.12] text-[#2b1416]">
                {notes.heart.map((n) => (
                  <div key={n}>{n}</div>
                ))}
              </div>
              <p className="text-[11px] text-[#2b1416]/60 mt-2">
                {t.movementHeartSub}
              </p>
            </div>
          </div>

          {/* Movement III: Base Notes */}
          <div
            onMouseEnter={() => setActiveMovement("base")}
            className={`transition-opacity duration-300 ${
              activeMovement === "base"
                ? "opacity-100"
                : "opacity-65 hover:opacity-100"
            }`}
          >
            <div className="flex items-center lg:justify-end gap-3 text-[10px] tracking-[0.22em] font-semibold text-[#6e1a1e] uppercase">
              <span>III</span>
              <span className="text-[#2b1416]">{t.movementBaseTitle}</span>
            </div>
            <div className="w-full h-[1px] bg-[#2b1416]/15 my-3" />
            <div className="font-display-serif italic text-3xl sm:text-[36px] leading-[1.12] text-[#2b1416]">
              {notes.base.map((n) => (
                <div key={n}>{n}</div>
              ))}
            </div>
            <p className="text-[11px] text-[#2b1416]/60 mt-2">
              {t.movementBaseSub}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
