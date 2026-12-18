import type { VisualRenderProps } from '../registry'

export function OhmsLawViGraphVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const v = Math.max(2, params.voltage ?? 6)
  const r = Math.max(2, params.resistance ?? 4)
  const i = v / r
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  const maxI = 6
  const maxV = 12
  const ptX = 90 + Math.min(1, i / maxI) * 340
  const ptY = 270 - (v / maxV) * 220
  const endV = Math.min(maxV, maxI * r)
  const endI = endV / r
  const endX = 90 + (endI / maxI) * 340
  const endY = 270 - (endV / maxV) * 220

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {[
          { label: 'Copper Wire (2 Ω)', r: 2 },
          { label: 'Standard Resistor (4 Ω)', r: 4 },
          { label: 'Nichrome Coil (6 Ω)', r: 6 },
          { label: 'Heater Element (12 Ω)', r: 12 },
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => onParamChange?.('resistance', p.r)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              r === p.r ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 1000 330" className="w-full h-auto select-none" role="img" aria-label={`Ohm's Law: V = ${v} V, R = ${r} ohm, Current I = ${i.toFixed(2)} A`}>
        <g onClick={() => onSelectPart('vi_graph')} className="cursor-pointer">
          <rect x="30" y="20" width="440" height="290" rx="20" fill="rgba(0,114,178,0.12)" stroke={isHi('vi_graph') ? '#FFC83D' : '#0072B2'} strokeWidth="2" />
          <line x1="90" y1="50" x2="90" y2="270" stroke="currentColor" strokeWidth="2.5" />
          <line x1="90" y1="270" x2="430" y2="270" stroke="currentColor" strokeWidth="2.5" />
          <text x="58" y="160" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="800" transform="rotate(-90 58 160)">Voltage V (Volts)</text>
          <text x="260" y="296" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="800">Current I (Amperes)</text>

          <line x1="90" y1="270" x2={endX} y2={endY} stroke="#FFC83D" strokeWidth="4" />
          <circle cx={ptX} cy={ptY} r="10" fill="#009E73" stroke="#FFFFFF" strokeWidth="2.5" className="bridge-pulse" />
        </g>

        <g onClick={() => onSelectPart('ohms_readout')} className="cursor-pointer">
          <rect x="510" y="20" width="460" height="290" rx="20" fill="rgba(0,158,115,0.12)" stroke={isHi('ohms_readout') ? '#FFC83D' : '#009E73'} strokeWidth="2" />
          <text x="740" y="74" textAnchor="middle" fill="#FFC83D" fontSize="24" fontWeight="900">V = I × R</text>
          <text x="740" y="148" textAnchor="middle" fill="#56B4E9" fontSize="38" fontWeight="900">
            I = {i.toFixed(2)} A
          </text>
          <text x="740" y="204" textAnchor="middle" fill="currentColor" fontSize="17" fontWeight="800">
            Voltage = {v} V   |   Resistance = {r} Ω
          </text>
          <text x="740" y="252" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700">
            Slope (V/I) = {r} Ω • Straight line through (0,0) proves V ∝ I
          </text>
        </g>
      </svg>
    </div>
  )
}
