"use client";

import React, { useState } from "react";
import { ShoppingBag, X, Plus, Minus, ArrowRight } from "lucide-react";
import { FRAGRANCES } from "@/data/fragrances";
import { COPY } from "@/data/i18n";
import { useEcorceStore } from "@/store/useEcorceStore";

export const Header: React.FC = () => {
  const locale = useEcorceStore((s) => s.locale);
  const setLocale = useEcorceStore((s) => s.setLocale);
  const view = useEcorceStore((s) => s.view);
  const goHome = useEcorceStore((s) => s.goHome);
  const openProduct = useEcorceStore((s) => s.openProduct);
  const selectedIndex = useEcorceStore((s) => s.selectedIndex);
  const menuOpen = useEcorceStore((s) => s.menuOpen);
  const setMenuOpen = useEcorceStore((s) => s.setMenuOpen);
  const bagOpen = useEcorceStore((s) => s.bagOpen);
  const setBagOpen = useEcorceStore((s) => s.setBagOpen);
  const cart = useEcorceStore((s) => s.cart);
  const updateQty = useEcorceStore((s) => s.updateQty);
  const clearCart = useEcorceStore((s) => s.clearCart);

  const [checkedOut, setCheckedOut] = useState(false);
  const t = COPY[locale];
  const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const totalEur = cart.reduce((acc, item) => {
    const frag = FRAGRANCES.find((f) => f.id === item.fragranceId);
    if (!frag) return acc;
    const price = item.size === "100ml" ? frag.price100ml : frag.price50ml;
    return acc + price * item.quantity;
  }, 0);

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 flex items-center justify-between px-5 sm:px-8 py-4 sm:py-5 pointer-events-none"
        style={{ zIndex: 45 }}
      >
        {/* Left: subtle dot + EN/FR toggle */}
        <div className="flex items-center gap-3 pointer-events-auto">
          <span
            className="w-1.5 h-1.5 rounded-full hidden sm:inline-block"
            style={{ backgroundColor: "#2b1416" }}
          />
          <div className="flex items-center rounded-full border border-[#2b1416]/25 bg-[#e2d1bf]/88 backdrop-blur-sm p-0.5 text-[10px] tracking-[0.14em] font-semibold">
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                locale === "en"
                  ? "bg-[#6e1a1e] text-[#eee4da]"
                  : "text-[#2b1416]/75 hover:text-[#2b1416]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("fr")}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                locale === "fr"
                  ? "bg-[#6e1a1e] text-[#eee4da]"
                  : "text-[#2b1416]/75 hover:text-[#2b1416]"
              }`}
            >
              FR
            </button>
          </div>
        </div>

        {/* Center: CONSEI Parfums wordmark */}
        <button
          type="button"
          onClick={() => {
            if (view === "product") goHome();
          }}
          className="pointer-events-auto flex flex-col items-center group cursor-pointer"
          aria-label="CONSEI Home"
        >
          <svg
            width="18"
            height="20"
            viewBox="0 0 24 28"
            fill="none"
            className="mb-1 text-[#6e1a1e] transition-transform duration-300 group-hover:scale-110"
          >
            <circle cx="12" cy="5.5" r="3" stroke="currentColor" strokeWidth="1.6" />
            <rect x="9.5" y="9" width="5" height="2.5" fill="currentColor" />
            <rect
              x="5"
              y="12"
              width="14"
              height="13"
              rx="4"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <rect x="8.5" y="16" width="7" height="5" rx="0.5" fill="currentColor" fillOpacity="0.22" />
          </svg>
          <span className="text-[12px] sm:text-[13px] tracking-[0.34em] font-semibold text-[#2b1416] leading-none">
            CONSEI
          </span>
          <span className="font-display-serif italic text-[11px] text-[#6e1a1e] mt-0.5 leading-none">
            {t.brandSub}
          </span>
        </button>

        {/* Right: MENU + Bag */}
        <div className="flex items-center gap-2.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="px-4 py-1.5 rounded-full border border-[#2b1416]/25 bg-[#e2d1bf]/88 backdrop-blur-sm text-[10px] tracking-[0.22em] font-semibold text-[#2b1416] hover:border-[#6e1a1e] hover:text-[#6e1a1e] transition-colors cursor-pointer"
          >
            {menuOpen ? t.close : t.menu}
          </button>

          <button
            type="button"
            onClick={() => {
              setCheckedOut(false);
              setBagOpen(!bagOpen);
            }}
            className="relative w-9 h-9 rounded-full bg-[#6e1a1e] text-[#eee4da] flex items-center justify-center hover:bg-[#b3261e] transition-colors cursor-pointer shadow-sm"
            aria-label="Shopping bag"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#2b1416] text-[#eee4da] text-[9px] font-semibold flex items-center justify-center">
              {totalCount}
            </span>
          </button>
        </div>
      </header>

      {/* MENU OVERLAY DRAWER */}
      {menuOpen && (
        <div
          className="fixed inset-0 bg-[#2b1416]/95 text-[#eee4da] flex flex-col justify-between p-6 sm:p-12 overflow-y-auto"
          style={{ zIndex: 55 }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] tracking-[0.28em] text-[#c9a04e] uppercase">
              CONSEI — {t.collectionTag}
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="w-10 h-10 rounded-full border border-[#eee4da]/25 flex items-center justify-center hover:bg-[#eee4da] hover:text-[#2b1416] transition-colors cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-4 my-10 max-w-5xl">
            {FRAGRANCES.map((frag, idx) => {
              const active = idx === selectedIndex && view === "product";
              return (
                <button
                  key={frag.id}
                  type="button"
                  onClick={() => openProduct(idx)}
                  className="group flex items-baseline justify-between border-b border-[#eee4da]/15 py-3 text-left cursor-pointer hover:border-[#c9a04e] transition-colors"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="text-[11px] tracking-[0.2em] text-[#c9a04e]">
                      N° {frag.number}
                    </span>
                    <span
                      className={`font-display-serif italic text-2xl sm:text-3xl transition-colors ${
                        active
                          ? "text-[#b3261e]"
                          : "text-[#eee4da] group-hover:text-[#c9a04e]"
                      }`}
                    >
                      {frag.name}
                    </span>
                  </div>
                  <span className="text-[10px] tracking-[0.2em] text-[#eee4da]/55 uppercase flex items-center gap-2">
                    {frag.family[locale]}
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#eee4da]/15 pt-6 text-[11px] tracking-[0.2em] text-[#eee4da]/60 uppercase">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                goHome();
              }}
              className="text-[#eee4da] hover:text-[#c9a04e] transition-colors cursor-pointer"
            >
              ← {t.backToCarousel}
            </button>
            <span>GRASSE — FRANCE · ATELIER@CONSEI-PARFUMS.COM</span>
          </div>
        </div>
      )}

      {/* DUMMY BAG DRAWER */}
      {bagOpen && (
        <div
          className="fixed inset-0 bg-[#2b1416]/45 backdrop-blur-xs flex justify-end"
          style={{ zIndex: 55 }}
          onClick={() => setBagOpen(false)}
        >
          <aside
            className="w-full max-w-md bg-[#e2d1bf] text-[#2b1416] h-full p-7 sm:p-9 flex flex-col justify-between shadow-2xl border-l border-[#2b1416]/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#2b1416]/15 pb-4">
                <h2 className="text-[11px] tracking-[0.26em] font-semibold uppercase">
                  {t.bagTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setBagOpen(false)}
                  className="p-1.5 rounded-full hover:bg-[#2b1416]/10 cursor-pointer"
                  aria-label="Close bag"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="mt-3 text-[11px] tracking-[0.06em] text-[#6e1a1e]/80 italic font-display-serif">
                {t.bagDummyNote}
              </p>

              {cart.length === 0 ? (
                <div className="py-20 text-center text-sm text-[#2b1416]/60 font-display-serif italic">
                  {t.bagEmpty}
                </div>
              ) : (
                <div className="mt-6 space-y-4 max-h-[55vh] overflow-y-auto pr-1">
                  {cart.map((item) => {
                    const frag = FRAGRANCES.find(
                      (f) => f.id === item.fragranceId
                    );
                    if (!frag) return null;
                    const price =
                      item.size === "100ml" ? frag.price100ml : frag.price50ml;
                    return (
                      <div
                        key={`${item.fragranceId}-${item.size}`}
                        className="flex items-center justify-between border-b border-[#2b1416]/12 pb-4"
                      >
                        <div>
                          <div className="text-[10px] tracking-[0.2em] text-[#6e1a1e]">
                            N° {frag.number} · {item.size}
                          </div>
                          <div className="font-display-serif italic text-xl">
                            {frag.name}
                          </div>
                          <div className="text-xs text-[#2b1416]/70">
                            € {price}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(item.fragranceId, item.size, -1)
                            }
                            className="w-7 h-7 rounded-full border border-[#2b1416]/25 flex items-center justify-center hover:bg-[#2b1416] hover:text-[#eee4da] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(item.fragranceId, item.size, 1)
                            }
                            className="w-7 h-7 rounded-full border border-[#2b1416]/25 flex items-center justify-center hover:bg-[#2b1416] hover:text-[#eee4da] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-[#2b1416]/15 pt-5 space-y-4">
                <div className="flex items-center justify-between text-xs tracking-[0.2em] font-semibold">
                  <span>{t.bagTotal}</span>
                  <span className="text-base font-display-serif">
                    € {totalEur}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCheckedOut(true);
                    clearCart();
                  }}
                  className="w-full py-3.5 rounded-full bg-[#6e1a1e] text-[#eee4da] text-[11px] tracking-[0.24em] font-semibold hover:bg-[#b3261e] transition-colors cursor-pointer"
                >
                  {checkedOut ? t.bagCheckoutDone : t.bagCheckout}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
};
