"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

type RenderAdvanceFn = (time: number) => void;

class SharedClock {
  private lenis: Lenis | null = null;
  private tickerFn: ((time: number) => void) | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private renderCallbacks = new Set<RenderAdvanceFn>();
  private onVelocityCallbacks = new Set<(v: number) => void>();

  init() {
    if (typeof window === "undefined" || this.lenis) return;

    this.lenis = new Lenis({
      lerp: 0.068,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.35,
    });

    this.lenis.on("scroll", () => {
      ScrollTrigger.update();
      const v = this.lenis?.velocity ?? 0;
      this.onVelocityCallbacks.forEach((cb) => cb(v));
    });

    this.tickerFn = (timeSec: number) => {
      const timeMs = timeSec * 1000;
      this.lenis?.raf(timeMs);
      this.renderCallbacks.forEach((cb) => cb(timeSec));
    };

    gsap.ticker.add(this.tickerFn);
    gsap.ticker.lagSmoothing(0);

    this.resizeObserver = new ResizeObserver(() => {
      this.lenis?.resize();
      ScrollTrigger.refresh();
    });
    this.resizeObserver.observe(document.body);
  }

  resize() {
    this.lenis?.resize();
    ScrollTrigger.refresh();
  }

  getLenis() {
    return this.lenis;
  }

  scrollTo(target: number | string | HTMLElement, immediate = false) {
    if (this.lenis) {
      this.lenis.resize();
      this.lenis.scrollTo(target, { immediate });
    } else if (typeof window !== "undefined") {
      window.scrollTo({
        top: typeof target === "number" ? target : 0,
        behavior: immediate ? "auto" : "smooth",
      });
    }
  }

  subscribeRender(cb: RenderAdvanceFn) {
    this.renderCallbacks.add(cb);
    return () => {
      this.renderCallbacks.delete(cb);
    };
  }

  subscribeVelocity(cb: (v: number) => void) {
    this.onVelocityCallbacks.add(cb);
    return () => {
      this.onVelocityCallbacks.delete(cb);
    };
  }

  destroy() {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.tickerFn) {
      gsap.ticker.remove(this.tickerFn);
      this.tickerFn = null;
    }
    this.lenis?.destroy();
    this.lenis = null;
  }
}

export const sharedClock = new SharedClock();
