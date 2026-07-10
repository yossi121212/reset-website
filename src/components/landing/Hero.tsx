"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";

const VOLUME = 0.4;

export function Hero() {
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const hasInteractedRef = useRef(false);
  const inViewRef = useRef(true);

  // Force muted autoplay — retry on canplay if first attempt is blocked
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(() => {});
    const onCanPlay = () => {
      if (video.paused) video.play().catch(() => {});
    };
    video.addEventListener("canplay", onCanPlay);
    return () => video.removeEventListener("canplay", onCanPlay);
  }, []);

  // Unmute on first user interaction (browsers require gesture for audio)
  useEffect(() => {
    const unmuteOnInteraction = () => {
      hasInteractedRef.current = true;
      const video = videoRef.current;
      if (!video) return;
      if (inViewRef.current) {
        video.muted = false;
        video.volume = VOLUME;
        video.play().catch(() => {});
        setMuted(false);
      }
    };
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    events.forEach((ev) =>
      window.addEventListener(ev, unmuteOnInteraction, { once: true, passive: true }),
    );
    return () =>
      events.forEach((ev) =>
        window.removeEventListener(ev, unmuteOnInteraction),
      );
  }, []);

  // Mute when scrolled away; unmute when back (only after user has interacted)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
        const video = videoRef.current;
        if (!video) return;
        if (entry.isIntersecting) {
          if (hasInteractedRef.current) {
            video.muted = false;
            video.volume = VOLUME;
            setMuted(false);
          }
        } else {
          video.muted = true;
          setMuted(true);
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  function toggleSound() {
    hasInteractedRef.current = true;
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    if (!videoRef.current.muted) {
      videoRef.current.volume = VOLUME;
      videoRef.current.play().catch(() => {});
    }
    setMuted(videoRef.current.muted);
  }

  return (
    <section ref={sectionRef} className="relative h-[100svh] min-h-[680px] w-full overflow-hidden">
      {/* Hero video background */}
      <video
        ref={videoRef}
        className="absolute inset-0 z-0 h-full w-full object-cover"
        src="/videos/bv.mp4"
        autoPlay
        loop
        muted
        playsInline
      />
      {/* Soft top wash so the nav reads clearly */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-48 bg-gradient-to-b from-black/30 to-transparent" />
      {/* Bottom fade into the white About section */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-72 bg-gradient-to-b from-transparent to-white" />

      {/* Top nav */}
      <nav className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-6 md:px-12">
        <span className="font-heading text-xl tracking-tight text-white">
          Reset
        </span>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleSound}
            aria-label={muted ? "Unmute" : "Mute"}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white backdrop-blur-md transition-colors hover:bg-white/30"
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
          <Link
            href="#signup"
            className="rounded-full border border-white/30 bg-white/20 px-4 py-2 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/30"
          >
            Join the alpha
          </Link>
        </div>
      </nav>

      {/* Content */}
      <div className="relative z-20 mx-auto flex h-full max-w-5xl flex-col items-center justify-center px-6 text-center -mt-8">
        <h1 className="font-heading text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.95] tracking-tight text-white">
          Feed your <span className="italic">soul.</span>
        </h1>

        <p className="mt-6 max-w-2xl text-base text-white/80 md:text-lg">
          Reset is a playlist for your mind. Press play and let one motivational
          video flow into the next — no noise, no algorithm designed to keep you
          hooked.
        </p>

        <div className="mt-10">
          <Link
            href="#videos"
            className="rounded-full border border-white/30 bg-white/5 px-8 py-3.5 text-sm font-medium text-white backdrop-blur-[2px] transition-colors hover:bg-white/10"
          >
            Learn more
          </Link>
        </div>
      </div>

    </section>
  );
}
