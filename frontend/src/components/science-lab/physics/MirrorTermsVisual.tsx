import type { VisualRenderProps } from '../registry'

export function MirrorTermsVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const isConvex = Math.round(params.mirror_type ?? 0) === 1
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)
  const fX = isConvex ? 740 : 520
  const cX = isConvex ? 850 : 390

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onParamChange?.('mirror_type', 0)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            !isConvex ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
          }`}
        >
          Concave Mirror (Converging)
        </button>
        <button
          type="button"
          onClick={() => onParamChange?.('mirror_type', 1)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            isConvex ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
          }`}
        >
          Convex Mirror (Diverging)
        </button>
      </div>

      <svg viewBox="0 0 1000 340" className="w-full h-auto select-none" role="img" aria-label={`${isConvex ? 'Convex' : 'Concave'} mirror showing Pole P, Focus F, and Centre of Curvature C`}>
        {/* Principal Axis */}
        <line x1="80" y1="175" x2="920" y2="175" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="6 4" />

        {/* Spherical Mirror Arc */}
        <path
          d={isConvex ? 'M 630 55 Q 680 175 630 295' : 'M 630 55 Q 680 175 630 295'}
          fill="none"
          stroke="#56B4E9"
          strokeWidth="8"
        />
        <path
          d={isConvex ? 'M 622 60 Q 670 175 622 290' : 'M 638 60 Q 688 175 638 290'}
          fill="none"
          stroke="#94A3B8"
          strokeWidth="3"
          strokeDasharray="4 4"
        />

        {/* Parallel Rays */}
        <line x1="120" y1="105" x2="646" y2="105" stroke="#FFC83D" strokeWidth="3" />
        <line x1="120" y1="245" x2="646" y2="245" stroke="#FFC83D" strokeWidth="3" />
        {!isConvex ? (
          <>
            <line x1="646" y1="105" x2="430" y2="225" stroke="#FFC83D" strokeWidth="3" />
            <line x1="646" y1="245" x2="430" y2="125" stroke="#FFC83D" strokeWidth="3" />
          </>
        ) : (
          <>
            <line x1="646" y1="105" x2="740" y2="175" stroke="#FFC83D" strokeWidth="2" strokeDasharray="5 4" />
            <line x1="646" y1="105" x2="450" y2="55" stroke="#FFC83D" strokeWidth="3" />
            <line x1="646" y1="245" x2="740" y2="175" stroke="#FFC83D" strokeWidth="2" strokeDasharray="5 4" />
            <line x1="646" y1="245" x2="450" y2="295" stroke="#FFC83D" strokeWidth="3" />
          </>
        )}

        {/* Pole P */}
        <g onClick={() => onSelectPart('pole')} className="cursor-pointer">
          <circle cx="655" cy="175" r="9" fill="#009E73" stroke={isHi('pole') ? '#FFFFFF' : '#0B1033'} strokeWidth="2.5" />
          <text x="655" y="205" textAnchor="middle" fill="#009E73" fontSize="16" fontWeight="900">P</text>
        </g>

        {/* Focus F */}
        <g onClick={() => onSelectPart('focus')} className="cursor-pointer">
          <circle cx={fX} cy="175" r="9" fill="#FFC83D" stroke={isHi('focus') ? '#FFFFFF' : '#0B1033'} strokeWidth="2.5" />
          <text x={fX} y="205" textAnchor="middle" fill="#FFC83D" fontSize="16" fontWeight="900">F</text>
        </g>

        {/* Centre C */}
        <g onClick={() => onSelectPart('centre')} className="cursor-pointer">
          <circle cx={cX} cy="175" r="9" fill="#D55E00" stroke={isHi('centre') ? '#FFFFFF' : '#0B1033'} strokeWidth="2.5" />
          <text x={cX} y="205" textAnchor="middle" fill="#D55E00" fontSize="16" fontWeight="900">C</text>
        </g>

        <text x="500" y="324" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="800">
          R = 2f (Distance PC = 2 × Distance PF) • {isConvex ? 'Convex diverges rays (virtual F behind)' : 'Concave converges parallel rays at F'}
        </text>
      </svg>
    </div>
  )
}
