"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Fragrance } from "@/data/fragrances";
import { COPY } from "@/data/i18n";
import { useEcorceStore } from "@/store/useEcorceStore";
import { sharedClock } from "@/lib/clock";
import { bottleRegistry } from "@/three/bottleRegistry";

gsap.registerPlugin(ScrollTrigger);

interface StorySectionProps {
  fragrance: Fragrance;
}

export const StorySection: React.FC<StorySectionProps> = ({ fragrance }) => {
  const locale = useEcorceStore((s) => s.locale);
  const addToCart = useEcorceStore((s) => s.addToCart);
  const setBagOpen = useEcorceStore((s) => s.setBagOpen);
  const t = COPY[locale];

  const [size, setSize] = useState<"50ml" | "100ml">("50ml");
  const [justAdded, setJustAdded] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const titleTextRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Register bottle slot for full 360 showcase turn
  useEffect(() => {
    if (!slotRef.current) return;
    return bottleRegistry.register("story", slotRef.current, 12, (p, time) => ({
      rotX: Math.sin(p * Math.PI) * 0.08,
      rotY: p * Math.PI * 2 + Math.sin(time * 0.6) * 0.1,
      rotZ: Math.sin(p * Math.PI * 2) * 0.04,
      scaleMult: 1.06,
    }));
  }, []);

  // ScrollTrigger progress mutating DOM directly (zero React re-renders per scroll frame)
  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 85%",
        end: "bottom 20%",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          bottleRegistry.setProgress("story", p);

          if (titleTextRef.current) {
            const spread = Math.min(1, p * 1.35);
            titleTextRef.current.style.letterSpacing = `${(spread * 0.28).toFixed(
              3
            )}em`;
            titleTextRef.current.style.transform = `scale(${(
              1 +
              spread * 0.08
            ).toFixed(3)})`;
          }

          const total = wordRefs.current.length;
          for (let i = 0; i < total; i++) {
            const el = wordRefs.current[i];
            if (!el) continue;
            const start = 0.04 + (i / Math.max(1, total)) * 0.48;
            const raw = Math.max(0, Math.min(1, (p - start) / 0.14));
            const ease = raw * raw * (3 - 2 * raw);
            el.style.transform = `translate3d(0, ${((1 - ease) * 105).toFixed(
              1
            )}%, 0) rotate(${((1 - ease) * 2.5).toFixed(2)}deg)`;
            el.style.opacity = ease.toFixed(3);
          }
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [fragrance.id, locale]);

  // Marquee leans with Lenis scroll velocity
  useEffect(() => {
    return sharedClock.subscribeVelocity((v) => {
      if (!marqueeRef.current) return;
      const lean = Math.max(-14, Math.min(14, -v * 0.42));
      marqueeRef.current.style.transform = `skewX(${lean.toFixed(2)}deg)`;
    });
  }, []);

  const allWords = fragrance.story.map((p) => p[locale].split(" "));
  let flatIdx = 0;
  wordRefs.current = [];

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-24 sm:py-36 px-5 sm:px-10 overflow-hidden border-t border-[#2b1416]/10"
      style={{ backgroundColor: "#e0cfbd" }}
    >
      {/* Giant Scenery Title that bursts apart horizontally on scroll */}
      <div
        className="pointer-events-none select-none text-center overflow-hidden mb-10 sm:mb-16"
        style={{ zIndex: 10 }}
      >
        <div
          ref={titleTextRef}
          className="font-display-condensed uppercase text-[56px] sm:text-[132px] leading-[0.88] text-[#6e1a1e]/15 whitespace-nowrap will-change-transform"
        >
          {fragrance.name}
        </div>
      </div>

      {/* Split Screen on Mobile (Bottle top, Text below), 2-Column on Desktop */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 items-center gap-10">
        <div className="md:col-span-5 flex items-center justify-center order-1">
          <div
            ref={slotRef}
            className="w-52 h-72 sm:w-64 sm:h-80 pointer-events-none"
          />
        </div>

        <div className="md:col-span-7 order-2 relative" style={{ zIndex: 20 }}>
          <div className="text-[10px] tracking-[0.26em] font-semibold text-[#6e1a1e] uppercase mb-5">
            {t.storyKicker} — N° {fragrance.number}
          </div>

          <div className="space-y-6">
            {allWords.map((words, pIdx) => (
              <p
                key={pIdx}
                className="font-display-serif text-2xl sm:text-4xl leading-[1.24] text-[#2b1416]"
              >
                {words.map((word, wIdx) => {
                  const idx = flatIdx++;
                  return (
                    <span
                      key={wIdx}
                      className="inline-block overflow-hidden mr-[0.26em] align-top"
                    >
                      <span
                        ref={(el) => {
                          wordRefs.current[idx] = el;
                        }}
                        className="inline-block will-change-transform"
                        style={{
                          transform: "translate3d(0, 105%, 0) rotate(2deg)",
                          opacity: 0,
                        }}
                      >
                        {word}
                      </span>
                    </span>
                  );
                })}
              </p>
            ))}
          </div>

          {/* Discreet Dummy Commerce Selector */}
          <div className="mt-9 pt-6 border-t border-[#2b1416]/12 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSize("50ml")}
              className={`px-3.5 py-1.5 rounded-full text-[10px] tracking-[0.18em] font-semibold border transition-colors cursor-pointer ${
                size === "50ml"
                  ? "bg-[#2b1416] text-[#eee4da] border-[#2b1416]"
                  : "border-[#2b1416]/25 text-[#2b1416] hover:border-[#6e1a1e]"
              }`}
            >
              50 ML · €{fragrance.price50ml}
            </button>
            <button
              type="button"
              onClick={() => setSize("100ml")}
              className={`px-3.5 py-1.5 rounded-full text-[10px] tracking-[0.18em] font-semibold border transition-colors cursor-pointer ${
                size === "100ml"
                  ? "bg-[#2b1416] text-[#eee4da] border-[#2b1416]"
                  : "border-[#2b1416]/25 text-[#2b1416] hover:border-[#6e1a1e]"
              }`}
            >
              100 ML · €{fragrance.price100ml}
            </button>
            <button
              type="button"
              onClick={() => {
                addToCart(fragrance.id, size);
                setJustAdded(true);
                setTimeout(() => setJustAdded(false), 1600);
              }}
              className="px-4 py-1.5 rounded-full bg-[#6e1a1e] text-[#eee4da] text-[10px] tracking-[0.2em] font-semibold hover:bg-[#b3261e] transition-colors cursor-pointer"
            >
              {justAdded ? t.addedToBag : t.addToBag}
            </button>
            {justAdded && (
              <button
                type="button"
                onClick={() => setBagOpen(true)}
                className="text-[10px] tracking-[0.18em] underline text-[#6e1a1e] cursor-pointer ml-1"
              >
                {t.bagTitle}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Velocity-Leaning Marquee */}
      <div className="mt-20 sm:mt-28 border-y border-[#2b1416]/15 py-4 overflow-hidden">
        <div
          ref={marqueeRef}
          className="flex whitespace-nowrap gap-10 text-xs sm:text-sm tracking-[0.28em] uppercase text-[#6e1a1e] font-semibold will-change-transform"
        >
          <span>{t.otherMarquee}</span>
          <span>{t.otherMarquee}</span>
          <span>{t.otherMarquee}</span>
        </div>
      </div>
    </section>
  );
};
