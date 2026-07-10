"use client";

import { useEffect, useRef, useState } from "react";

// ─── Playlist items — one motivational video after another ─────────────
const PLAYLIST_ITEMS = [
  { src: "/videos/denzel-washington.mp4", source: "Denzel Washington" },
  { src: "/videos/kobe-bryant.mp4", source: "Kobe Bryant" },
  { src: "/videos/roger-federer.mp4", source: "Roger Federer" },
  { src: "/videos/vision.mp4", source: "Give yourself to the vision" },
  { src: "/videos/sheryl-lee-ralph.mp4", source: "Sheryl Lee Ralph" },
  { src: "/videos/past-self-proud.mp4", source: "Make your past self proud" },
];

const PLAYLIST_INTERVAL = 4500;

export function AppFeatures() {
  const [muted, setMuted] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  const [playlistIndex, setPlaylistIndex] = useState(0);
  const [playlistProgress, setPlaylistProgress] = useState(0);

  const playlistVideoRef = useRef<HTMLVideoElement>(null);

  // Pause everything when section is offscreen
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

  // Auto-advance through the playlist + drive the progress bar
  useEffect(() => {
    if (!inView) {
      setPlaylistProgress(0);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const pct = Math.min(1, (now - start) / PLAYLIST_INTERVAL);
      setPlaylistProgress(pct);
      if (pct < 1) raf = requestAnimationFrame(tick);
      else setPlaylistIndex((i) => (i + 1) % PLAYLIST_ITEMS.length);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, playlistIndex]);

  // Play the active video with the current mute state
  useEffect(() => {
    const v = playlistVideoRef.current;
    if (!v) return;
    v.muted = muted;
    v.currentTime = 0;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [playlistIndex, inView, muted]);

  return (
    <section ref={sectionRef} className="relative bg-stone-50 text-black">
      <div className="mx-auto max-w-6xl px-6 py-16 md:px-12 md:py-40">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-medium tracking-[0.2em] text-black/50 uppercase">
            What&apos;s inside
          </span>
          <h2 className="mt-4 font-heading text-4xl leading-[1.1] tracking-tight md:text-6xl">
            Press play. Let it carry you.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-black/60">
            One uplifting video flows into the next — a playlist someone
            actually thought about. No nudity, no rage bait, no jealousy traps.
            Just voices that leave you better than they found you.
          </p>
        </div>

        {/* Phone + copy */}
        <div className="mt-10 grid items-center gap-10 md:mt-16 md:grid-cols-2 md:gap-20">
          {/* Phone mockup */}
          <div className="flex justify-center md:justify-end">
            <div className="relative h-[560px] w-[280px] overflow-hidden rounded-[36px] border border-black/10 bg-black shadow-[0_30px_80px_-20px_rgba(0,0,0,0.35)] md:h-[640px] md:w-[320px]">
              {/* notch */}
              <div className="pointer-events-none absolute top-3 left-1/2 z-40 h-1.5 w-12 -translate-x-1/2 rounded-full bg-black/70" />

              {/* Mute toggle — always in top-right */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setMuted((m) => !m);
                }}
                aria-label={muted ? "Unmute preview" : "Mute preview"}
                className="absolute top-6 right-4 z-40 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-colors hover:bg-white/30"
              >
                {muted ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                )}
              </button>

              {/* Stories-style playlist */}
              <video
                ref={playlistVideoRef}
                key={`pl-${playlistIndex}`}
                src={PLAYLIST_ITEMS[playlistIndex].src}
                muted
                loop
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />

              {/* Stories progress bars */}
              <div className="absolute inset-x-3 top-7 z-30 flex gap-1">
                {PLAYLIST_ITEMS.map((_, i) => (
                  <div
                    key={i}
                    className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-white/30"
                  >
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-white"
                      style={{
                        width:
                          i < playlistIndex
                            ? "100%"
                            : i === playlistIndex
                              ? `${playlistProgress * 100}%`
                              : "0%",
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Counter */}
              <div className="absolute left-4 top-12 z-30">
                <span className="text-[10px] font-medium tracking-widest text-white/70 uppercase drop-shadow">
                  {playlistIndex + 1} / {PLAYLIST_ITEMS.length}
                </span>
              </div>

              {/* Source label */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-5 pb-6 pt-16">
                <span className="text-[11px] font-medium tracking-widest text-white/90 uppercase">
                  {PLAYLIST_ITEMS[playlistIndex].source}
                </span>
              </div>
            </div>
          </div>

          {/* Copy */}
          <div className="text-center md:text-left">
            <span className="text-xs font-medium tracking-[0.2em] text-black/40 uppercase">
              The playlist
            </span>
            <h3 className="mt-3 font-heading text-3xl leading-tight tracking-tight md:text-5xl">
              Voices that push you forward.
            </h3>
            <p className="mt-5 text-xl italic text-black/70">
              Short, hands-free clips — one flowing into the next.
            </p>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-black/60">
              Athletes, thinkers, and everyday people sharing what they wish
              they&apos;d known earlier. Press play for the gym, the run, or a
              quiet morning — and let the voices in.
            </p>

            {/* Content variety */}
            <ul className="mt-7 flex flex-wrap justify-center gap-2 md:justify-start">
              {["Vision", "Wisdom", "Stories", "Reflection"].map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-black/10 px-3.5 py-1.5 text-xs font-medium tracking-wide text-black/60"
                >
                  {tag}
                </li>
              ))}
            </ul>

            <p className="mt-6 text-xs tracking-widest text-black/40 uppercase">
              {muted ? "Tap the speaker to hear it" : "Sound on"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
