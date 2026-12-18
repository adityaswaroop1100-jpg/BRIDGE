import type { VisualRenderProps } from '../registry'

interface ReactionTypeCard {
  nameEn: string
  nameHi: string
  pattern: string
  example: string
  summaryEn: string
  summaryHi: string
}

const REACTION_TYPES: ReactionTypeCard[] = [
  {
    nameEn: '1. Combination',
    nameHi: '1. संयोजन',
    pattern: 'A + B → AB',
    example: 'CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat',
    summaryEn: 'Two or more reactants join together to form ONE single product.',
    summaryHi: 'दो या अधिक अभिकारक जुड़कर एक ही उत्पाद बनाते हैं। (NEEDS REVIEW)',
  },
  {
    nameEn: '2. Decomposition',
    nameHi: '2. वियोजन',
    pattern: 'AB → A + B',
    example: '2FeSO₄(s) —(Heat)→ Fe₂O₃(s) + SO₂(g) + SO₃(g)',
    summaryEn: 'ONE compound breaks down into two or more simpler substances using heat, light, or electricity.',
    summaryHi: 'एकल अभिकारक ऊष्मा, प्रकाश या विद्युत से टूटकर छोटे उत्पाद बनाता है। (NEEDS REVIEW)',
  },
  {
    nameEn: '3. Displacement',
    nameHi: '3. विस्थापन',
    pattern: 'A + BC → AC + B',
    example: 'Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)',
    summaryEn: 'A more reactive metal (Fe) kicks out a less reactive metal (Cu) from its salt solution.',
    summaryHi: 'अधिक क्रियाशील धातु कम क्रियाशील धातु को उसके यौगिक से हटा देती है। (NEEDS REVIEW)',
  },
  {
    nameEn: '4. Double Displacement',
    nameHi: '4. द्विविस्थापन',
    pattern: 'AB + CD → AD + CB',
    example: 'Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq)',
    summaryEn: 'Two compounds swap their ions, often forming an insoluble solid called a precipitate (BaSO₄↓).',
    summaryHi: 'दो यौगिक अपने आयनों की अदला-बदली करते हैं और अक्सर अघुलनशील अवक्षेप बनाते हैं। (NEEDS REVIEW)',
  },
]

export function TypesOfReactionsVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  lang,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const typeIdx = Math.min(3, Math.max(0, Math.round(params.reaction_type ?? 0)))
  const progress = Math.min(100, Math.max(0, params.progress ?? 50)) / 100
  const info = REACTION_TYPES[typeIdx]
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  // Interpolated positions for animated molecule swap
  const ax = 150 + progress * 530
  const bx = 270 + progress * 480

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {REACTION_TYPES.map((rt, idx) => (
          <button
            key={rt.nameEn}
            type="button"
            onClick={() => onParamChange?.('reaction_type', idx)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
              typeIdx === idx
                ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm'
                : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            {lang === 'hi' ? rt.nameHi : rt.nameEn}
          </button>
        ))}
      </div>

      <svg
        viewBox="0 0 1000 350"
        className="w-full h-auto select-none"
        role="img"
        aria-label={`${info.nameEn}: ${info.pattern}. ${info.example}`}
      >
        {/* Header Formula */}
        <text x="500" y="38" textAnchor="middle" fill="#FFC83D" fontSize="22" fontWeight="900">
          {info.pattern}
        </text>
        <text x="500" y="68" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="700">
          {info.example}
        </text>

        {/* Reactants Zone */}
        <g onClick={() => onSelectPart('before_state')} className="cursor-pointer">
          <rect
            x="40"
            y="95"
            width="340"
            height="185"
            rx="20"
            fill="rgba(0, 114, 178, 0.12)"
            stroke={isHi('before_state') ? '#FFC83D' : '#0072B2'}
            strokeWidth={isHi('before_state') ? 4 : 2}
          />
          <text x="210" y="122" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="700">
            {lang === 'hi' ? 'प्रारंभिक अणु' : 'BEFORE (REACTANTS)'}
          </text>
        </g>

        {/* Arrow */}
        <g onClick={() => onSelectPart('reaction_arrow')} className="cursor-pointer">
          <line
            x1="405"
            y1="188"
            x2="585"
            y2="188"
            stroke={isHi('reaction_arrow') ? '#FFC83D' : '#56B4E9'}
            strokeWidth="5"
            className="bridge-flow"
          />
          <polygon points="595,188 575,176 575,200" fill={isHi('reaction_arrow') ? '#FFC83D' : '#56B4E9'} />
          <circle cx="500" cy="188" r="22" fill="rgba(255,200,61,0.22)" className="bridge-pulse" />
          <text x="500" y="193" textAnchor="middle" fill="#FFC83D" fontSize="13" fontWeight="900">
            {Math.round(progress * 100)}%
          </text>
        </g>

        {/* Products Zone */}
        <g onClick={() => onSelectPart('after_state')} className="cursor-pointer">
          <rect
            x="620"
            y="95"
            width="340"
            height="185"
            rx="20"
            fill="rgba(0, 158, 115, 0.12)"
            stroke={isHi('after_state') ? '#FFC83D' : '#009E73'}
            strokeWidth={isHi('after_state') ? 4 : 2}
          />
          <text x="790" y="122" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="700">
            {lang === 'hi' ? 'नया उत्पाद' : 'AFTER (PRODUCTS)'}
          </text>
        </g>

        {/* Animated Spheres by Type */}
        {typeIdx === 0 && (
          <>
            <circle cx={ax} cy="195" r="28" fill="#0072B2" stroke="#FFFFFF" strokeWidth="2.5" />
            <text x={ax} y="201" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="900">A</text>
            <circle cx={bx} cy="195" r="28" fill="#E69F00" stroke="#0B1033" strokeWidth="2.5" />
            <text x={bx} y="201" textAnchor="middle" fill="#0B1033" fontSize="18" fontWeight="900">B</text>
          </>
        )}

        {typeIdx === 1 && (
          <>
            <circle cx={210 + progress * 520} cy={195 - progress * 25} r="28" fill="#0072B2" stroke="#FFFFFF" strokeWidth="2.5" />
            <text x={210 + progress * 520} y={201 - progress * 25} textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="900">A</text>
            <circle cx={266 + progress * 570} cy={195 + progress * 25} r="28" fill="#E69F00" stroke="#0B1033" strokeWidth="2.5" />
            <text x={266 + progress * 570} y={201 + progress * 25} textAnchor="middle" fill="#0B1033" fontSize="18" fontWeight="900">B</text>
          </>
        )}

        {typeIdx === 2 && (
          <>
            <circle cx={140 + progress * 560} cy="195" r="26" fill="#009E73" stroke="#FFFFFF" strokeWidth="2.5" />
            <text x={140 + progress * 560} y="201" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="900">Fe</text>
            <circle cx={230 + progress * 630} cy={195 + progress * 35} r="26" fill="#D55E00" stroke="#FFFFFF" strokeWidth="2.5" />
            <text x={230 + progress * 630} y={201 + progress * 35} textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="900">Cu</text>
            <circle cx={284 + progress * 472} cy="195" r="26" fill="#56B4E9" stroke="#0B1033" strokeWidth="2.5" />
            <text x={284 + progress * 472} y="201" textAnchor="middle" fill="#0B1033" fontSize="14" fontWeight="900">SO₄</text>
          </>
        )}

        {typeIdx === 3 && (
          <>
            <circle cx={140 + progress * 650} cy="175" r="24" fill="#0072B2" stroke="#FFFFFF" strokeWidth="2" />
            <text x={140 + progress * 650} y="180" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">Na⁺</text>
            <circle cx={194 + progress * 540} cy="175" r="24" fill="#E69F00" stroke="#0B1033" strokeWidth="2" />
            <text x={194 + progress * 540} y="180" textAnchor="middle" fill="#0B1033" fontSize="13" fontWeight="900">SO₄²⁻</text>
            <circle cx={140 + progress * 540} cy="235" r="24" fill="#009E73" stroke="#FFFFFF" strokeWidth="2" />
            <text x={140 + progress * 540} y="240" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">Ba²⁺</text>
            <circle cx={194 + progress * 650} cy="235" r="24" fill="#CC79A7" stroke="#0B1033" strokeWidth="2" />
            <text x={194 + progress * 650} y="240" textAnchor="middle" fill="#0B1033" fontSize="14" fontWeight="900">Cl⁻</text>
            {progress > 0.7 && (
              <text x="790" y="268" textAnchor="middle" fill="#FFC83D" fontSize="12" fontWeight="900" className="bridge-pulse">
                ↓ White Precipitate (BaSO₄) Settles!
              </text>
            )}
          </>
        )}

        {/* Simple Summary Strip */}
        <text x="500" y="320" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="700">
          {lang === 'hi' ? info.summaryHi : info.summaryEn}
        </text>
      </svg>
    </div>
  )
}
