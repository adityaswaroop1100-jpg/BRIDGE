import type { VisualRenderProps } from '../registry'

interface CovalentPreset {
  formula: string
  name: string
  atomA: string
  atomB: string
  sharedPairs: number
  bondLabel: string
  noteEn: string
  noteHi: string
}

const MOLECULES: CovalentPreset[] = [
  {
    formula: 'H₂',
    name: 'Hydrogen',
    atomA: 'H',
    atomB: 'H',
    sharedPairs: 1,
    bondLabel: 'H — H (1 Shared Pair = Single Bond)',
    noteEn: 'Each H shares 1 electron -> 1 shared pair -> both complete their duplet (2e⁻).',
    noteHi: 'प्रत्येक H 1 इलेक्ट्रॉन साझा करता है -> एकल बंध। (NEEDS REVIEW)',
  },
  {
    formula: 'O₂',
    name: 'Oxygen',
    atomA: 'O',
    atomB: 'O',
    sharedPairs: 2,
    bondLabel: 'O = O (2 Shared Pairs = Double Bond)',
    noteEn: 'Each O needs 2 electrons -> they share 2 pairs -> double covalent bond!',
    noteHi: 'प्रत्येक O को 2 इलेक्ट्रॉन चाहिए -> 2 जोड़ी साझा -> द्वि-बंध! (NEEDS REVIEW)',
  },
  {
    formula: 'N₂',
    name: 'Nitrogen',
    atomA: 'N',
    atomB: 'N',
    sharedPairs: 3,
    bondLabel: 'N ≡ N (3 Shared Pairs = Triple Bond)',
    noteEn: 'Each N needs 3 electrons -> they share 3 pairs -> strong triple bond!',
    noteHi: 'प्रत्येक N को 3 इलेक्ट्रॉन चाहिए -> 3 जोड़ी साझा -> त्रि-बंध! (NEEDS REVIEW)',
  },
  {
    formula: 'CH₄',
    name: 'Methane',
    atomA: 'C',
    atomB: '4 × H',
    sharedPairs: 4,
    bondLabel: '4 Single C–H Bonds (Octet Complete!)',
    noteEn: 'Carbon shares its 4 outer electrons with 4 Hydrogen atoms to reach a full octet (8e⁻).',
    noteHi: 'कार्बन अपने 4 इलेक्ट्रॉन 4 H परमाणुओं से साझा कर अष्टक पूरा करता है। (NEEDS REVIEW)',
  },
]

export function CovalentBondVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  lang,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const idx = Math.min(MOLECULES.length - 1, Math.max(0, Math.round(params.molecule_idx ?? 3)))
  const mol = MOLECULES[idx]
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {MOLECULES.map((m, i) => (
          <button
            key={m.formula}
            type="button"
            onClick={() => onParamChange?.('molecule_idx', i)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              idx === i
                ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm'
                : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            {m.formula} ({m.name})
          </button>
        ))}
      </div>

      <svg viewBox="0 0 1000 350" className="w-full h-auto select-none" role="img" aria-label={`${mol.name} (${mol.formula}): ${mol.bondLabel}`}>
        <g onClick={() => onSelectPart('shared_zone')} className="cursor-pointer">
          <circle cx="405" cy="165" r="118" fill="rgba(0, 114, 178, 0.16)" stroke="#56B4E9" strokeWidth="3" className="bridge-flow" />
          <circle cx="595" cy="165" r="118" fill="rgba(0, 158, 115, 0.16)" stroke="#009E73" strokeWidth="3" className="bridge-flow" />
          <ellipse
            cx="500"
            cy="165"
            rx="46"
            ry="88"
            fill="rgba(255, 200, 61, 0.25)"
            stroke={isHi('shared_zone') ? '#FFFFFF' : '#FFC83D'}
            strokeWidth={isHi('shared_zone') ? 4 : 2.5}
          />
          <text x="340" y="172" textAnchor="middle" fill="currentColor" fontSize="28" fontWeight="900">{mol.atomA}</text>
          <text x="660" y="172" textAnchor="middle" fill="currentColor" fontSize="28" fontWeight="900">{mol.atomB}</text>

          {Array.from({ length: mol.sharedPairs }, (_, pIdx) => {
            const y = 165 + (pIdx - (mol.sharedPairs - 1) / 2) * 32
            return (
              <g key={pIdx} className="bridge-pulse">
                <circle cx="484" cy={y} r="8.5" fill="#FFC83D" stroke="#0B1033" strokeWidth="1.5" />
                <circle cx="516" cy={y} r="8.5" fill="#56B4E9" stroke="#0B1033" strokeWidth="1.5" />
              </g>
            )
          })}
        </g>

        <g onClick={() => onSelectPart('bond_order')} className="cursor-pointer">
          <rect x="270" y="286" width="460" height="44" rx="22" fill="rgba(108, 99, 255, 0.24)" stroke={isHi('bond_order') ? '#FFC83D' : '#6C63FF'} strokeWidth={isHi('bond_order') ? 3 : 2} />
          <text x="500" y="313" textAnchor="middle" fill="#FFC83D" fontSize="17" fontWeight="900">{mol.bondLabel}</text>
        </g>

        <text x="500" y="28" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="700">
          {lang === 'hi' ? mol.noteHi : mol.noteEn}
        </text>
      </svg>
    </div>
  )
}
