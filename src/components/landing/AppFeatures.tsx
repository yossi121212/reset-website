"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type TabId = "feed" | "playlist";

// ─── Feed demo items (quote → video → quote → video → quote) ────────────
type FeedItem =
  | {
      kind: "quote";
      body: string;
      source: string;
      category: "stoic" | "psalm" | "philosophical" | "motivational";
      image: string;
    }
  | { kind: "video"; src: string; source: string };

const FEED_ITEMS: FeedItem[] = [
  {
    kind: "quote",
    body: "You have power over your mind — not outside events. Realize this, and you will find strength.",
    source: "Marcus Aurelius",
    category: "stoic",
    image:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80&auto=format&fit=crop",
  },
  {
    kind: "video",
    src: "/videos/kobe-bryant.mp4",
    source: "Kobe Bryant",
  },
  {
    kind: "quote",
    body: "He who has a why to live can bear almost any how.",
    source: "Viktor Frankl",
    category: "philosophical",
    image:
      "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=1200&q=80&auto=format&fit=crop",
  },
  {
    kind: "video",
    src: "/videos/past-self-proud.mp4",
    source: "Make your past self proud",
  },
  {
    kind: "quote",
    body: "Discipline equals freedom.",
    source: "Jocko Willink",
    category: "motivational",
    image:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&q=80&auto=format&fit=crop",
  },
];

const PLAYLIST_ITEMS = [
  { src: "/videos/denzel-washington.mp4", source: "Denzel Washington" },
  { src: "/videos/vision.mp4", source: "Give yourself to the vision" },
];

const QUOTE_TRACKS = [
  "/audio/in-this-shirt.mp3",
  "/audio/interstellar.mp3",
  "/audio/another-love.mp3",
];

const FEED_INTERVAL = 3200;
const PLAYLIST_INTERVAL = 4500;

const categoryLabel: Record<string, string> = {
  stoic: "Stoic",
  psalm: "Psalm",
  proverb: "Proverb",
  philosophical: "Philosophical",
  motivational: "Motivational",
};

const palettes: Record<string, string[]> = {
  stoic: ["#fef3c7", "#fbbf24", "#fffbeb"],
  psalm: ["#dbeafe", "#93c5fd", "#eff6ff"],
  proverb: ["#d1fae5", "#6ee7b7", "#ecfdf5"],
  philosophical: ["#ede9fe", "#c4b5fd", "#f5f3ff"],
  motivational: ["#fee2e2", "#fca5a5", "#fff1f2"],
};

export function AppFeatures() {
  const [active, setActive] = useState<TabId>("feed");
  const [muted, setMuted] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  const [feedIndex, setFeedIndex] = useState(0);
  const [playlistIndex, setPlaylistIndex] = useState(0);
  const [playlistProgress, setPlaylistProgress] = useState(0);

  const playlistVideoRef = useRef<HTMLVideoElement>(null);
  const feedVideoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const quoteAudioRef = useRef<HTMLAudioElement>(null);

  // Stable random track per mount
  const ambientTrack = useMemo(
    () => QUOTE_TRACKS[Math.floor(Math.random() * QUOTE_TRACKS.length)],
    [],
  );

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

  // ── Feed auto-scroll loop ────────────────────────────────────────────
  useEffect(() => {
    if (active !== "feed" || !inView) return;
    const id = setInterval(() => {
      setFeedIndex((i) => (i + 1) % FEED_ITEMS.length);
    }, FEED_INTERVAL);
    return () => clearInterval(id);
  }, [active, inView]);

  // Play/pause feed videos based on which slide is showing + audio policy
  useEffect(() => {
    if (active !== "feed") return;
    const current = FEED_ITEMS[feedIndex];
    feedVideoRefs.current.forEach((v, i) => {
      if (!v) return;
      const isActive = i === feedIndex;
      v.muted = isActive ? muted : true;
      if (isActive && inView) v.play().catch(() => {});
      else {
        v.pause();
        if (!isActive) v.currentTime = 0;
      }
    });

    // Quote slide → play ambient music when unmuted
    const audio = quoteAudioRef.current;
    if (!audio) return;
    if (current.kind === "quote" && !muted && inView) {
      if (audio.src.indexOf(ambientTrack) === -1) audio.src = ambientTrack;
      audio.volume = 0.35;
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [feedIndex, active, inView, muted, ambientTrack]);

  // ── Playlist auto-advance + progress ─────────────────────────────────
  useEffect(() => {
    if (active !== "playlist" || !inView) {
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
  }, [active, inView, playlistIndex]);

  // Play active playlist video w/ mute state
  useEffect(() => {
    if (active !== "playlist") return;
    const v = playlistVideoRef.current;
    if (!v) return;
    v.muted = muted;
    v.currentTime = 0;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [playlistIndex, active, inView, muted]);

  // Pause ambient music when switching away from feed
  useEffect(() => {
    if (active === "playlist" && quoteAudioRef.current) {
      quoteAudioRef.current.pause();
    }
  }, [active]);

  const tabs: { id: TabId; label: string }[] = [
    { id: "feed", label: "Feed" },
    { id: "playlist", label: "Playlist" },
  ];

  const copy =
    active === "feed"
      ? {
          eyebrow: "Scroll feed",
          title: "A scroll that gives back.",
          tagline: "Quotes and stories on a slow, intentional feed.",
          description:
            "Open Reset and land on a quiet snap-scroll. Stoic quotes — softened by a photo, a tint of color, and an ambient track — sit between short clips. Tap the speaker to hear it.",
        }
      : {
          eyebrow: "Stories-style playlist",
          title: "Press play. Pocket the phone.",
          tagline: "Voices that push you while you move.",
          description:
            "A stories-style queue of short, hands-free clips for the gym, the run, the morning walk. Tap to unmute and the voices push you forward.",
        };

  return (
    <section
      ref={sectionRef}
      className="relative bg-stone-50 text-black"
    >
      <div className="mx-auto max-w-6xl px-6 py-16 md:px-12 md:py-40">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-medium tracking-[0.2em] text-black/50 uppercase">
            two ways to reset
          </span>
          <h2 className="mt-4 font-heading text-4xl leading-[1.1] tracking-tight md:text-6xl">
            one app. two quiet habits.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-black/60">
            A feed for when you sit still. A playlist for when you move.
          </p>
        </div>

        {/* Tabs */}
        <div className="mt-10 flex justify-center md:mt-14">
          <div
            role="tablist"
            aria-label="App features"
            className="inline-flex rounded-full border border-black/10 bg-white p-1 shadow-sm"
          >
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={active === t.id}
                onClick={() => setActive(t.id)}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition-colors md:px-7 ${
                  active === t.id
                    ? "bg-black text-white"
                    : "text-black/60 hover:text-black"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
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

              {/* ─── FEED ─────────────────────────────────────────── */}
              <div
                className={`absolute inset-0 transition-opacity duration-500 ${
                  active === "feed" ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                <div
                  className="absolute inset-0 transition-transform duration-700 ease-in-out"
                  style={{ transform: `translateY(-${feedIndex * 100}%)` }}
                >
                  {FEED_ITEMS.map((item, i) => (
                    <div key={i} className="relative h-full w-full overflow-hidden">
                      {item.kind === "video" ? (
                        <>
                          <video
                            ref={(el) => {
                              feedVideoRefs.current[i] = el;
                            }}
                            src={item.src}
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            className="h-full w-full object-cover"
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-5 pb-6 pt-16">
                            <span className="text-[11px] font-medium tracking-widest text-white/90 uppercase">
                              {item.source}
                            </span>
                          </div>
                        </>
                      ) : (
                        <QuoteSlide item={item} />
                      )}
                    </div>
                  ))}
                </div>

                {/* Page-indicator dots */}
                <div className="absolute right-3 top-1/2 z-30 flex -translate-y-1/2 flex-col gap-1.5">
                  {FEED_ITEMS.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 w-1.5 rounded-full transition-colors ${
                        i === feedIndex ? "bg-white" : "bg-white/30"
                      }`}
                    />
                  ))}
                </div>

                {/* Tiny live label */}
                <div className="absolute top-6 left-4 z-30">
                  <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-medium tracking-widest text-white uppercase backdrop-blur-md">
                    {FEED_ITEMS[feedIndex].kind === "quote" ? "Quote" : "Clip"}
                  </span>
                </div>
              </div>

              {/* ─── PLAYLIST (stories-style) ─────────────────────── */}
              <div
                className={`absolute inset-0 transition-opacity duration-500 ${
                  active === "playlist" ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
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

              {/* Shared ambient audio element for quote slides */}
              <audio ref={quoteAudioRef} loop preload="auto" />
            </div>
          </div>

          {/* Copy */}
          <div
            key={`copy-${active}`}
            className="animate-[fadeIn_400ms_ease-out] text-center md:text-left"
          >
            <span className="text-xs font-medium tracking-[0.2em] text-black/40 uppercase">
              {copy.eyebrow}
            </span>
            <h3 className="mt-3 font-heading text-3xl leading-tight tracking-tight md:text-5xl">
              {copy.title}
            </h3>
            <p className="mt-5 text-xl italic text-black/70">
              {copy.tagline}
            </p>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-black/60">
              {copy.description}
            </p>
            <p className="mt-4 text-xs tracking-widest text-black/40 uppercase">
              {muted ? "Tap the speaker to hear it" : "Sound on"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Quote slide (mirrors QuoteCard look) ─────────────────────────────
function QuoteSlide({
  item,
}: {
  item: Extract<FeedItem, { kind: "quote" }>;
}) {
  const colors = palettes[item.category] ?? palettes.stoic;
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden px-6">
      {/* Nature photo */}
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${item.image})` }}
      />

      {/* Mesh blobs — category mood */}
      {colors.map((color, i) => (
        <div
          key={i}
          aria-hidden
          className="pointer-events-none absolute rounded-full mix-blend-soft-light"
          style={{
            backgroundColor: color,
            width: "70%",
            height: "70%",
            left: `${15 + i * 20}%`,
            top: `${10 + i * 18}%`,
            translate: "-50% -50%",
            filter: "blur(60px)",
            opacity: 0.55,
          }}
        />
      ))}

      {/* Dark gradient for legibility */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-black/40 to-black/60"
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <p className="max-w-[14rem] text-lg font-light leading-snug tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] md:text-xl">
          &ldquo;{item.body}&rdquo;
        </p>
        <div className="mt-5 flex flex-col items-center gap-2">
          <span className="text-xs font-medium tracking-wide text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
            {item.source}
          </span>
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] tracking-widest uppercase text-white/90 backdrop-blur-md">
            {categoryLabel[item.category]}
          </span>
        </div>
      </div>
    </div>
  );
}
