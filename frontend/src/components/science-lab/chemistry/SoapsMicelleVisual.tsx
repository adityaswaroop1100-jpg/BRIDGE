import type { VisualRenderProps } from '../registry'

export function SoapsMicelleVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  lang,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const stage = Math.min(2, Math.max(0, Math.round(params.micelle_stage ?? 2)))
  const hardWater = Math.round(params.hard_water ?? 0) === 1
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  const greaseY = stage === 2 ? 155 : 235
  const angles = [0, 45, 90, 135, 180, 225, 270, 315]

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: lang === 'hi' ? '1. चिकनाई' : '1. Grease on Cloth', s: 0 },
            { label: lang === 'hi' ? '2. साबुन जुड़ा' : '2. Soap Attaches', s: 1 },
            { label: lang === 'hi' ? '3. मिसेल उठा' : '3. Micelle Lifts Dirt!', s: 2 },
          ].map((btn) => (
            <button
              key={btn.s}
              type="button"
              onClick={() => onParamChange?.('micelle_stage', btn.s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                stage === btn.s
                  ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm'
                  : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onParamChange?.('hard_water', hardWater ? 0 : 1)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            hardWater
              ? 'bg-[#D55E00] text-white border-[#D55E00]'
              : 'bg-[#047857] text-white border-[#047857]'
          }`}
        >
          {hardWater
            ? lang === 'hi' ? 'कठोर जल (Ca²⁺/Mg²⁺) चालू' : 'Hard Water (Ca²⁺/Mg²⁺)'
            : lang === 'hi' ? 'मृदु जल (Soft Water)' : 'Soft Water'}
        </button>
      </div>

      <svg
        viewBox="0 0 1000 350"
        className="w-full h-auto select-none"
        role="img"
        aria-label={`Soap micelle cleaning stage ${stage + 1}, ${hardWater ? 'Hard water' : 'Soft water'}`}
      >
        {/* Cloth Surface */}
        <rect x="80" y="275" width="840" height="34" rx="10" fill="rgba(148, 163, 184, 0.3)" />
        <text x="500" y="297" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="800">
          {lang === 'hi' ? 'कपड़े की सतह (Fabric)' : 'FABRIC SURFACE'}
        </text>

        {/* Grease Core */}
        <g onClick={() => onSelectPart('grease_core')} className="cursor-pointer">
          <circle
            cx="500"
            cy={greaseY}
            r="42"
            fill="#E69F00"
            stroke={isHi('grease_core') ? '#FFFFFF' : '#0B1033'}
            strokeWidth={isHi('grease_core') ? 4 : 2.5}
            className={stage === 2 ? 'bridge-float' : ''}
          />
          <text x="500" y={greaseY + 5} textAnchor="middle" fill="#0B1033" fontSize="14" fontWeight="900">
            OIL / DIRT
          </text>
        </g>

        {/* Hard Water Ca2+/Mg2+ Scum vs Detergent */}
        {hardWater && (
          <g>
            {[200, 260, 740, 800].map((cx, i) => (
              <g key={cx} className="bridge-float">
                <circle cx={cx} cy={120 + (i % 2) * 45} r="16" fill="#D55E00" stroke="#FFFFFF" strokeWidth="2" />
                <text x={cx} y={125 + (i % 2) * 45} textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900">
                  {i % 2 === 0 ? 'Ca²⁺' : 'Mg²⁺'}
                </text>
              </g>
            ))}
          </g>
        )}

        {/* Soap Molecules forming Micelle */}
        {stage >= 1 &&
          angles.map((deg) => {
            const rad = (deg * Math.PI) / 180
            const rInner = 46
            const rOuter = 96
            const x1 = 500 + Math.cos(rad) * rInner
            const y1 = greaseY + Math.sin(rad) * rInner
            const x2 = 500 + Math.cos(rad) * rOuter
            const y2 = greaseY + Math.sin(rad) * rOuter
            return (
              <g key={deg}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  onClick={() => onSelectPart('hydrophobic_tail')}
                  stroke={isHi('hydrophobic_tail') ? '#FFC83D' : '#56B4E9'}
                  strokeWidth="4"
                  className="cursor-pointer"
                />
                <circle
                  cx={x2}
                  cy={y2}
                  r="12"
                  onClick={() => onSelectPart('hydrophilic_head')}
                  fill={hardWater ? '#D55E00' : '#0072B2'}
                  stroke={isHi('hydrophilic_head') ? '#FFC83D' : '#FFFFFF'}
                  strokeWidth="2"
                  className="cursor-pointer"
                />
              </g>
            )
          })}

        {/* Hard Water Status */}
        <text x="500" y="36" textAnchor="middle" fill={hardWater ? '#FFC83D' : '#009E73'} fontSize="16" fontWeight="800">
          {hardWater
            ? lang === 'hi'
              ? 'कठोर जल: Ca²⁺/Mg²⁺ साबुन के साथ सफेद स्कम बनाते हैं! अपमार्जक (Detergent) इस पर काम करते हैं।'
              : 'Hard Water: Ca²⁺/Mg²⁺ react with Soap to form insoluble SCUM! Detergents still clean without scum.'
            : lang === 'hi'
              ? 'मृदु जल: पूँछें तेल में घुसती हैं और जलरागी सिर मिसेल को पानी के साथ बहा ले जाते हैं!'
              : 'Soft Water: Hydrophobic tails trap oil inside; hydrophilic heads lift the Micelle away with water!'}
        </text>
      </svg>
    </div>
  )
}
