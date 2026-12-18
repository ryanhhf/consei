"use client";

import { create } from "zustand";
import { FRAGRANCES, type CampaignCategory, type Fragrance } from "@/data/fragrances";
import type { Locale } from "@/data/i18n";

export type AppView = "home" | "product";

export interface CartItem {
  fragranceId: string;
  size: "50ml" | "100ml";
  quantity: number;
}

interface EcorceState {
  locale: Locale;
  setLocale: (locale: Locale) => void;

  introDone: boolean;
  setIntroDone: (done: boolean) => void;

  view: AppView;
  isTransitioning: boolean;
  selectedIndex: number; // default 7 -> Cuir Brûlé (N° 08)
  carouselOffset: number;
  setCarouselOffset: (offset: number) => void;
  setSelectedIndex: (idx: number) => void;

  openProduct: (idx?: number) => void;
  goHome: () => void;
  setIsTransitioning: (val: boolean) => void;

  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;

  campaignFilter: CampaignCategory;
  setCampaignFilter: (cat: CampaignCategory) => void;

  cart: CartItem[];
  addToCart: (fragranceId: string, size: "50ml" | "100ml") => void;
  updateQty: (fragranceId: string, size: "50ml" | "100ml", delta: number) => void;
  clearCart: () => void;

  cursorLabel: string | null;
  setCursorLabel: (label: string | null) => void;

  scrollVelocity: number;
  setScrollVelocity: (v: number) => void;
}

export const useEcorceStore = create<EcorceState>((set, get) => ({
  locale: "en",
  setLocale: (locale) => set({ locale }),

  introDone: false,
  setIntroDone: (introDone) => set({ introDone }),

  view: "home",
  isTransitioning: false,
  selectedIndex: 0, // start with N° 01 Oud Fumé
  carouselOffset: 0,
  setCarouselOffset: (carouselOffset) => {
    const count = FRAGRANCES.length;
    const wrapped = ((Math.round(carouselOffset) % count) + count) % count;
    set({ carouselOffset, selectedIndex: wrapped });
  },
  setSelectedIndex: (selectedIndex) => set({ selectedIndex }),

  openProduct: (idx) => {
    const target = idx !== undefined ? idx : get().selectedIndex;
    set({
      selectedIndex: target,
      carouselOffset: target,
      isTransitioning: true,
      view: "product",
      menuOpen: false,
    });
  },
  goHome: () => {
    set({
      isTransitioning: true,
      view: "home",
      menuOpen: false,
    });
  },
  setIsTransitioning: (isTransitioning) => set({ isTransitioning }),

  menuOpen: false,
  setMenuOpen: (menuOpen) => set({ menuOpen, bagOpen: false }),
  bagOpen: false,
  setBagOpen: (bagOpen) => set({ bagOpen, menuOpen: false }),

  campaignFilter: "ALL",
  setCampaignFilter: (campaignFilter) => set({ campaignFilter }),

  cart: [],
  addToCart: (fragranceId, size) =>
    set((state) => {
      const existing = state.cart.find(
        (i) => i.fragranceId === fragranceId && i.size === size
      );
      if (existing) {
        return {
          cart: state.cart.map((i) =>
            i.fragranceId === fragranceId && i.size === size
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        };
      }
      return {
        cart: [...state.cart, { fragranceId, size, quantity: 1 }],
      };
    }),
  updateQty: (fragranceId, size, delta) =>
    set((state) => ({
      cart: state.cart
        .map((i) =>
          i.fragranceId === fragranceId && i.size === size
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0),
    })),
  clearCart: () => set({ cart: [] }),

  cursorLabel: null,
  setCursorLabel: (cursorLabel) => set({ cursorLabel }),

  scrollVelocity: 0,
  setScrollVelocity: (scrollVelocity) => set({ scrollVelocity }),
}));

export function getActiveFragrance(index: number): Fragrance {
  const len = FRAGRANCES.length;
  const safe = ((index % len) + len) % len;
  return FRAGRANCES[safe];
}
