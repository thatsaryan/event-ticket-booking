export function AuthBackdrop({ children, fullHeight = false }) {
  return (
    <div
      className={`relative bg-gradient-to-br from-slate-100 via-zinc-50 to-slate-200/80 ${
        fullHeight ? 'min-h-screen' : 'min-h-[calc(100vh-3.75rem)]'
      }`}
    >
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* Monochrome Stage Light Beams (top-left) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-[520px] w-[520px] rounded-full bg-gradient-to-br from-slate-300/45 via-slate-200/20 to-transparent blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-full w-full opacity-55"
        style={{
          backgroundImage:
            'linear-gradient(125deg, rgba(148,163,184,0.22) 0%, rgba(241,245,249,0) 42%), linear-gradient(142deg, rgba(100,116,139,0.12) 0%, rgba(248,250,252,0) 52%)',
        }}
      />

      {/* Subtle Monochrome Concentric Arcs & Ticket Watermark (right) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 600"
        className="pointer-events-none absolute -right-24 -top-16 h-[520px] w-[520px] text-slate-300/50"
        fill="none"
      >
        <circle cx="420" cy="180" r="210" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="420" cy="180" r="150" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 6" />
        <g transform="translate(360 115) rotate(-18)" stroke="currentColor" strokeWidth="2">
          <rect x="0" y="0" width="96" height="52" rx="10" fill="rgba(255,255,255,0.35)" />
          <line x1="28" y1="4" x2="28" y2="48" strokeDasharray="4 4" />
          <path d="M58 17l3.5 7 7.5 1-5.5 5.3 1.3 7.7-6.8-3.6-6.8 3.6 1.3-7.7L47 25l7.5-1z" />
        </g>
      </svg>

      {/* Subtle Monochrome Bottom-Right Ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 h-80 w-80 rounded-full border-[28px] border-slate-300/35"
      />

      {/* Subtle Monochrome Crowd Silhouette (bottom-left) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 left-0 h-36 w-full max-w-4xl text-slate-400/25"
        fill="currentColor"
      >
        <path d="M0,180 L0,130 Q20,105 32,128 Q48,80 56,125 Q72,95 88,132 Q105,72 115,126 Q135,98 148,134 Q165,86 176,130 Q198,108 214,136 Q230,78 242,130 Q260,100 278,138 Q298,90 310,134 Q332,112 350,140 Q370,88 382,136 Q404,114 422,144 Q442,96 456,142 Q480,120 500,148 Q526,118 548,152 Q580,130 610,156 Q650,138 700,162 L800,168 L800,180 Z" />
      </svg>
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  );
}
