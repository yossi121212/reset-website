"use client";

import { useState } from "react";

type Point = { x: number; y: number; label: string };

// Points sit along each curve, left → right (over time).
const OTHERS: Point[] = [
  { x: 62, y: 83, label: "A body you'll never have" },
  { x: 152, y: 101, label: "A life that shames yours" },
  { x: 246, y: 129, label: "Rage clip #37" },
  { x: 332, y: 155, label: "An hour gone. Emptier." },
];

const RESET: Point[] = [
  { x: 62, y: 112, label: "A voice that steadies you" },
  { x: 152, y: 92, label: "A story worth keeping" },
  { x: 246, y: 58, label: "You breathe out" },
  { x: 332, y: 36, label: "Lighter than you started" },
];

type Active = { line: "others" | "reset"; i: number } | null;

export function MoodGraph() {
  const [active, setActive] = useState<Active>(null);

  const activePoint =
    active && (active.line === "reset" ? RESET[active.i] : OTHERS[active.i]);
  const activeReset = active?.line === "reset";

  return (
    <section className="relative bg-stone-50 text-black">
      <div className="mx-auto max-w-4xl px-6 py-24 md:py-40">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-medium tracking-[0.2em] text-black/40 uppercase">
            The difference you feel
          </span>
          <h2 className="mt-4 font-heading text-4xl leading-[1.05] tracking-tight md:text-6xl">
            Same scroll. Opposite endings.
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-black/55">
            Every feed shapes how you feel by the time you look up. Hover the
            moments and watch where each one takes you.
          </p>
        </div>

        {/* Chart card */}
        <div className="mx-auto mt-14 max-w-3xl rounded-[28px] border border-black/[0.08] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_28px_56px_-30px_rgba(0,0,0,0.22)] md:mt-16 md:p-10">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] font-semibold tracking-[0.2em] text-black/40 uppercase">
              How you feel
            </span>
            <span className="text-[11px] font-medium tracking-[0.15em] text-black/30 uppercase">
              the longer you scroll →
            </span>
          </div>

          <div className="relative mt-6 pl-11">
            {/* y-axis mood hints */}
            <div className="pointer-events-none absolute left-0 top-0 flex h-full flex-col justify-between py-1 text-[10px] font-medium tracking-widest text-black/25 uppercase">
              <span>Better</span>
              <span>Worse</span>
            </div>

            <svg
              viewBox="0 0 440 200"
              className="w-full overflow-visible"
              role="img"
              aria-label="With other feeds your mood declines; with Reset it rises"
            >
              <defs>
                <linearGradient id="mg-reset-stroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#fb7185" />
                </linearGradient>
                <linearGradient id="mg-reset-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(251,191,36,0.22)" />
                  <stop offset="100%" stopColor="rgba(251,191,36,0)" />
                </linearGradient>
              </defs>

              {/* gridlines */}
              {[40, 95, 150].map((y) => (
                <line key={y} x1="8" y1={y} x2="360" y2={y} stroke="rgba(0,0,0,0.06)" strokeWidth="1" />
              ))}

              {/* Reset area */}
              <path d="M 8 118 C 110 110, 210 66, 360 30 L 360 190 L 8 190 Z" fill="url(#mg-reset-fill)" />

              {/* Others — drifts down */}
              <path
                d="M 8 78 C 110 86, 200 116, 360 162"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="1 7"
                className={`transition-opacity ${activeReset ? "opacity-40" : "opacity-100"}`}
              />
              {/* Reset — climbs up */}
              <path
                d="M 8 118 C 110 110, 210 66, 360 30"
                fill="none"
                stroke="url(#mg-reset-stroke)"
                strokeWidth="3"
                strokeLinecap="round"
                className={`transition-opacity ${active && !activeReset ? "opacity-40" : "opacity-100"}`}
              />

              {/* Interactive points */}
              {OTHERS.map((p, i) => (
                <GraphDot
                  key={`o-${i}`}
                  p={p}
                  color="#94a3b8"
                  isActive={active?.line === "others" && active.i === i}
                  onEnter={() => setActive({ line: "others", i })}
                  onLeave={() => setActive(null)}
                />
              ))}
              {RESET.map((p, i) => (
                <GraphDot
                  key={`r-${i}`}
                  p={p}
                  color="#fb7185"
                  isActive={active?.line === "reset" && active.i === i}
                  onEnter={() => setActive({ line: "reset", i })}
                  onLeave={() => setActive(null)}
                />
              ))}

              {/* end labels */}
              <text x="372" y="34" fontSize="13" fontWeight="600" fill="#0a0a0a">Reset</text>
              <text x="372" y="166" fontSize="12" fill="#94a3b8">Others</text>

              {/* Tooltip */}
              {activePoint && (
                <Tooltip point={activePoint} reset={!!activeReset} />
              )}
            </svg>
          </div>

          {/* Caption bar — updates as you play */}
          <div className="mt-6 flex min-h-[2.5rem] items-center justify-center rounded-2xl bg-stone-50 px-5 py-3 text-center">
            {activePoint ? (
              <span className="text-sm md:text-base">
                <span
                  className={`font-semibold ${activeReset ? "text-amber-600" : "text-slate-400"}`}
                >
                  {activeReset ? "Reset" : "Out there"}:
                </span>{" "}
                <span className="text-black/70">{activePoint.label}</span>
              </span>
            ) : (
              <span className="text-sm text-black/40 md:text-base">
                Hover a point on either line to see the moment.
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function GraphDot({
  p,
  color,
  isActive,
  onEnter,
  onLeave,
}: {
  p: Point;
  color: string;
  isActive: boolean;
  onEnter: () => void;
  onLeave: () => void;
}) {
  return (
    <g
      className="cursor-pointer"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
      onClick={onEnter}
      tabIndex={0}
      role="button"
      aria-label={p.label}
    >
      {/* generous invisible hit area */}
      <circle cx={p.x} cy={p.y} r={14} fill="transparent" />
      {/* halo */}
      <circle
        cx={p.x}
        cy={p.y}
        r={isActive ? 9 : 0}
        fill={color}
        opacity={0.18}
        className="transition-all duration-200"
      />
      {/* dot */}
      <circle
        cx={p.x}
        cy={p.y}
        r={isActive ? 5.5 : 4}
        fill="#fff"
        stroke={color}
        strokeWidth={isActive ? 3 : 2.5}
        className="transition-all duration-200"
      />
    </g>
  );
}

function Tooltip({ point, reset }: { point: Point; reset: boolean }) {
  const w = Math.min(200, point.label.length * 6.2 + 24);
  const below = point.y < 54; // flip under the dot when near the top
  const boxY = below ? point.y + 12 : point.y - 34;
  const textY = below ? point.y + 27 : point.y - 19;
  let x = point.x - w / 2;
  x = Math.max(2, Math.min(x, 438 - w)); // keep inside
  return (
    <g className="pointer-events-none">
      <rect x={x} y={boxY} width={w} height={22} rx={7} fill="#0a0a0a" />
      <text
        x={x + w / 2}
        y={textY}
        textAnchor="middle"
        fontSize="11"
        fontWeight="500"
        fill={reset ? "#fcd34d" : "#cbd5e1"}
      >
        {point.label}
      </text>
    </g>
  );
}
