"use client";

import Link from "next/link";

export function Hero() {
  return (
    <section className="relative isolate h-[100svh] min-h-[680px] w-full overflow-hidden">
      {/* Hero image background */}
      <div
        className="absolute inset-0 -z-10 bg-cover bg-center"
        style={{ backgroundImage: "url(/imagenew.png)" }}
      />
      {/* Soft top wash so the nav reads clearly */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-48 bg-gradient-to-b from-black/30 to-transparent" />
      {/* Bottom fade into the white About section */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-72 bg-gradient-to-b from-transparent to-white" />

      {/* Top nav */}
      <nav className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 py-6 md:px-12">
        <span className="font-heading text-xl tracking-tight text-white">
          Reset
        </span>
        <div className="flex items-center gap-3">
          <Link
            href="#signup"
            className="rounded-full border border-white/30 bg-white/20 px-4 py-2 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/30"
          >
            Join the alpha
          </Link>
        </div>
      </nav>

      {/* Content */}
      <div className="relative z-0 mx-auto flex h-full max-w-5xl flex-col items-center justify-center px-6 text-center -mt-8">
        <h1 className="font-heading text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.95] tracking-tight text-white">
          Feed your <span className="italic">soul.</span>
        </h1>

        <p className="mt-6 max-w-2xl text-base text-white/80 md:text-lg">
          Reset is a quiet scroll. Stoic thought, ancient wisdom, and short
          motivational stories — no noise, no algorithms designed to keep you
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
