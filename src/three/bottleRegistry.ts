"use client";

export interface BottleSlotPose {
  rotX: number;
  rotY: number;
  rotZ: number;
  scaleMult?: number;
  yOffset?: number;
}

export interface BottleSlotRegistration {
  id: string;
  priority: number;
  element: HTMLElement;
  visible: boolean;
  progress: number;
  getPose: (progress: number, time: number) => BottleSlotPose;
}

class BottleRegistry {
  private slots = new Map<string, BottleSlotRegistration>();
  private observer: IntersectionObserver | null = null;

  private ensureObserver() {
    if (typeof window === "undefined" || this.observer) return;
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.bottleSlotId;
          if (!id) continue;
          const slot = this.slots.get(id);
          if (slot) {
            slot.visible = entry.isIntersecting;
          }
        }
      },
      { rootMargin: "160px 0px 160px 0px", threshold: 0.01 }
    );
  }

  register(
    id: string,
    element: HTMLElement,
    priority: number,
    getPose: (progress: number, time: number) => BottleSlotPose
  ) {
    this.ensureObserver();
    element.dataset.bottleSlotId = id;
    const reg: BottleSlotRegistration = {
      id,
      priority,
      element,
      visible: true,
      progress: 0,
      getPose,
    };
    this.slots.set(id, reg);
    this.observer?.observe(element);

    return () => {
      this.observer?.unobserve(element);
      this.slots.delete(id);
    };
  }

  setProgress(id: string, progress: number) {
    const slot = this.slots.get(id);
    if (slot) slot.progress = progress;
  }

  /**
   * Returns the highest-priority visible placeholder whose center is closest
   * to the viewport vertical center, skipping off-screen elements.
   */
  getActiveSlot(): BottleSlotRegistration | null {
    if (typeof window === "undefined") return null;
    const vh = window.innerHeight || 900;
    const viewCenterY = vh * 0.5;

    let best: BottleSlotRegistration | null = null;
    let bestScore = Infinity;

    for (const slot of this.slots.values()) {
      if (!slot.visible) continue;
      const rect = slot.element.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120 || rect.height === 0) {
        continue;
      }
      const centerY = rect.top + rect.height * 0.5;
      const dist = Math.abs(centerY - viewCenterY) - slot.priority * 28;
      if (dist < bestScore) {
        bestScore = dist;
        best = slot;
      }
    }

    return best;
  }
}

export const bottleRegistry = new BottleRegistry();
