export function AuthBackdrop({ children, fullHeight = false }) {
  return (
    <div
      className={`relative bg-gradient-to-br from-slate-50 via-sky-50/40 to-blue-100/50 ${
        fullHeight ? 'min-h-screen' : 'min-h-[calc(100vh-3.75rem)]'
      }`}
    >
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* Top-Left Richer Blue Organic Wave & Arc */}
        <svg
          viewBox="0 0 600 420"
          className="absolute -top-12 -left-16 h-[400px] w-[540px]"
          fill="none"
        >
          <defs>
            <linearGradient id="waveTopLeft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.55" />
              <stop offset="60%" stopColor="#60A5FA" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 L430,0 C365,125 265,215 125,255 C60,275 20,285 0,305 Z"
            fill="url(#waveTopLeft)"
          />
          <path
            d="M495,-10 C430,140 285,260 40,325"
            stroke="#60A5FA"
            strokeOpacity="0.6"
            strokeWidth="1.75"
          />
        </svg>

        {/* Bottom-Left Richer Blue Curve & Arc */}
        <svg
          viewBox="0 0 500 320"
          className="absolute -bottom-10 -left-12 h-[300px] w-[460px]"
          fill="none"
        >
          <defs>
            <linearGradient id="waveBottomLeft" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.48" />
              <stop offset="65%" stopColor="#60A5FA" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,320 L0,135 C125,140 225,210 305,320 Z"
            fill="url(#waveBottomLeft)"
          />
          <path
            d="M-10,115 C150,110 270,195 345,330"
            stroke="#60A5FA"
            strokeOpacity="0.6"
            strokeWidth="1.75"
          />
        </svg>

        {/* Right Edge Richer Blue Flowing Shape & Arc */}
        <svg
          viewBox="0 0 460 620"
          className="absolute top-12 -right-12 h-[580px] w-[440px]"
          fill="none"
        >
          <defs>
            <linearGradient id="waveRight" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#93C5FD" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M460,40 C340,70 270,175 295,295 C320,415 410,480 460,520 Z"
            fill="url(#waveRight)"
          />
          <path
            d="M470,220 C345,255 245,355 215,520"
            stroke="#60A5FA"
            strokeOpacity="0.55"
            strokeWidth="1.75"
          />
        </svg>

        {/* Bottom-Right Deeper Blue Accent Blob */}
        <div
          className="absolute -bottom-24 -right-16 h-76 w-76 rounded-full bg-gradient-to-tl from-blue-500/45 via-sky-300/30 to-transparent blur-xl"
        />
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  );
}
