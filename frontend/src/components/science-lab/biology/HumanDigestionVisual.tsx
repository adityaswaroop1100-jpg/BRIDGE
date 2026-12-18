import type { VisualRenderProps } from '../registry'

const ORGANS = [
  { id: 'mouth', idx: 0, titleEn: '1. Mouth', titleHi: '1. मुँह', enzyme: 'Salivary Amylase', actionEn: 'Breaks Starch → Sugar (Maltose)', actionHi: 'स्टार्च → शर्करा में तोड़ता है', bolusY: 56 },
  { id: 'stomach', idx: 1, titleEn: '2. Stomach', titleHi: '2. आमाशय', enzyme: 'HCl + Pepsin + Mucus', actionEn: 'HCl kills germs; Pepsin digests Proteins', actionHi: 'HCl कीटाणु मारता है; पेप्सिन प्रोटीन पचाता है', bolusY: 168 },
  { id: 'small_intestine', idx: 2, titleEn: '3. Small Intestine', titleHi: '3. छोटी आँत', enzyme: 'Bile + Trypsin + Lipase', actionEn: 'Complete digestion + Villi absorb nutrients!', actionHi: 'पूर्ण पाचन और विलाई द्वारा अवशोषण', bolusY: 238 },
  { id: 'large_intestine', idx: 3, titleEn: '4. Large Intestine', titleHi: '4. बड़ी आँत', enzyme: 'Water Absorption', actionEn: 'Absorbs excess water & prepares waste for egestion', actionHi: 'अतिरिक्त जल सोखती है', bolusY: 294 },
]

export function HumanDigestionVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  lang,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const idx = Math.min(3, Math.max(0, Math.round(params.organ_idx ?? 2)))
  const active = ORGANS[idx]
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id) || active.id === id

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {ORGANS.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => {
              onParamChange?.('organ_idx', o.idx)
              onSelectPart(o.id)
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              idx === o.idx
                ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm'
                : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            {lang === 'hi' ? o.titleHi : o.titleEn}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 1000 340" className="w-full h-auto select-none" role="img" aria-label={`${active.titleEn}: ${active.enzyme} - ${active.actionEn}`}>
        {/* Head / Torso Outline */}
        <path d="M 165 24 Q 245 24 245 78 L 280 115 L 280 318 L 110 318 L 110 115 L 145 78 Q 145 24 165 24 Z" fill="rgba(86, 180, 233, 0.08)" stroke="rgba(148,163,184,0.35)" strokeWidth="2" />

        {/* Mouth + Oesophagus */}
        <g onClick={() => { onParamChange?.('organ_idx', 0); onSelectPart('mouth') }} className="cursor-pointer">
          <ellipse cx="185" cy="56" rx="28" ry="15" fill={isHi('mouth') ? '#FFC83D' : '#CC79A7'} opacity="0.85" />
          <path d="M 195 70 L 195 140" stroke="#CC79A7" strokeWidth="14" strokeLinecap="round" className="bridge-flow" />
          <text x="102" y="60" textAnchor="end" fill="currentColor" fontSize="13" fontWeight="800">Mouth</text>
        </g>

        {/* J-Shaped Stomach */}
        <g onClick={() => { onParamChange?.('organ_idx', 1); onSelectPart('stomach') }} className="cursor-pointer">
          <path
            d="M 195 140 Q 250 142 246 176 Q 240 202 195 196 Q 168 192 178 162 Z"
            fill={isHi('stomach') ? '#FFC83D' : '#E69F00'}
            stroke="#FFFFFF"
            strokeWidth={isHi('stomach') ? 3.5 : 1.5}
          />
          <text x="102" y="176" textAnchor="end" fill="currentColor" fontSize="13" fontWeight="800">Stomach</text>
        </g>

        {/* Coiled Small Intestine */}
        <g onClick={() => { onParamChange?.('organ_idx', 2); onSelectPart('small_intestine') }} className="cursor-pointer">
          <path
            d="M 162 216 Q 230 212 225 232 Q 155 236 162 252 Q 232 254 222 268"
            fill="none"
            stroke={isHi('small_intestine') ? '#FFC83D' : '#009E73'}
            strokeWidth="16"
            strokeLinecap="round"
          />
          <text x="102" y="244" textAnchor="end" fill="currentColor" fontSize="13" fontWeight="800">Small Intestine</text>
        </g>

        {/* Large Intestine Frame */}
        <g onClick={() => { onParamChange?.('organ_idx', 3); onSelectPart('large_intestine') }} className="cursor-pointer">
          <path
            d="M 244 282 L 244 218 L 146 218 L 146 302 L 200 302"
            fill="none"
            stroke={isHi('large_intestine') ? '#FFC83D' : '#0072B2'}
            strokeWidth="12"
            strokeLinejoin="round"
            opacity="0.8"
          />
          <text x="102" y="298" textAnchor="end" fill="currentColor" fontSize="13" fontWeight="800">Large Intestine</text>
        </g>

        {/* Animated Food Bolus */}
        <circle cx="195" cy={active.bolusY} r="11" fill="#FFC83D" stroke="#0B1033" strokeWidth="2.5" className="bridge-pulse" />

        {/* Live Action & Enzyme Breakdown Panel */}
        <rect x="340" y="26" width="620" height="288" rx="22" fill="rgba(0, 158, 115, 0.12)" stroke="#009E73" strokeWidth="2" />
        <text x="650" y="72" textAnchor="middle" fill="#FFC83D" fontSize="22" fontWeight="900">
          {lang === 'hi' ? active.titleHi : active.titleEn}
        </text>
        <text x="650" y="114" textAnchor="middle" fill="#56B4E9" fontSize="20" fontWeight="900">
          {active.enzyme}
        </text>
        <text x="650" y="154" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="700">
          {lang === 'hi' ? active.actionHi : active.actionEn}
        </text>

        {/* Visual Molecule Breakdown: Big Chain -> Small Absorbed Units */}
        <rect x="400" y="188" width="120" height="36" rx="10" fill="#E69F00" />
        <text x="460" y="211" textAnchor="middle" fill="#0B1033" fontSize="13" fontWeight="900">Large Food</text>
        <line x1="535" y1="206" x2="645" y2="206" stroke="#FFC83D" strokeWidth="4" className="bridge-flow" />
        {[680, 725, 770, 815].map((mx) => (
          <circle key={mx} cx={mx} cy="206" r="14" fill="#009E73" stroke="#FFFFFF" strokeWidth="2" className="bridge-float" />
        ))}
        <text x="748" y="248" textAnchor="middle" fill="#009E73" fontSize="13" fontWeight="800">
          Simple Soluble Molecules (Absorbed!)
        </text>
      </svg>
    </div>
  )
}
