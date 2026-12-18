import type { VisualRenderProps } from '../registry'

const VIBGYOR = [
  { name: 'Red (Least bend)', color: '#EF4444', y: 120 },
  { name: 'Orange', color: '#F97316', y: 138 },
  { name: 'Yellow', color: '#EAB308', y: 156 },
  { name: 'Green', color: '#22C55E', y: 174 },
  { name: 'Blue', color: '#3B82F6', y: 192 },
  { name: 'Indigo', color: '#6366F1', y: 210 },
  { name: 'Violet (Most bend)', color: '#A855F7', y: 228 },
]

export function PrismDispersionVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const recombine = Math.round(params.recombine ?? 0) === 1
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onParamChange?.('recombine', 0)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            !recombine ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
          }`}
        >
          1. Single Prism (Dispersion)
        </button>
        <button
          type="button"
          onClick={() => onParamChange?.('recombine', 1)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            recombine ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
          }`}
        >
          2. Inverted Prism (Recombine White Light)
        </button>
      </div>

      <svg viewBox="0 0 1000 330" className="w-full h-auto select-none" role="img" aria-label="White light dispersed into VIBGYOR spectrum by glass prism">
        {/* White Incident Beam */}
        <line x1="70" y1="190" x2="320" y2="165" stroke="#FFFFFF" strokeWidth="6" className="bridge-flow" />
        <text x="175" y="160" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="800">White Light</text>

        {/* Prism 1 */}
        <g onClick={() => onSelectPart('glass_prism')} className="cursor-pointer">
          <polygon points="390,65 280,260 500,260" fill="rgba(86, 180, 233, 0.2)" stroke={isHi('glass_prism') ? '#FFC83D' : '#56B4E9'} strokeWidth="3.5" />
        </g>

        {/* VIBGYOR Spectrum + Screen */}
        <g onClick={() => onSelectPart('vibgyor_band')} className="cursor-pointer">
          {!recombine && (
            <rect x="760" y="102" width="16" height="145" rx="6" fill="rgba(255,255,255,0.12)" stroke="#94A3B8" strokeWidth="1.5" />
          )}
          {VIBGYOR.map((band) => (
            <g key={band.name}>
              <line x1="445" y1="168" x2={recombine ? 650 : 765} y2={band.y} stroke={band.color} strokeWidth="4.5" className="bridge-flow" />
              {!recombine && (
                <text x="784" y={band.y + 4} fill={band.color} fontSize="13" fontWeight="800">{band.name}</text>
              )}
            </g>
          ))}
        </g>

        {/* Optional Second Inverted Prism */}
        {recombine && (
          <>
            <polygon points="680,260 570,65 790,65" fill="rgba(86, 180, 233, 0.2)" stroke="#56B4E9" strokeWidth="3.5" />
            <line x1="735" y1="165" x2="930" y2="165" stroke="#FFFFFF" strokeWidth="7" />
            <text x="855" y="148" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">White Light Recombined!</text>
          </>
        )}
      </svg>
    </div>
  )
}
