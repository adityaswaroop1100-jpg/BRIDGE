import type { VisualRenderProps } from '../registry'

const ARC_STEPS = [
  { s: 0, en: '1. Hot Stimulus', hi: '1. गर्म वस्तु', descEn: 'Hand touches a hot pan -> Skin Receptor detects danger!' },
  { s: 1, en: '2. Sensory Neuron', hi: '2. संवेदी तंत्रिका', descEn: 'Electrical impulse races along Sensory Neuron to Spinal Cord.' },
  { s: 2, en: '3. Spinal Cord', hi: '3. मेरुरज्जु', descEn: 'Relay Neuron decides instantly (no wait for slow brain thinking!).' },
  { s: 3, en: '4. Motor Neuron', hi: '4. प्रेरक तंत्रिका', descEn: 'Motor Neuron carries instant command to arm muscle.' },
  { s: 4, en: '5. Hand Pulls Back!', hi: '5. हाथ हट गया!', descEn: 'Effector Muscle contracts and saves your hand in milliseconds!' },
]

export function NeuronReflexArcVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  lang,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const step = Math.min(4, Math.max(0, Math.round(params.arc_step ?? 2)))
  const current = ARC_STEPS[step]
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  const pulseX = [140, 320, 500, 680, 860][step]
  const pulseY = [220, 155, 110, 155, 220][step]

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {ARC_STEPS.map((st) => (
          <button
            key={st.s}
            type="button"
            onClick={() => onParamChange?.('arc_step', st.s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              step === st.s
                ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]'
                : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            {lang === 'hi' ? st.hi : st.en}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 1000 330" className="w-full h-auto select-none" role="img" aria-label={current.descEn}>
        {/* Pathway Lines with Live Nerve Impulse Flow */}
        <line x1="140" y1="220" x2="500" y2="110" stroke="#56B4E9" strokeWidth="6" className={step >= 1 ? 'bridge-flow-fast' : ''} />
        <line x1="500" y1="110" x2="860" y2="220" stroke="#009E73" strokeWidth="6" className={step >= 3 ? 'bridge-flow-fast' : ''} />

        {/* Receptor */}
        <g onClick={() => onSelectPart('receptor')} className="cursor-pointer">
          <rect x="60" y="185" width="160" height="72" rx="16" fill="rgba(213, 94, 0, 0.22)" stroke={isHi('receptor') ? '#FFC83D' : '#D55E00'} strokeWidth="3" />
          <text x="140" y="218" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="900">SKIN RECEPTOR</text>
          <text x="140" y="238" textAnchor="middle" fill="#FFC83D" fontSize="12" fontWeight="700">🔥 Hot Pan</text>
        </g>

        {/* Spinal Cord */}
        <g onClick={() => onSelectPart('spinal_cord')} className="cursor-pointer">
          <rect x="390" y="65" width="220" height="82" rx="20" fill="rgba(108, 99, 255, 0.22)" stroke={isHi('spinal_cord') ? '#FFC83D' : '#6C63FF'} strokeWidth="3" />
          <text x="500" y="102" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="900">SPINAL CORD</text>
          <text x="500" y="124" textAnchor="middle" fill="#56B4E9" fontSize="12" fontWeight="700">Relay Neuron</text>
        </g>

        {/* Effector */}
        <g onClick={() => onSelectPart('effector')} className="cursor-pointer">
          <rect x="780" y="185" width="160" height="72" rx="16" fill="rgba(0, 158, 115, 0.22)" stroke={isHi('effector') ? '#FFC83D' : '#009E73'} strokeWidth="3" />
          <text x="860" y="218" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="900">MUSCLE</text>
          <text x="860" y="238" textAnchor="middle" fill="#009E73" fontSize="12" fontWeight="700">Contracts!</text>
        </g>

        {/* Active Impulse Pulse */}
        <circle cx={pulseX} cy={pulseY} r="16" fill="#FFC83D" stroke="#0B1033" strokeWidth="3" />
        <text x={pulseX} y={pulseY + 5} textAnchor="middle" fill="#0B1033" fontSize="13" fontWeight="900">⚡</text>

        <text x="500" y="302" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="800">
          {current.descEn}
        </text>
      </svg>
    </div>
  )
}
