"use client";

import { useState } from "react";
import { INTERIOR_CHAPTERS, type InteriorChapter } from "./InteriorOverlays";

export interface EditorialSectionsProps {
  onSelectRoom?: (chapter: InteriorChapter) => void;
}

type FloorKey = "ground" | "upper" | "outdoor";

const FLOOR_PLANS: Record<
  FloorKey,
  {
    label: string;
    totalArea: string;
    ceilingHeight: string;
    summary: string;
    zones: { name: string; area: string; note: string; roomId: string }[];
  }
> = {
  ground: {
    label: "Ground Floor",
    totalArea: "3,420 sq ft",
    ceilingHeight: "18 ft Atrium",
    summary:
      "Designed around an uninterrupted sightline from the reflecting pool pivot door straight through the double-height living atrium to the infinity terrace.",
    zones: [
      {
        name: "Grand Entrance & Foyer",
        area: "460 sq ft",
        note: "Cantilevered limestone canopy, pivot walnut door, acoustic gallery wall",
        roomId: "entrance",
      },
      {
        name: "Double-Height Living Atrium",
        area: "1,180 sq ft",
        note: "Floating timber staircase, blown-glass chandelier, bronze sliding glass",
        roomId: "living-room",
      },
      {
        name: "Culinary Kitchen & Island",
        area: "690 sq ft",
        note: "Monolithic Pietra Grey marble island, concealed scullery, walnut ceiling",
        roomId: "kitchen",
      },
      {
        name: "Formal Dining Gallery",
        area: "540 sq ft",
        note: "Eight-seat oak table, brass dome pendants, pocket doors to private wing",
        roomId: "dining",
      },
      {
        name: "Lounge & Fireplace Room",
        area: "550 sq ft",
        note: "European oak flooring, recessed linear hearth, garden-facing glazing",
        roomId: "living-room",
      },
    ],
  },
  upper: {
    label: "Upper Level",
    totalArea: "2,180 sq ft",
    ceilingHeight: "11.5 ft Clear",
    summary:
      "A hushed private sanctuary elevated above the gardens, connected by a glass-balustrade bridge overlooking the glowing chandelier atrium below.",
    zones: [
      {
        name: "Primary Bedroom Suite",
        area: "780 sq ft",
        note: "Backlit vertical oak wall, sheer linen drapery, cantilevered balcony",
        roomId: "bedroom",
      },
      {
        name: "Dark Marble Spa Bathroom",
        area: "460 sq ft",
        note: "Freestanding soaking tub, walk-in rain shower, brushed brass fittings",
        roomId: "bathroom",
      },
      {
        name: "Dressing Gallery & Walk-In",
        area: "340 sq ft",
        note: "Warm backlit walnut cabinetry, stone valet island, diffused skylight",
        roomId: "bedroom",
      },
      {
        name: "Mezzanine Reading Overlook",
        area: "600 sq ft",
        note: "Suspended gallery lounge framing panoramic sunset views over the pool",
        roomId: "living-room",
      },
    ],
  },
  outdoor: {
    label: "Outdoor Estate",
    totalArea: "4,800 sq ft",
    ceilingHeight: "Open Sky",
    summary:
      "Landscaped Mediterranean terraces seamlessly extend indoor living across warm basalt decks, still reflecting water, and palm-lined twilight lounges.",
    zones: [
      {
        name: "Arrival Reflecting Pool",
        area: "620 sq ft",
        note: "Anthracite slate stepping stones, low-glare water jets, olive borders",
        roomId: "entrance",
      },
      {
        name: "Infinity Edge Pool",
        area: "940 sq ft",
        note: "18-meter heated saltwater basin with flush twilight LED perimeter",
        roomId: "garden",
      },
      {
        name: "Sunken Firepit Lounge",
        area: "520 sq ft",
        note: "Built-in seating facing the sunset horizon around a sculptural fire bowl",
        roomId: "garden",
      },
      {
        name: "Poolside Sun Terrace",
        area: "2,720 sq ft",
        note: "Slip-resistant basalt pavers, shaded cabanas, mature palm uplighting",
        roomId: "garden",
      },
    ],
  },
};

const LIGHTING_MOODS = [
  {
    id: "morning",
    label: "Morning Light",
    temp: "4000K Natural",
    image: "/frames/frame_0080.jpg",
    title: "Soft stone awakening",
    description:
      "Low eastern light skims across the limestone facade and ripples gently across the reflecting pool while motorized linen shades lift automatically.",
  },
  {
    id: "golden",
    label: "Golden Hour",
    temp: "3000K Warm",
    image: "/frames/frame_0200.jpg",
    title: "Glass filled with amber",
    description:
      "Warm sunlight floods deep into the double-height living atrium, illuminating the book-matched marble floor and suspended globe chandelier.",
  },
  {
    id: "twilight",
    label: "Twilight",
    temp: "2700K Evening",
    image: "/frames/frame_0960.jpg",
    title: "Architectural lantern at dusk",
    description:
      "Recessed facade uplighting, underwater pool illumination, and the sunken firepit turn the entire villa into a calm glowing sanctuary.",
  },
] as const;

const DISTANCES = [
  { time: "05", unit: "min", place: "Coastal Promenade", detail: "Cliffside walking trail & cafes" },
  { time: "08", unit: "min", place: "Championship Golf", detail: "18-hole private members course" },
  { time: "12", unit: "min", place: "Private Marina", detail: "Yacht berths & waterfront dining" },
  { time: "18", unit: "min", place: "International Airport", detail: "Direct executive terminal access" },
];

const FAQS = [
  {
    question: "How can I schedule a private viewing of the residence?",
    answer:
      "Submit your preferred dates through the Enquiry form at the bottom of this page. Every request goes directly to our inbox and we respond promptly to confirm a private, unhurried walkthrough.",
  },
  {
    question: "Can interior tiles, marble, or timber finishes be customized?",
    answer:
      "Yes. All surfaces showcased in our Materials & Tiles library represent the signature curated palette, and bespoke stone, marble, or wood tones can be tailored for commissioned builds.",
  },
  {
    question: "Is the infinity pool heated for year-round enjoyment?",
    answer:
      "The 18-meter saltwater infinity pool features automated temperature regulation, low-maintenance filtration, and programmable twilight LED illumination.",
  },
  {
    question: "What smart-home systems are integrated into the villa?",
    answer:
      "Whole-home circadian lighting, motorized linen shading, multi-zone concealed climate control, architectural audio, and discreet perimeter security are unified into one minimal wall interface.",
  },
  {
    question: "Are complete architectural floorplans and specifications available?",
    answer:
      "Detailed CAD drawings, structural specifications, and material sample sheets can be shared privately upon request through the Enquiry section below.",
  },
];

export function FloorPlanGuide({ onSelectRoom }: EditorialSectionsProps) {
  const [activeFloor, setActiveFloor] = useState<FloorKey>("ground");
  const floor = FLOOR_PLANS[activeFloor];

  const handleJump = (roomId: string) => {
    const chapter = INTERIOR_CHAPTERS.find((c) => c.id === roomId);
    if (chapter) onSelectRoom?.(chapter);
  };

  return (
    <section
      id="floor-guide"
      className="mx-auto max-w-6xl scroll-mt-24 border-t border-white/10 px-4 py-16 sm:px-10 sm:py-24"
    >
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-amber-100/55" />
            <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-amber-100/80">
              Spatial Architecture
            </p>
          </div>
          <h3 className="mt-3 text-2xl font-light tracking-tight text-white sm:text-4xl">
            Floor-by-floor breakdown
          </h3>
        </div>

        {/* Floor Switcher Tabs */}
        <div
          role="tablist"
          aria-label="Select residence level"
          className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] p-1 backdrop-blur-md"
        >
          {(Object.keys(FLOOR_PLANS) as FloorKey[]).map((key) => {
            const selected = key === activeFloor;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveFloor(key)}
                className={`rounded-full px-4 py-1.5 text-[10px] uppercase tracking-[0.2em] transition-all duration-300 ${
                  selected
                    ? "bg-amber-100 font-medium text-[#090909] shadow-[0_4px_16px_rgba(253,230,138,0.28)]"
                    : "text-white/65 hover:text-white"
                }`}
              >
                {FLOOR_PLANS[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Level Summary Bar */}
      <div className="mt-10 grid gap-6 rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-white/[0.015] p-6 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="text-[10px] uppercase tracking-[0.26em] text-amber-100/75">
            {floor.label}
          </p>
          <p className="mt-2 text-3xl font-light tracking-tight text-white">
            {floor.totalArea}
          </p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
            {floor.ceilingHeight}
          </p>
          <p className="mt-5 text-xs leading-relaxed text-white/65 sm:text-sm">
            {floor.summary}
          </p>
        </div>

        <div className="divide-y divide-white/10 lg:col-span-8 lg:border-l lg:border-white/10 lg:pl-8">
          {floor.zones.map((zone, idx) => (
            <button
              key={zone.name}
              type="button"
              onClick={() => handleJump(zone.roomId)}
              className="group flex w-full flex-col justify-between gap-2 py-4 text-left transition-colors first:pt-0 last:pb-0 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 font-mono text-[10px] tracking-[0.2em] text-amber-100/60">
                  0{idx + 1}
                </span>
                <div>
                  <h4 className="text-sm font-light tracking-tight text-white transition-colors group-hover:text-amber-100 sm:text-base">
                    {zone.name}
                  </h4>
                  <p className="mt-0.5 text-xs text-white/50">{zone.note}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3 pl-7 sm:pl-0">
                <span className="font-mono text-[11px] tracking-wide text-white/65">
                  {zone.area}
                </span>
                <span className="text-xs text-amber-100/75 opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                  →
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DayToDuskAtmosphere() {
  const [moodIdx, setMoodIdx] = useState<number>(2);
  const mood = LIGHTING_MOODS[moodIdx];

  return (
    <section
      id="atmosphere"
      className="mx-auto max-w-6xl scroll-mt-24 border-t border-white/10 px-4 py-16 sm:px-10 sm:py-24"
    >
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-amber-100/55" />
            <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-amber-100/80">
              Lighting Study
            </p>
          </div>
          <h3 className="mt-3 text-2xl font-light tracking-tight text-white sm:text-4xl">
            From morning light to twilight
          </h3>
        </div>

        <div
          role="tablist"
          aria-label="Select lighting mood"
          className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] p-1 backdrop-blur-md"
        >
          {LIGHTING_MOODS.map((item, i) => {
            const selected = i === moodIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setMoodIdx(i)}
                className={`rounded-full px-4 py-1.5 text-[10px] uppercase tracking-[0.2em] transition-all duration-300 ${
                  selected
                    ? "bg-amber-100 font-medium text-[#090909] shadow-[0_4px_16px_rgba(253,230,138,0.28)]"
                    : "text-white/65 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 overflow-hidden rounded-3xl border border-white/10 bg-[#0d0d0d] shadow-[0_24px_80px_rgba(0,0,0,0.5)]">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-black sm:aspect-[21/9]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={mood.id}
            src={mood.image}
            alt={mood.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0d] via-[#0d0d0d]/25 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex flex-col justify-between gap-3 sm:bottom-8 sm:left-8 sm:right-8 sm:flex-row sm:items-end">
            <div className="max-w-lg">
              <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-amber-100/80 sm:text-[10px]">
                {mood.temp}
              </p>
              <h4 className="mt-1.5 text-xl font-light tracking-tight text-white sm:text-3xl">
                {mood.title}
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-white/75 sm:text-sm">
                {mood.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LocationAndLifestyle() {
  return (
    <section
      id="location"
      className="mx-auto max-w-6xl scroll-mt-24 border-t border-white/10 px-4 py-16 sm:px-10 sm:py-24"
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-6">
          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-amber-100/55" />
            <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-amber-100/80">
              Location & Lifestyle
            </p>
          </div>
          <h3 className="mt-3 text-2xl font-light tracking-tight text-white sm:text-4xl">
            Secluded elevation, effortlessly connected
          </h3>
        </div>
        <p className="text-sm leading-relaxed text-white/65 lg:col-span-6">
          Positioned on a quiet elevated ridge framed by olive trees and mature
          palms, the residence pairs total acoustic privacy with swift access to
          waterfront dining, private aviation, and coastal trails.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
        {DISTANCES.map((item) => (
          <div
            key={item.place}
            className="rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.035] to-white/[0.015] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-amber-100/35 sm:p-6"
          >
            <p className="text-3xl font-light tracking-tight text-white sm:text-4xl">
              {item.time}
              <span className="ml-1.5 text-[10px] uppercase tracking-[0.22em] text-amber-100/75">
                {item.unit}
              </span>
            </p>
            <h4 className="mt-3 text-sm font-light text-white sm:text-base">
              {item.place}
            </h4>
            <p className="mt-1 text-[11px] leading-relaxed text-white/50">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ResidenceFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="mx-auto max-w-4xl scroll-mt-24 border-t border-white/10 px-4 py-16 sm:px-10 sm:py-24"
    >
      <div className="text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-amber-100/80">
          Questions & Answers
        </p>
        <h3 className="mt-3 text-2xl font-light tracking-tight text-white sm:text-4xl">
          Everything to know before visiting
        </h3>
      </div>

      <div className="mt-10 space-y-3">
        {FAQS.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={faq.question}
              className={`overflow-hidden rounded-2xl border transition-colors duration-300 ${
                isOpen
                  ? "border-amber-100/35 bg-white/[0.04]"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20"
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
              >
                <span className="text-sm font-light text-white sm:text-[15px]">
                  {faq.question}
                </span>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 text-xs text-amber-100 transition-transform duration-300 ${
                    isOpen ? "rotate-45 border-amber-100/40 bg-amber-100/10" : ""
                  }`}
                >
                  +
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-white/8 px-5 pb-5 pt-3.5 text-xs leading-relaxed text-white/65 sm:px-6 sm:text-sm">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
