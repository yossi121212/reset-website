import { DoomToResetPhone } from "./DoomToResetPhone";

const OUT_THERE = [
  "Bodies you're taught to envy.",
  "Lives that make yours feel small.",
  "Rage and outrage on repeat.",
  "An hour gone — and you feel worse.",
];

const IN_RESET = [
  "Voices that lift you up.",
  "Stories that put you at ease.",
  "Calm, on purpose — never bait.",
  "A few minutes that give back.",
];

export function PainPoint() {
  return (
    <section className="relative bg-white text-black">
      <div className="mx-auto max-w-5xl px-6 py-28 md:py-44">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-medium tracking-[0.2em] text-black/40 uppercase">
            Sound familiar?
          </span>
          <h2 className="mx-auto mt-5 font-heading text-4xl leading-[1.05] tracking-tight md:text-6xl">
            You open your feed to unwind.
            <br />
            You close it feeling worse.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-black/55">
            Every other feed makes money when you feel small — the comparison,
            the envy, the endless scroll. That&apos;s the design, not a side
            effect. They don&apos;t care what it does to you.
          </p>
        </div>

        {/* Live demo — watch the mood drain on the feed, then lift in Reset */}
        <div className="mt-16 flex justify-center md:mt-20">
          <DoomToResetPhone />
        </div>

        {/* Contrast — one clean card, split by a hairline */}
        <div className="mx-auto mt-16 max-w-4xl overflow-hidden rounded-[28px] border border-black/[0.08] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_48px_-28px_rgba(0,0,0,0.18)] md:mt-20">
          <div className="grid divide-y divide-black/[0.07] md:grid-cols-2 md:divide-x md:divide-y-0">
            {/* Out there */}
            <div className="p-9 md:p-11">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-black/35 uppercase">
                Out there
              </span>
              <ul className="mt-7 space-y-5">
                {OUT_THERE.map((line) => (
                  <li
                    key={line}
                    className="flex items-center gap-3.5 text-[15px] text-black/45 md:text-base"
                  >
                    <span
                      aria-hidden
                      className="flex h-5 w-5 flex-none items-center justify-center rounded-full border border-black/15 text-black/30"
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <line x1="6" y1="12" x2="18" y2="12" />
                      </svg>
                    </span>
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            {/* In Reset — a whisper of warmth */}
            <div className="relative bg-gradient-to-b from-amber-50/50 to-transparent p-9 md:p-11">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-black/60 uppercase">
                In Reset
              </span>
              <ul className="mt-7 space-y-5">
                {IN_RESET.map((line) => (
                  <li
                    key={line}
                    className="flex items-center gap-3.5 text-[15px] font-medium text-black md:text-base"
                  >
                    <span
                      aria-hidden
                      className="flex h-5 w-5 flex-none items-center justify-center rounded-full bg-black text-white"
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Closer */}
        <p className="mx-auto mt-16 max-w-2xl text-center font-heading text-2xl leading-snug tracking-tight md:mt-20 md:text-4xl">
          They don&apos;t care about you.{" "}
          <span className="text-black/35">We do.</span>
        </p>
      </div>
    </section>
  );
}
