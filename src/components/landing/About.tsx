"use client";

import { useEffect, useRef, useState } from "react";

type Example = {
  id: string;
  src: string;
  label: string;
  title: string;
  tagline: string;
};

const examples: Example[] = [
  {
    id: "vision",
    src: "/videos/vision.mp4",
    label: "Vision",
    title: "Clean content. No bait.",
    tagline: "What's not here matters as much as what is.",
  },
  {
    id: "kobe",
    src: "/videos/kobe-bryant.mp4",
    label: "Wisdom",
    title: "Voices worth keeping.",
    tagline: "Shorts that act like quiet conversations.",
  },
  {
    id: "denzel",
    src: "/videos/denzel-washington.mp4",
    label: "Stories",
    title: "Real stories. Slow burn.",
    tagline: "From humble beginnings to lasting impact.",
  },
  {
    id: "past-self",
    src: "/videos/past-self-proud.mp4",
    label: "Reflection",
    title: "Make your past self proud.",
    tagline: "A feed that points you back at yourself.",
  },
];

export function About() {
  const [active, setActive] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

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

  useEffect(() => {
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      if (i === active && inView) {
        v.currentTime = 0;
        v.play().catch(() => {});
      } else {
        v.pause();
        if (i !== active) v.currentTime = 0;
      }
    });
  }, [active, inView]);

  const current = examples[active];

  return (
    <section
      id="videos"
      ref={sectionRef}
      className="relative bg-white text-black"
    >
      <div className="mx-auto max-w-6xl px-6 py-28 md:px-12 md:py-40">
        <span className="text-xs font-medium tracking-[0.2em] text-black/50 uppercase">
          About the project
        </span>

        <h2 className="mt-4 max-w-3xl font-heading text-4xl leading-[1.1] tracking-tight md:text-6xl">
          Your attention is yours.
          <br />
          <span className="text-black/40">Take it back.</span>
        </h2>

        <div className="mt-16 grid items-start gap-12 md:grid-cols-2 md:gap-20">
          {/* Left: explanation */}
          <div className="flex flex-col gap-8">
            <p className="text-lg leading-relaxed text-black/70">
              Reset is built on a single idea: scrolling shouldn&apos;t feel
              like losing time. We make a feed designed to leave you a little
              better than it found you — calmer, sharper, more centered.
            </p>
            <p className="text-lg leading-relaxed text-black/70">
              No infinite outrage. No half-naked thumbnails. No engagement
              bait. Just stoic thought, ancient wisdom, and the kind of short
              videos you actually want to remember.
            </p>

            <div className="pt-2">
              <span className="text-xs font-medium tracking-[0.2em] text-black/40 uppercase">
                {current.label}
              </span>
              <h3 className="mt-2 font-heading text-2xl leading-tight tracking-tight md:text-3xl">
                {current.title}
              </h3>
              <p className="mt-3 text-base text-black/60 italic">
                {current.tagline}
              </p>

              <div className="mt-6 flex gap-2">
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
            </div>
          </div>

          {/* Right: video stack */}
          <div className="flex justify-center md:justify-end">
            <div className="flex gap-3 md:gap-4">
              {examples.map((ex, i) => {
                const isActive = i === active;
                return (
                  <button
                    key={ex.id}
                    onClick={() => setActive(i)}
                    aria-label={`Show ${ex.label} example`}
                    className={`group relative overflow-hidden rounded-[24px] border transition-all duration-500 ease-out ${
                      isActive
                        ? "h-[420px] w-[210px] border-black/15 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)] md:h-[500px] md:w-[250px]"
                        : "h-[110px] w-[58px] border-black/10 opacity-60 hover:opacity-90 md:h-[130px] md:w-[70px]"
                    }`}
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
                    {isActive && (
                      <div className="pointer-events-none absolute top-2 left-1/2 z-10 h-1.5 w-12 -translate-x-1/2 rounded-full bg-black/30" />
                    )}
                    <div
                      className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pt-8 pb-3 text-left transition-opacity ${
                        isActive ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      <span className="text-[10px] font-medium tracking-widest text-white/80 uppercase">
                        {ex.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
