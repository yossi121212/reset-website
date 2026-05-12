"use client";

import { useState } from "react";

export function Signup() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  );

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setStatus("error");
      return;
    }
    setStatus("loading");
    // Placeholder — wire to backend later
    setTimeout(() => setStatus("done"), 700);
  }

  return (
    <section id="signup" className="relative text-black md:bg-transparent bg-white">
      {/* Desktop fades only */}
      <div className="hidden md:block">
        {/* Natural top fade — blends in from the section above */}
        <div
          className="absolute inset-x-0 top-0 pointer-events-none"
          style={{ height: "45%", background: "linear-gradient(to bottom, white 0%, white 25%, transparent 100%)" }}
        />
        {/* Soft radial fade around the text */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 55% 55% at 50% 42%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.4) 55%, transparent 80%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-3xl px-6 py-16 text-center md:py-40">
        <span className="text-xs font-medium tracking-[0.2em] text-black/50 uppercase">
          Alpha access
        </span>
        <h2 className="mt-4 font-heading text-4xl leading-[1.05] tracking-tight md:text-6xl">
          Be one of the first.
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-black/60">
          The Reset alpha is opening soon. Drop your email and we&apos;ll send
          you an invite before anyone else.
        </p>

        <form
          onSubmit={onSubmit}
          className="mx-auto mt-10 flex w-full max-w-lg flex-col gap-3 sm:flex-row"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status === "error") setStatus("idle");
            }}
            placeholder="you@example.com"
            disabled={status === "loading" || status === "done"}
            className="h-14 w-full flex-1 appearance-none rounded-full border border-black/20 bg-white px-6 text-base text-black shadow-none placeholder:text-black/40 focus:border-black focus:outline-none disabled:opacity-50"
            aria-label="Email address"
          />
          <button
            type="submit"
            disabled={status === "loading" || status === "done"}
            className="h-14 w-full rounded-full bg-black px-7 text-base font-medium text-white transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 sm:w-auto"
          >
            {status === "loading"
              ? "Sending..."
              : status === "done"
                ? "You're in"
                : "Request invite"}
          </button>
        </form>

        {status === "error" && (
          <p className="mt-4 text-sm text-red-600">
            Please enter a valid email address.
          </p>
        )}
        {status === "done" && (
          <p className="mt-4 text-sm text-black/60">
            Thanks — we&apos;ll be in touch soon.
          </p>
        )}

        <p className="mt-6 text-xs text-black/40">
          No spam. No newsletter. Just your invite when we&apos;re ready.
        </p>
      </div>
    </section>
  );
}
