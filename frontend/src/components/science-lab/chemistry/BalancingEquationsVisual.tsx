import type { VisualRenderProps } from '../registry'

interface ReactionPreset {
  label: string
  r1: { formula: string; atoms: Record<string, number> }
  r2: { formula: string; atoms: Record<string, number> }
  p1: { formula: string; atoms: Record<string, number> }
  p2?: { formula: string; atoms: Record<string, number> }
  solution: [number, number, number, number]
  elements: string[]
}

const PRESETS: ReactionPreset[] = [
  {
    label: 'H₂ + O₂ → H₂O',
    r1: { formula: 'H₂', atoms: { H: 2 } },
    r2: { formula: 'O₂', atoms: { O: 2 } },
    p1: { formula: 'H₂O', atoms: { H: 2, O: 1 } },
    solution: [2, 1, 2, 1],
    elements: ['H', 'O'],
  },
  {
    label: 'Mg + O₂ → MgO',
    r1: { formula: 'Mg', atoms: { Mg: 1 } },
    r2: { formula: 'O₂', atoms: { O: 2 } },
    p1: { formula: 'MgO', atoms: { Mg: 1, O: 1 } },
    solution: [2, 1, 2, 1],
    elements: ['Mg', 'O'],
  },
  {
    label: 'CH₄ + O₂ → CO₂ + H₂O',
    r1: { formula: 'CH₄', atoms: { C: 1, H: 4 } },
    r2: { formula: 'O₂', atoms: { O: 2 } },
    p1: { formula: 'CO₂', atoms: { C: 1, O: 2 } },
    p2: { formula: 'H₂O', atoms: { H: 2, O: 1 } },
    solution: [1, 2, 1, 2],
    elements: ['C', 'H', 'O'],
  },
  {
    label: 'Fe + H₂O → Fe₃O₄ + H₂',
    r1: { formula: 'Fe', atoms: { Fe: 1 } },
    r2: { formula: 'H₂O', atoms: { H: 2, O: 1 } },
    p1: { formula: 'Fe₃O₄', atoms: { Fe: 3, O: 4 } },
    p2: { formula: 'H₂', atoms: { H: 2 } },
    solution: [3, 4, 1, 4],
    elements: ['Fe', 'H', 'O'],
  },
]

const ELEM_COLORS: Record<string, string> = {
  H: '#56B4E9',
  O: '#D55E00',
  Mg: '#009E73',
  C: '#94A3B8',
  Fe: '#E69F00',
}

export function BalancingEquationsVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  lang,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const rxIdx = Math.min(PRESETS.length - 1, Math.max(0, Math.round(params.reaction_idx ?? 0)))
  const preset = PRESETS[rxIdx]
  const c1 = Math.max(1, Math.round(params.c1 ?? 1))
  const c2 = Math.max(1, Math.round(params.c2 ?? 1))
  const c3 = Math.max(1, Math.round(params.c3 ?? 1))
  const c4 = Math.max(1, Math.round(params.c4 ?? 1))

  const lhsCounts: Record<string, number> = {}
  const rhsCounts: Record<string, number> = {}
  for (const el of preset.elements) {
    lhsCounts[el] = (preset.r1.atoms[el] ?? 0) * c1 + (preset.r2.atoms[el] ?? 0) * c2
    rhsCounts[el] = (preset.p1.atoms[el] ?? 0) * c3 + (preset.p2 ? (preset.p2.atoms[el] ?? 0) * c4 : 0)
  }

  const allBalanced = preset.elements.every((el) => lhsCounts[el] === rhsCounts[el])
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p, idx) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                onParamChange?.('reaction_idx', idx)
                onParamChange?.('c1', 1)
                onParamChange?.('c2', 1)
                onParamChange?.('c3', 1)
                onParamChange?.('c4', 1)
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                rxIdx === idx
                  ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm'
                  : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            onParamChange?.('c1', preset.solution[0])
            onParamChange?.('c2', preset.solution[1])
            onParamChange?.('c3', preset.solution[2])
            onParamChange?.('c4', preset.solution[3])
          }}
          className="px-3 py-1.5 rounded-xl text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)]"
        >
          {lang === 'hi' ? 'सही उत्तर दिखाएँ' : 'Show Balanced'}
        </button>
      </div>

      <svg
        viewBox="0 0 1000 380"
        className="w-full h-auto select-none"
        role="img"
        aria-label={
          lang === 'hi'
            ? `रासायनिक समीकरण: ${c1} ${preset.r1.formula} + ${c2} ${preset.r2.formula} -> ${c3} ${preset.p1.formula}`
            : `Chemical equation ${c1} ${preset.r1.formula} + ${c2} ${preset.r2.formula} produces ${c3} ${preset.p1.formula}. ${allBalanced ? 'Equation is balanced.' : 'Equation is not yet balanced.'}`
        }
      >
        {/* Reactants Box */}
        <g onClick={() => onSelectPart('reactants')} className="cursor-pointer">
          <rect
            x="24"
            y="24"
            width="410"
            height="160"
            rx="20"
            fill="rgba(0, 114, 178, 0.14)"
            stroke={isHi('reactants') ? '#FFC83D' : '#0072B2'}
            strokeWidth={isHi('reactants') ? 4 : 2}
          />
          <text x="229" y="54" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700" opacity="0.8">
            {lang === 'hi' ? 'अभिकारक (बायाँ पक्ष)' : 'REACTANTS (LEFT SIDE)'}
          </text>
          <text x="229" y="92" textAnchor="middle" fill="currentColor" fontSize="28" fontWeight="800">
            <tspan fill="#FFC83D">{c1}</tspan> {preset.r1.formula} + <tspan fill="#FFC83D">{c2}</tspan> {preset.r2.formula}
          </text>
          {/* Visual Atom Spheres on Left */}
          {preset.elements.flatMap((el, eIdx) => {
            const count = lhsCounts[el]
            return Array.from({ length: Math.min(12, count) }, (_, k) => (
              <circle
                key={`l-${el}-${k}`}
                cx={68 + k * 28}
                cy={124 + eIdx * 20}
                r="8"
                fill={ELEM_COLORS[el] || '#6C63FF'}
                stroke="#FFFFFF"
                strokeWidth="1.2"
                className="bridge-float"
              />
            ))
          })}
        </g>

        {/* Arrow & Status */}
        <text x="500" y="112" textAnchor="middle" fill={allBalanced ? '#009E73' : '#FFC83D'} fontSize="42" fontWeight="900">
          →
        </text>
        <rect
          x="442"
          y="134"
          width="116"
          height="32"
          rx="16"
          fill={allBalanced ? '#047857' : '#D55E00'}
        />
        <text x="500" y="155" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800">
          {allBalanced ? (lang === 'hi' ? 'संतुलित!' : 'BALANCED ✓') : (lang === 'hi' ? 'असंतुलित' : 'UNBALANCED')}
        </text>

        {/* Products Box */}
        <g onClick={() => onSelectPart('products')} className="cursor-pointer">
          <rect
            x="566"
            y="24"
            width="410"
            height="160"
            rx="20"
            fill="rgba(230, 159, 0, 0.14)"
            stroke={isHi('products') ? '#FFC83D' : '#E69F00'}
            strokeWidth={isHi('products') ? 4 : 2}
          />
          <text x="771" y="54" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700" opacity="0.8">
            {lang === 'hi' ? 'उत्पाद (दायाँ पक्ष)' : 'PRODUCTS (RIGHT SIDE)'}
          </text>
          <text x="771" y="92" textAnchor="middle" fill="currentColor" fontSize="26" fontWeight="800">
            <tspan fill="#FFC83D">{c3}</tspan> {preset.p1.formula}
            {preset.p2 ? (
              <>
                {' + '}
                <tspan fill="#FFC83D">{c4}</tspan> {preset.p2.formula}
              </>
            ) : null}
          </text>
          {/* Visual Atom Spheres on Right */}
          {preset.elements.flatMap((el, eIdx) => {
            const count = rhsCounts[el]
            return Array.from({ length: Math.min(12, count) }, (_, k) => (
              <circle
                key={`r-${el}-${k}`}
                cx={610 + k * 28}
                cy={124 + eIdx * 20}
                r="8"
                fill={ELEM_COLORS[el] || '#6C63FF'}
                stroke="#FFFFFF"
                strokeWidth="1.2"
                className="bridge-float"
              />
            ))
          })}
        </g>

        {/* Atom Comparison Bars */}
        <g onClick={() => onSelectPart('atom_scale')} className="cursor-pointer">
          <rect
            x="24"
            y="206"
            width="952"
            height="152"
            rx="20"
            fill="rgba(108, 99, 255, 0.08)"
            stroke={isHi('atom_scale') ? '#FFC83D' : 'rgba(148,163,184,0.35)'}
            strokeWidth={isHi('atom_scale') ? 4 : 1.5}
          />
          <text x="500" y="232" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700">
            {lang === 'hi' ? 'परमाणु तुलना (बायाँ बनाम दायाँ)' : 'ATOM COUNT COMPARISON (LEFT vs RIGHT)'}
          </text>
          {preset.elements.map((el, i) => {
            const y = 256 + i * 32
            const lhs = lhsCounts[el]
            const rhs = rhsCounts[el]
            const eq = lhs === rhs
            const color = ELEM_COLORS[el] || '#6C63FF'
            return (
              <g key={el}>
                <circle cx="70" cy={y + 8} r="11" fill={color} />
                <text x="70" y={y + 13} textAnchor="middle" fill="#0B1033" fontSize="12" fontWeight="900">
                  {el}
                </text>
                <rect x="110" y={y} width={Math.min(300, lhs * 24)} height="16" rx="8" fill={color} opacity="0.85" />
                <text x={120 + Math.min(300, lhs * 24)} y={y + 13} fill="currentColor" fontSize="13" fontWeight="800">
                  {lhs}
                </text>

                <text x="500" y={y + 13} textAnchor="middle" fill={eq ? '#009E73' : '#D55E00'} fontSize="15" fontWeight="900">
                  {eq ? '=' : '≠'}
                </text>

                <rect x="550" y={y} width={Math.min(300, rhs * 24)} height="16" rx="8" fill={color} opacity="0.85" />
                <text x={560 + Math.min(300, rhs * 24)} y={y + 13} fill="currentColor" fontSize="13" fontWeight="800">
                  {rhs}
                </text>
              </g>
            )
          })}
        </g>
      </svg>
    </div>
  )
}
