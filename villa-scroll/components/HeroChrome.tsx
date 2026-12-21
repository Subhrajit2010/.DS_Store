"use client";

import { useEffect, useRef, useState } from "react";
import { INTERIOR_CHAPTERS, type InteriorChapter } from "./InteriorOverlays";
import AmbientSoundToggle from "./AmbientSoundToggle";

export interface HeroChromeProps {
  isScrolled?: boolean;
  activeChapterId?: string | null;
  onNavigate?: (chapter: InteriorChapter) => void;
  onEnquire?: () => void;
}

export function HeroChrome({
  isScrolled = false,
  activeChapterId,
  onNavigate,
  onEnquire,
}: HeroChromeProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const handleSelect = (chapter: InteriorChapter) => {
    setMenuOpen(false);
    onNavigate?.(chapter);
  };

  // Close the Spaces dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header
      className={`pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] transition-all duration-500 ease-out sm:px-10 ${
        isScrolled || menuOpen
          ? "border-b border-white/10 bg-black/35 backdrop-blur-xl"
          : "bg-gradient-to-b from-black/40 via-black/10 to-transparent sm:pb-5 sm:pt-7"
      }`}
    >
      <button
        type="button"
        onClick={() => handleSelect(INTERIOR_CHAPTERS[0])}
        className="pointer-events-auto group flex items-center gap-2.5 text-white/95 transition-opacity hover:opacity-100 sm:gap-3"
        aria-label="DreamHOMES — return to entrance"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          className="text-white/90 transition-transform duration-500 group-hover:scale-105 sm:h-6 sm:w-6"
          aria-hidden="true"
        >
          <rect
            x="2.5"
            y="2.5"
            width="19"
            height="19"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M2.5 14.5H15.5V21.5"
            stroke="currentColor"
            strokeWidth="1"
          />
          <circle cx="17.5" cy="7.5" r="1.5" fill="currentColor" />
        </svg>
        <span className="text-[11px] font-medium tracking-[0.2em] text-white sm:text-[12px] sm:tracking-[0.22em]">
          DreamHOMES
        </span>
      </button>

      {/* Right Controls: Ambient Sound + Spaces Dropdown + Enquire */}
      <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
        <AmbientSoundToggle />
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[10px] uppercase tracking-[0.22em] backdrop-blur-md transition-all duration-300 sm:px-4 ${
              menuOpen
                ? "border-amber-100/45 bg-white/12 text-white"
                : "border-white/20 bg-black/25 text-white/85 hover:border-white/35 hover:text-white"
            }`}
          >
            <span>Spaces</span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className={`transition-transform duration-300 ${
                menuOpen ? "rotate-180 text-amber-100" : "text-white/60"
              }`}
            >
              <path
                d="M6 9L12 15L18 9"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Floating Glass Dropdown containing all 7 villa places */}
          <div
            role="menu"
            aria-label="Villa spaces"
            className={`absolute right-0 top-[calc(100%+0.65rem)] z-40 w-60 origin-top-right overflow-hidden rounded-2xl border border-white/15 bg-[#0e0e0e]/95 p-1.5 shadow-[0_24px_64px_rgba(0,0,0,0.75)] backdrop-blur-xl transition-all duration-300 ${
              menuOpen
                ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                : "pointer-events-none -translate-y-2 scale-95 opacity-0"
            }`}
          >
            {INTERIOR_CHAPTERS.map((chapter) => {
              const isActive = chapter.id === activeChapterId;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  role="menuitem"
                  onClick={() => handleSelect(chapter)}
                  className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-colors duration-200 ${
                    isActive
                      ? "bg-amber-100/12 text-amber-100"
                      : "hover:bg-white/[0.07]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-[9px] tracking-[0.2em] text-amber-100/75">
                      {chapter.index}
                    </span>
                    <span
                      className={`text-xs font-light tracking-wide transition-colors ${
                        isActive
                          ? "text-amber-100"
                          : "text-white/90 group-hover:text-white"
                      }`}
                    >
                      {chapter.title}
                    </span>
                  </span>
                  {isActive ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-100 shadow-[0_0_8px_rgba(253,230,138,0.85)]" />
                  ) : (
                    <span className="text-[10px] text-amber-100/75 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      →
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {onEnquire && (
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onEnquire();
            }}
            className="rounded-full border border-amber-100/35 bg-amber-100/12 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-amber-100 backdrop-blur-md transition-all duration-300 hover:bg-amber-100 hover:text-black"
          >
            Enquire
          </button>
        )}
      </div>
    </header>
  );
}

export default HeroChrome;
