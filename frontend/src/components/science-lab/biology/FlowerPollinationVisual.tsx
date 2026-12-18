import type { VisualRenderProps } from '../registry'

const STAGES = [
  { s: 0, en: '1. Flower Parts', hi: '1. पुष्प के भाग', note: 'Stamen (Male) makes pollen; Pistil/Carpel (Female) has Stigma, Style, Ovary.' },
  { s: 1, en: '2. Pollination', hi: '2. परागण', note: 'Pollen transfers from Anther to sticky Stigma!' },
  { s: 2, en: '3. Pollen Tube', hi: '3. पराग नलिका', note: 'Pollen tube grows down the Style to deliver male gamete to the Ovule.' },
  { s: 3, en: '4. Seed & Fruit', hi: '4. बीज और फल', note: 'After fertilisation: Ovule -> Seed, Ovary -> Fruit!' },
]

export function FlowerPollinationVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  lang,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const stage = Math.min(3, Math.max(0, Math.round(params.fert_stage ?? 2)))
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {STAGES.map((st) => (
          <button
            key={st.s}
            type="button"
            onClick={() => onParamChange?.('fert_stage', st.s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              stage === st.s
                ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm'
                : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            {lang === 'hi' ? st.hi : st.en}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 1000 350" className="w-full h-auto select-none" role="img" aria-label={STAGES[stage].note}>
        {/* Petals (decorative background) */}
        <ellipse cx="380" cy="175" rx="110" ry="70" fill="rgba(204, 121, 167, 0.22)" />
        <ellipse cx="620" cy="175" rx="110" ry="70" fill="rgba(204, 121, 167, 0.22)" />

        {/* Stamens */}
        <g onClick={() => onSelectPart('stamen')} className="cursor-pointer">
          <line x1="330" y1="245" x2="290" y2="115" stroke="#009E73" strokeWidth="4" />
          <ellipse cx="290" cy="108" rx="22" ry="12" fill="#FFC83D" stroke={isHi('stamen') ? '#FFFFFF' : '#0B1033'} strokeWidth="2.5" />
          <text x="235" y="100" textAnchor="end" fill="currentColor" fontSize="14" fontWeight="800">Anther (Pollen)</text>
        </g>

        {/* Pistil: Ovary + Ovule */}
        <g onClick={() => onSelectPart('ovary_ovule')} className="cursor-pointer">
          <ellipse
            cx="500"
            cy="245"
            rx={stage === 3 ? 85 : 58}
            ry={stage === 3 ? 62 : 48}
            fill={stage === 3 ? 'rgba(230, 159, 0, 0.35)' : 'rgba(0, 158, 115, 0.25)'}
            stroke={isHi('ovary_ovule') ? '#FFC83D' : '#009E73'}
            strokeWidth="3"
          />
          <circle cx="500" cy="245" r="20" fill={stage === 3 ? '#E69F00' : '#56B4E9'} />
          <text x="580" y="250" fill="currentColor" fontSize="14" fontWeight="800">
            {stage === 3 ? 'Fruit (Ovary) + Seed (Ovule)' : 'Ovary & Ovule'}
          </text>
        </g>

        {/* Stigma & Style */}
        <g onClick={() => onSelectPart('stigma_style')} className="cursor-pointer">
          <rect x="488" y="88" width="24" height="115" rx="10" fill="rgba(0, 158, 115, 0.35)" stroke={isHi('stigma_style') ? '#FFC83D' : '#009E73'} strokeWidth="2" />
          <ellipse cx="500" cy="84" rx="34" ry="14" fill="#009E73" stroke="#FFFFFF" strokeWidth="2" />
          <text x="545" y="88" fill="currentColor" fontSize="14" fontWeight="800">Stigma</text>

          {/* Pollen Grain & Animated Pollen Tube */}
          {stage >= 1 && <circle cx="500" cy="74" r="9" fill="#FFC83D" stroke="#0B1033" strokeWidth="2" className="bridge-pulse" />}
          {stage >= 2 && <line x1="500" y1="84" x2="500" y2="232" stroke="#FFC83D" strokeWidth="4.5" className="bridge-flow" />}
        </g>

        <text x="500" y="332" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="800">
          {STAGES[stage].note}
        </text>
      </svg>
    </div>
  )
}
