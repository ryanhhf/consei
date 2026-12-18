"use client";

import React, { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { FRAGRANCES, MANIFESTO_RING } from "@/data/fragrances";
import { COPY } from "@/data/i18n";
import { useEcorceStore } from "@/store/useEcorceStore";

interface HomeCarouselProps {
  carouselTargetRef: React.MutableRefObject<number>;
}

/**
 * Sharp-pointed 12-point star polygon seal matching Screenshot 4.
 */
function buildStarSealPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number
): string {
  const cmds: string[] = [];
  for (let i = 0; i < points; i++) {
    const a0 = (i / points) * Math.PI * 2 - Math.PI / 2;
    const aMid = ((i + 0.5) / points) * Math.PI * 2 - Math.PI / 2;
    const xOut = cx + Math.cos(a0) * outerR;
    const yOut = cy + Math.sin(a0) * outerR;
    const xIn = cx + Math.cos(aMid) * innerR;
    const yIn = cy + Math.sin(aMid) * innerR;
    cmds.push(`${i === 0 ? "M" : "L"} ${xOut.toFixed(1)} ${yOut.toFixed(1)}`);
    cmds.push(`L ${xIn.toFixed(1)} ${yIn.toFixed(1)}`);
  }
  cmds.push("Z");
  return cmds.join(" ");
}

export const HomeCarousel: React.FC<HomeCarouselProps> = ({
  carouselTargetRef,
}) => {
  const locale = useEcorceStore((s) => s.locale);
  const selectedIndex = useEcorceStore((s) => s.selectedIndex);
  const openProduct = useEcorceStore((s) => s.openProduct);
  const t = COPY[locale];

  const active = FRAGRANCES[selectedIndex] ?? FRAGRANCES[7];
  const notesAll = [
    ...active.notes[locale].top,
    ...active.notes[locale].heart,
    ...active.notes[locale].base,
  ]
    .join("  •  ")
    .toUpperCase();

  const dragRef = useRef({ down: false, startX: 0, startTarget: 0, moved: 0 });
  const cursorPillRef = useRef<HTMLDivElement>(null);

  const stepCarousel = (delta: number) => {
    carouselTargetRef.current = Math.round(carouselTargetRef.current) + delta;
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") stepCarousel(1);
      else if (e.key === "ArrowLeft") stepCarousel(-1);
      else if (e.key === "Enter" || e.key === "ArrowDown") {
        e.preventDefault();
        openProduct(selectedIndex);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  // Perfume viewing is disconnected from vertical scroll:
  // vertical scroll down enters the Product page; horizontal swipe rotates carousel.
  useEffect(() => {
    let snapTimer: ReturnType<typeof setTimeout> | null = null;
    const onWheel = (e: WheelEvent) => {
      if (!useEcorceStore.getState().introDone) return;
      if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
        if (e.deltaY > 2) {
          openProduct(selectedIndex);
        }
        return;
      }
      if (Math.abs(e.deltaX) < 2) return;
      carouselTargetRef.current += e.deltaX * 0.0025;
      if (snapTimer) clearTimeout(snapTimer);
      snapTimer = setTimeout(() => {
        carouselTargetRef.current = Math.round(carouselTargetRef.current);
      }, 150);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      if (snapTimer) clearTimeout(snapTimer);
    };
  }, [carouselTargetRef, openProduct, selectedIndex]);

  const starPathOuter = buildStarSealPath(430, 430, 418, 322, 12);
  const starPathInner = buildStarSealPath(430, 430, 404, 310, 12);

  // 72 compass dial ticks
  const ticks = Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    const r1 = i % 6 === 0 ? 186 : 191;
    const r2 = 200;
    return {
      x1: 430 + Math.cos(a) * r1,
      y1: 430 + Math.sin(a) * r1,
      x2: 430 + Math.cos(a) * r2,
      y2: 430 + Math.sin(a) * r2,
      major: i % 6 === 0,
    };
  });

  return (
    <section
      className="relative w-full h-screen overflow-hidden select-none transition-colors duration-700"
      style={{
        background:
          "radial-gradient(circle at 50% 42%, #e8d8c7 0%, #e0cebb 62%, #d6c1ac 100%)",
      }}
      onPointerDown={(e) => {
        dragRef.current = {
          down: true,
          startX: e.clientX,
          startTarget: carouselTargetRef.current,
          moved: 0,
        };
      }}
      onPointerMove={(e) => {
        const inCenterX =
          e.clientX > window.innerWidth * 0.38 &&
          e.clientX < window.innerWidth * 0.62;
        const inCenterY =
          e.clientY > window.innerHeight * 0.16 &&
          e.clientY < window.innerHeight * 0.56;
        if (cursorPillRef.current) {
          cursorPillRef.current.style.transform = `translate3d(${
            e.clientX + 14
          }px, ${e.clientY - 16}px, 0)`;
          cursorPillRef.current.style.opacity = inCenterX && inCenterY ? "1" : "0";
        }

        if (!dragRef.current.down) return;
        const dx = e.clientX - dragRef.current.startX;
        dragRef.current.moved = Math.max(dragRef.current.moved, Math.abs(dx));
        carouselTargetRef.current = dragRef.current.startTarget - dx * 0.0048;
      }}
      onPointerUp={(e) => {
        const wasMoved = dragRef.current.moved > 10;
        dragRef.current.down = false;
        carouselTargetRef.current = Math.round(carouselTargetRef.current);

        if (!wasMoved) {
          const inCenterX =
            e.clientX > window.innerWidth * 0.36 &&
            e.clientX < window.innerWidth * 0.64;
          const inCenterY =
            e.clientY > window.innerHeight * 0.14 &&
            e.clientY < window.innerHeight * 0.62;
          if (inCenterX && inCenterY) {
            openProduct(selectedIndex);
          }
        }
      }}
    >
      {/* Top-Left Collection Lead + Progress Dashes */}
      <div
        className="absolute top-24 sm:top-28 left-5 sm:left-9 max-w-[260px]"
        style={{ zIndex: 20 }}
      >
        <p className="text-[10px] tracking-[0.22em] font-semibold text-[#6e1a1e] uppercase">
          {t.collectionTag}
        </p>
        <h1 className="font-display-serif text-lg sm:text-[21px] leading-[1.22] text-[#2b1416] mt-2 font-normal">
          {t.homeHeadlineLead}{" "}
          <span className="italic text-[#b3261e]">{t.homeHeadlineItalic}</span>
        </h1>

        <div className="flex items-center gap-1.5 mt-4">
          {FRAGRANCES.map((frag, idx) => {
            const isActive = idx === selectedIndex;
            return (
              <button
                key={frag.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const cur = Math.round(carouselTargetRef.current);
                  const modCur =
                    ((cur % FRAGRANCES.length) + FRAGRANCES.length) %
                    FRAGRANCES.length;
                  let diff = idx - modCur;
                  if (diff > FRAGRANCES.length / 2) diff -= FRAGRANCES.length;
                  if (diff < -FRAGRANCES.length / 2) diff += FRAGRANCES.length;
                  carouselTargetRef.current = cur + diff;
                }}
                aria-label={`Select ${frag.name}`}
                className="py-2 cursor-pointer"
              >
                <span
                  className={`block h-[2px] transition-all duration-300 ${
                    isActive
                      ? "w-5 bg-[#b3261e]"
                      : "w-3 bg-[#2b1416]/25 hover:bg-[#2b1416]/55"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Top-Right Origin & Interaction Hint */}
      <div
        className="absolute top-24 sm:top-28 right-5 sm:right-9 text-right hidden sm:block"
        style={{ zIndex: 20 }}
      >
        <p className="text-[10px] tracking-[0.22em] font-semibold text-[#2b1416] uppercase">
          {t.grasseFrance}
        </p>
        <p className="text-[11px] text-[#2b1416]/65 mt-1.5">{t.dragHint}</p>
      </div>

      {/* Star-Shaped Oxblood Seal with Rotating Manifesto & Notes Dial */}
      <div
        className="absolute left-1/2 -translate-x-1/2 bottom-[-455px] sm:bottom-[-435px] w-[820px] h-[820px] sm:w-[920px] sm:h-[920px] pointer-events-none flex items-center justify-center"
        style={{ zIndex: 12 }}
      >
        <svg viewBox="0 0 860 860" className="w-full h-full">
          <defs>
            <path
              id="manifestoCircle"
              d="M 430,430 m -262,0 a 262,262 0 1,1 524,0 a 262,262 0 1,1 -524,0"
            />
            <path
              id="notesCircle"
              d="M 430,430 m -172,0 a 172,172 0 1,1 344,0 a 172,172 0 1,1 -344,0"
            />
          </defs>

          {/* Sharp-Pointed 12-Point Star Polygon */}
          <path
            d={starPathOuter}
            fill={active.moodSeal}
            className="transition-colors duration-700"
          />
          <path
            d={starPathInner}
            fill="none"
            stroke="#c9a04e"
            strokeWidth="1.2"
            strokeOpacity="0.68"
          />

          {/* Rotating Manifesto Text */}
          <g className="origin-[430px_430px] spin-slow">
            <text
              fill="#eee4da"
              fillOpacity="0.9"
              fontSize="24"
              letterSpacing="5.5"
              className="font-display-serif"
            >
              <textPath href="#manifestoCircle" startOffset="0%">
                {MANIFESTO_RING[locale].repeat(2)}
              </textPath>
            </text>
          </g>

          {/* Concentric Gold Dial Rings & Compass Ticks */}
          <circle
            cx="430"
            cy="430"
            r="214"
            fill="none"
            stroke="#c9a04e"
            strokeWidth="1"
            strokeOpacity="0.48"
          />
          {ticks.map((tk, idx) => (
            <line
              key={idx}
              x1={tk.x1}
              y1={tk.y1}
              x2={tk.x2}
              y2={tk.y2}
              stroke="#c9a04e"
              strokeWidth={tk.major ? "1.3" : "0.7"}
              strokeOpacity={tk.major ? "0.65" : "0.35"}
            />
          ))}
          <circle
            cx="430"
            cy="430"
            r="152"
            fill="none"
            stroke="#c9a04e"
            strokeWidth="0.9"
            strokeOpacity="0.35"
          />

          {/* Rotating Fragrance Notes Ring */}
          <g className="origin-[430px_430px] spin-slow-reverse">
            <text
              fill="#c9a04e"
              fillOpacity="0.92"
              fontSize="10.5"
              letterSpacing="3.8"
              className="font-ui font-semibold"
            >
              <textPath href="#notesCircle" startOffset="0%">
                {`${notesAll}  •  ${notesAll}`}
              </textPath>
            </text>
          </g>
        </svg>
      </div>

      {/* Active Fragrance Title & Discover Button inside Seal */}
      <div
        className="absolute bottom-7 sm:bottom-9 left-1/2 -translate-x-1/2 text-center text-[#eee4da] w-full max-w-md px-4"
        style={{ zIndex: 20 }}
      >
        <div className="text-[10px] tracking-[0.26em] text-[#c9a04e] font-semibold">
          N° {active.number} / 10
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openProduct(selectedIndex);
          }}
          className="cursor-pointer group"
        >
          <h2 className="font-display-serif italic text-3xl sm:text-[42px] leading-tight mt-0.5 text-[#eee4da] group-hover:text-[#c9a04e] transition-colors">
            {active.name}
          </h2>
        </button>
        <div className="text-[10px] tracking-[0.25em] text-[#eee4da]/75 uppercase mt-1">
          {active.family[locale]}
        </div>

        <div className="flex items-center justify-center gap-5 mt-5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              stepCarousel(-1);
            }}
            className="w-7 h-7 rounded-full border border-[#eee4da]/30 flex items-center justify-center hover:bg-[#eee4da] hover:text-[#2b1416] transition-colors cursor-pointer"
            aria-label="Previous fragrance"
          >
            <ArrowLeft className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openProduct(selectedIndex);
            }}
            className="text-[10px] tracking-[0.26em] font-semibold text-[#eee4da]/95 hover:text-[#c9a04e] transition-colors cursor-pointer uppercase"
          >
            {t.scrollToDiscover}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              stepCarousel(1);
            }}
            className="w-7 h-7 rounded-full border border-[#eee4da]/30 flex items-center justify-center hover:bg-[#eee4da] hover:text-[#2b1416] transition-colors cursor-pointer"
            aria-label="Next fragrance"
          >
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Floating "View" Cursor Pill (direct-DOM updated, zero React re-renders) */}
      <div
        ref={cursorPillRef}
        className="fixed top-0 left-0 pointer-events-none px-4 py-1.5 rounded-full bg-[#2b1416] text-[#eee4da] text-[10px] tracking-[0.24em] uppercase font-semibold shadow-lg transition-opacity duration-200 will-change-transform"
        style={{
          opacity: 0,
          zIndex: 42,
        }}
      >
        {t.viewPill}
      </div>
    </section>
  );
};
