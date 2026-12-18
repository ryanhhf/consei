"use client";

import React from "react";
import type { Fragrance } from "@/data/fragrances";

interface BottleThumbProps {
  fragrance: Fragrance;
  className?: string;
}

/**
 * Clean architectural 2D vector flacon preview matching each fragrance's
 * silhouette, cap style, liquid hue, and paper label for the tilted arc cards.
 */
export const BottleThumb: React.FC<BottleThumbProps> = ({
  fragrance,
  className = "",
}) => {
  const dims = (() => {
    switch (fragrance.silhouette) {
      case "pillow":
        return { x: 46, y: 74, w: 88, h: 90, rx: 28 };
      case "square":
        return { x: 48, y: 68, w: 84, h: 96, rx: 10 };
      case "wide":
        return { x: 38, y: 74, w: 104, h: 90, rx: 12 };
      case "tall":
        return { x: 60, y: 58, w: 60, h: 106, rx: 6 };
      case "cylinder":
        return { x: 52, y: 64, w: 76, h: 100, rx: 16 };
    }
  })();

  const renderCap = () => {
    const neckY = dims.y - 14;
    switch (fragrance.capStyle) {
      case "walnut-sphere":
        return (
          <circle
            cx="90"
            cy={neckY - 22}
            r="23"
            fill="url(#walnutGrad)"
          />
        );
      case "ivory-cube":
        return (
          <rect
            x="70"
            y={neckY - 34}
            width="40"
            height="34"
            rx="4"
            fill="#efe7da"
            stroke="rgba(43,20,22,0.12)"
          />
        );
      case "travertine-block":
        return (
          <rect
            x="61"
            y={neckY - 36}
            width="58"
            height="36"
            rx="3"
            fill="url(#travGrad)"
            stroke="rgba(43,20,22,0.12)"
          />
        );
      case "obsidian-prism":
        return (
          <rect
            x="75"
            y={neckY - 40}
            width="30"
            height="40"
            rx="3"
            fill="#1a1213"
          />
        );
      case "ebony-cylinder":
        return (
          <rect
            x="69"
            y={neckY - 36}
            width="42"
            height="36"
            rx="5"
            fill="#211819"
          />
        );
    }
  };

  return (
    <svg viewBox="0 0 180 190" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="walnutGrad" cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#94684a" />
          <stop offset="65%" stopColor="#6b462e" />
          <stop offset="100%" stopColor="#462b1b" />
        </radialGradient>
        <linearGradient id="travGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e8dccb" />
          <stop offset="50%" stopColor="#d8c8b1" />
          <stop offset="100%" stopColor="#c7b59c" />
        </linearGradient>
        <linearGradient id={`liq-${fragrance.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={fragrance.liquidColor} stopOpacity="0.92" />
          <stop offset="100%" stopColor={fragrance.liquidColor} stopOpacity="0.72" />
        </linearGradient>
      </defs>

      {/* Soft contact shadow */}
      <ellipse cx="90" cy="172" rx="44" ry="7" fill="rgba(43,20,22,0.12)" />

      {/* Gold Collar */}
      <rect
        x="79"
        y={dims.y - 14}
        width="22"
        height="14"
        rx="2"
        fill="#cfa752"
      />

      {/* Cap */}
      {renderCap()}

      {/* Outer Glass Wall */}
      <rect
        x={dims.x}
        y={dims.y}
        width={dims.w}
        height={dims.h}
        rx={dims.rx}
        fill="rgba(255,250,244,0.65)"
        stroke="rgba(43,20,22,0.16)"
        strokeWidth="1.4"
      />

      {/* Inner Liquid */}
      <rect
        x={dims.x + 7}
        y={dims.y + 10}
        width={dims.w - 14}
        height={dims.h - 18}
        rx={Math.max(4, dims.rx - 5)}
        fill={`url(#liq-${fragrance.id})`}
      />

      {/* Glass Specular Highlight */}
      <rect
        x={dims.x + 5}
        y={dims.y + 8}
        width="7"
        height={dims.h - 18}
        rx="3.5"
        fill="rgba(255,255,255,0.45)"
      />

      {/* Front Label */}
      <rect
        x={90 - dims.w * 0.28}
        y={dims.y + dims.h * 0.28}
        width={dims.w * 0.56}
        height={dims.h * 0.44}
        rx="2"
        fill={fragrance.labelBg}
        stroke="#c9a04e"
        strokeWidth="1"
      />
      <text
        x="90"
        y={dims.y + dims.h * 0.44}
        textAnchor="middle"
        fontSize="5.5"
        letterSpacing="1.6"
        fill={fragrance.labelText}
        opacity="0.75"
      >
        CONSEI
      </text>
      <text
        x="90"
        y={dims.y + dims.h * 0.59}
        textAnchor="middle"
        fontSize="8.5"
        fontStyle="italic"
        fontFamily="Georgia, serif"
        fill={fragrance.labelText}
      >
        {fragrance.titleLine2}
      </text>
    </svg>
  );
};
