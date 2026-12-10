export function AuthBackdrop({ children, fullHeight = false }) {
  return (
    <div
      className={`relative bg-gradient-to-br from-white via-slate-50/50 to-sky-50/40 ${
        fullHeight ? 'min-h-screen' : 'min-h-[calc(100vh-3.75rem)]'
      }`}
    >
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* Top-Left Soft Blue Organic Wave & Delicate Arc */}
        <svg
          viewBox="0 0 600 420"
          className="absolute -top-12 -left-16 h-[380px] w-[520px]"
          fill="none"
        >
          <defs>
            <linearGradient id="waveTopLeft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#BFDBFE" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#EFF6FF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 L420,0 C360,120 260,210 120,250 C60,268 20,280 0,300 Z"
            fill="url(#waveTopLeft)"
          />
          <path
            d="M490,-10 C425,135 280,255 40,320"
            stroke="#93C5FD"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
        </svg>

        {/* Bottom-Left Soft Blue Curve & Delicate Arc */}
        <svg
          viewBox="0 0 500 320"
          className="absolute -bottom-10 -left-12 h-[280px] w-[440px]"
          fill="none"
        >
          <defs>
            <linearGradient id="waveBottomLeft" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.38" />
              <stop offset="70%" stopColor="#BFDBFE" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#EFF6FF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,320 L0,140 C120,145 220,210 295,320 Z"
            fill="url(#waveBottomLeft)"
          />
          <path
            d="M-10,120 C145,115 265,195 340,330"
            stroke="#93C5FD"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
        </svg>

        {/* Right Edge Soft Blue Flowing Shape & Delicate Arc */}
        <svg
          viewBox="0 0 460 620"
          className="absolute top-12 -right-12 h-[560px] w-[420px]"
          fill="none"
        >
          <defs>
            <linearGradient id="waveRight" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.32" />
              <stop offset="65%" stopColor="#DBEAFE" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#EFF6FF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M460,40 C340,70 270,175 295,295 C320,415 410,480 460,520 Z"
            fill="url(#waveRight)"
          />
          <path
            d="M470,220 C345,255 245,355 215,520"
            stroke="#93C5FD"
            strokeOpacity="0.4"
            strokeWidth="1.5"
          />
        </svg>

        {/* Bottom-Right Soft Blue Accent Blob */}
        <div
          className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-gradient-to-tl from-blue-400/35 via-sky-200/20 to-transparent blur-xl"
        />
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  );
}
