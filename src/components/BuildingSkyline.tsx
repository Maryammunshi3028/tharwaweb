export default function BuildingSkyline({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 320"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="skyline-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d2c52" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#070b16" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="skyline-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c9a15a" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#c9a15a" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* back layer */}
      <g opacity="0.5">
        <rect x="40" y="140" width="90" height="180" fill="url(#skyline-fill)" />
        <rect x="150" y="90" width="70" height="230" fill="url(#skyline-fill)" />
        <rect x="960" y="110" width="80" height="210" fill="url(#skyline-fill)" />
        <rect x="1070" y="150" width="100" height="170" fill="url(#skyline-fill)" />
      </g>

      {/* front layer */}
      <rect x="250" y="180" width="60" height="140" fill="url(#skyline-fill)" />
      <rect x="330" y="120" width="85" height="200" fill="url(#skyline-fill)" />
      <rect x="440" y="60" width="70" height="260" fill="url(#skyline-fill)" />
      <rect x="440" y="60" width="70" height="4" fill="url(#skyline-glow)" />
      <rect x="530" y="150" width="55" height="170" fill="url(#skyline-fill)" />
      <rect x="605" y="30" width="60" height="290" fill="url(#skyline-fill)" />
      <rect x="605" y="30" width="60" height="4" fill="url(#skyline-glow)" />
      <polygon points="605,30 635,4 665,30" fill="url(#skyline-fill)" />
      <rect x="685" y="170" width="65" height="150" fill="url(#skyline-fill)" />
      <rect x="770" y="100" width="75" height="220" fill="url(#skyline-fill)" />
      <rect x="865" y="160" width="60" height="160" fill="url(#skyline-fill)" />

      {/* window dots on the tall central tower */}
      {Array.from({ length: 8 }).map((_, row) =>
        Array.from({ length: 3 }).map((_, col) => (
          <rect
            key={`${row}-${col}`}
            x={615 + col * 15}
            y={50 + row * 28}
            width="6"
            height="10"
            fill="#5f93e0"
            opacity={0.35}
          />
        )),
      )}
    </svg>
  )
}
