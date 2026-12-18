"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CAMPAIGN_PHOTOS, type Fragrance } from "@/data/fragrances";
import { COPY } from "@/data/i18n";
import { useEcorceStore } from "@/store/useEcorceStore";
import { bottleRegistry } from "@/three/bottleRegistry";

gsap.registerPlugin(ScrollTrigger);

interface WordTunnelProps {
  fragrance: Fragrance;
}

const TUNNEL_ANCHORS = [
  { x: 1.12, y: -0.42, side: 1 },
  { x: -1.08, y: 0.36, side: -1 },
  { x: 0.92, y: 0.56, side: 1 },
  { x: -0.96, y: -0.4, side: -1 },
  { x: 0.72, y: -0.08, side: 1 },
  { x: -0.74, y: 0.14, side: -1 },
];

export const WordTunnel: React.FC<WordTunnelProps> = ({ fragrance }) => {
  const locale = useEcorceStore((s) => s.locale);
  const t = COPY[locale];

  const wrapperRef = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const wordRefs = useRef<(HTMLDivElement | null)[]>([]);
  const photoRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ringRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!slotRef.current) return;
    return bottleRegistry.register("tunnel", slotRef.current, 11, (p, time) => ({
      rotX: -0.14 + Math.sin(p * Math.PI * 2) * 0.1,
      rotY: 0.85 + p * Math.PI * 1.1 + Math.sin(time * 0.6) * 0.08,
      rotZ: Math.sin(p * Math.PI) * 0.06,
      scaleMult: 0.98 + Math.sin(p * Math.PI) * 0.14,
    }));
  }, []);

  useEffect(() => {
    if (!wrapperRef.current) return;

    const applyProgress = (p: number) => {
      bottleRegistry.setProgress("tunnel", p);

      if (counterRef.current) {
        const pct = Math.min(100, Math.max(0, Math.round(p * 100)));
        counterRef.current.textContent = pct.toString().padStart(3, "0");
      }

      for (let i = 0; i < ringRefs.current.length; i++) {
        const ring = ringRefs.current[i];
        if (!ring) continue;
        const s = 1 + ((p * 0.45 + i * 0.06) % 0.35);
        ring.style.transform = `scale(${s.toFixed(3)})`;
      }

      const wCount = wordRefs.current.length;
      for (let idx = 0; idx < wCount; idx++) {
        const el = wordRefs.current[idx];
        if (!el) continue;
        const baseZ = idx / Math.max(1, wCount);
        const depth = (baseZ + p * 1.15) % 1.15;
        const scale = 0.25 + Math.pow(depth, 1.55) * 2.25;
        const anchor = TUNNEL_ANCHORS[idx % TUNNEL_ANCHORS.length];
        const tx = anchor.x * depth * 380;
        const ty = anchor.y * depth * 230;
        const opacity =
          depth < 0.12
            ? depth / 0.12
            : depth > 0.92
            ? Math.max(0, 1 - (depth - 0.92) / 0.23)
            : 1;

        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(
          1
        )}px, 0) scale(${scale.toFixed(3)}) skewX(${anchor.side * -5}deg)`;
        el.style.opacity = opacity.toFixed(3);
      }

      for (let idx = 0; idx < photoRefs.current.length; idx++) {
        const el = photoRefs.current[idx];
        if (!el) continue;
        const baseZ = 0.18 + idx * 0.32;
        const depth = (baseZ + p * 1.05) % 1.15;
        const scale = 0.35 + depth * 0.92;
        const side = idx % 2 === 0 ? 1 : -1;
        const tx = side * depth * 175;
        const ty = (idx === 0 ? -1 : 1) * depth * 150;
        const opacity =
          depth < 0.14
            ? depth / 0.14
            : depth > 0.88
            ? Math.max(0, 1 - (depth - 0.88) / 0.25)
            : 0.94;

        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(
          1
        )}px, 0) rotate(${side * -9}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
      }
    };

    applyProgress(0.35);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => applyProgress(self.progress),
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, [fragrance.id]);

  const words = fragrance.tunnelWords;
  const tunnelPhotos = [
    CAMPAIGN_PHOTOS[9],
    CAMPAIGN_PHOTOS[6],
    CAMPAIGN_PHOTOS[4],
  ];

  return (
    <section
      ref={wrapperRef}
      className="relative w-full h-[220vh]"
      style={{
        background:
          "radial-gradient(circle at 50% 50%, #e8d8c7 0%, #dfcebb 65%, #d4bfa9 100%)",
      }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        {/* Concentric Tunnel Depth Rings */}
        <div
          className="absolute inset-0 pointer-events-none flex items-center justify-center"
          style={{ zIndex: 4 }}
          aria-hidden="true"
        >
          {[220, 380, 560, 760, 980, 1220].map((d, idx) => (
            <div
              key={d}
              ref={(el) => {
                ringRefs.current[idx] = el;
              }}
              className="absolute rounded-full border border-[#2b1416]/[0.055] will-change-transform"
              style={{ width: d, height: d }}
            />
          ))}
          {/* Fine dashed red focus circle behind bottle (Screenshot 5) */}
          <div
            className="absolute rounded-full border border-dashed border-[#b3261e]/30"
            style={{ width: 270, height: 270 }}
          />
        </div>

        {/* 3D Flying Tunnel Words */}
        <div
          className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden"
          style={{ zIndex: 18 }}
        >
          {words.map((word, idx) => (
            <div
              key={`${word}-${idx}`}
              ref={(el) => {
                wordRefs.current[idx] = el;
              }}
              className="absolute font-display-condensed uppercase text-[#6e1a1e] whitespace-nowrap will-change-transform"
              style={{
                fontSize: "clamp(38px, 6.2vw, 88px)",
                letterSpacing: "0.02em",
              }}
            >
              {word}
            </div>
          ))}
        </div>

        {/* Floating Polaroids inside the Tunnel */}
        <div
          className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden"
          style={{ zIndex: 10 }}
        >
          {tunnelPhotos.map((photo, idx) => (
            <div
              key={photo.id}
              ref={(el) => {
                photoRefs.current[idx] = el;
              }}
              className="absolute w-28 sm:w-36 bg-[#faf5ef] p-1.5 pb-3 shadow-lg border border-[#2b1416]/10 will-change-transform"
            >
              <div className="aspect-[4/4.5] overflow-hidden bg-[#2b1416]/10">
                <img
                  src={photo.image}
                  alt={photo.title[locale]}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Center 3D Bottle Slot */}
        <div
          ref={slotRef}
          className="w-56 h-76 sm:w-64 sm:h-84 pointer-events-none relative"
        />

        {/* Bottom HUD */}
        <div
          className="absolute bottom-6 left-5 sm:left-10 right-5 sm:right-10 flex items-end justify-between pointer-events-none"
          style={{ zIndex: 22 }}
        >
          <span className="text-[10px] tracking-[0.24em] font-semibold text-[#6e1a1e] uppercase">
            {t.intoTheScent}
          </span>
          <div className="text-right">
            <span
              ref={counterRef}
              className="font-display-serif text-2xl sm:text-3xl text-[#6e1a1e]"
            >
              000
            </span>
            <span className="text-[11px] tracking-[0.16em] text-[#2b1416]/65 ml-1.5">
              / 100
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
