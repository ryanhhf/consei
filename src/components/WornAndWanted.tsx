"use client";

import React, { useEffect, useMemo, useRef } from "react";
import {
  CAMPAIGN_PHOTOS,
  FRAGRANCES,
  type CampaignCategory,
} from "@/data/fragrances";
import { COPY } from "@/data/i18n";
import { useEcorceStore } from "@/store/useEcorceStore";

const CATEGORIES: CampaignCategory[] = [
  "ALL",
  "ATELIER",
  "CAMPAIGN",
  "NIGHT",
  "SKIN",
];

export const WornAndWanted: React.FC = () => {
  const locale = useEcorceStore((s) => s.locale);
  const campaignFilter = useEcorceStore((s) => s.campaignFilter);
  const setCampaignFilter = useEcorceStore((s) => s.setCampaignFilter);
  const openProduct = useEcorceStore((s) => s.openProduct);
  const t = COPY[locale];

  const photos = useMemo(() => {
    if (campaignFilter === "ALL") return CAMPAIGN_PHOTOS;
    return CAMPAIGN_PHOTOS.filter((p) => p.category === campaignFilter);
  }, [campaignFilter]);

  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const hoveredRef = useRef(false);
  const dragRef = useRef({
    down: false,
    lastX: 0,
    moved: 0,
  });

  useEffect(() => {
    offsetRef.current = 0;
    velocityRef.current = 0;
  }, [campaignFilter]);

  // Direct-DOM concave amphitheater arc loop (zero React re-renders)
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const count = Math.max(1, photos.length);

    const applyLayout = () => {
      const cur = offsetRef.current;
      for (let idx = 0; idx < photos.length; idx++) {
        const el = cardRefs.current[idx];
        if (!el) continue;

        let d = (((idx - cur) % count) + count) % count;
        if (d > count / 2) d -= count;
        const absD = Math.abs(d);

        if (absD > 3.8) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }

        // Concave panoramic arc matching Screenshot 3:
        // outer cards sweep larger & inward, center cards sit recessed
        const tx = d * 246;
        const ty = -absD * 10 + 10;
        const scale = 0.82 + absD * 0.135;
        const rotY = -d * 10.5;
        const tz = absD * 42;
        const opacity = absD > 3.1 ? Math.max(0, 1 - (absD - 3.1) * 1.4) : 1;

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

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!dragRef.current.down) {
        if (Math.abs(velocityRef.current) > 0.0003) {
          offsetRef.current += velocityRef.current;
          velocityRef.current *= 0.955;
        } else if (!hoveredRef.current) {
          offsetRef.current += dt * 0.1;
        }
      }

      applyLayout();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [photos]);

  return (
    <section
      className="relative w-full py-16 sm:py-24 overflow-hidden select-none border-t border-[#2b1416]/10"
      style={{ backgroundColor: "#e3d3c1" }}
    >
      {/* Header + Filter Pills matching Screenshot 3 */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 flex flex-wrap items-center justify-between gap-4 mb-8">
        <h2 className="leading-none">
          <span className="font-display-condensed uppercase text-6xl sm:text-[86px] text-[#2b1416] tracking-tight mr-3">
            {t.wornWord}
          </span>
          <span className="font-display-serif italic font-semibold text-6xl sm:text-[86px] text-[#b3261e]">
            {t.andWantedWord}
          </span>
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = campaignFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCampaignFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-[9px] tracking-[0.22em] font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#6e1a1e] text-[#eee4da] border-[#6e1a1e]"
                    : "border-[#2b1416]/25 text-[#2b1416]/75 hover:border-[#6e1a1e] hover:text-[#6e1a1e]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-Width Draggable Photo Arc */}
      <div
        className="relative w-full h-[380px] sm:h-[440px] cursor-grab active:cursor-grabbing"
        style={{ perspective: "1200px" }}
        onMouseEnter={() => {
          hoveredRef.current = true;
        }}
        onMouseLeave={() => {
          hoveredRef.current = false;
          dragRef.current.down = false;
        }}
        onPointerDown={(e) => {
          dragRef.current = {
            down: true,
            lastX: e.clientX,
            moved: 0,
          };
          velocityRef.current = 0;
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.down) return;
          const dx = e.clientX - dragRef.current.lastX;
          dragRef.current.lastX = e.clientX;
          dragRef.current.moved += Math.abs(dx);
          const delta = -dx * 0.0038;
          offsetRef.current += delta;
          velocityRef.current = velocityRef.current * 0.6 + delta * 0.4;
        }}
        onPointerUp={() => {
          dragRef.current.down = false;
        }}
      >
        <div className="relative w-full h-full flex items-center justify-center">
          {photos.map((photo, idx) => (
            <div
              key={photo.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onClick={() => {
                if (dragRef.current.moved > 10) return;
                if (photo.fragranceSlug) {
                  const fIdx = FRAGRANCES.findIndex(
                    (f) => f.slug === photo.fragranceSlug
                  );
                  if (fIdx >= 0) openProduct(fIdx);
                }
              }}
              className="absolute w-[206px] sm:w-[234px] h-[268px] sm:h-[304px] overflow-hidden shadow-xl cursor-pointer group bg-[#2b1416] will-change-transform"
            >
              <img
                src={photo.image}
                alt={photo.title[locale]}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                draggable={false}
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#190b0c]/85 via-[#190b0c]/35 to-transparent text-[#eee4da]">
                <div className="text-[8px] tracking-[0.22em] text-[#c9a04e] uppercase">
                  {photo.category}
                </div>
                <div className="font-display-serif italic text-base sm:text-lg leading-tight mt-0.5">
                  {photo.title[locale]}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Curved Arc Caption */}
      <div className="w-full overflow-hidden -mt-4 pointer-events-none">
        <svg viewBox="0 0 1440 110" className="w-full h-24">
          <defs>
            <path id="wornArcText" d="M -120,96 Q 720,8 1560,96" />
          </defs>
          <text
            fill="#6e1a1e"
            fontSize="16"
            fontStyle="italic"
            className="font-display-serif"
          >
            <textPath href="#wornArcText" startOffset="5%">
              {`${t.wornMarquee}  ${t.wornMarquee}`}
            </textPath>
          </text>
        </svg>
      </div>
    </section>
  );
};
