import type { VisualRenderProps } from '../registry'

const PREFIXES = ['', 'Meth', 'Eth', 'Prop', 'But', 'Pent', 'Hex']
const SERIES = [
  { name: 'Alkane', suffix: 'ane', bond: 1, minN: 1, formulaFn: (n: number) => `C${n === 1 ? '' : n}H${2 * n + 2}` },
  { name: 'Alkene', suffix: 'ene', bond: 2, minN: 2, formulaFn: (n: number) => `C${n}H${2 * n}` },
  { name: 'Alkyne', suffix: 'yne', bond: 3, minN: 2, formulaFn: (n: number) => `C${n}H${2 * n - 2}` },
]

export function HydrocarbonsVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  lang,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const sIdx = Math.min(2, Math.max(0, Math.round(params.series_idx ?? 0)))
  const series = SERIES[sIdx]
  const rawN = Math.min(6, Math.max(1, Math.round(params.carbon_count ?? 3)))
  const n = Math.max(series.minN, rawN)
  const iupacName = `${PREFIXES[n]}${series.suffix}`
  const formula = series.formulaFn(n)
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  const spacing = 120
  const startX = 500 - ((n - 1) * spacing) / 2

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {SERIES.map((s, idx) => (
            <button
              key={s.name}
              type="button"
              onClick={() => {
                onParamChange?.('series_idx', idx)
                if (rawN < s.minN) onParamChange?.('carbon_count', s.minN)
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                sIdx === idx
                  ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm'
                  : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
              }`}
            >
              {s.name} ({s.bond === 1 ? 'C–C' : s.bond === 2 ? 'C=C' : 'C≡C'})
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-[var(--text-muted)]">n =</span>
          {[1, 2, 3, 4, 5, 6].map((k) => (
            <button
              key={k}
              type="button"
              disabled={k < series.minN}
              onClick={() => onParamChange?.('carbon_count', k)}
              className={`w-8 h-8 rounded-lg text-xs font-bold border ${
                n === k
                  ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]'
                  : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)] disabled:opacity-35'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox="0 0 1000 340"
        className="w-full h-auto select-none"
        role="img"
        aria-label={`${iupacName} (${formula}): ${series.name} with ${n} carbons`}
      >
        <g onClick={() => onSelectPart('carbon_backbone')} className="cursor-pointer">
          <rect
            x="30"
            y="24"
            width="940"
            height="210"
            rx="20"
            fill="rgba(108, 99, 255, 0.08)"
            stroke={isHi('carbon_backbone') ? '#FFC83D' : 'rgba(148,163,184,0.35)'}
            strokeWidth={isHi('carbon_backbone') ? 4 : 1.5}
          />

          {/* Bonds between Carbons */}
          {Array.from({ length: n - 1 }, (_, i) => {
            const x1 = startX + i * spacing
            const x2 = startX + (i + 1) * spacing
            const bondOrder = i === 0 ? series.bond : 1
            return (
              <g key={i}>
                {bondOrder === 1 && <line x1={x1} y1="130" x2={x2} y2="130" stroke="currentColor" strokeWidth="4" />}
                {bondOrder === 2 && (
                  <>
                    <line x1={x1} y1="124" x2={x2} y2="124" stroke="#FFC83D" strokeWidth="4" />
                    <line x1={x1} y1="136" x2={x2} y2="136" stroke="#FFC83D" strokeWidth="4" />
                  </>
                )}
                {bondOrder === 3 && (
                  <>
                    <line x1={x1} y1="120" x2={x2} y2="120" stroke="#009E73" strokeWidth="3.5" />
                    <line x1={x1} y1="130" x2={x2} y2="130" stroke="#009E73" strokeWidth="3.5" />
                    <line x1={x1} y1="140" x2={x2} y2="140" stroke="#009E73" strokeWidth="3.5" />
                  </>
                )}
              </g>
            )
          })}

          {/* Carbon Atoms */}
          {Array.from({ length: n }, (_, i) => {
            const cx = startX + i * spacing
            return (
              <g key={i}>
                <line x1={cx} y1="130" x2={cx} y2="75" stroke="currentColor" strokeWidth="2" opacity="0.7" />
                <circle cx={cx} cy="64" r="14" fill="#56B4E9" />
                <text x={cx} y="69" textAnchor="middle" fill="#0B1033" fontSize="12" fontWeight="900">H</text>

                <line x1={cx} y1="130" x2={cx} y2="185" stroke="currentColor" strokeWidth="2" opacity="0.7" />
                <circle cx={cx} cy="196" r="14" fill="#56B4E9" />
                <text x={cx} y="201" textAnchor="middle" fill="#0B1033" fontSize="12" fontWeight="900">H</text>

                <circle cx={cx} cy="130" r="24" fill="#0072B2" stroke="#FFFFFF" strokeWidth="2.5" />
                <text x={cx} y="137" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="900">C</text>
              </g>
            )
          })}
        </g>

        {/* Formula & Homologous Badge + Flame Type */}
        <g onClick={() => onSelectPart('formula_badge')} className="cursor-pointer">
          <rect
            x="40"
            y="252"
            width="580"
            height="68"
            rx="18"
            fill="rgba(0, 158, 115, 0.14)"
            stroke={isHi('formula_badge') ? '#FFC83D' : '#009E73'}
            strokeWidth={isHi('formula_badge') ? 4 : 2}
          />
          <text x="330" y="282" textAnchor="middle" fill="#FFC83D" fontSize="22" fontWeight="900">
            {iupacName} • {formula}
          </text>
          <text x="330" y="306" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="700">
            {lang === 'hi'
              ? 'हर अगले सदस्य में +CH₂ (+14 u) जुड़ता है'
              : 'Each next member in homologous series adds +CH₂ (+14 u)'}
          </text>

          {/* Flame Test Card */}
          <rect
            x="640"
            y="252"
            width="320"
            height="68"
            rx="18"
            fill={series.bond === 1 ? 'rgba(86, 180, 233, 0.18)' : 'rgba(230, 159, 0, 0.2)'}
            stroke={series.bond === 1 ? '#56B4E9' : '#E69F00'}
            strokeWidth="2"
          />
          <text x="800" y="282" textAnchor="middle" fill={series.bond === 1 ? '#56B4E9' : '#FFC83D'} fontSize="16" fontWeight="900">
            {series.bond === 1 ? '🔥 Clean Blue Flame' : '🔥 Yellow Sooty Flame'}
          </text>
          <text x="800" y="304" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="700">
            {series.bond === 1 ? 'Saturated (Complete Combustion)' : 'Unsaturated (Higher C%, Incomplete)'}
          </text>
        </g>
      </svg>
    </div>
  )
}
