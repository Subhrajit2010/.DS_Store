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

      {/* Uniform Full-Bleed Edge-to-Edge Material Swatch Grid */}
      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {MATERIAL_TILES.map((tile) => (
          <button
            key={tile.id}
            type="button"
            onClick={() => handleJump(tile.roomId)}
            className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d0d] text-left shadow-[0_8px_28px_rgba(0,0,0,0.4)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-amber-100/40 hover:shadow-[0_20px_48px_rgba(253,230,138,0.12)]"
          >
            {/* Full-bleed edge-to-edge pure stone / marble / timber texture */}
            <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#111]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={tile.image}
                alt={tile.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />

              {/* Subtle architectural lighting vignette so badges pop cleanly */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d0d0d]/85 via-transparent to-black/35"
              />

              {/* Top pill badges */}
              <span className="absolute left-2.5 top-2.5 rounded-full border border-white/20 bg-black/50 px-2 py-0.5 font-mono text-[8px] tracking-[0.2em] text-amber-100 backdrop-blur-md sm:left-3 sm:top-3 sm:px-2.5 sm:text-[9px]">
                {tile.index}
              </span>
              <span className="absolute right-2.5 top-2.5 rounded-full border border-white/15 bg-black/50 px-2 py-0.5 text-[7.5px] uppercase tracking-[0.2em] text-white/90 backdrop-blur-md sm:right-3 sm:top-3 sm:text-[8px]">
                {tile.type}
              </span>
            </div>

            {/* Clean Uniform Metadata Footer */}
            <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
              <div>
                <h4 className="text-[13px] font-light leading-snug tracking-tight text-white sm:text-[15px]">
                  {tile.name}
                </h4>
                <p className="mt-1 text-[9px] leading-relaxed text-white/45 sm:text-[10px]">
                  {tile.finish}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5 sm:mt-3.5 sm:pt-3">
                <div className="min-w-0">
                  <p className="text-[7.5px] uppercase tracking-[0.22em] text-amber-100/70 sm:text-[8px]">
                    Location
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-white/85 sm:text-[11px]">
                    {tile.location}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] text-amber-100/80 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100">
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
