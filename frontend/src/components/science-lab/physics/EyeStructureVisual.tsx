import type { VisualRenderProps } from '../registry'

export function EyeStructureVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const bright = Math.round(params.light_level ?? 1) === 1
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)
  const pupilR = bright ? 16 : 34

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onParamChange?.('light_level', 1)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            bright ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
          }`}
        >
          Bright Light (Small Pupil)
        </button>
        <button
          type="button"
          onClick={() => onParamChange?.('light_level', 0)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            !bright ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
          }`}
        >
          Dim Light (Wide Pupil)
        </button>
      </div>

      <svg viewBox="0 0 1000 340" className="w-full h-auto select-none" role="img" aria-label={`Human eye in ${bright ? 'bright' : 'dim'} light`}>
        {/* Eyeball */}
        <circle cx="480" cy="170" r="130" fill="rgba(86, 180, 233, 0.12)" stroke="#56B4E9" strokeWidth="4" />

        {/* Cornea & Pupil */}
        <g onClick={() => onSelectPart('cornea_pupil')} className="cursor-pointer">
          <path d="M 358 108 Q 305 170 358 232" fill="rgba(255,255,255,0.12)" stroke={isHi('cornea_pupil') ? '#FFC83D' : '#56B4E9'} strokeWidth="4" />
          <line x1="362" y1="115" x2="362" y2={170 - pupilR} stroke="#0072B2" strokeWidth="8" />
          <line x1="362" y1={170 + pupilR} x2="362" y2="225" stroke="#0072B2" strokeWidth="8" />
          <text x="245" y="135" textAnchor="end" fill="currentColor" fontSize="14" fontWeight="800">Cornea &amp; Iris</text>
          <text x="245" y="156" textAnchor="end" fill="#FFC83D" fontSize="13" fontWeight="800">Pupil: {bright ? 'Contracted' : 'Dilated'}</text>
        </g>

        {/* Eye Lens */}
        <g onClick={() => onSelectPart('eye_lens')} className="cursor-pointer">
          <ellipse cx="405" cy="170" rx="18" ry="48" fill="rgba(255, 200, 61, 0.35)" stroke={isHi('eye_lens') ? '#FFFFFF' : '#FFC83D'} strokeWidth="3" />
          <text x="405" y="96" textAnchor="middle" fill="#FFC83D" fontSize="13" fontWeight="800">Eye Lens</text>
        </g>

        {/* Light Rays focusing on Retina */}
        <line x1="160" y1="135" x2="405" y2="145" stroke="#FFC83D" strokeWidth="2.5" />
        <line x1="160" y1="205" x2="405" y2="195" stroke="#FFC83D" strokeWidth="2.5" />
        <line x1="405" y1="145" x2="608" y2="170" stroke="#FFC83D" strokeWidth="2.5" />
        <line x1="405" y1="195" x2="608" y2="170" stroke="#FFC83D" strokeWidth="2.5" />

        {/* Retina & Optic Nerve */}
        <g onClick={() => onSelectPart('retina')} className="cursor-pointer">
          <path d="M 595 95 Q 625 170 595 245" fill="none" stroke={isHi('retina') ? '#FFC83D' : '#009E73'} strokeWidth="8" />
          <rect x="610" y="158" width="90" height="24" rx="8" fill="#009E73" />
          <text x="716" y="175" fill="currentColor" fontSize="14" fontWeight="800">Retina + Optic Nerve</text>
        </g>
      </svg>
    </div>
  )
}
