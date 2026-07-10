"use client";

import { useEffect, useRef, useState } from "react";

// One post in the mock feed. Nothing explicit ever renders — the "bad"
// content is suggested with a blurred gradient + a category label + a
// reaction emoji, so the idea lands without the imagery.
type Post = {
  phase: "doom" | "reset";
  label: string;
  emoji: string;
  mood: number; // 0 (rock bottom) → 100 (lifted)
  thumb: string; // tailwind gradient
  blur?: boolean;
};

const FEED: Post[] = [
  // The descent — each swipe leaves you a little worse.
  { phase: "doom", label: "Just five minutes…", emoji: "🙂", mood: 68, thumb: "from-sky-300 to-blue-400" },
  { phase: "doom", label: "Thirst trap", emoji: "🥵", mood: 50, thumb: "from-pink-400 to-rose-500", blur: true },
  { phase: "doom", label: "Everyone's winning but you", emoji: "😒", mood: 36, thumb: "from-amber-300 to-orange-500" },
  { phase: "doom", label: "Rage bait", emoji: "😠", mood: 22, thumb: "from-red-500 to-red-700" },
  { phase: "doom", label: "Doom headlines", emoji: "😟", mood: 12, thumb: "from-zinc-500 to-zinc-700" },
  { phase: "doom", label: "An hour gone", emoji: "😩", mood: 5, thumb: "from-zinc-700 to-zinc-900" },
  // The lift — Reset takes you the other way.
  { phase: "reset", label: "Take a breath", emoji: "😮‍💨", mood: 34, thumb: "from-teal-300 to-emerald-400" },
  { phase: "reset", label: "A voice that lifts you", emoji: "🙂", mood: 56, thumb: "from-emerald-300 to-green-400" },
  { phase: "reset", label: "Something to be grateful for", emoji: "😊", mood: 78, thumb: "from-lime-300 to-emerald-400" },
  { phase: "reset", label: "You feel lighter", emoji: "✨", mood: 94, thumb: "from-amber-200 to-emerald-300" },
];

const STEP_MS = 1900;

// Red at the bottom, amber in the middle, green up top.
function moodColor(mood: number) {
  const hue = Math.round((mood / 100) * 130); // 0 = red, 130 = green
  return `hsl(${hue}, 78%, 48%)`;
}

export function DoomToResetPhone() {
  const [i, setI] = useState(0);
  const [inView, setInView] = useState(false);

  const wrapRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
  }, []);

  // Only run while it's on screen.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const o = new IntersectionObserver(
      ([e]) => setInView(e.isIntersecting),
      { threshold: 0.3 },
    );
    o.observe(el);
    return () => o.disconnect();
  }, []);

  // Auto-advance through the feed, looping forever.
  useEffect(() => {
    if (!inView) return;
    const t = setInterval(() => setI((p) => (p + 1) % FEED.length), STEP_MS);
    return () => clearInterval(t);
  }, [inView]);

  // Glide the active post to the centre of the screen.
  useEffect(() => {
    const c = scrollRef.current;
    const card = cardRefs.current[i];
    if (!c || !card) return;
    const top = card.offsetTop - c.clientHeight / 2 + card.clientHeight / 2;
    // i === 0 means we just wrapped — snap instead of scrolling all the way back.
    c.scrollTo({
      top,
      behavior: i === 0 || reduced.current ? "auto" : "smooth",
    });
  }, [i]);

  const cur = FEED[i];
  const isReset = cur.phase === "reset";
  const color = moodColor(cur.mood);
  // Tint the whole screen toward the mood: red when low, green when high.
  const extreme = Math.abs(cur.mood - 50) / 50; // 0 neutral → 1 extreme
  const tintOpacity = 0.14 + extreme * 0.32;

  return (
    <div ref={wrapRef} className="flex flex-col items-center">
      {/* Mood meter — sits above the phone, tracking how you feel in real time */}
      <div className="mb-8 w-[280px] md:w-[300px]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl leading-none transition-transform duration-500">
              {cur.emoji}
            </span>
            <span className="text-[11px] font-semibold tracking-[0.2em] text-black/45 uppercase">
              Your mood
            </span>
          </div>
          <span
            className="text-sm font-bold tabular-nums transition-colors duration-500"
            style={{ color }}
          >
            {cur.mood}
          </span>
        </div>
        <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-black/[0.08]">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{ width: `${cur.mood}%`, backgroundColor: color }}
          />
        </div>
      </div>

      {/* Phone */}
      <div className="relative h-[560px] w-[280px] overflow-hidden rounded-[36px] border border-black/10 bg-black shadow-[0_30px_80px_-20px_rgba(0,0,0,0.4)] md:h-[600px] md:w-[300px]">
        {/* Screen base — dark while doomscrolling, bright white once Reset takes over */}
        <div
          className="pointer-events-none absolute inset-0 z-0 transition-colors duration-1000"
          style={{ backgroundColor: isReset ? "#ffffff" : "#0b0b0c" }}
        />

        {/* notch */}
        <div
          className="pointer-events-none absolute top-3 left-1/2 z-40 h-1.5 w-12 -translate-x-1/2 rounded-full transition-colors duration-700"
          style={{ backgroundColor: isReset ? "rgba(0,0,0,0.15)" : "rgba(255,255,255,0.7)" }}
        />

        {/* Mood tint over the whole screen */}
        <div
          className="pointer-events-none absolute inset-0 z-20 transition-colors duration-700"
          style={{ backgroundColor: color, opacity: tintOpacity, mixBlendMode: "soft-light" }}
        />

        {/* Feed */}
        <div
          ref={scrollRef}
          className="absolute inset-0 z-10 overflow-hidden"
          style={{ scrollbarWidth: "none" }}
        >
          <div className="flex flex-col gap-3 px-3" style={{ paddingTop: 220, paddingBottom: 220 }}>
            {FEED.map((post, idx) => {
              const active = idx === i;
              return (
                <div
                  key={idx}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className={`overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-black/5 transition-all duration-500 ${
                    active ? "scale-100 opacity-100" : "scale-[0.92] opacity-40"
                  }`}
                >
                  {/* Thumbnail */}
                  <div className={`relative h-[130px] w-full bg-gradient-to-br ${post.thumb}`}>
                    {post.blur && (
                      <div className="absolute inset-0 backdrop-blur-md" />
                    )}
                    {/* soft light bloom */}
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "radial-gradient(ellipse 70% 60% at 30% 25%, rgba(255,255,255,0.4) 0%, transparent 60%)",
                      }}
                    />
                    {/* reaction emoji */}
                    <div className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-lg backdrop-blur-sm">
                      {post.emoji}
                    </div>
                  </div>
                  {/* Caption */}
                  <div className="flex items-center justify-between px-3 py-2.5">
                    <span className="text-[13px] font-medium text-black/80">
                      {post.label}
                    </span>
                    <span className="text-[9px] font-semibold tracking-widest text-black/30 uppercase">
                      {post.phase === "doom" ? "Feed" : "Reset"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Status chip — names what you're in. Flips to "Reset" on the turn. */}
        <div className="absolute inset-x-0 top-0 z-30 flex justify-center pt-7">
          <div
            className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.15em] uppercase backdrop-blur-sm transition-colors duration-700"
            style={{
              backgroundColor: isReset ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.12)",
              color: isReset ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.85)",
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
            {isReset ? "Reset" : "Endless feed"}
          </div>
        </div>

        {/* Announcement — pops in the moment Reset takes over */}
        {isReset && (
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-40 flex -translate-y-1/2 justify-center">
            <div className="reset-anno-badge rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_30px_-6px_rgba(0,0,0,0.5)]">
              Switched to Reset ✨
            </div>
          </div>
        )}

        {/* Bottom gradient for depth — only while the screen is dark */}
        {!isReset && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-24 bg-gradient-to-t from-black/50 to-transparent transition-opacity duration-700" />
        )}
      </div>

      {/* Caption under the phone — flips from the long-term cost to the long-term lift */}
      <p
        key={cur.phase}
        className="mt-7 max-w-sm text-center text-sm leading-relaxed text-black/60"
      >
        {cur.phase === "doom" ? (
          <>
            It&apos;s not just a wasted hour. Day after day, it{" "}
            <span className="font-medium text-black/80">
              rewires how you see yourself
            </span>{" "}
            — the comparison, the anxiety, the quiet damage that stays.
          </>
        ) : (
          <>
            Reset works the other way — small lifts that add up, until it{" "}
            <span className="font-medium text-black/80">
              changes how you feel for good.
            </span>
          </>
        )}
      </p>

      {/* Motion for the announcement badge */}
      <style>{`
        @keyframes reset-anno-pop {
          0% { opacity: 0; transform: scale(0.8); }
          14% { opacity: 1; transform: scale(1.04); }
          28% { transform: scale(1); }
          72% { opacity: 1; }
          100% { opacity: 0; transform: scale(1); }
        }
        .reset-anno-badge {
          animation: reset-anno-pop 2.6s ease forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .reset-anno-badge { animation: none; }
        }
      `}</style>
    </div>
  );
}
