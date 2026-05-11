export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative md:bg-transparent bg-white text-black">
      {/* Fade to white at the bottom — desktop only */}
      <div
        className="hidden md:block absolute inset-x-0 bottom-0 pointer-events-none"
        style={{ height: "100%", background: "linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.6) 40%, white 75%)" }}
      />
      <div className="relative mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-10 md:flex-row md:items-center md:px-12">
        <div className="flex items-center gap-3">
          <span className="text-lg font-semibold tracking-tight">Reset</span>
          <span className="text-xs text-black/40">Clean content.</span>
        </div>

        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-black/60">
          <a href="#videos" className="hover:text-black">
            Examples
          </a>
          <a href="#signup" className="hover:text-black">
            Alpha
          </a>
          <a
            href="mailto:hello@reset.app"
            className="hover:text-black"
          >
            Contact
          </a>
        </nav>

        <p className="text-xs text-black/40">© {year} Reset. All rights reserved.</p>
      </div>
    </footer>
  );
}
