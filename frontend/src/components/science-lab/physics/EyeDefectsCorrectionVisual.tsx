import type { VisualRenderProps } from '../registry'

export function EyeDefectsCorrectionVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const isHyper = Math.round(params.defect_type ?? 0) === 1
  const lensOn = Math.round(params.lens_on ?? 0) === 1
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  const focusX = lensOn ? 685 : isHyper ? 765 : 595

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onParamChange?.('defect_type', 0)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              !isHyper ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            Myopia (Near-sighted)
          </button>
          <button
            type="button"
            onClick={() => onParamChange?.('defect_type', 1)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              isHyper ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            Hypermetropia (Far-sighted)
          </button>
        </div>
        <button
          type="button"
          onClick={() => onParamChange?.('lens_on', lensOn ? 0 : 1)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            lensOn ? 'bg-[#047857] text-white border-[#047857]' : 'bg-[#D55E00] text-white border-[#D55E00]'
          }`}
        >
          {lensOn ? 'Spectacles ON ✓' : 'Spectacles OFF (Tap to Correct!)'}
        </button>
      </div>

      <svg viewBox="0 0 1000 330" className="w-full h-auto select-none" role="img" aria-label={`${isHyper ? 'Hypermetropia' : 'Myopia'}, correction lens ${lensOn ? 'on, focused on retina' : 'off'}`}>
        {/* Eyeball */}
        <circle cx="560" cy="165" r="125" fill="rgba(86,180,233,0.12)" stroke="#56B4E9" strokeWidth="3.5" />
        <ellipse cx="465" cy="165" rx="16" ry="44" fill="rgba(255,200,61,0.35)" stroke="#FFC83D" strokeWidth="2.5" />
        <path d="M 672 95 Q 700 165 672 235" fill="none" stroke="#009E73" strokeWidth="7" />
        <text x="705" y="102" fill="#009E73" fontSize="13" fontWeight="800">Retina</text>

        {/* Spectacle Lens */}
        {lensOn && (
          <g onClick={() => onSelectPart('corrective_lens')} className="cursor-pointer">
            <rect x="330" y="105" width="18" height="120" rx={isHyper ? 12 : 4} fill="rgba(108,99,255,0.45)" stroke={isHi('corrective_lens') ? '#FFC83D' : '#6C63FF'} strokeWidth="3" />
            <text x="339" y="90" textAnchor="middle" fill="#FFC83D" fontSize="13" fontWeight="900">
              {isHyper ? 'Convex (+)' : 'Concave (-)'}
            </text>
          </g>
        )}

        {/* Rays */}
        <line x1="120" y1="130" x2="465" y2="138" stroke="#FFC83D" strokeWidth="2.5" />
        <line x1="120" y1="200" x2="465" y2="192" stroke="#FFC83D" strokeWidth="2.5" />
        <line x1="465" y1="138" x2={focusX} y2="165" stroke="#FFC83D" strokeWidth="2.5" />
        <line x1="465" y1="192" x2={focusX} y2="165" stroke="#FFC83D" strokeWidth="2.5" />

        <g onClick={() => onSelectPart('focal_point')} className="cursor-pointer">
          <circle cx={focusX} cy="165" r="9" fill={lensOn ? '#009E73' : '#D55E00'} stroke="#FFFFFF" strokeWidth="2" />
          <text x="500" y="314" textAnchor="middle" fill={lensOn ? '#009E73' : '#FFC83D'} fontSize="16" fontWeight="900">
            {lensOn
              ? `Corrected! ${isHyper ? 'Convex (+)' : 'Concave (-)'} lens brings focus right ON the Retina ✓`
              : isHyper
                ? 'Uncorrected Hypermetropia: Rays focus BEHIND Retina!'
                : 'Uncorrected Myopia: Rays focus IN FRONT of Retina!'}
          </text>
        </g>
      </svg>
    </div>
  )
}
