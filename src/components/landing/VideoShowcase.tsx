"use client";

import { useEffect, useRef, useState } from "react";

type Example = {
  id: string;
  src: string;
  label: string;
  title: string;
  tagline: string;
  description: string;
};

const examples: Example[] = [
  {
    id: "vision",
    src: "/videos/vision.mp4",
    label: "Vision",
    title: "Clean content. No bait.",
    tagline: "What's not here matters as much as what is.",
    description:
      "No half-naked thumbnails. No rage clips. No clickbait dressed up as inspiration. Every clip is screened for one question — does this leave you better than it found you?",
  },
  {
    id: "kobe",
    src: "/videos/kobe-bryant.mp4",
    label: "Wisdom",
    title: "Voices worth keeping.",
    tagline: "Shorts that act like quiet conversations.",
    description:
      "Athletes, thinkers, and everyday people sharing the things they wish someone had told them earlier. A few minutes that stay with you for years.",
  },
  {
    id: "denzel",
    src: "/videos/denzel-washington.mp4",
    label: "Stories",
    title: "Real stories. Slow burn.",
    tagline: "From humble beginnings to lasting impact.",
    description:
      "Reset surfaces the speeches and moments that actually move people — not because they're loud, but because they're true.",
  },
  {
    id: "past-self",
    src: "/videos/past-self-proud.mp4",
    label: "Reflection",
    title: "Make your past self proud.",
    tagline: "A feed that points you back at yourself.",
    description:
      "We trade comparison for reflection. Every scroll is a small nudge to become someone your past self would've looked up to.",
  },
];

// Fan geometry (מניפה) — degrees and translate per offset from the active card
const FAN_ANGLE = 5; // deg per step
const FAN_X = 22; // px per step
const FAN_Y = 8; // px arc drop per step

export function VideoShowcase() {
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  // Only play while section is on screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Active video plays + obeys mute state; others pause/reset/stay muted
  useEffect(() => {
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      v.muted = i === active ? muted : true;
      if (i === active && inView) {
        v.play().catch(() => {});
      } else {
        v.pause();
        if (i !== active) v.currentTime = 0;
      }
    });
  }, [active, inView, muted]);

  const current = examples[active];

  return (
    <section
      id="videos"
      ref={sectionRef}
      className="relative bg-white text-black"
    >
      <div className="mx-auto max-w-6xl px-6 py-16 md:px-12 md:py-40">
        <div className="mx-auto max-w-2xl text-center md:mx-0 md:text-left">
          <span className="text-xs font-medium tracking-[0.2em] text-black/50">
            what&apos;s inside
          </span>
          <h2 className="mt-4 font-heading text-4xl leading-[1.1] tracking-tight md:text-6xl">
            a feed someone actually thought about.
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-black/60">
            tap a card to bring it forward — fan it out like a deck. every
            clip was chosen by a real person. nothing here is trying to hack
            your attention. just things worth watching.
          </p>
        </div>

        <div className="mt-12 grid items-center gap-10 md:mt-20 md:grid-cols-2 md:gap-20">
          {/* Fan stack — מניפה */}
          <div className="relative flex h-[500px] items-center justify-center md:h-[640px]">
            <div className="relative h-[480px] w-[260px] md:h-[560px] md:w-[300px]">
              {examples.map((ex, i) => {
                const offset = i - active;
                const abs = Math.abs(offset);
                const isActive = offset === 0;
                const rotate = offset * FAN_ANGLE;
                const x = offset * FAN_X;
                const y = abs * FAN_Y;
                const scale = isActive ? 1 : 0.9 - abs * 0.03;
                const z = 30 - abs;
                const opacity = abs > 3 ? 0 : 1;

                return (
                  <button
                    key={ex.id}
                    onClick={() => setActive(i)}
                    aria-label={`Show ${ex.label}`}
                    className="absolute inset-0 origin-bottom overflow-hidden rounded-[32px] border border-black/10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)] transition-[transform,opacity,filter] duration-500 ease-out"
                    style={{
                      transform: `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`,
                      zIndex: z,
                      opacity,
                      filter: isActive ? "none" : "brightness(0.6)",
                    }}
                  >
                    <video
                      ref={(el) => {
                        videoRefs.current[i] = el;
                      }}
                      src={ex.src}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                    {/* phone notch */}
                    <div className="pointer-events-none absolute top-3 left-1/2 z-10 h-1.5 w-12 -translate-x-1/2 rounded-full bg-black/50" />
                    {/* active card label gradient */}
                    {isActive && (
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 pt-12 pb-4 text-left">
                        <span className="text-[10px] font-medium tracking-widest text-white/80 uppercase">
                          {ex.label}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}

              {/* Volume toggle — pinned to the active card */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setMuted((m) => !m);
                }}
                aria-label={muted ? "Unmute" : "Mute"}
                className="absolute top-4 right-4 z-40 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25"
              >
                {muted ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Description panel */}
          <div className="flex flex-col items-center justify-center md:items-start">
            <div key={current.id} className="animate-[fadeIn_400ms_ease-out] w-full text-center md:text-left">
              <span className="text-xs font-medium tracking-[0.2em] text-black/40 uppercase">
                {current.label}
              </span>
              <h3 className="mt-3 font-heading text-3xl leading-tight tracking-tight md:text-5xl">
                {current.title}
              </h3>
              <p className="mt-5 text-xl text-black/70 italic">
                {current.tagline}
              </p>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-black/60">
                {current.description}
              </p>

              {/* Pager + sound hint */}
              <div className="mt-8 flex items-center justify-center gap-6 md:justify-between">
                <div className="flex gap-2">
                  {examples.map((ex, i) => (
                    <button
                      key={ex.id}
                      onClick={() => setActive(i)}
                      aria-label={`Go to slide ${i + 1}`}
                      className={`h-1 rounded-full transition-all ${
                        i === active ? "w-10 bg-black" : "w-5 bg-black/20"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs tracking-widest text-black/40 uppercase">
                  {muted ? "Tap to unmute" : "Sound on"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
  );
}
