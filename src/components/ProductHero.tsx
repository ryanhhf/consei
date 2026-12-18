"use client";

import React, { useEffect, useRef } from "react";
import { CAMPAIGN_PHOTOS, type Fragrance } from "@/data/fragrances";
import { COPY } from "@/data/i18n";
import { useEcorceStore } from "@/store/useEcorceStore";
import { bottleRegistry } from "@/three/bottleRegistry";

interface ProductHeroProps {
  fragrance: Fragrance;
}

export const ProductHero: React.FC<ProductHeroProps> = ({ fragrance }) => {
  const locale = useEcorceStore((s) => s.locale);
  const t = COPY[locale];

  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!slotRef.current) return;
    return bottleRegistry.register("hero", slotRef.current, 10, (_, time) => ({
      rotX: 0.03,
      rotY: Math.sin(time * 0.65) * 0.12,
      rotZ: 0,
      scaleMult: 1.06,
    }));
  }, []);

  const topPeekCard = CAMPAIGN_PHOTOS[3]; // Mirror
  const upperCard = CAMPAIGN_PHOTOS[1]; // Gilded hour
  const midCard = CAMPAIGN_PHOTOS[2]; // Velvet dark

  return (
    <section
      id="product-hero"
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between pt-20 pb-6 px-5 sm:px-10"
      style={{
        background:
          "radial-gradient(circle at 52% 45%, #eadbc9 0%, #e0ceb9 58%, #d3bea7 100%)",
      }}
    >
      {/* Swaying Sunlit Plaster Leaf Shadows */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{ zIndex: 2 }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 800 600"
          className="absolute -top-12 -left-16 w-[640px] opacity-[0.12] leaf-shadow-sway blur-[4px]"
        >
          <path
            d="M40,20 C160,60 220,160 320,140 C260,220 340,320 460,290 C360,360 300,440 200,410 C190,320 110,270 30,260 Z"
            fill="#4d3228"
          />
          <ellipse cx="260" cy="110" rx="52" ry="22" transform="rotate(-25 260 110)" fill="#4d3228" />
          <ellipse cx="380" cy="210" rx="60" ry="24" transform="rotate(18 380 210)" fill="#4d3228" />
          <ellipse cx="180" cy="310" rx="58" ry="25" transform="rotate(-12 180 310)" fill="#4d3228" />
        </svg>
        <svg
          viewBox="0 0 800 600"
          className="absolute -top-10 right-[-80px] w-[680px] opacity-[0.11] leaf-shadow-sway-slow blur-[5px]"
        >
          <ellipse cx="520" cy="140" rx="75" ry="28" transform="rotate(32 520 140)" fill="#4d3228" />
          <ellipse cx="420" cy="240" rx="68" ry="26" transform="rotate(-22 420 240)" fill="#4d3228" />
          <ellipse cx="580" cy="340" rx="72" ry="28" transform="rotate(14 580 340)" fill="#4d3228" />
          <ellipse cx="470" cy="430" rx="64" ry="22" transform="rotate(-18 470 430)" fill="#4d3228" />
        </svg>
      </div>

      {/* Main Editorial + Still Life Plinth Layout */}
      <div className="relative z-20 flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 max-w-[1440px] w-full mx-auto">
        {/* Left Editorial Lockup (Matches Screenshot 6) */}
        <div className="lg:col-span-4 flex flex-col items-start pt-4 lg:pt-0">
          <div className="relative inline-block">
            <span className="absolute top-1 -right-11 text-[10px] tracking-[0.22em] font-semibold text-[#6e1a1e]">
              N° {fragrance.number}
            </span>
            <h1 className="font-display-condensed uppercase text-[84px] sm:text-[124px] leading-[0.8] tracking-tight text-[#6e1a1e]">
              {fragrance.titleLine1}
            </h1>
          </div>

          <div className="font-display-serif italic font-semibold text-[76px] sm:text-[116px] leading-[0.88] text-[#b3261e] -mt-1 ml-0.5">
            {fragrance.titleLine2}
          </div>

          <div className="flex items-center gap-3 mt-6">
            <span className="w-8 h-[1px] bg-[#2b1416]/40" />
            <span className="text-[10px] tracking-[0.24em] font-semibold text-[#2b1416]/80 uppercase">
              {fragrance.family[locale]}
            </span>
          </div>

          <p className="font-display-serif italic text-2xl sm:text-[26px] text-[#2b1416] mt-3.5">
            {fragrance.tagline[locale]}
          </p>
          <p className="text-xs sm:text-[13px] text-[#2b1416]/75 max-w-xs mt-2 leading-relaxed">
            {fragrance.description[locale]}
          </p>

          {/* Grasse Circular Seal + Composition Summary */}
          <div className="flex items-center gap-4 mt-10">
            <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full spin-slow">
                <defs>
                  <path
                    id={`heroSeal-${fragrance.id}`}
                    d="M 50,50 m -36,0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                  />
                </defs>
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="#6e1a1e"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                />
                <circle cx="50" cy="50" r="21" fill="#6e1a1e" />
                <text
                  fontSize="7.5"
                  letterSpacing="2.2"
                  fill="#6e1a1e"
                  className="font-semibold"
                >
                  <textPath href={`#heroSeal-${fragrance.id}`}>
                    GRASSE • CONSEI • EXTRAIT •
                  </textPath>
                </text>
              </svg>
              <span className="absolute text-[10px] font-semibold text-[#eee4da]">
                {fragrance.number}
              </span>
            </div>

            <div>
              <div className="text-[9px] tracking-[0.24em] font-semibold text-[#6e1a1e] uppercase">
                {t.composedIn}
              </div>
              <div className="font-display-serif text-lg leading-tight text-[#2b1416]">
                {t.grassePlace}{" "}
                <span className="italic text-[#b3261e]">{t.franceWord}</span>
              </div>
              <div className="text-[11px] text-[#2b1416]/65 mt-0.5">
                {fragrance.notes[locale].top[0]} •{" "}
                {fragrance.notes[locale].heart[0]} •{" "}
                {fragrance.notes[locale].base[0]}
              </div>
            </div>
          </div>
        </div>

        {/* Center Bottle Slot + Travertine Still Life Plinth */}
        <div className="lg:col-span-5 relative flex flex-col items-center justify-end min-h-[410px] sm:min-h-[500px] mt-4 lg:mt-14">
          <div
            ref={slotRef}
            className="w-56 h-72 sm:w-64 sm:h-80 pointer-events-none relative"
            aria-label={fragrance.name}
          />

          {/* Travertine Plinth + Veined Dried Russet Leaves + Gardenia + Cloves + Plum */}
          <div className="relative w-[360px] sm:w-[490px] -mt-14 pointer-events-none">
            <div
              className="absolute -top-6 left-1/2 -translate-x-1/2 w-40 h-14 rounded-full blur-xl opacity-75"
              style={{ backgroundColor: fragrance.liquidColor }}
            />

            <svg
              viewBox="0 0 490 165"
              className="w-full h-auto drop-shadow-md overflow-visible"
            >
              <defs>
                <linearGradient id="plinthTop" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#eadcc9" />
                  <stop offset="55%" stopColor="#dccab3" />
                  <stop offset="100%" stopColor="#c9b297" />
                </linearGradient>
                <linearGradient id="plinthFront" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#cab49a" />
                  <stop offset="100%" stopColor="#af977b" />
                </linearGradient>
                <linearGradient id="russetLeafA" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#a24c25" />
                  <stop offset="100%" stopColor="#652712" />
                </linearGradient>
                <linearGradient id="russetLeafB" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#b05a2d" />
                  <stop offset="100%" stopColor="#722f15" />
                </linearGradient>
              </defs>

              {/* Back Dried Leaves flanking bottle with veins */}
              <g>
                <path
                  d="M158,74 C132,42 102,16 74,14 C82,48 106,74 150,82 Z"
                  fill="url(#russetLeafA)"
                  stroke="#4d1c0c"
                  strokeWidth="0.9"
                />
                <path
                  d="M78,18 L150,78 M98,35 L118,28 M114,49 L135,43 M105,53 L95,64"
                  stroke="#4d1c0c"
                  strokeWidth="0.7"
                  opacity="0.55"
                  fill="none"
                />
              </g>
              <g>
                <path
                  d="M326,72 C352,40 382,14 412,10 C404,44 378,70 332,80 Z"
                  fill="url(#russetLeafA)"
                  stroke="#4d1c0c"
                  strokeWidth="0.9"
                />
                <path
                  d="M408,14 L330,76 M386,32 L364,26 M368,48 L345,42 M382,52 L394,63"
                  stroke="#4d1c0c"
                  strokeWidth="0.7"
                  opacity="0.55"
                  fill="none"
                />
              </g>

              {/* Travertine Plinth Block */}
              <path
                d="M28,84 L462,84 L478,108 L12,108 Z"
                fill="url(#plinthTop)"
              />
              <rect
                x="12"
                y="108"
                width="466"
                height="54"
                rx="3"
                fill="url(#plinthFront)"
              />
              <ellipse cx="102" cy="122" rx="16" ry="2.2" fill="#8f7860" opacity="0.38" />
              <ellipse cx="275" cy="130" rx="24" ry="2.5" fill="#8f7860" opacity="0.32" />
              <ellipse cx="385" cy="118" rx="14" ry="2" fill="#8f7860" opacity="0.36" />
              <ellipse cx="185" cy="144" rx="20" ry="2.4" fill="#8f7860" opacity="0.28" />

              {/* Left foreground russet leaf */}
              <g>
                <path
                  d="M114,88 C74,72 30,82 8,108 C42,118 84,116 120,96 Z"
                  fill="url(#russetLeafB)"
                  stroke="#4d1c0c"
                  strokeWidth="0.9"
                />
                <path
                  d="M12,106 L114,92 M42,102 L58,86 M72,98 L88,83"
                  stroke="#4d1c0c"
                  strokeWidth="0.7"
                  opacity="0.55"
                  fill="none"
                />
              </g>

              {/* Dried Plum */}
              <circle cx="148" cy="84" r="15" fill="#4f2d2c" />
              <circle cx="143" cy="79" r="6" fill="#704643" opacity="0.55" />

              {/* Scattered Cloves */}
              <rect x="172" y="94" width="15" height="3" rx="1.5" transform="rotate(14 172 94)" fill="#4a2417" />
              <rect x="348" y="94" width="15" height="3" rx="1.5" transform="rotate(-12 348 94)" fill="#4a2417" />
              <rect x="378" y="97" width="14" height="2.8" rx="1.4" transform="rotate(20 378 97)" fill="#3b1b11" />

              {/* White Gardenia Blossom */}
              <g transform="translate(308, 88)">
                <ellipse cx="0" cy="-13" rx="12" ry="16" fill="#faf5ee" />
                <ellipse cx="15" cy="-2" rx="15" ry="11" fill="#f3ebe0" />
                <ellipse cx="-15" cy="-2" rx="15" ry="11" fill="#f5ede3" />
                <ellipse cx="10" cy="12" rx="13" ry="12" fill="#efe4d6" />
                <ellipse cx="-10" cy="12" rx="13" ry="12" fill="#f7f1e8" />
                <circle cx="0" cy="0" r="5" fill="#e5c16c" />
              </g>

              {/* Right tall upright russet leaf */}
              <g>
                <path
                  d="M382,92 C416,52 442,12 450,-28 C462,16 452,64 400,98 Z"
                  fill="url(#russetLeafB)"
                  stroke="#4d1c0c"
                  strokeWidth="0.9"
                />
                <path
                  d="M448,-22 L390,94 M432,12 L416,22 M424,38 L444,32 M412,62 L434,58"
                  stroke="#4d1c0c"
                  strokeWidth="0.7"
                  opacity="0.55"
                  fill="none"
                />
              </g>
            </svg>
          </div>
        </div>

        {/* Right Side-Lane Campaign Polaroids (Matches Screenshot 6) */}
        <div
          className="lg:col-span-3 hidden lg:flex flex-col items-end justify-start gap-5 pr-2 pt-2"
          style={{ zIndex: 10 }}
        >
          {/* Peeking top card */}
          <div
            className="w-36 bg-[#faf5ef] p-1.5 pb-2.5 shadow-md border border-[#2b1416]/10 -mt-12 mr-4"
            style={{ transform: "rotate(-34deg)" }}
          >
            <div className="aspect-[4/3.6] overflow-hidden bg-[#2b1416]/10">
              <img
                src={topPeekCard.image}
                alt={topPeekCard.title[locale]}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-1.5 flex items-baseline justify-between">
              <span className="font-display-serif italic text-[10px] text-[#2b1416]">
                {topPeekCard.title[locale]}
              </span>
              <span className="text-[7px] tracking-[0.18em] text-[#6e1a1e] uppercase">
                {topPeekCard.category}
              </span>
            </div>
          </div>

          {/* Gilded hour card */}
          <div
            className="w-44 bg-[#faf5ef] p-2 pb-3 shadow-lg border border-[#2b1416]/10 mr-8"
            style={{ transform: "rotate(14deg)" }}
          >
            <div className="aspect-[4/4.2] overflow-hidden bg-[#2b1416]/10">
              <img
                src={upperCard.image}
                alt={upperCard.title[locale]}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <div>
                <div className="text-[8px] tracking-[0.2em] text-[#2b1416]/55">
                  N° {upperCard.number}
                </div>
                <div className="font-display-serif italic text-xs text-[#2b1416]">
                  {upperCard.title[locale]}
                </div>
              </div>
              <span className="text-[7px] tracking-[0.2em] text-[#6e1a1e] uppercase">
                {upperCard.category}
              </span>
            </div>
          </div>

          {/* Velvet dark card */}
          <div
            className="w-40 bg-[#faf5ef] p-2 pb-3 shadow-lg border border-[#2b1416]/10 mr-20 -mt-2"
            style={{ transform: "rotate(-3deg)" }}
          >
            <div className="aspect-[4/4.3] overflow-hidden bg-[#2b1416]/10">
              <img
                src={midCard.image}
                alt={midCard.title[locale]}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <div>
                <div className="text-[8px] tracking-[0.2em] text-[#2b1416]/55">
                  N° {midCard.number}
                </div>
                <div className="font-display-serif italic text-xs text-[#2b1416]">
                  {midCard.title[locale]}
                </div>
              </div>
              <span className="text-[7px] tracking-[0.2em] text-[#6e1a1e] uppercase">
                {midCard.category}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Meta Row */}
      <div className="relative z-20 flex items-center justify-between text-[10px] tracking-[0.24em] font-semibold text-[#2b1416]/75 uppercase max-w-[1440px] w-full mx-auto pt-4">
        <span>N° {fragrance.number} / 10</span>
        <span>
          {t.extraitLabel} — {fragrance.concentration}
        </span>
      </div>
    </section>
  );
};
