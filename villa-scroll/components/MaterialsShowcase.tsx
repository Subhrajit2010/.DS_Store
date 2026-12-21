"use client";

import { useState } from "react";
import { INTERIOR_CHAPTERS, type InteriorChapter } from "./InteriorOverlays";

export interface MaterialsShowcaseProps {
  onSelectRoom?: (chapter: InteriorChapter) => void;
}

type MaterialType = "Stone" | "Marble" | "Timber";
type FilterOption = "All" | MaterialType;

interface MaterialTile {
  id: string;
  index: string;
  name: string;
  type: MaterialType;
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
    image: "/materials/anthracite-slate.jpg?v=3",
  },
  {
    id: "crema-marfil-marble",
    index: "02",
    name: "Crema Marfil Marble",
    type: "Marble",
    finish: "High-gloss polished · Large format",
    location: "Grand Living Room & Atrium",
    roomId: "living-room",
    image: "/materials/crema-marfil-marble.jpg?v=3",
  },
  {
    id: "oak-herringbone",
    index: "03",
    name: "European Oak Plank",
    type: "Timber",
    finish: "Brushed satin · Engineered hardwood",
    location: "Lounge & Fireplace Room",
    roomId: "living-room",
    image: "/materials/oak-herringbone.jpg?v=3",
  },
  {
    id: "pietra-grey-slab",
    index: "04",
    name: "Pietra Grey Monolith Slab",
    type: "Marble",
    finish: "Honed satin · White calcite veining",
    location: "Kitchen Island & Countertops",
    roomId: "kitchen",
    image: "/materials/pietra-grey-slab.jpg?v=3",
  },
  {
    id: "honed-travertine",
    index: "05",
    name: "Smoked Ash Wide Plank",
    type: "Timber",
    finish: "Velvet matte · Seamless tongue & groove",
    location: "Kitchen & Transition Suite",
    roomId: "kitchen",
    image: "/materials/honed-travertine.jpg?v=3",
  },
  {
    id: "honey-oak-plank",
    index: "06",
    name: "Honey Oak Wide Plank",
    type: "Timber",
    finish: "Natural oil matte · Wide board",
    location: "Dining Gallery & Bedroom Suite",
    roomId: "dining",
    image: "/materials/honey-oak-plank.jpg?v=3",
  },
  {
    id: "nero-marquina-tile",
    index: "07",
    name: "Nero Marquina Marble Tile",
    type: "Marble",
    finish: "Low-sheen honed · Spa wet-grade",
    location: "Bathroom Spa & Soaking Zone",
    roomId: "bathroom",
    image: "/materials/nero-marquina-marble-v2.jpg?v=3",
  },
  {
    id: "basalt-deck-paver",
    index: "08",
    name: "Antiqued Basalt Deck Paver",
    type: "Stone",
    finish: "Textured grip · Weatherproof",
    location: "Infinity Pool Terrace & Garden",
    roomId: "garden",
    image: "/materials/basalt-deck-paver.jpg?v=3",
  },
];

const FILTERS: FilterOption[] = ["All", "Marble", "Stone", "Timber"];

export default function MaterialsShowcase({
  onSelectRoom,
}: MaterialsShowcaseProps) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>("All");

  const visibleTiles =
    activeFilter === "All"
      ? MATERIAL_TILES
      : MATERIAL_TILES.filter((tile) => tile.type === activeFilter);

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
      className="relative mx-auto max-w-6xl scroll-mt-24 overflow-x-clip border-t border-white/10 px-4 py-16 sm:px-10 sm:py-24"
    >
      {/* Subtle ambient champagne glow behind the gallery */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-24 h-72 w-[48rem] -translate-x-1/2 rounded-full opacity-20"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(253,230,138,0.22) 0%, rgba(253,230,138,0) 70%)",
        }}
      />

      {/* Header + Interactive Category Filter Pills */}
      <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-amber-100/55" />
            <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-amber-100/80">
              Materials & Tiles
            </p>
          </div>
          <h3 className="mt-3 text-2xl font-light tracking-tight text-white sm:text-4xl">
            Every surface, named & placed
          </h3>
          <p className="mt-2 text-xs text-white/50 sm:text-[13px]">
            Curated natural stone, veined marble, and engineered timber — tap any
            sample to jump straight to its location.
          </p>
        </div>

        {/* Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter materials by type"
          className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] p-1 backdrop-blur-md"
        >
          {FILTERS.map((filter) => {
            const count =
              filter === "All"
                ? MATERIAL_TILES.length
                : MATERIAL_TILES.filter((t) => t.type === filter).length;
            const selected = activeFilter === filter;

            return (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveFilter(filter)}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[10px] uppercase tracking-[0.2em] transition-all duration-300 ${
                  selected
                    ? "bg-amber-100 font-medium text-[#090909] shadow-[0_4px_16px_rgba(253,230,138,0.28)]"
                    : "text-white/65 hover:text-white"
                }`}
              >
                <span>{filter}</span>
                <span
                  className={`font-mono text-[9px] ${
                    selected ? "text-black/60" : "text-white/35"
                  }`}
                >
                  0{count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Uniform Full-Bleed Luxury Swatch Grid */}
      <div className="relative mt-10 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
        {visibleTiles.map((tile) => (
          <button
            key={tile.id}
            type="button"
            onClick={() => handleJump(tile.roomId)}
            className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#121212] to-[#0a0a0a] text-left shadow-[0_10px_30px_rgba(0,0,0,0.45)] ring-1 ring-inset ring-white/[0.04] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-amber-100/45 hover:shadow-[0_22px_50px_rgba(253,230,138,0.14)]"
          >
            {/* Full-bleed edge-to-edge pure stone / marble / timber texture */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#141414]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={tile.image}
                alt={tile.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />

              {/* Delicate top-only scrim so natural grain & marble veins shine clearly */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/45 to-transparent"
              />
              {/* Subtle champagne glint sweep on hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#121212]/45 to-transparent"
              />

              {/* Crisp floating index & category badges */}
              <span className="absolute left-2.5 top-2.5 rounded-full border border-white/20 bg-black/50 px-2 py-0.5 font-mono text-[8px] tracking-[0.2em] text-amber-100 backdrop-blur-md sm:left-3 sm:top-3 sm:px-2.5 sm:text-[9px]">
                {tile.index}
              </span>
              <span className="absolute right-2.5 top-2.5 rounded-full border border-white/15 bg-black/50 px-2 py-0.5 text-[7.5px] uppercase tracking-[0.2em] text-white/90 backdrop-blur-md sm:right-3 sm:top-3 sm:text-[8px]">
                {tile.type}
              </span>
            </div>

            {/* Clean Architectural Metadata Body */}
            <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
              <div>
                <h4 className="text-[13px] font-light leading-snug tracking-tight text-white transition-colors duration-300 group-hover:text-amber-50 sm:text-[15px]">
                  {tile.name}
                </h4>
                <p className="mt-1 text-[9px] leading-relaxed text-white/45 sm:text-[10px]">
                  {tile.finish}
                </p>
              </div>

              {/* Refined Location Chip */}
              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-2 transition-colors duration-300 group-hover:border-amber-100/25 group-hover:bg-amber-100/[0.06] sm:mt-3.5 sm:px-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-100/65 transition-shadow duration-300 group-hover:bg-amber-100 group-hover:shadow-[0_0_8px_rgba(253,230,138,0.9)]" />
                  <p className="truncate text-[10px] text-white/80 sm:text-[11px]">
                    {tile.location}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] text-amber-100/80 transition-transform duration-300 group-hover:translate-x-0.5">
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
