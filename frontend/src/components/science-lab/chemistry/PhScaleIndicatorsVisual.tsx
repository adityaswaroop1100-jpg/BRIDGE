import type { VisualRenderProps } from '../registry'

const SAMPLES = [
  { nameEn: 'Gastric Juice', nameHi: 'जठर रस', ph: 1.5 },
  { nameEn: 'Lemon Juice', nameHi: 'नींबू का रस', ph: 2.5 },
  { nameEn: 'Pure Water', nameHi: 'शुद्ध जल', ph: 7.0 },
  { nameEn: 'Baking Soda', nameHi: 'बेकिंग सोडा', ph: 8.5 },
  { nameEn: 'NaOH Solution', nameHi: 'NaOH विलयन', ph: 13.5 },
]

function getUniversalColor(ph: number): string {
  if (ph < 3) return '#D55E00'
  if (ph < 5.5) return '#E69F00'
  if (ph < 6.8) return '#F0E442'
  if (ph <= 7.4) return '#009E73'
  if (ph < 10.5) return '#56B4E9'
  return '#0072B2'
}

export function PhScaleIndicatorsVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  lang,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const ph = Math.min(14, Math.max(0, params.ph_value ?? 7))
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)
  const univColor = getUniversalColor(ph)
  const natureEn = ph < 6.8 ? 'ACIDIC (More H⁺ ions)' : ph > 7.2 ? 'BASIC (More OH⁻ ions)' : 'NEUTRAL (H⁺ = OH⁻)'
  const natureHi = ph < 6.8 ? 'अम्लीय (अधिक H⁺ आयन)' : ph > 7.2 ? 'क्षारीय (अधिक OH⁻ आयन)' : 'उदासीन (H⁺ = OH⁻)'

  const litmusColor = ph < 6.8 ? '#D55E00' : ph > 7.2 ? '#0072B2' : '#94A3B8'
  const litmusText = ph < 6.8 ? 'Red' : ph > 7.2 ? 'Blue' : 'No change'
  const phenolColor = ph >= 8.2 ? '#CC79A7' : '#E2E8F0'
  const phenolText = ph >= 8.2 ? 'Pink' : 'Colourless'
  const methylColor = ph < 3.5 ? '#D55E00' : ph > 4.5 ? '#F0E442' : '#E69F00'
  const methylText = ph < 3.5 ? 'Red' : ph > 4.5 ? 'Yellow' : 'Orange'

  const hPercent = Math.round(((14 - ph) / 14) * 100)
  const ohPercent = 100 - hPercent

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {SAMPLES.map((s) => (
          <button
            key={s.nameEn}
            type="button"
            onClick={() => onParamChange?.('ph_value', s.ph)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
              Math.abs(ph - s.ph) < 0.3
                ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm'
                : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            {lang === 'hi' ? s.nameHi : s.nameEn} (pH {s.ph})
          </button>
        ))}
      </div>

      <svg
        viewBox="0 0 1000 370"
        className="w-full h-auto select-none"
        role="img"
        aria-label={`pH ${ph.toFixed(1)}: ${natureEn}. Litmus: ${litmusText}, Phenolphthalein: ${phenolText}, Methyl Orange: ${methylText}`}
      >
        {/* 0-14 pH Spectrum Bar */}
        <g onClick={() => onSelectPart('ph_bar')} className="cursor-pointer">
          <rect
            x="40"
            y="24"
            width="920"
            height="72"
            rx="16"
            fill="rgba(255,255,255,0.04)"
            stroke={isHi('ph_bar') ? '#FFC83D' : 'rgba(148,163,184,0.35)'}
            strokeWidth={isHi('ph_bar') ? 4 : 1.5}
          />
          {Array.from({ length: 15 }, (_, i) => {
            const x = 62 + i * 61
            const c = getUniversalColor(i)
            return (
              <g key={i}>
                <rect x={x} y="38" width="54" height="28" rx="6" fill={c} />
                <text x={x + 27} y="57" textAnchor="middle" fill="#0B1033" fontSize="13" fontWeight="900">
                  {i}
                </text>
              </g>
            )
          })}
          {/* Pointer */}
          <polygon
            points={`${89 + ph * 61},72 ${79 + ph * 61},88 ${99 + ph * 61},88`}
            fill="#FFC83D"
          />
        </g>

        {/* Beaker */}
        <g onClick={() => onSelectPart('ph_beaker')} className="cursor-pointer">
          <rect
            x="40"
            y="118"
            width="360"
            height="226"
            rx="20"
            fill="rgba(108,99,255,0.08)"
            stroke={isHi('ph_beaker') ? '#FFC83D' : 'rgba(148,163,184,0.35)'}
            strokeWidth={isHi('ph_beaker') ? 4 : 1.5}
          />
          <rect x="135" y="146" width="170" height="120" rx="14" fill={univColor} opacity="0.88" stroke="#FFFFFF" strokeWidth="3" />
          {/* Floating H+ and OH- ions inside beaker */}
          {Array.from({ length: Math.max(1, Math.round(hPercent / 15)) }, (_, i) => (
            <circle key={`h-${i}`} cx={155 + (i % 4) * 35} cy={165 + Math.floor(i / 4) * 22} r="6" fill="#FFFFFF" stroke="#D55E00" strokeWidth="2" className="bridge-float" />
          ))}
          {Array.from({ length: Math.max(1, Math.round(ohPercent / 15)) }, (_, i) => (
            <circle key={`oh-${i}`} cx={165 + (i % 4) * 35} cy={235 - Math.floor(i / 4) * 20} r="6" fill="#0B1033" stroke="#56B4E9" strokeWidth="2" className="bridge-float" />
          ))}
          <text x="220" y="205" textAnchor="middle" fill="#0B1033" fontSize="28" fontWeight="900">
            pH {ph.toFixed(1)}
          </text>
          <text x="220" y="232" textAnchor="middle" fill="#0B1033" fontSize="13" fontWeight="800">
            {lang === 'hi' ? natureHi : natureEn}
          </text>

          {/* H+ vs OH- Bars */}
          <text x="64" y="294" fill="currentColor" fontSize="13" fontWeight="800">H⁺</text>
          <rect x="102" y="282" width={Math.max(8, hPercent * 2.3)} height="14" rx="7" fill="#D55E00" />
          <text x="64" y="322" fill="currentColor" fontSize="13" fontWeight="800">OH⁻</text>
          <rect x="102" y="310" width={Math.max(8, ohPercent * 2.3)} height="14" rx="7" fill="#0072B2" />
        </g>

        {/* 4 Lab Indicators */}
        <g onClick={() => onSelectPart('indicator_strips')} className="cursor-pointer">
          <rect
            x="426"
            y="118"
            width="534"
            height="226"
            rx="20"
            fill="rgba(108,99,255,0.08)"
            stroke={isHi('indicator_strips') ? '#FFC83D' : 'rgba(148,163,184,0.35)'}
            strokeWidth={isHi('indicator_strips') ? 4 : 1.5}
          />
          <text x="693" y="148" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="800">
            {lang === 'hi' ? 'प्रयोगशाला सूचकों का रंग' : 'HOW 4 INDICATORS REACT'}
          </text>

          {[
            { label: 'Litmus', color: litmusColor, value: litmusText, y: 170 },
            { label: 'Phenolphthalein', color: phenolColor, value: phenolText, y: 212 },
            { label: 'Methyl Orange', color: methylColor, value: methylText, y: 254 },
            { label: 'Universal Indicator', color: univColor, value: `pH ${ph.toFixed(1)}`, y: 296 },
          ].map((ind) => (
            <g key={ind.label}>
              <text x="454" y={ind.y + 18} fill="currentColor" fontSize="14" fontWeight="700">{ind.label}</text>
              <rect x="650" y={ind.y} width="130" height="28" rx="8" fill={ind.color} stroke="#FFFFFF" strokeWidth="1.5" />
              <text x="800" y={ind.y + 19} fill="currentColor" fontSize="14" fontWeight="800">{ind.value}</text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}
