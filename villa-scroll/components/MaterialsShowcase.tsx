"use client";

import { INTERIOR_CHAPTERS, type InteriorChapter } from "./InteriorOverlays";

export interface MaterialsShowcaseProps {
  onSelectRoom?: (chapter: InteriorChapter) => void;
}

interface MaterialTile {
  id: string;
  index: string;
  name: string;
  type: "Stone" | "Marble" | "Timber";
  finish: string;
  location: string;
  roomId: string;
  image: string;
}

const MATERIAL_TILES: MaterialTile[] = [
  {
    id: "anthracite-slate",
    index: "01",
    name: "Anthracite Flamed Slate",
    type: "Stone",
    finish: "Flamed matte · Outdoor slip-resistant",
    location: "Entrance Pathway & Steps",
    roomId: "entrance",
    image: "/materials/anthracite-slate.jpg",
  },
  {
    id: "crema-marfil-marble",
    index: "02",
    name: "Crema Marfil Marble",
    type: "Marble",
    finish: "High-gloss polished · Large format",
    location: "Grand Living Room & Atrium",
    roomId: "living-room",
    image: "/materials/crema-marfil-marble.jpg",
  },
  {
    id: "oak-herringbone",
    index: "03",
    name: "European Oak Plank",
    type: "Timber",
    finish: "Brushed satin · Engineered hardwood",
    location: "Lounge & Fireplace Room",
    roomId: "living-room",
    image: "/materials/oak-herringbone.jpg",
  },
  {
    id: "pietra-grey-slab",
    index: "04",
    name: "Pietra Grey Monolith Slab",
    type: "Marble",
    finish: "Honed satin · White calcite veining",
    location: "Kitchen Island & Countertops",
    roomId: "kitchen",
    image: "/materials/pietra-grey-slab.jpg",
  },
  {
    id: "honed-travertine",
    index: "05",
    name: "Smoked Ash Wide Plank",
    type: "Timber",
    finish: "Velvet matte · Seamless tongue & groove",
    location: "Kitchen & Transition Suite",
    roomId: "kitchen",
    image: "/materials/honed-travertine.jpg",
  },
  {
    id: "honey-oak-plank",
    index: "06",
    name: "Honey Oak Wide Plank",
    type: "Timber",
    finish: "Natural oil matte · Wide board",
    location: "Dining Gallery & Bedroom Suite",
    roomId: "dining",
    image: "/materials/honey-oak-plank.jpg",
  },
  {
    id: "nero-marquina-tile",
    index: "07",
    name: "Nero Marquina Marble Tile",
    type: "Marble",
    finish: "Low-sheen honed · Spa wet-grade",
    location: "Bathroom Spa & Soaking Zone",
    roomId: "bathroom",
    image: "/materials/nero-marquina-marble-v2.jpg",
  },
  {
    id: "basalt-deck-paver",
    index: "08",
    name: "Antiqued Basalt Deck Paver",
    type: "Stone",
    finish: "Textured grip · Weatherproof",
    location: "Infinity Pool Terrace & Garden",
    roomId: "garden",
    image: "/materials/basalt-deck-paver.jpg",
  },
];

export default function MaterialsShowcase({
  onSelectRoom,
}: MaterialsShowcaseProps) {
  const handleJump = (roomId: string) => {
    const chapter = INTERIOR_CHAPTERS.find((c) => c.id === roomId);
    if (chapter) {
      onSelectRoom?.(chapter);
    }
  };

  return (
    <section
      id="materials"
      aria-label="Materials and tile palette"
      className="mx-auto max-w-6xl scroll-mt-24 border-t border-white/10 px-4 py-16 sm:px-10 sm:py-24"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-amber-100/50" />
            <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-amber-100/75">
              Materials & Tiles
            </p>
          </div>
          <h3 className="mt-3 text-2xl font-light tracking-tight text-white sm:text-4xl">
            Every surface, named & placed
          </h3>
        </div>
        <p className="text-[10px] uppercase tracking-[0.22em] text-white/45">
          Tap any tile to visit its location
        </p>
      </div>

      {/* Symmetrical 2x4 (phone) / 4x2 (desktop) Studio Swatch Grid */}
      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {MATERIAL_TILES.map((tile) => (
          <button
            key={tile.id}
            type="button"
            onClick={() => handleJump(tile.roomId)}
            className="group overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.035] to-white/[0.015] text-left transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.02] hover:border-amber-100/35 hover:shadow-[0_18px_45px_rgba(253,230,138,0.1)]"
          >
            {/* Bespoke Dark Obsidian & Warm Champagne Studio Backdrop */}
            <div
              className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden p-4 sm:p-5"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 42%, #231e16 0%, #100f0d 62%, #080808 100%)",
              }}
            >
              {/* Soft studio spotlight sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-40 transition-opacity duration-500 group-hover:opacity-75"
                style={{
                  background:
                    "radial-gradient(circle at 50% 28%, rgba(253,230,138,0.18) 0%, rgba(253,230,138,0) 65%)",
                }}
              />

              {/* Cropped pure tile / plank sample with realistic studio shadow */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={tile.image}
                alt={tile.name}
                loading="lazy"
                className="relative z-10 max-h-full max-w-full rounded-[3px] object-contain shadow-[0_14px_28px_rgba(0,0,0,0.85),0_2px_6px_rgba(0,0,0,0.6)] ring-1 ring-white/10 transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-105"
              />

              <span className="absolute left-2.5 top-2.5 z-20 rounded-full border border-white/15 bg-black/55 px-2 py-0.5 font-mono text-[8px] tracking-[0.2em] text-amber-100 backdrop-blur-md sm:left-3 sm:top-3 sm:px-2.5 sm:text-[9px]">
                {tile.index}
              </span>
              <span className="absolute right-2.5 top-2.5 z-20 rounded-full border border-white/12 bg-black/55 px-2 py-0.5 text-[7.5px] uppercase tracking-[0.2em] text-white/80 backdrop-blur-md sm:right-3 sm:top-3 sm:text-[8px]">
                {tile.type}
              </span>
            </div>

            {/* Name, Finish & Location */}
            <div className="p-3 sm:p-4">
              <h4 className="text-[13px] font-light leading-snug tracking-tight text-white sm:text-base">
                {tile.name}
              </h4>
              <p className="mt-1 text-[9px] leading-relaxed text-white/45 sm:text-[10px]">
                {tile.finish}
              </p>

              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5 sm:mt-3 sm:pt-3">
                <div className="min-w-0">
                  <p className="text-[7.5px] uppercase tracking-[0.22em] text-amber-100/65 sm:text-[8px]">
                    Location
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-white/85 sm:text-[11px]">
                    {tile.location}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] text-amber-100/75 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100">
                  →
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
