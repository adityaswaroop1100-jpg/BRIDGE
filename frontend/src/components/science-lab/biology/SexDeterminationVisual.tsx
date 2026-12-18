import type { VisualRenderProps } from '../registry'

export function SexDeterminationVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const isY = Math.round(params.sperm_type ?? 0) === 1
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onParamChange?.('sperm_type', 0)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            !isY ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
          }`}
        >
          Father&apos;s Sperm = X (50% chance)
        </button>
        <button
          type="button"
          onClick={() => onParamChange?.('sperm_type', 1)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            isY ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
          }`}
        >
          Father&apos;s Sperm = Y (50% chance)
        </button>
      </div>

      <svg viewBox="0 0 1000 320" className="w-full h-auto select-none" role="img" aria-label={`Mother X + Father ${isY ? 'Y gives XY Boy' : 'X gives XX Girl'}`}>
        <g onClick={() => onSelectPart('mother_egg')} className="cursor-pointer">
          <rect x="50" y="34" width="320" height="106" rx="18" fill="rgba(204,121,167,0.18)" stroke={isHi('mother_egg') ? '#FFC83D' : '#CC79A7'} strokeWidth="2.5" />
          <text x="210" y="76" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="900">Mother (XX) → Egg</text>
          <text x="210" y="112" textAnchor="middle" fill="#FFC83D" fontSize="24" fontWeight="900">Always X</text>
        </g>

        <g onClick={() => onSelectPart('father_sperm')} className="cursor-pointer">
          <rect x="50" y="176" width="320" height="106" rx="18" fill="rgba(0,114,178,0.18)" stroke={isHi('father_sperm') ? '#FFC83D' : '#0072B2'} strokeWidth="2.5" />
          <text x="210" y="218" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="900">Father (XY) → Sperm</text>
          <text x="210" y="254" textAnchor="middle" fill="#56B4E9" fontSize="24" fontWeight="900">{isY ? 'Y Chromosome' : 'X Chromosome'}</text>
        </g>

        <line x1="370" y1="87" x2="540" y2="160" stroke="#FFC83D" strokeWidth="4" />
        <line x1="370" y1="229" x2="540" y2="160" stroke="#56B4E9" strokeWidth="4" />

        <g onClick={() => onSelectPart('zygote_result')} className="cursor-pointer">
          <rect x="540" y="64" width="400" height="190" rx="22" fill="rgba(0,158,115,0.18)" stroke={isHi('zygote_result') ? '#FFC83D' : '#009E73'} strokeWidth="3" />
          <text x="740" y="128" textAnchor="middle" fill="#FFC83D" fontSize="48" fontWeight="900">
            {isY ? 'XY' : 'XX'}
          </text>
          <text x="740" y="176" textAnchor="middle" fill="currentColor" fontSize="22" fontWeight="800">
            {isY ? 'Boy (50% Probability)' : 'Girl (50% Probability)'}
          </text>
          <text x="740" y="216" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="700">
            Father&apos;s sperm (X or Y) determines sex!
          </text>
        </g>
      </svg>
    </div>
  )
}
