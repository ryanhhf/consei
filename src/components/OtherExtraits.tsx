"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { FRAGRANCES, type Fragrance } from "@/data/fragrances";
import { COPY } from "@/data/i18n";
import { useEcorceStore } from "@/store/useEcorceStore";
import { bottleRegistry } from "@/three/bottleRegistry";
import { generateBottleSnapshots } from "@/three/bottleSnapshots";
import { BottleThumb } from "./BottleThumb";

interface OtherExtraitsProps {
  activeFragrance: Fragrance;
}

export const OtherExtraits: React.FC<OtherExtraitsProps> = ({
  activeFragrance,
}) => {
  const locale = useEcorceStore((s) => s.locale);
  const selectedIndex = useEcorceStore((s) => s.selectedIndex);
  const openProduct = useEcorceStore((s) => s.openProduct);
  const goHome = useEcorceStore((s) => s.goHome);
  const t = COPY[locale];

  const yoursSlotRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [snapshots, setSnapshots] = useState<Map<string, string> | null>(null);

  useEffect(() => {
    let active = true;
    generateBottleSnapshots().then((map) => {
      if (active && map.size > 0) setSnapshots(new Map(map));
    });
    return () => {
      active = false;
    };
  }, []);

  const offsetRef = useRef(0);
  const targetOffsetRef = useRef(0);
  const dragRef = useRef({ down: false, startX: 0, startOff: 0, moved: 0 });

  // Order cards so active fragrance sits centered at slot 0 ("YOURS")
  const ordered = useMemo(() => {
    const half = Math.floor(FRAGRANCES.length / 2);
    return FRAGRANCES.map((frag, origIdx) => {
      let d = origIdx - selectedIndex;
      if (d > half) d -= FRAGRANCES.length;
      if (d < -half) d += FRAGRANCES.length;
      return { frag, origIdx, baseDelta: d };
    });
  }, [selectedIndex]);

  useEffect(() => {
    targetOffsetRef.current = 0;
    offsetRef.current = 0;
  }, [selectedIndex]);

  // Register center "YOURS" dashed card slot so the live 3D bottle docks into it
  useEffect(() => {
    if (!yoursSlotRef.current) return;
    return bottleRegistry.register(
      "other-yours",
      yoursSlotRef.current,
      9,
      (_, time) => ({
        rotX: 0.04,
        rotY: Math.sin(time * 0.75) * 0.16,
        rotZ: 0,
        scaleMult: 0.92,
      })
    );
  }, []);

  // Direct-DOM concave amphitheater arc transform loop (zero React re-renders)
  useEffect(() => {
    let raf = 0;
    const applyLayout = () => {
      const cur = offsetRef.current;
      for (let i = 0; i < ordered.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const d = ordered[i].baseDelta + cur;
        const absD = Math.abs(d);

        if (absD > 4.2) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }

        // Concave panoramic arc matching Screenshot 2:
        // center YOURS card sits recessed, outer neighbor cards sweep larger & inward
        const tx = d * 246;
        const ty = -absD * 14 + 14;
        const scale = 0.84 + absD * 0.125;
        const rotY = -d * 10.5;
        const tz = absD * 36;
        const opacity = absD > 3.6 ? Math.max(0, 1 - (absD - 3.6) * 1.6) : 1;

        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(
          1
        )}px, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(
          2
        )}deg) scale(${scale.toFixed(3)})`;
        el.style.zIndex = String(Math.round(10 + absD * 3));
        el.style.opacity = opacity.toFixed(3);
        el.style.pointerEvents = "auto";
      }
    };

    const tick = () => {
      offsetRef.current += (targetOffsetRef.current - offsetRef.current) * 0.14;
      applyLayout();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ordered]);

  return (
    <section
      className="relative w-full py-14 sm:py-20 overflow-hidden select-none"
      style={{ backgroundColor: "#e4d4c3" }}
    >
      {/* Header Row matching Screenshot 2 */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 flex flex-wrap items-end justify-between gap-4 mb-8">
        <h2 className="leading-none">
          <span className="font-display-condensed uppercase text-6xl sm:text-[92px] text-[#6e1a1e] tracking-tight mr-3">
            {t.otherWord}
          </span>
          <span className="font-display-serif italic font-semibold text-6xl sm:text-[92px] text-[#b3261e]">
            {t.extraitsWord}
          </span>
        </h2>

        <button
          type="button"
          onClick={goHome}
          className="text-[10px] tracking-[0.22em] font-semibold text-[#2b1416] hover:text-[#b3261e] flex items-center gap-2 uppercase cursor-pointer transition-colors mb-2"
        >
          {t.viewWholeCollection}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Full-Width Draggable Perspective Arc */}
      <div
        className="relative w-full h-[390px] sm:h-[440px] cursor-grab active:cursor-grabbing"
        style={{ perspective: "1200px" }}
        onPointerDown={(e) => {
          dragRef.current = {
            down: true,
            startX: e.clientX,
            startOff: targetOffsetRef.current,
            moved: 0,
          };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.down) return;
          const dx = e.clientX - dragRef.current.startX;
          dragRef.current.moved = Math.max(dragRef.current.moved, Math.abs(dx));
          targetOffsetRef.current = Math.max(
            -3.5,
            Math.min(3.5, dragRef.current.startOff + dx * 0.0045)
          );
        }}
        onPointerUp={() => {
          dragRef.current.down = false;
        }}
        onPointerLeave={() => {
          dragRef.current.down = false;
        }}
      >
        <div className="relative w-full h-full flex items-center justify-center">
          {ordered.map(({ frag, origIdx }, idx) => {
            const isYours = frag.id === activeFragrance.id;

            return (
              <div
                key={frag.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onClick={() => {
                  if (dragRef.current.moved > 10) return;
                  if (!isYours) openProduct(origIdx);
                }}
                className={`absolute w-[198px] sm:w-[220px] will-change-transform ${
                  isYours ? "cursor-default" : "cursor-pointer group"
                }`}
              >
                <div
                  className={`relative h-[248px] sm:h-[278px] flex flex-col justify-between p-3.5 ${
                    isYours
                      ? "border border-dashed border-[#6e1a1e]/55 bg-[#ece0d2]/75"
                      : "bg-[#d5c1ad] border border-[#2b1416]/10 group-hover:border-[#6e1a1e]/40"
                  }`}
                >
                  <div className="flex items-center justify-between text-[9px] tracking-[0.2em] text-[#2b1416]/70">
                    <span>N° {frag.number}</span>
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: frag.liquidColor }}
                    />
                  </div>

                  {isYours ? (
                    <div
                      ref={yoursSlotRef}
                      className="flex-1 w-full pointer-events-none"
                    />
                  ) : (
                    <div className="flex-1 flex items-center justify-center py-1">
                      {snapshots?.get(frag.id) ? (
                        <img
                          src={snapshots.get(frag.id)}
                          alt={frag.name}
                          className="w-40 h-44 object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-md"
                          draggable={false}
                        />
                      ) : (
                        <BottleThumb
                          fragrance={frag}
                          className="w-40 h-44 transition-transform duration-300 group-hover:scale-105"
                        />
                      )}
                    </div>
                  )}

                  {isYours && (
                    <div className="text-center text-[8px] tracking-[0.28em] text-[#6e1a1e] font-semibold uppercase">
                      {t.yoursLabel}
                    </div>
                  )}
                </div>

                {/* Card Meta below frame */}
                <div className="mt-2.5 flex items-baseline justify-between px-0.5">
                  <div>
                    <div className="font-display-serif italic text-base sm:text-lg text-[#2b1416] leading-tight">
                      {frag.name}
                    </div>
                    <div className="text-[9px] tracking-[0.14em] text-[#2b1416]/60 mt-0.5">
                      {frag.family[locale]}
                    </div>
                  </div>
                  <div className="text-[10px] text-[#2b1416]/75 font-medium whitespace-nowrap">
                    {t.fromPrice} {frag.price50ml}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Curved Convex Arc Marquee */}
      <div className="w-full overflow-hidden -mt-6 pointer-events-none">
        <svg viewBox="0 0 1440 110" className="w-full h-24">
          <defs>
            <path id="otherArcText" d="M -120,96 Q 720,8 1560,96" />
          </defs>
          <text
            fill="#6e1a1e"
            fontSize="16"
            fontStyle="italic"
            className="font-display-serif"
          >
            <textPath href="#otherArcText" startOffset="4%">
              {`${t.otherMarquee}  ${t.otherMarquee}`}
            </textPath>
          </text>
        </svg>
      </div>
    </section>
  );
};
