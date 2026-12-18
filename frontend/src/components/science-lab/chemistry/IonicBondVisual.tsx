import type { VisualRenderProps } from '../registry'

interface IonicPreset {
  name: string
  metal: string
  metalConfigBefore: string
  metalConfigAfter: string
  metalCharge: string
  nonMetal: string
  nonMetalConfigBefore: string
  nonMetalConfigAfter: string
  nonMetalCharge: string
  electronsMoved: number
  formula: string
  noteEn: string
  noteHi: string
}

const COMPOUNDS: IonicPreset[] = [
  {
    name: 'NaCl (Table Salt)',
    metal: 'Na',
    metalConfigBefore: '2, 8, 1',
    metalConfigAfter: '2, 8',
    metalCharge: 'Na⁺',
    nonMetal: 'Cl',
    nonMetalConfigBefore: '2, 8, 7',
    nonMetalConfigAfter: '2, 8, 8',
    nonMetalCharge: 'Cl⁻',
    electronsMoved: 1,
    formula: 'Na⁺ + Cl⁻ → NaCl',
    noteEn: 'Sodium (2,8,1) loses 1 outer electron to Chlorine (2,8,7). Both achieve stable octets!',
    noteHi: 'सोडियम (2,8,1) अपना 1 बाहरी इलेक्ट्रॉन क्लोरीन (2,8,7) को देता है। दोनों का अष्टक पूरा होता है! (NEEDS REVIEW)',
  },
  {
    name: 'MgCl₂',
    metal: 'Mg',
    metalConfigBefore: '2, 8, 2',
    metalConfigAfter: '2, 8',
    metalCharge: 'Mg²⁺',
    nonMetal: '2 Cl',
    nonMetalConfigBefore: '2, 8, 7',
    nonMetalConfigAfter: '2, 8, 8',
    nonMetalCharge: '2 Cl⁻',
    electronsMoved: 2,
    formula: 'Mg²⁺ + 2 Cl⁻ → MgCl₂',
    noteEn: 'Magnesium (2,8,2) transfers 2 electrons — 1 to each of two Chlorine atoms!',
    noteHi: 'मैग्नीशियम (2,8,2) अपने 2 इलेक्ट्रॉन दो क्लोरीन परमाणुओं को 1-1 देता है! (NEEDS REVIEW)',
  },
  {
    name: 'MgO',
    metal: 'Mg',
    metalConfigBefore: '2, 8, 2',
    metalConfigAfter: '2, 8',
    metalCharge: 'Mg²⁺',
    nonMetal: 'O',
    nonMetalConfigBefore: '2, 6',
    nonMetalConfigAfter: '2, 8',
    nonMetalCharge: 'O²⁻',
    electronsMoved: 2,
    formula: 'Mg²⁺ + O²⁻ → MgO',
    noteEn: 'Magnesium (2,8,2) transfers 2 electrons directly to Oxygen (2,6), forming Mg²⁺ and O²⁻.',
    noteHi: 'मैग्नीशियम (2,8,2) सीधे 2 इलेक्ट्रॉन ऑक्सीजन (2,6) को देकर Mg²⁺ और O²⁻ बनाता है। (NEEDS REVIEW)',
  },
]

export function IonicBondVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  lang,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const idx = Math.min(COMPOUNDS.length - 1, Math.max(0, Math.round(params.compound_idx ?? 0)))
  const step = Math.min(2, Math.max(0, Math.round(params.transfer_step ?? 1)))
  const c = COMPOUNDS[idx]
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)
  const electronX = step === 0 ? 362 : step === 1 ? 500 : 638

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {COMPOUNDS.map((item, i) => (
            <button
              key={item.name}
              type="button"
              onClick={() => onParamChange?.('compound_idx', i)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                idx === i
                  ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm'
                  : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          {[
            { label: lang === 'hi' ? '1. पहले' : '1. Neutral Atoms', s: 0 },
            { label: lang === 'hi' ? '2. स्थानांतरण' : '2. Electrons Jump!', s: 1 },
            { label: lang === 'hi' ? '3. आयनिक बंध' : '3. Octets Complete ✓', s: 2 },
          ].map((b) => (
            <button
              key={b.s}
              type="button"
              onClick={() => onParamChange?.('transfer_step', b.s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                step === b.s
                  ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]'
                  : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 1000 355" className="w-full h-auto select-none" role="img" aria-label={`${c.formula}: ${c.noteEn}`}>
        <defs>
          <radialGradient id="cationGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#56B4E9" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0072B2" stopOpacity="0.05" />
          </radialGradient>
          <radialGradient id="anionGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFC83D" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#E69F00" stopOpacity="0.05" />
          </radialGradient>
        </defs>

        <text x="500" y="34" textAnchor="middle" fill="#FFC83D" fontSize="22" fontWeight="900">
          {c.formula}
        </text>

        {/* Metal Bohr Shells */}
        <g onClick={() => onSelectPart('metal_atom')} className="cursor-pointer">
          <circle cx="255" cy="182" r="108" fill="url(#cationGlow)" stroke={isHi('metal_atom') ? '#FFC83D' : '#0072B2'} strokeWidth={isHi('metal_atom') ? 4 : 2} strokeDasharray={step === 2 ? 'none' : '7 5'} />
          <circle cx="255" cy="182" r="76" fill="none" stroke="#56B4E9" strokeWidth="2" opacity="0.65" />
          <circle cx="255" cy="182" r="42" fill="#0072B2" stroke="#FFFFFF" strokeWidth="2" />
          <text x="255" y="190" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900">
            {step === 2 ? c.metalCharge : c.metal}
          </text>
          <text x="255" y="314" textAnchor="middle" fill="#56B4E9" fontSize="14" fontWeight="800">
            Config: {step === 2 ? `${c.metalConfigAfter} (Stable!)` : c.metalConfigBefore}
          </text>
        </g>

        {/* Transfer Path + Animated Electrons */}
        <line x1="365" y1="182" x2="635" y2="182" stroke="#FFC83D" strokeWidth="3" className="bridge-flow" />
        {Array.from({ length: c.electronsMoved }, (_, eIdx) => {
          const y = c.electronsMoved === 1 ? 182 : 162 + eIdx * 40
          return (
            <g key={eIdx}>
              <circle cx={electronX} cy={y} r="14" fill="#FFC83D" stroke="#FFFFFF" strokeWidth="2" className="bridge-pulse" />
              <text x={electronX} y={y + 5} textAnchor="middle" fill="#0B1033" fontSize="13" fontWeight="900">e⁻</text>
            </g>
          )
        })}

        {step === 2 && (
          <text x="500" y="132" textAnchor="middle" fill="#009E73" fontSize="15" fontWeight="900">
            ⚡ (+) &amp; (−) Lock Together!
          </text>
        )}

        {/* Non-Metal Bohr Shells */}
        <g onClick={() => onSelectPart('nonmetal_atom')} className="cursor-pointer">
          <circle cx="745" cy="182" r="108" fill="url(#anionGlow)" stroke={isHi('nonmetal_atom') ? '#FFC83D' : '#E69F00'} strokeWidth={isHi('nonmetal_atom') ? 4 : 2.5} />
          <circle cx="745" cy="182" r="76" fill="none" stroke="#FFC83D" strokeWidth="2" opacity="0.65" />
          <circle cx="745" cy="182" r="42" fill="#E69F00" stroke="#0B1033" strokeWidth="2" />
          <text x="745" y="190" textAnchor="middle" fill="#0B1033" fontSize="22" fontWeight="900">
            {step === 2 ? c.nonMetalCharge : c.nonMetal}
          </text>
          <text x="745" y="314" textAnchor="middle" fill="#FFC83D" fontSize="14" fontWeight="800">
            Config: {step === 2 ? `${c.nonMetalConfigAfter} (Full Octet!)` : c.nonMetalConfigBefore}
          </text>
        </g>

        <text x="500" y="344" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700">
          {lang === 'hi' ? c.noteHi : c.noteEn}
        </text>
      </svg>
    </div>
  )
}
