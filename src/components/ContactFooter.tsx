"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { COPY } from "@/data/i18n";
import { useEcorceStore } from "@/store/useEcorceStore";
import { sharedClock } from "@/lib/clock";

interface MistDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  color: string;
}

export const ContactFooter: React.FC = () => {
  const locale = useEcorceStore((s) => s.locale);
  const goHome = useEcorceStore((s) => s.goHome);
  const t = COPY[locale];

  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbRef = useRef<HTMLButtonElement>(null);
  const dotsRef = useRef<MistDot[]>([]);

  const [copied, setCopied] = useState(false);
  const orbTargetRef = useRef({ x: 0, y: 0 });
  const orbCurRef = useRef({ x: 0, y: 0 });

  // Interactive cursor scent-mist canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const resize = () => {
      const rect = section.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    const ctx = canvas.getContext("2d");

    const tick = () => {
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const next: MistDot[] = [];
        for (const d of dotsRef.current) {
          d.x += d.vx;
          d.y += d.vy;
          d.vx *= 0.97;
          d.vy *= 0.97;
          d.r += 0.45;
          d.alpha *= 0.955;
          if (d.alpha > 0.015) {
            const grad = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
            grad.addColorStop(0, `rgba(${d.color}, ${d.alpha})`);
            grad.addColorStop(1, `rgba(${d.color}, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
            ctx.fill();
            next.push(d);
          }
        }
        dotsRef.current = next;
      }
      if (orbRef.current) {
        orbCurRef.current.x += (orbTargetRef.current.x - orbCurRef.current.x) * 0.14;
        orbCurRef.current.y += (orbTargetRef.current.y - orbCurRef.current.y) * 0.14;
        orbRef.current.style.transform = `translate3d(${orbCurRef.current.x.toFixed(
          1
        )}px, ${orbCurRef.current.y.toFixed(1)}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const spawnMist = (x: number, y: number, count: number, speed = 1.6) => {
    const colors = ["179, 38, 30", "201, 160, 78", "110, 26, 30"];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (0.3 + Math.random()) * speed;
      dotsRef.current.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 0.35,
        r: 14 + Math.random() * 20,
        alpha: 0.18 + Math.random() * 0.14,
        color: colors[i % colors.length],
      });
    }
    if (dotsRef.current.length > 260) {
      dotsRef.current.splice(0, dotsRef.current.length - 260);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("atelier@consei-parfums.com");
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <footer
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#2b1416] text-[#eee4da] pt-24 pb-8 px-5 sm:px-10"
      onPointerMove={(e) => {
        const rect = sectionRef.current?.getBoundingClientRect();
        if (rect) {
          spawnMist(e.clientX - rect.left, e.clientY - rect.top, 2, 0.9);
        }
        if (orbRef.current) {
          const oRect = orbRef.current.getBoundingClientRect();
          const cx = oRect.left + oRect.width / 2;
          const cy = oRect.top + oRect.height / 2;
          const dx = e.clientX - cx;
          const dy = e.clientY - cy;
          const dist = Math.hypot(dx, dy);
          if (dist < 180) {
            orbTargetRef.current = { x: dx * 0.24, y: dy * 0.24 };
          } else {
            orbTargetRef.current = { x: 0, y: 0 };
          }
        }
      }}
      onPointerLeave={() => {
        orbTargetRef.current = { x: 0, y: 0 };
      }}
    >
      {/* Cursor Scent-Mist Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        style={{ zIndex: 2 }}
      />

      {/* Contact CTA Block */}
      <div
        className="relative max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-12 pb-20 border-b border-[#eee4da]/15"
        style={{ zIndex: 10 }}
      >
        <div>
          <span className="text-[10px] tracking-[0.26em] font-semibold text-[#c9a04e] uppercase">
            {t.contactKicker}
          </span>
          <h2 className="mt-3 leading-[0.9]">
            <span className="font-display-condensed uppercase text-6xl sm:text-8xl text-[#eee4da] tracking-tight mr-4">
              {t.contactTitle1}
            </span>
            <span className="font-display-serif italic text-6xl sm:text-8xl text-[#b3261e]">
              {t.contactTitle2}
            </span>
          </h2>
          <p className="text-sm text-[#eee4da]/70 mt-5 max-w-md">
            {t.contactSub}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-3 px-5 py-3 rounded-full border border-[#eee4da]/25 hover:border-[#c9a04e] text-xs tracking-[0.2em] uppercase transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#c9a04e]" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#c9a04e]" />
              )}
              <span>{copied ? t.copiedEmail : t.copyEmail}</span>
              <span className="text-[#eee4da]/55 lowercase tracking-normal hidden sm:inline">
                atelier@consei-parfums.com
              </span>
            </button>
          </div>
        </div>

        {/* Magnetic Spray Orb */}
        <button
          ref={orbRef}
          type="button"
          onClick={(e) => {
            const rect = sectionRef.current?.getBoundingClientRect();
            if (rect) {
              spawnMist(e.clientX - rect.left, e.clientY - rect.top, 42, 4.2);
            }
          }}
          className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-gradient-to-br from-[#b3261e] via-[#6e1a1e] to-[#2b1416] border border-[#c9a04e]/50 flex items-center justify-center shadow-2xl cursor-pointer hover:scale-105 shrink-0 will-change-transform"
        >
          <span className="text-[11px] tracking-[0.28em] font-semibold text-[#eee4da] uppercase">
            {t.sprayOrb}
          </span>
        </button>
      </div>

      {/* Footer Meta Links */}
      <div
        className="relative max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 py-8 text-[10px] tracking-[0.24em] text-[#eee4da]/60 uppercase"
        style={{ zIndex: 10 }}
      >
        <span>CONSEI — MAISON DE PARFUM · GRASSE</span>
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={goHome}
            className="hover:text-[#c9a04e] transition-colors cursor-pointer"
          >
            {t.backToCarousel}
          </button>
          <button
            type="button"
            onClick={() => sharedClock.scrollTo(0)}
            className="hover:text-[#c9a04e] transition-colors cursor-pointer"
          >
            TOP ↑
          </button>
        </div>
      </div>

      {/* Giant Wordmark Footer */}
      <div
        className="relative w-full overflow-hidden text-center select-none pt-4"
        style={{ zIndex: 10 }}
      >
        <div className="font-display-condensed uppercase text-[21vw] leading-[0.78] tracking-[-0.02em] text-[#eee4da]/92">
          CONSEI
        </div>
      </div>
    </footer>
  );
};
