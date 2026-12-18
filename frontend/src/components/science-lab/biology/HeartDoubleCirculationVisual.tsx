import type { VisualRenderProps } from '../registry'

export function HeartDoubleCirculationVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  lang,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const mode = Math.min(2, Math.max(0, Math.round(params.circuit_mode ?? 0)))
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {[
          { m: 0, en: 'Full Double Circulation', hi: 'पूर्ण दोहरा परिसंचरण' },
          { m: 1, en: '1. Pulmonary (Heart ↔ Lungs)', hi: '1. फुफ्फुसीय (हृदय ↔ फेफड़े)' },
          { m: 2, en: '2. Systemic (Heart ↔ Body)', hi: '2. दैहिक (हृदय ↔ शरीर)' },
        ].map((b) => (
          <button
            key={b.m}
            type="button"
            onClick={() => onParamChange?.('circuit_mode', b.m)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              mode === b.m
                ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm'
                : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            {lang === 'hi' ? b.hi : b.en}
          </button>
        ))}
      </div>

      <svg
        viewBox="0 0 1000 370"
        className="w-full h-auto select-none"
        role="img"
        aria-label="Human heart double circulation: Right side carries deoxygenated blood to lungs via Pulmonary Artery; Left side carries oxygenated blood from lungs via Pulmonary Vein to body via Aorta."
      >
        {/* Lungs Box */}
        <g onClick={() => onSelectPart('pulmonary_exception')} className="cursor-pointer">
          <rect
            x="340"
            y="18"
            width="320"
            height="64"
            rx="16"
            fill="rgba(86, 180, 233, 0.16)"
            stroke={isHi('pulmonary_exception') ? '#FFC83D' : '#56B4E9'}
            strokeWidth={isHi('pulmonary_exception') ? 4 : 2}
          />
          <text x="500" y="47" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="900">
            {lang === 'hi' ? 'फेफड़े (O₂ अंदर, CO₂ बाहर)' : 'LUNGS (Picks up O₂, drops CO₂)'}
          </text>
          <text x="500" y="69" textAnchor="middle" fill="#FFC83D" fontSize="12" fontWeight="800">
            Exception: Pulmonary Artery = Deoxygenated | Pulmonary Vein = Oxygenated
          </text>
        </g>

        {/* Pulmonary Flow Arrows */}
        <g opacity={mode === 2 ? 0.25 : 1}>
          <path d="M 380 120 L 380 82" stroke="#56B4E9" strokeWidth="5" className="bridge-flow" />
          <text x="275" y="106" fill="#56B4E9" fontSize="12" fontWeight="800">Pulmonary Artery (CO₂)</text>
          <path d="M 620 82 L 620 120" stroke="#D55E00" strokeWidth="5" className="bridge-flow" />
          <text x="635" y="106" fill="#FFC83D" fontSize="12" fontWeight="800">Pulmonary Vein (O₂)</text>
        </g>

        {/* Right Heart (Deoxygenated - Blue) */}
        <g onClick={() => onSelectPart('right_heart')} className="cursor-pointer">
          <rect
            x="280"
            y="122"
            width="210"
            height="130"
            rx="18"
            fill="rgba(0, 114, 178, 0.26)"
            stroke={isHi('right_heart') ? '#FFC83D' : '#0072B2'}
            strokeWidth={isHi('right_heart') ? 4 : 2.5}
          />
          <line x1="280" y1="186" x2="490" y2="186" stroke="#56B4E9" strokeWidth="2" strokeDasharray="6 4" />
          <text x="385" y="158" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="900">
            Right Atrium (RA)
          </text>
          <text x="385" y="218" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="900">
            Right Ventricle (RV)
          </text>
          <text x="385" y="242" textAnchor="middle" fill="#56B4E9" fontSize="11" fontWeight="800">
            [Deoxygenated]
          </text>
        </g>

        {/* Left Heart (Oxygenated - Orange/Red) */}
        <g onClick={() => onSelectPart('left_heart')} className="cursor-pointer">
          <rect
            x="510"
            y="122"
            width="210"
            height="130"
            rx="18"
            fill="rgba(213, 94, 0, 0.24)"
            stroke={isHi('left_heart') ? '#FFC83D' : '#D55E00'}
            strokeWidth={isHi('left_heart') ? 4 : 2.5}
          />
          <line x1="510" y1="186" x2="720" y2="186" stroke="#FFC83D" strokeWidth="2" strokeDasharray="6 4" />
          <text x="615" y="158" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="900">
            Left Atrium (LA)
          </text>
          <text x="615" y="218" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="900">
            Left Ventricle (LV)
          </text>
          <text x="615" y="242" textAnchor="middle" fill="#FFC83D" fontSize="11" fontWeight="800">
            [Oxygenated • Thick Wall]
          </text>
        </g>
        <text x="500" y="192" textAnchor="middle" fill="#FFC83D" fontSize="18" className="bridge-pulse">💓</text>

        {/* Systemic Flow Arrows & Body */}
        <g opacity={mode === 1 ? 0.25 : 1}>
          <path d="M 620 252 L 620 292" stroke="#D55E00" strokeWidth="5" className="bridge-flow" />
          <text x="635" y="278" fill="#FFC83D" fontSize="12" fontWeight="800">Aorta (O₂ to Body)</text>
          <path d="M 380 292 L 380 252" stroke="#56B4E9" strokeWidth="5" className="bridge-flow" />
          <text x="245" y="278" fill="#56B4E9" fontSize="12" fontWeight="800">Vena Cava (CO₂ back)</text>
        </g>

        <rect x="310" y="294" width="380" height="54" rx="16" fill="rgba(0, 158, 115, 0.16)" stroke="#009E73" strokeWidth="2" />
        <text x="500" y="326" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="900">
          {lang === 'hi' ? 'शरीर के अंग (कोशिकाओं को O₂ मिलती है)' : 'BODY ORGANS (Cells use O₂, release CO₂)'}
        </text>
      </svg>
    </div>
  )
}
