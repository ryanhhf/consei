"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { FRAGRANCES } from "@/data/fragrances";
import { sharedClock } from "@/lib/clock";
import { useEcorceStore } from "@/store/useEcorceStore";
import { EcorceStage } from "@/three/EcorceStage";
import { Header } from "@/components/Header";
import { Preloader } from "@/components/Preloader";
import { HomeCarousel } from "@/components/HomeCarousel";
import { ProductHero } from "@/components/ProductHero";
import { StorySection } from "@/components/StorySection";
import { OtherExtraits } from "@/components/OtherExtraits";
import { WordTunnel } from "@/components/WordTunnel";
import { CompositionSection } from "@/components/CompositionSection";
import { WornAndWanted } from "@/components/WornAndWanted";
import { ContactFooter } from "@/components/ContactFooter";

export default function EcorcePage() {
  const introDone = useEcorceStore((s) => s.introDone);
  const view = useEcorceStore((s) => s.view);
  const selectedIndex = useEcorceStore((s) => s.selectedIndex);

  const [introSpraying, setIntroSpraying] = useState(false);
  const introProgressRef = useRef(0);
  const pointerNdc = useRef({ x: 0, y: 0 });
  const carouselTargetRef = useRef(0); // start at N° 01 Oud Fumé

  const handleProgressChange = useCallback((p: number) => {
    introProgressRef.current = p;
  }, []);

  useEffect(() => {
    sharedClock.init();
    return () => {
      sharedClock.destroy();
    };
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointerNdc.current.x = (e.clientX / w) * 2 - 1;
      pointerNdc.current.y = -((e.clientY / h) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    if (view === "product") {
      sharedClock.scrollTo(0, true);
      const raf = requestAnimationFrame(() => sharedClock.resize());
      const timer = setTimeout(() => sharedClock.resize(), 150);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(timer);
      };
    } else {
      carouselTargetRef.current = selectedIndex;
      sharedClock.scrollTo(0, true);
    }
  }, [view, selectedIndex]);

  const activeFragrance = FRAGRANCES[selectedIndex] ?? FRAGRANCES[0];

  return (
    <main className="relative min-h-screen w-full">
      {/* Persistent 3D WebGL Canvas (always above DOM text & photos) */}
      <EcorceStage
        introSpraying={introSpraying}
        introProgressRef={introProgressRef}
        pointerNdc={pointerNdc}
        carouselTargetRef={carouselTargetRef}
      />

      {introDone && <Header />}

      {!introDone && (
        <Preloader
          onSprayChange={setIntroSpraying}
          onProgressChange={handleProgressChange}
        />
      )}

      {view === "home" ? (
        <HomeCarousel carouselTargetRef={carouselTargetRef} />
      ) : (
        <div className="relative w-full">
          <ProductHero fragrance={activeFragrance} />
          <StorySection fragrance={activeFragrance} />
          <OtherExtraits activeFragrance={activeFragrance} />
          <WordTunnel fragrance={activeFragrance} />
          <CompositionSection fragrance={activeFragrance} />
          <WornAndWanted />
          <ContactFooter />
        </div>
      )}
    </main>
  );
}
