import type { VisualRenderProps } from '../registry'

const METALS = [
  { sym: 'Mg', name: 'Magnesium', rank: 4, color: '#CBD5E1' },
  { sym: 'Zn', name: 'Zinc', rank: 3, color: '#94A3B8' },
  { sym: 'Fe', name: 'Iron', rank: 2, color: '#64748B' },
  { sym: 'Cu', name: 'Copper', rank: 1, color: '#D55E00' },
  { sym: 'Ag', name: 'Silver', rank: 0, color: '#E2E8F0' },
]

const SALTS = [
  { formula: 'ZnSO₄', metalSym: 'Zn', rank: 3, initColor: 'rgba(226, 232, 240, 0.35)', name: 'Zinc Sulphate' },
  { formula: 'FeSO₄', metalSym: 'Fe', rank: 2, initColor: 'rgba(0, 158, 115, 0.45)', name: 'Iron(II) Sulphate' },
  { formula: 'CuSO₄', metalSym: 'Cu', rank: 1, initColor: 'rgba(0, 114, 178, 0.65)', name: 'Copper Sulphate' },
  { formula: 'AgNO₃', metalSym: 'Ag', rank: 0, initColor: 'rgba(226, 232, 240, 0.35)', name: 'Silver Nitrate' },
]

export function ReactivityDisplacementVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  lang,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const mIdx = Math.min(METALS.length - 1, Math.max(0, Math.round(params.metal_idx ?? 2)))
  const sIdx = Math.min(SALTS.length - 1, Math.max(0, Math.round(params.salt_idx ?? 2)))
  const metal = METALS[mIdx]
  const salt = SALTS[sIdx]
  const reacts = metal.rank > salt.rank
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  const afterColor = reacts
    ? metal.sym === 'Fe'
      ? 'rgba(0, 158, 115, 0.5)'
      : 'rgba(226, 232, 240, 0.35)'
    : salt.initColor

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-[var(--text-muted)]">
            {lang === 'hi' ? 'धातु:' : 'Metal:'}
          </span>
          {METALS.map((m, idx) => (
            <button
              key={m.sym}
              type="button"
              onClick={() => onParamChange?.('metal_idx', idx)}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                mIdx === idx
                  ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm'
                  : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
              }`}
            >
              {m.sym}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-[var(--text-muted)]">
            {lang === 'hi' ? 'विलयन:' : 'Solution:'}
          </span>
          {SALTS.map((s, idx) => (
            <button
              key={s.formula}
              type="button"
              onClick={() => onParamChange?.('salt_idx', idx)}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                sIdx === idx
                  ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]'
                  : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
              }`}
            >
              {s.formula}
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox="0 0 1000 360"
        className="w-full h-auto select-none"
        role="img"
        aria-label={`${metal.name} in ${salt.name}: ${reacts ? 'Displacement reaction occurs' : 'No reaction occurs'}`}
      >
        {/* Reactivity Ladder */}
        <g onClick={() => onSelectPart('reactivity_ladder')} className="cursor-pointer">
          <rect
            x="30"
            y="24"
            width="320"
            height="312"
            rx="20"
            fill="rgba(108,99,255,0.08)"
            stroke={isHi('reactivity_ladder') ? '#FFC83D' : 'rgba(148,163,184,0.35)'}
            strokeWidth={isHi('reactivity_ladder') ? 4 : 1.5}
          />
          <text x="190" y="54" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="800">
            {lang === 'hi' ? 'सक्रियता श्रेणी (ऊपर = अधिक)' : 'REACTIVITY LADDER (TOP = HIGH)'}
          </text>
          {METALS.map((m, i) => {
            const y = 78 + i * 48
            const isStrip = m.sym === metal.sym
            const isSaltMetal = m.sym === salt.metalSym
            return (
              <g key={m.sym}>
                <rect
                  x="56"
                  y={y}
                  width="268"
                  height="38"
                  rx="10"
                  fill={isStrip ? '#6C63FF' : isSaltMetal ? '#E69F00' : 'rgba(255,255,255,0.07)'}
                />
                <text
                  x="190"
                  y={y + 24}
                  textAnchor="middle"
                  fill={isStrip ? '#FFFFFF' : isSaltMetal ? '#0B1033' : 'currentColor'}
                  fontSize="14"
                  fontWeight="800"
                >
                  {m.sym} ({m.name}) {isStrip ? '← Strip' : isSaltMetal ? '← In Salt' : ''}
                </text>
              </g>
            )
          })}
        </g>

        {/* Beaker */}
        <g onClick={() => onSelectPart('reaction_beaker')} className="cursor-pointer">
          <rect
            x="380"
            y="24"
            width="590"
            height="312"
            rx="20"
            fill="rgba(0,114,178,0.08)"
            stroke={isHi('reaction_beaker') ? '#FFC83D' : 'rgba(148,163,184,0.35)'}
            strokeWidth={isHi('reaction_beaker') ? 4 : 1.5}
          />
          {/* Liquid */}
          <rect x="540" y="128" width="260" height="145" rx="16" fill={afterColor} stroke="#FFFFFF" strokeWidth="2.5" />
          {/* Metal Strip */}
          <rect x="650" y="68" width="40" height="165" rx="8" fill={metal.color} stroke="#0B1033" strokeWidth="2" />
          {/* Coating & Live Reaction Bubbles if displacement occurs */}
          {reacts && (
            <>
              <rect
                x="648"
                y="148"
                width="44"
                height="86"
                rx="6"
                fill={salt.metalSym === 'Cu' ? '#D55E00' : '#CBD5E1'}
                opacity="0.9"
              />
              {[625, 710, 640, 700, 670].map((bx, i) => (
                <circle
                  key={bx}
                  cx={bx}
                  cy={160 + (i % 3) * 28}
                  r="6"
                  fill="#FFC83D"
                  className="bridge-float"
                />
              ))}
            </>
          )}

          <text x="675" y="302" textAnchor="middle" fill={reacts ? '#009E73' : '#FFC83D'} fontSize="18" fontWeight="900">
            {reacts
              ? `${metal.sym} + ${salt.formula} → ${salt.metalSym} displaced! ✓`
              : `${metal.sym} + ${salt.formula} → No Reaction (${metal.sym} is below ${salt.metalSym})`}
          </text>
        </g>
      </svg>
    </div>
  )
}
