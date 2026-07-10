"use client";

import { useState, useRef, useEffect } from "react";

const VOLUME = 0.4;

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
    id: "rabbis",
    src: "/videos/youtube-yrawah.mp4",
    label: "רבנים",
    title: "שיחות שמרוממות.",
    tagline: "רבנים שמדברים בגובה העיניים.",
    description:
      "שיעורים, סיפורים ומחשבות מרבנים מודרניים — בלי הטפות, בלי קשיחות. רק חוכמה רכה שמשאירה אותך מורם.",
  },
  {
    id: "tehillim",
    src: "/videos/youtube-yrawah.mp4",
    label: "תהילים",
    title: "מילים שמרגיעות.",
    tagline: "פרקי תהילים בקריאה רכה.",
    description:
      "תהילים בקריאה מודרנית — לבד, או עם רקע של טבע וניגון. רגע של נוכחות באמצע היום.",
  },
  {
    id: "quotes",
    src: "/videos/youtube-yrawah.mp4",
    label: "ציטוטים",
    title: "חוכמה בשורה אחת.",
    tagline: "ציטוטים יהודיים בעיבוד עכשווי.",
    description:
      "מנחמן מברסלב ועד הרב סקס — ציטוטים שעוצרים אותך לחשוב, בלי לחנך אותך.",
  },
  {
    id: "niggun",
    src: "/videos/youtube-yrawah.mp4",
    label: "ניגון",
    title: "צלילים שמתחברים.",
    tagline: "ניגונים חסידיים בעיבוד חדש.",
    description:
      "ניגונים יהודיים — מסורתיים, מודרניים, או אינסטרומנטליים. רקע למה שאתה עושה, או רגע של שקט.",
  },
];

// Fan geometry (מניפה)
const FAN_ANGLE = 5;
const FAN_X = 22;
const FAN_Y = 8;

export default function PenimiPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  );

  // Hero video state
  const [heroMuted, setHeroMuted] = useState(true);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const hasInteractedRef = useRef(false);
  const heroInViewRef = useRef(true);

  // Showcase state
  const [active, setActive] = useState(Math.floor((examples.length - 1) / 2));
  const [muted, setMuted] = useState(true);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const showcaseRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  const next = () => setActive((a) => Math.min(a + 1, examples.length - 1));
  const prev = () => setActive((a) => Math.max(a - 1, 0));

  const touchStartX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      // RTL: swipe left = next, swipe right = prev (mirrored from LTR)
      if (dx < 0) next();
      else prev();
    }
    touchStartX.current = null;
  };

  // Hero autoplay
  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(() => {});
    const onCanPlay = () => {
      if (video.paused) video.play().catch(() => {});
    };
    video.addEventListener("canplay", onCanPlay);
    return () => video.removeEventListener("canplay", onCanPlay);
  }, []);

  // Unmute hero on interaction
  useEffect(() => {
    const unmute = () => {
      hasInteractedRef.current = true;
      const video = heroVideoRef.current;
      if (!video) return;
      if (heroInViewRef.current) {
        video.muted = false;
        video.volume = VOLUME;
        video.play().catch(() => {});
        setHeroMuted(false);
      }
    };
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    events.forEach((ev) =>
      window.addEventListener(ev, unmute, { once: true, passive: true }),
    );
    return () =>
      events.forEach((ev) => window.removeEventListener(ev, unmute));
  }, []);

  // Hero in/out of view
  useEffect(() => {
    const section = heroRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        heroInViewRef.current = entry.isIntersecting;
        const video = heroVideoRef.current;
        if (!video) return;
        if (entry.isIntersecting) {
          if (hasInteractedRef.current) {
            video.muted = false;
            video.volume = VOLUME;
            setHeroMuted(false);
          }
        } else {
          video.muted = true;
          setHeroMuted(true);
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Showcase in view
  useEffect(() => {
    const el = showcaseRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Keyboard arrows for showcase (RTL — flip arrow keys)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!inView) return;
      if (e.key === "ArrowLeft") next();
      if (e.key === "ArrowRight") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inView]);

  // Active showcase video plays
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

  function toggleHeroSound() {
    hasInteractedRef.current = true;
    if (!heroVideoRef.current) return;
    heroVideoRef.current.muted = !heroVideoRef.current.muted;
    if (!heroVideoRef.current.muted) {
      heroVideoRef.current.volume = VOLUME;
      heroVideoRef.current.play().catch(() => {});
    }
    setHeroMuted(heroVideoRef.current.muted);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setStatus("error");
      return;
    }
    setStatus("loading");
    setTimeout(() => setStatus("done"), 700);
  }

  function scrollToSignup() {
    document.getElementById("signup")?.scrollIntoView({ behavior: "smooth" });
  }

  const current = examples[active];

  return (
    <main
      style={{ fontFamily: "var(--font-hebrew)" }}
      className="min-h-screen bg-white text-black"
    >
      {/* HERO with video */}
      <section
        ref={heroRef}
        className="relative h-[100svh] min-h-[680px] w-full overflow-hidden"
      >
        <video
          ref={heroVideoRef}
          className="absolute inset-0 z-0 h-full w-full object-cover"
          src="/videos/bv.mp4"
          autoPlay
          loop
          muted
          playsInline
        />
        <div className="pointer-events-none absolute inset-0 z-10 bg-black/35" />
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-48 bg-gradient-to-b from-black/50 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-72 bg-gradient-to-b from-transparent to-white" />

        <nav className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-6 md:px-12">
          <span className="text-xl tracking-tight text-white font-semibold">
            פנימי
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleHeroSound}
              aria-label={heroMuted ? "הפעל קול" : "השתק"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white backdrop-blur-md transition-colors hover:bg-white/30"
            >
              {heroMuted ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
              )}
            </button>
            <button
              onClick={scrollToSignup}
              className="rounded-full border border-white/30 bg-white/20 px-4 py-2 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/30"
            >
              הצטרפו לאלפא
            </button>
          </div>
        </nav>

        <div className="relative z-20 mx-auto flex h-full max-w-5xl flex-col items-center justify-center px-6 text-center -mt-8">
          <p className="mb-6 text-sm font-medium tracking-[0.3em] text-white/70">
            רוממות יהודית
          </p>
          <h1 className="text-[clamp(3.5rem,10vw,7.5rem)] leading-[0.95] tracking-tight text-white font-bold">
            פנימי
          </h1>
          <p className="mt-8 max-w-2xl text-xl leading-relaxed text-white/85 md:text-2xl">
            פיד של רבנים, תהילים וניגונים.
            <br />
            תוכן נקי שמרומם את הנשמה — בלי רעש, בלי הטפות.
          </p>

          <div className="mt-10">
            <button
              onClick={scrollToSignup}
              className="rounded-full border border-white/30 bg-white/5 px-8 py-3.5 text-base font-medium text-white backdrop-blur-[2px] transition-colors hover:bg-white/20"
            >
              קחו אותי פנימה
            </button>
          </div>
        </div>
      </section>

      {/* SHOWCASE — fan stack */}
      <section
        id="videos"
        ref={showcaseRef}
        className="relative bg-white text-black"
      >
        <div className="mx-auto max-w-6xl px-6 py-16 md:px-12 md:py-40">
          <div className="mx-auto max-w-2xl text-center md:mx-0 md:text-right">
            <span className="text-xs font-medium tracking-[0.2em] text-black/50">
              מה בפנים
            </span>
            <h2 className="mt-4 text-4xl leading-[1.1] tracking-tight md:text-6xl font-bold">
              פיד שמישהו באמת חשב עליו.
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-black/60">
              לנשמה. בלי עירום, בלי כעס, בלי מלכודות של קנאה — שום דבר כאן
              לא נבנה כדי להוציא אותך מאיזון. רק תוכן יהודי שמרומם — רבנים
              שמדברים בגובה העיניים, תהילים, ציטוטים וניגונים.
            </p>
          </div>

          <div className="mt-12 grid items-center gap-10 md:mt-20 md:grid-cols-2 md:gap-20">
            {/* Fan stack */}
            <div
              className="relative flex h-[500px] touch-pan-y items-center justify-center md:order-2 md:h-[640px]"
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              <div className="relative h-[480px] w-[260px] md:h-[560px] md:w-[300px]">
                {examples.map((ex, i) => {
                  const center = (examples.length - 1) / 2;
                  const offset = i - center;
                  const abs = Math.abs(offset);
                  const isActive = i === active;
                  const rotate = offset * FAN_ANGLE;
                  const x = offset * FAN_X;
                  const y = abs * FAN_Y;
                  const scale = isActive ? 1.04 : 0.94 - abs * 0.02;
                  const z = isActive
                    ? 100
                    : Math.round((examples.length - abs) * 10);

                  return (
                    <button
                      key={ex.id}
                      onClick={() => setActive(i)}
                      aria-label={`הצג ${ex.label}`}
                      className="absolute inset-0 origin-bottom overflow-hidden rounded-[32px] border border-black/10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)] transition-[transform,opacity,filter] duration-500 ease-out"
                      style={{
                        transform: `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`,
                        zIndex: z,
                        opacity: 1,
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
                      <div className="pointer-events-none absolute top-3 left-1/2 z-10 h-1.5 w-12 -translate-x-1/2 rounded-full bg-black/50" />
                      {isActive && (
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 pt-12 pb-4 text-right">
                          <span className="text-[10px] font-medium tracking-widest text-white/80">
                            {ex.label}
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}

                {/* Mute toggle overlay */}
                {(() => {
                  const offset = active - (examples.length - 1) / 2;
                  const abs = Math.abs(offset);
                  return (
                    <div
                      className="pointer-events-none absolute inset-0 z-[200] origin-bottom"
                      style={{
                        transform: `translate(${offset * FAN_X}px, ${abs * FAN_Y}px) rotate(${offset * FAN_ANGLE}deg) scale(1.04)`,
                        transition: "transform 500ms ease-out",
                      }}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setMuted((m) => !m);
                        }}
                        aria-label={muted ? "הפעל קול" : "השתק"}
                        style={{ transform: `rotate(${-offset * FAN_ANGLE}deg)` }}
                        className="pointer-events-auto absolute top-4 left-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25"
                      >
                        {muted ? (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                            <line x1="23" y1="9" x2="17" y2="15" />
                            <line x1="17" y1="9" x2="23" y2="15" />
                          </svg>
                        ) : (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                          </svg>
                        )}
                      </button>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Description panel */}
            <div className="flex flex-col items-center justify-center md:order-1 md:items-end">
              <div
                key={current.id}
                className="animate-[fadeIn_400ms_ease-out] w-full text-center md:text-right"
              >
                <span className="text-xs font-medium tracking-[0.2em] text-black/40">
                  {current.label}
                </span>
                <h3 className="mt-3 text-3xl leading-tight tracking-tight md:text-5xl font-bold">
                  {current.title}
                </h3>
                <p className="mt-5 text-xl text-black/70 italic">
                  {current.tagline}
                </p>
                <p className="mt-6 max-w-lg text-base leading-relaxed text-black/60">
                  {current.description}
                </p>

                <div className="mt-8 flex items-center justify-center gap-6 md:justify-between">
                  <div className="flex gap-2">
                    {examples.map((ex, i) => (
                      <button
                        key={ex.id}
                        onClick={() => setActive(i)}
                        aria-label={`עבור לסרטון ${i + 1}`}
                        className={`h-1 rounded-full transition-all ${
                          i === active ? "w-10 bg-black" : "w-5 bg-black/20"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs tracking-widest text-black/40">
                    {muted ? "לחצו להפעלת קול" : "קול פועל"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quote */}
      <section className="bg-[#faf7f2] px-6 py-24 md:py-32">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-3xl leading-relaxed text-black/80 md:text-4xl">
            &quot;במקום שאתה חושב — שם אתה נמצא.&quot;
          </p>
          <p className="mt-8 text-sm tracking-[0.2em] text-black/50">
            — רבי נחמן מברסלב
          </p>
        </div>
      </section>

      {/* Who it's for */}
      <section className="px-6 py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-medium tracking-[0.25em] text-black/40">
            למי זה
          </span>
          <h2 className="mt-4 text-3xl leading-tight md:text-5xl font-bold">
            לכל מי שעייף מהרעש.
          </h2>
          <div className="mt-12 grid gap-6 text-lg leading-relaxed text-black/70 md:grid-cols-2 md:gap-8">
            <div className="rounded-2xl border border-black/10 p-6 text-right">
              למסורתיים שמחפשים שפה מודרנית
            </div>
            <div className="rounded-2xl border border-black/10 p-6 text-right">
              למתחזקים שלא רוצים רבנים קשוחים
            </div>
            <div className="rounded-2xl border border-black/10 p-6 text-right">
              לחילונים עם נשמה
            </div>
            <div className="rounded-2xl border border-black/10 p-6 text-right">
              לכל מי שעייף מהרעש של הרשתות
            </div>
          </div>
        </div>
      </section>

      {/* Signup */}
      <section
        id="signup"
        className="relative bg-[#f4efe7] px-6 py-24 md:py-40"
      >
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-medium tracking-[0.25em] text-black/50">
            הצטרפו ראשונים
          </span>
          <h2 className="mt-4 text-4xl leading-[1.05] tracking-tight md:text-6xl font-bold">
            היו ראשונים פנימה.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-black/60">
            האלפא של פנימי נפתח בקרוב. השאירו מייל ונשלח לכם הזמנה לפני כולם.
          </p>

          <form onSubmit={onSubmit} className="mx-auto mt-10 w-full max-w-lg">
            <div className="relative sm:hidden">
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "error") setStatus("idle");
                }}
                placeholder="המייל שלך"
                disabled={status === "loading" || status === "done"}
                dir="rtl"
                className="h-14 w-full appearance-none rounded-full border border-black/15 bg-white pr-6 pl-16 text-base text-black placeholder:text-black/35 focus:border-black/60 focus:outline-none focus:ring-4 focus:ring-black/5 disabled:opacity-50"
                aria-label="כתובת מייל"
              />
              <button
                type="submit"
                disabled={status === "loading" || status === "done"}
                aria-label="הירשמו"
                className="absolute left-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black text-white transition-transform active:scale-95 disabled:opacity-50"
              >
                {status === "loading" ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="animate-spin">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                ) : status === "done" ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: "scaleX(-1)" }}>
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                )}
              </button>
            </div>

            <div className="hidden gap-3 sm:flex">
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "error") setStatus("idle");
                }}
                placeholder="המייל שלך"
                disabled={status === "loading" || status === "done"}
                dir="rtl"
                className="h-14 w-full flex-1 appearance-none rounded-full border border-black/15 bg-white px-6 text-base text-black placeholder:text-black/35 focus:border-black/60 focus:outline-none focus:ring-4 focus:ring-black/5 disabled:opacity-50"
                aria-label="כתובת מייל"
              />
              <button
                type="submit"
                disabled={status === "loading" || status === "done"}
                className="h-14 rounded-full bg-black px-8 text-base font-medium text-white transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
              >
                {status === "loading"
                  ? "שולח..."
                  : status === "done"
                    ? "אתם בפנים"
                    : "קחו אותי פנימה"}
              </button>
            </div>
          </form>

          {status === "error" && (
            <p className="mt-4 text-sm text-red-600">
              נא להזין כתובת מייל תקינה.
            </p>
          )}
          {status === "done" && (
            <p className="mt-4 text-sm text-black/60">
              תודה — נשלח לכם את הסרטון הראשון בקרוב.
            </p>
          )}

          <p className="mt-8 text-xs text-black/40">
            בלי ספאם. בלי ניוזלטר. רק הסרטון היומי, כשנהיה מוכנים.
          </p>
        </div>
      </section>

      <footer className="px-6 py-12">
        <div className="mx-auto max-w-5xl text-center">
          <p className="text-xs tracking-[0.25em] text-black/35">
            פנימי · רוממות יהודית
          </p>
          <p className="mt-3 text-xs text-black/30">
            אנחנו לא רבנים. לא מטיפים. אנחנו אוצרים רגעים.
          </p>
        </div>
      </footer>
    </main>
  );
}
