import type { VisualRenderProps } from '../registry'

const GLANDS = [
  { id: 'pituitary', idx: 0, nameEn: 'Pituitary Gland', hormone: 'Growth Hormone', roleEn: 'Controls body growth & other endocrine glands', disorderEn: 'Deficiency -> Dwarfism; Excess -> Gigantism', cy: 58 },
  { id: 'thyroid', idx: 1, nameEn: 'Thyroid Gland', hormone: 'Thyroxine (needs Iodine)', roleEn: 'Regulates carb, protein, and fat metabolism', disorderEn: 'Iodine deficiency -> Goitre (swollen neck)', cy: 112 },
  { id: 'pancreas', idx: 2, nameEn: 'Pancreas', hormone: 'Insulin', roleEn: 'Lowers high blood sugar into cells/glycogen', disorderEn: 'Low Insulin -> Diabetes (high blood sugar)', cy: 194 },
  { id: 'adrenal', idx: 3, nameEn: 'Adrenal Gland', hormone: 'Adrenaline', roleEn: 'Prepares body for emergency ("Fight or Flight")', disorderEn: 'Boosts heart rate, breathing & blood to muscles', cy: 238 },
]

export function HormonesGlandsVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const idx = Math.min(3, Math.max(0, Math.round(params.gland_idx ?? 2)))
  const active = GLANDS[idx]
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id) || active.id === id

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {GLANDS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => {
              onParamChange?.('gland_idx', g.idx)
              onSelectPart(g.id)
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              idx === g.idx
                ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm'
                : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            {g.nameEn}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 1000 330" className="w-full h-auto select-none" role="img" aria-label={`${active.nameEn} secretes ${active.hormone}: ${active.roleEn}`}>
        {/* Human Silhouette */}
        <circle cx="200" cy="60" r="34" fill="rgba(86,180,233,0.12)" stroke="#56B4E9" strokeWidth="2" />
        <path d="M 140 120 Q 200 100 260 120 L 275 295 L 125 295 Z" fill="rgba(86,180,233,0.12)" stroke="#56B4E9" strokeWidth="2" />

        {/* Central Bloodstream Artery */}
        <line x1="200" y1="60" x2="200" y2="275" stroke="#D55E00" strokeWidth="5" className="bridge-flow" />

        {/* Glands on Body */}
        {GLANDS.map((g) => {
          const hi = isHi(g.id)
          return (
            <g
              key={g.id}
              onClick={() => {
                onParamChange?.('gland_idx', g.idx)
                onSelectPart(g.id)
              }}
              className="cursor-pointer"
            >
              <circle cx="200" cy={g.cy} r={hi ? 14 : 9} fill={hi ? '#FFC83D' : '#009E73'} stroke="#FFFFFF" strokeWidth="2" />
              <text x="115" y={g.cy + 5} textAnchor="end" fill={hi ? '#FFC83D' : 'currentColor'} fontSize="13" fontWeight="800">
                {g.nameEn.replace(' Gland', '')}
              </text>
            </g>
          )
        })}

        {/* Animated Hormone Signal into Bloodstream */}
        <line x1="214" y1={active.cy} x2="380" y2="165" stroke="#FFC83D" strokeWidth="4" className="bridge-flow-fast" />

        <rect x="380" y="30" width="580" height="270" rx="22" fill="rgba(108, 99, 255, 0.12)" stroke="#6C63FF" strokeWidth="2" />
        <text x="670" y="82" textAnchor="middle" fill="#FFC83D" fontSize="24" fontWeight="900">{active.nameEn}</text>
        <text x="670" y="132" textAnchor="middle" fill="#56B4E9" fontSize="20" fontWeight="800">Hormone: {active.hormone}</text>
        <text x="670" y="184" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="700">{active.roleEn}</text>
        <text x="670" y="236" textAnchor="middle" fill="#E69F00" fontSize="15" fontWeight="800">{active.disorderEn}</text>
      </svg>
    </div>
  )
}
