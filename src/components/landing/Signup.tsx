"use client";

import { useState } from "react";

export function Signup() {
  const [email, setEmail] = useState("");
  // Honeypot — a hidden field real users never touch. Bots tend to fill it.
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  );
  const [errorMsg, setErrorMsg] = useState("Please enter a valid email address.");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      setStatus("error");
      return;
    }
    setStatus("loading");

    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          company,
        }),
      });

      if (!res.ok) {
        setErrorMsg("Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
    } catch {
      setErrorMsg("Something went wrong. Please try again.");
      setStatus("error");
      return;
    }

    setStatus("done");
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
          className="mx-auto mt-10 w-full max-w-lg"
        >
          {/* Honeypot — visually hidden, off-tab, ignored by real users.
              A filled value on submit flags the request as a bot. */}
          <input
            type="text"
            name="company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute left-[-9999px] h-0 w-0 opacity-0"
          />

          {/* Mobile: unified pill with embedded arrow */}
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
              placeholder="you@example.com"
              disabled={status === "loading" || status === "done"}
              className="h-14 w-full appearance-none rounded-full border border-black/15 bg-white pl-6 pr-16 text-base text-black shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-black/35 focus:border-black/60 focus:outline-none focus:ring-4 focus:ring-black/5 disabled:opacity-50"
              aria-label="Email address"
            />
            <button
              type="submit"
              disabled={status === "loading" || status === "done"}
              aria-label="Request invite"
              className="absolute right-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black text-white transition-transform active:scale-95 disabled:opacity-50"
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
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              )}
            </button>
          </div>

          {/* Desktop: input + labeled button side-by-side */}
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
              placeholder="you@example.com"
              disabled={status === "loading" || status === "done"}
              className="h-14 w-full flex-1 appearance-none rounded-full border border-black/15 bg-white px-6 text-base text-black shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-black/35 focus:border-black/60 focus:outline-none focus:ring-4 focus:ring-black/5 disabled:opacity-50"
              aria-label="Email address"
            />
            <button
              type="submit"
              disabled={status === "loading" || status === "done"}
              className="h-14 rounded-full bg-black px-7 text-base font-medium text-white transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
            >
              {status === "loading"
                ? "Sending..."
                : status === "done"
                  ? "You're in"
                  : "Request invite"}
            </button>
          </div>
        </form>

        {status === "error" && (
          <p className="mt-4 text-sm text-red-600">{errorMsg}</p>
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
