"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { type InteriorChapter } from "./InteriorOverlays";
import CuratedSpacesShowcase from "./CuratedSpacesShowcase";
import MaterialsShowcase from "./MaterialsShowcase";
import {
  DayToDuskAtmosphere,
  FloorPlanGuide,
  LocationAndLifestyle,
  ResidenceFAQ,
} from "./EditorialSections";

export interface PropertyDetailsProps {
  onSelectRoom?: (chapter: InteriorChapter) => void;
  onBackToTop?: () => void;
  onScrollShift?: (deltaY: number) => void;
}

const PROPERTY_STATS = [
  { label: "Total Area", value: "6,850", unit: "sq ft" },
  { label: "Bedrooms", value: "05", unit: "en-suite" },
  { label: "Bathrooms", value: "06", unit: "spa grade" },
  { label: "Pool Length", value: "18", unit: "meters" },
];

const SPECIFICATIONS = [
  {
    category: "Architecture",
    items: [
      "Cantilevered limestone facade with recessed warm uplighting",
      "Double-height glass atrium with floating walnut staircase",
      "Floor-to-ceiling thermally broken bronze glazing",
    ],
  },
  {
    category: "Interiors",
    items: [
      "Monolithic dark veined marble kitchen island & backsplash",
      "Solid walnut slatted ceilings and concealed acoustic joinery",
      "Warm oak herringbone flooring & custom brushed brass fixtures",
    ],
  },
  {
    category: "Wellness & Outdoor",
    items: [
      "Heated saltwater infinity pool with twilight LED illumination",
      "Private spa suite with freestanding soaking tub & rain shower",
      "Sunken garden firepit lounge surrounded by mature palms",
    ],
  },
  {
    category: "Technology",
    items: [
      "Whole-home circadian lighting & motorized linen shading",
      "Multi-zone concealed climate control & air purification",
      "Integrated architectural audio & perimeter security",
    ],
  },
];

const ENQUIRY_OPTIONS = [
  "Private Viewing",
  "Purchase & Pricing",
  "Architectural Details",
  "General Enquiry",
] as const;

type FieldErrors = {
  name?: string;
  email?: string;
  message?: string;
};

export default function PropertyDetails({
  onSelectRoom,
  onBackToTop,
  onScrollShift,
}: PropertyDetailsProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState("Private Viewing");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [errorBanner, setErrorBanner] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Close custom dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    if (!dropdownOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen]);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!name.trim()) {
      next.name = "Please enter your full name";
    }
    if (!email.trim()) {
      next.email = "Please enter your email address";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address";
    }
    if (!message.trim()) {
      next.message = "Please add a short message";
    }
    return next;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorBanner("");

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus("idle");
      return;
    }

    setErrors({});
    setStatus("submitting");

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          interest,
          message: message.trim(),
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
      } | null;

      if (!response.ok || !data?.success) {
        throw new Error(data?.error || "Submission failed");
      }

      setStatus("success");
      setShowSuccessModal(true);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setErrorBanner(
        err instanceof Error && err.message && err.message !== "Submission failed"
          ? err.message
          : "We couldn't send your enquiry right now. Please try again in a moment."
      );
    }
  };

  const clearFieldError = (field: keyof FieldErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const inputBaseClass =
    "w-full rounded-xl border bg-black/45 px-4 py-3.5 text-sm text-white placeholder:text-white/30 transition-all duration-300 focus:outline-none focus:ring-1";

  return (
    <div className="relative z-20 bg-[#070707] text-white">
      {/* Overlapping mist gradient bridging invisibly out of the final twilight garden frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-56 h-56"
        style={{
          background:
            "linear-gradient(to bottom, rgba(7,7,7,0) 0%, rgba(7,7,7,0.55) 55%, #070707 100%)",
        }}
      />

      {/* Section 1: Architectural Statement & Key Metrics */}
      <section className="relative mx-auto max-w-6xl overflow-x-clip px-6 pb-16 pt-14 sm:px-10 sm:pb-24 sm:pt-20">
        {/* Subtle ambient champagne light behind the Residence statement */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full opacity-20"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(253,230,138,0.28) 0%, rgba(253,230,138,0) 70%)",
          }}
        />
        <div className="relative grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-amber-100/50" />
              <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-amber-100/75">
                The Residence
              </p>
            </div>
            <h2 className="mt-4 text-3xl font-light leading-[1.1] tracking-tight text-white sm:text-5xl">
              Quiet modern architecture sculpted around light, stone, and water.
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-white/65 sm:text-base lg:col-span-5">
            Conceived as a private Mediterranean sanctuary, DreamHOMES balances
            cantilevered limestone volumes with warm walnut interiors, dark
            veined marble surfaces, and an effortless flow from the reflecting
            pool arrival out to the twilight infinity terrace.
          </p>
        </div>

        {/* Hairline Key Metrics Strip */}
        <div className="mt-16 grid grid-cols-2 border-y border-white/10 md:grid-cols-4">
          {PROPERTY_STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className={`py-8 ${
                idx % 2 === 1 ? "border-l border-white/10 pl-6 sm:pl-10" : ""
              } ${
                idx >= 2 ? "border-t border-white/10 md:border-t-0" : ""
              } ${idx >= 1 ? "md:border-l md:border-white/10 md:pl-10" : ""}`}
            >
              <p className="text-3xl font-light tracking-tight text-white sm:text-4xl">
                {stat.value}
                <span className="ml-2 text-xs font-normal uppercase tracking-[0.2em] text-amber-100/65">
                  {stat.unit}
                </span>
              </p>
              <p className="mt-2 text-[10px] uppercase tracking-[0.26em] text-white/50">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Pinned Curated Spaces Spotlight Showcase */}
      <CuratedSpacesShowcase
        onSelectRoom={onSelectRoom}
        onScrollShift={onScrollShift}
      />

      {/* Section 2.5: Interactive Floor-by-Floor Breakdown */}
      <FloorPlanGuide onSelectRoom={onSelectRoom} />

      {/* Section 3: Architectural Specifications */}
      <section className="mx-auto max-w-6xl border-t border-white/10 px-6 py-20 sm:px-10 sm:py-24">
        <div className="flex items-center gap-3">
          <span className="h-px w-7 bg-amber-100/50" />
          <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-amber-100/75">
            Specifications
          </p>
        </div>
        <h3 className="mt-3 text-2xl font-light tracking-tight text-white sm:text-4xl">
          Materiality & craftsmanship
        </h3>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {SPECIFICATIONS.map((group, idx) => (
            <div
              key={group.category}
              className="rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.035] to-white/[0.015] p-6 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-amber-100/30 hover:shadow-[0_18px_45px_rgba(253,230,138,0.08)] sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <h4 className="text-[11px] font-medium uppercase tracking-[0.28em] text-amber-100/85">
                  {group.category}
                </h4>
                <span className="font-mono text-[10px] tracking-[0.22em] text-white/30">
                  0{idx + 1}
                </span>
              </div>
              <ul className="mt-5 space-y-3.5 border-t border-white/8 pt-5">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed text-white/70"
                  >
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber-100/65" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3.5: Materials & Tiles Palette (every tile named with location) */}
      <MaterialsShowcase onSelectRoom={onSelectRoom} />

      {/* Section 3.6: Day-to-Dusk Lighting Study */}
      <DayToDuskAtmosphere />

      {/* Section 3.7: Location & Connectivity */}
      <LocationAndLifestyle />

      {/* Section 3.8: Frequently Asked Questions */}
      <ResidenceFAQ />

      {/* Section 4: Private Enquiry Form (custom glass validation + confirmation modal) */}
      <section
        id="contact"
        className="relative mx-auto max-w-3xl scroll-mt-24 border-t border-white/10 px-6 py-20 sm:px-10 sm:py-28"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-24 h-80 w-[38rem] -translate-x-1/2 rounded-full opacity-20"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(253,230,138,0.28) 0%, rgba(253,230,138,0) 70%)",
          }}
        />
        <div className="relative text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-amber-100/70">
            Enquiries
          </p>
          <h3 className="mt-3 text-3xl font-light tracking-tight text-white sm:text-4xl">
            Arrange a private viewing
          </h3>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/65">
            Send a message through the enquiry form below and we&apos;ll get
            back to you with availability and further details.
          </p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="mt-10 rounded-3xl border border-white/12 border-t-amber-100/25 bg-gradient-to-b from-white/[0.055] to-white/[0.02] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-10"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="relative">
              <label
                htmlFor="enquiry-name"
                className="mb-2 block text-[10px] uppercase tracking-[0.26em] text-white/55"
              >
                Full Name *
              </label>
              <input
                id="enquiry-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearFieldError("name");
                }}
                placeholder="Your name"
                aria-invalid={Boolean(errors.name)}
                className={`${inputBaseClass} ${
                  errors.name
                    ? "border-amber-300/60 focus:border-amber-200 focus:ring-amber-200/30"
                    : "border-white/12 focus:border-amber-100/50 focus:ring-amber-100/20"
                }`}
              />
              {errors.name && (
                <p
                  role="alert"
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-amber-200/25 bg-amber-200/10 px-3 py-1 text-[10px] tracking-wide text-amber-100"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-200" />
                  {errors.name}
                </p>
              )}
            </div>

            <div className="relative">
              <label
                htmlFor="enquiry-email"
                className="mb-2 block text-[10px] uppercase tracking-[0.26em] text-white/55"
              >
                Email Address *
              </label>
              <input
                id="enquiry-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError("email");
                }}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                className={`${inputBaseClass} ${
                  errors.email
                    ? "border-amber-300/60 focus:border-amber-200 focus:ring-amber-200/30"
                    : "border-white/12 focus:border-amber-100/50 focus:ring-amber-100/20"
                }`}
              />
              {errors.email && (
                <p
                  role="alert"
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-amber-200/25 bg-amber-200/10 px-3 py-1 text-[10px] tracking-wide text-amber-100"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-200" />
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="enquiry-phone"
                className="mb-2 block text-[10px] uppercase tracking-[0.26em] text-white/55"
              >
                Phone Number
              </label>
              <input
                id="enquiry-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                className={`${inputBaseClass} border-white/12 focus:border-amber-100/50 focus:ring-amber-100/20`}
              />
            </div>

            <div ref={dropdownRef} className="relative">
              <span
                id="enquiry-interest-label"
                className="mb-2 block text-[10px] uppercase tracking-[0.26em] text-white/55"
              >
                Enquiry Type
              </span>
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={dropdownOpen}
                aria-labelledby="enquiry-interest-label"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className={`flex w-full items-center justify-between rounded-xl border bg-black/45 px-4 py-3.5 text-left text-sm text-white transition-all duration-300 focus:outline-none ${
                  dropdownOpen
                    ? "border-amber-100/50 ring-1 ring-amber-100/20"
                    : "border-white/12 hover:border-white/25"
                }`}
              >
                <span>{interest}</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className={`text-white/55 transition-transform duration-300 ${
                    dropdownOpen ? "rotate-180 text-amber-100" : ""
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

              {dropdownOpen && (
                <ul
                  role="listbox"
                  aria-labelledby="enquiry-interest-label"
                  className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-40 overflow-hidden rounded-2xl border border-white/15 bg-[#101010]/95 p-1.5 shadow-[0_24px_64px_rgba(0,0,0,0.7)] backdrop-blur-xl"
                >
                  {ENQUIRY_OPTIONS.map((option) => {
                    const selected = option === interest;
                    return (
                      <li key={option} role="option" aria-selected={selected}>
                        <button
                          type="button"
                          onClick={() => {
                            setInterest(option);
                            setDropdownOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors duration-200 ${
                            selected
                              ? "bg-amber-100/12 text-amber-100"
                              : "text-white/75 hover:bg-white/[0.06] hover:text-white"
                          }`}
                        >
                          <span>{option}</span>
                          {selected && (
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-100 shadow-[0_0_8px_rgba(253,230,138,0.8)]" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          <div className="mt-5">
            <label
              htmlFor="enquiry-message"
              className="mb-2 block text-[10px] uppercase tracking-[0.26em] text-white/55"
            >
              Message *
            </label>
            <textarea
              id="enquiry-message"
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                clearFieldError("message");
              }}
              placeholder="Tell us when you'd like to visit or what you'd like to know..."
              aria-invalid={Boolean(errors.message)}
              className={`${inputBaseClass} resize-none ${
                errors.message
                  ? "border-amber-300/60 focus:border-amber-200 focus:ring-amber-200/30"
                  : "border-white/12 focus:border-amber-100/50 focus:ring-amber-100/20"
              }`}
            />
            {errors.message && (
              <p
                role="alert"
                className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-amber-200/25 bg-amber-200/10 px-3 py-1 text-[10px] tracking-wide text-amber-100"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-amber-200" />
                {errors.message}
              </p>
            )}
          </div>

          {errorBanner && (
            <div
              role="alert"
              className="mt-5 flex items-center gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-100"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-rose-300" />
              <span>{errorBanner}</span>
            </div>
          )}

          {/* Luxury Send Enquiry button */}
          <div className="mt-8 flex justify-center">
            <button
              type="submit"
              disabled={status === "submitting"}
              className="group relative inline-flex w-full items-center justify-center gap-3 overflow-hidden rounded-full border border-amber-100/30 bg-gradient-to-r from-amber-100 via-white to-amber-100 px-10 py-3.5 text-[11px] font-medium uppercase tracking-[0.28em] text-[#090909] shadow-[0_10px_35px_rgba(253,230,138,0.18)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_14px_45px_rgba(253,230,138,0.32)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
            >
              {status === "submitting" ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-black/25 border-t-black" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <span>Send Enquiry</span>
                  <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Bespoke Confirmation Popup Modal */}
      {showSuccessModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-success-title"
          onClick={() => setShowSuccessModal(false)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 px-5 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border border-amber-100/25 bg-[#0e0e0e]/95 p-8 text-center shadow-[0_32px_90px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-10"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-amber-200/35 bg-amber-100/10 shadow-[0_0_32px_rgba(253,230,138,0.22)]">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="text-amber-100"
              >
                <path
                  d="M5 12.5L9.5 17L19 7.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.32em] text-amber-100/70">
              Enquiry Sent
            </p>
            <h4
              id="enquiry-success-title"
              className="mt-2.5 text-2xl font-light tracking-tight text-white"
            >
              Thank you for reaching out
            </h4>
            <p className="mt-3 text-sm leading-relaxed text-white/65">
              Your message has been delivered. We&apos;ll get back to you
              shortly with availability and private viewing details.
            </p>
            <button
              type="button"
              onClick={() => setShowSuccessModal(false)}
              className="mt-8 inline-flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-8 py-2.5 text-[10px] font-medium uppercase tracking-[0.26em] text-white transition-all duration-300 hover:bg-white hover:text-black"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/40">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-9 text-center sm:flex-row sm:px-10 sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <span className="text-[12px] font-medium tracking-[0.22em] text-white">
              DreamHOMES
            </span>
            <span className="h-3 w-px bg-white/20" />
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/45">
              Private Architectural Residence
            </span>
            <span className="hidden h-3 w-px bg-white/15 sm:inline-block" />
            <span className="text-[10px] tracking-[0.12em] text-white/35">
              © 2026 DreamHOMES
            </span>
          </div>

          <button
            type="button"
            onClick={onBackToTop}
            className="rounded-full border border-white/15 bg-white/[0.04] px-5 py-2 text-[10px] uppercase tracking-[0.24em] text-white/75 transition-all duration-300 hover:border-amber-100/40 hover:bg-amber-100 hover:text-black"
          >
            Back to top ↑
          </button>
        </div>
      </footer>
    </div>
  );
}
