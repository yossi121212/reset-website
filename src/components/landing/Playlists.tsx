// Shared icon frame — keeps every cover glyph consistent.
function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-full w-full"
    >
      {children}
    </svg>
  );
}

// Mood-based playlists — the Spotify idea, applied to your headspace.
// They drift by in one endless, smooth row so the shelf feels alive.
const PLAYLISTS = [
  {
    name: "The Grind",
    tagline: "For the gym",
    description: "Fire before the first rep. Voices that make you go harder.",
    gradient: "from-orange-500 via-red-500 to-rose-600",
    // Dumbbell
    icon: (
      <Icon>
        <path d="M6.5 6.5 17.5 17.5" />
        <path d="m21 21-1-1" />
        <path d="m3 3 1 1" />
        <path d="m18 22 4-4" />
        <path d="m2 6 4-4" />
        <path d="m3 10 7-7" />
        <path d="m14 21 7-7" />
      </Icon>
    ),
  },
  {
    name: "Starting Over",
    tagline: "After a breakup",
    description: "You're not broken. A gentle way back to yourself.",
    gradient: "from-rose-400 via-pink-500 to-fuchsia-600",
    // Cracked heart
    icon: (
      <Icon>
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        <path d="M12 5 9.5 9l3 3-2.5 4" />
      </Icon>
    ),
  },
  {
    name: "Carrying On",
    tagline: "After a loss",
    description: "Grief, held gently. Words for the heaviest days.",
    gradient: "from-slate-500 via-indigo-500 to-blue-700",
    // Feather
    icon: (
      <Icon>
        <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
        <line x1="16" y1="8" x2="2" y2="22" />
        <line x1="17.5" y1="15" x2="9" y2="15" />
      </Icon>
    ),
  },
  {
    name: "Kept",
    tagline: "Faith-oriented",
    description: "Anchored in something bigger than the moment.",
    gradient: "from-amber-400 via-yellow-500 to-orange-500",
    // Anchor
    icon: (
      <Icon>
        <circle cx="12" cy="5" r="3" />
        <line x1="12" y1="22" x2="12" y2="8" />
        <path d="M5 12H2a10 10 0 0 0 20 0h-3" />
      </Icon>
    ),
  },
  {
    name: "In Their Words",
    tagline: "The greatest athletes",
    description: "Champions on what it really took. Unfiltered.",
    gradient: "from-emerald-500 via-teal-500 to-cyan-600",
    // Trophy
    icon: (
      <Icon>
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </Icon>
    ),
  },
  {
    name: "Just Breathe",
    tagline: "Pure nature",
    description: "Oceans, forests, open sky. Nothing to do but exhale.",
    gradient: "from-green-500 via-emerald-500 to-lime-500",
    // Leaf
    icon: (
      <Icon>
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </Icon>
    ),
  },
];

type Playlist = (typeof PLAYLISTS)[number];

// One card. Rendered twice across the track for a seamless loop, so the
// duplicated copies are hidden from assistive tech.
function PlaylistCard({ p, ariaHidden }: { p: Playlist; ariaHidden?: boolean }) {
  return (
    <article
      aria-hidden={ariaHidden}
      className="group mr-4 w-[240px] flex-none md:mr-6 md:w-[260px]"
    >
      {/* Cover art */}
      <div
        className={`relative aspect-square w-full overflow-hidden rounded-2xl bg-gradient-to-br ${p.gradient} shadow-[0_10px_30px_-12px_rgba(0,0,0,0.4)]`}
      >
        {/* Soft light bloom for depth */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 30% 20%, rgba(255,255,255,0.35) 0%, transparent 60%)",
          }}
        />

        {/* Themed glyph — centered like album art */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-16 w-16 text-white/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)] transition-transform duration-500 group-hover:scale-110">
            {p.icon}
          </div>
        </div>

        {/* Tagline etched on the cover */}
        <span className="absolute left-4 top-4 text-[10px] font-semibold tracking-[0.2em] text-white/80 uppercase drop-shadow-sm">
          {p.tagline}
        </span>

        {/* Play button — lifts in on hover */}
        <div className="absolute bottom-3 right-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black text-white shadow-lg">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <polygon points="6 4 20 12 6 20 6 4" />
            </svg>
          </span>
        </div>
      </div>

      {/* Meta */}
      <div className="mt-3.5 px-1 md:mt-4">
        <h3 className="font-heading text-lg leading-tight tracking-tight md:text-xl">
          {p.name}
        </h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-black/55 md:text-sm">
          {p.description}
        </p>
      </div>
    </article>
  );
}

export function Playlists() {
  // Two passes of the list so the row can loop without a visible seam.
  const loop = [...PLAYLISTS, ...PLAYLISTS];

  return (
    <section className="relative overflow-hidden bg-white text-black">
      {/* Header */}
      <div className="mx-auto max-w-2xl px-6 pt-16 text-center md:pt-40">
        <span className="text-xs font-medium tracking-[0.2em] text-black/50 uppercase">
          Playlists
        </span>
        <h2 className="mt-4 font-heading text-4xl leading-[1.1] tracking-tight md:text-6xl">
          A playlist for every headspace.
        </h2>
        <p className="mt-6 text-lg leading-relaxed text-black/60">
          However you show up — wired, heartbroken, searching, or just needing
          air — there&apos;s a set of voices ready for it. Press play and let the
          right ones find you.
        </p>
      </div>

      {/* Full-bleed marquee — cards drift off the edges and loop forever.
          Edge masks melt them out smoothly instead of a hard cut. */}
      <div
        className="reset-marquee mt-12 md:mt-16"
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, #000 6%, #000 94%, transparent 100%)",
          maskImage:
            "linear-gradient(to right, transparent 0%, #000 6%, #000 94%, transparent 100%)",
        }}
      >
        <div className="reset-marquee-track flex w-max">
          {loop.map((p, i) => (
            <PlaylistCard key={i} p={p} ariaHidden={i >= PLAYLISTS.length} />
          ))}
        </div>
      </div>

      {/* Footnote */}
      <div className="mx-auto max-w-xl px-6 pb-16 pt-12 text-center md:pb-40 md:pt-16">
        <p className="text-xs tracking-widest text-black/40 uppercase">
          New playlists added every week
        </p>
      </div>

      {/* Motion — one continuous scroll, paused on hover, off for
          reduced-motion visitors. */}
      <style>{`
        @keyframes reset-marquee-scroll {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-50%, 0, 0); }
        }
        .reset-marquee-track {
          animation: reset-marquee-scroll 45s linear infinite;
          will-change: transform;
        }
        .reset-marquee:hover .reset-marquee-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .reset-marquee-track { animation: none; }
        }
      `}</style>
    </section>
  );
}
