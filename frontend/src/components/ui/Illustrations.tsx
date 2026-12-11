export function BooksSpotIllustration({
  theme = 'dark',
  compact = false,
}: {
  theme?: 'dark' | 'light'
  compact?: boolean
}) {
  const isDark = theme === 'dark'
  return (
    <svg
      viewBox="0 0 560 190"
      className={`${compact ? 'max-w-[280px]' : 'max-w-[520px]'} w-full h-auto select-none`}
      fill="none"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse cx="200" cy="176" rx="185" ry="10" fill={isDark ? '#04071B' : '#CBD5E1'} fillOpacity="0.65" />
      <path d="M88 126 C72 104 60 95 62 78 C78 86 88 102 92 126 Z" fill="#22C55E" />
      <path d="M92 126 C88 94 94 74 108 62 C110 86 105 108 98 126 Z" fill="#4ADE80" />
      <path d="M98 126 C110 100 124 90 132 76 C120 94 112 110 104 126 Z" fill="#16A34A" />
      <rect x="78" y="124" width="38" height="44" rx="8" fill={isDark ? '#334194' : '#6366F1'} />

      <path d="M62 124 L68 148 L74 148 L68 124 Z" fill="#FFC83D" />
      <path d="M76 118 L78 148 L84 148 L82 118 Z" fill="#818CF8" />
      <rect x="58" y="142" width="32" height="32" rx="6" fill={isDark ? '#6366F1' : '#4F46E5'} />

      <rect x="108" y="140" width="210" height="34" rx="6" fill="#FFC83D" />
      <rect x="116" y="146" width="16" height="22" rx="2" fill="#F59E0B" />
      <text x="168" y="162" fill="#0B1033" fontSize="14" fontWeight="800" fontFamily="sans-serif">
        Arithmetic
      </text>

      <rect x="118" y="106" width="194" height="33" rx="6" fill="#4338CA" />
      <rect x="126" y="112" width="14" height="21" rx="2" fill="#6366F1" />
      <text x="172" y="127" fill="#FFFFFF" fontSize="14" fontWeight="700" fontFamily="sans-serif">
        Geometry
      </text>

      <rect x="132" y="72" width="170" height="33" rx="6" fill="#4F5BD5" />
      <rect x="140" y="78" width="12" height="21" rx="2" fill="#818CF8" />
      <text x="180" y="93" fill="#FFFFFF" fontSize="14" fontWeight="700" fontFamily="sans-serif">
        Algebra
      </text>

      <g opacity={isDark ? '0.68' : '0.82'}>
        <text
          x="336"
          y="48"
          transform="rotate(-8 336 48)"
          fill={isDark ? '#E0E7FF' : '#312E81'}
          fontSize="16"
          fontWeight="600"
          fontFamily="monospace"
        >
          x² + 2x − 15 = 0
        </text>
        <line x1="410" y1="100" x2="500" y2="100" stroke={isDark ? '#A5B4FC' : '#4F46E5'} strokeWidth="1.4" />
        <line x1="455" y1="54" x2="455" y2="122" stroke={isDark ? '#A5B4FC' : '#4F46E5'} strokeWidth="1.4" />
        <path d="M422 58 Q455 128 488 58" stroke={isDark ? '#FFC83D' : '#D97706'} strokeWidth="2.2" fill="none" />
        <text
          x="342"
          y="152"
          transform="rotate(-5 342 152)"
          fill={isDark ? '#E0E7FF' : '#312E81'}
          fontSize="15"
          fontWeight="600"
          fontFamily="monospace"
        >
          (a+b)² = a² + 2ab + b²
        </text>
      </g>
    </svg>
  )
}
