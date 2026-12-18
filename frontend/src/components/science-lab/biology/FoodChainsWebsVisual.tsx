import { useState } from 'react'
import type { VisualRenderProps } from '../registry'

const ECOSYSTEMS = [
  { name: 'Grassland', t1: '🌱 Plants', t2: '🦗 Grasshopper', t3: '🐸 Frog', t4: '🦅 Eagle' },
  { name: 'Pond', t1: '🌿 Algae', t2: '🐟 Small Fish', t3: '🐍 Water Snake', t4: '🦢 Crane' },
  { name: 'Forest', t1: '🌳 Tree Leaves', t2: '🦌 Deer', t3: '🐺 Wolf', t4: '🦁 Lion' },
]

export function FoodChainsWebsVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const [ecoIdx, setEcoIdx] = useState(0)
  const eco = ECOSYSTEMS[ecoIdx]
  const t3Gone = Math.round(params.remove_frogs ?? 0) === 1
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {ECOSYSTEMS.map((e, i) => (
            <button
              key={e.name}
              type="button"
              onClick={() => setEcoIdx(i)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                ecoIdx === i ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
              }`}
            >
              {e.name} Chain
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => onParamChange?.('remove_frogs', 0)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              !t3Gone ? 'bg-[#047857] text-white border-[#047857]' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            Balanced Web
          </button>
          <button
            type="button"
            onClick={() => onParamChange?.('remove_frogs', 1)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              t3Gone ? 'bg-[#D55E00] text-white border-[#D55E00]' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            Remove {eco.t3.split(' ').slice(1).join(' ')}!
          </button>
        </div>
      </div>

      <svg viewBox="0 0 1000 340" className="w-full h-auto select-none" role="img" aria-label={`${eco.name} food chain: ${eco.t1} -> ${eco.t2} -> ${eco.t3} -> ${eco.t4}`}>
        <g onClick={() => onSelectPart('producers')} className="cursor-pointer">
          <rect x="40" y="95" width="190" height="100" rx="16" fill="rgba(0,158,115,0.2)" stroke={isHi('producers') ? '#FFC83D' : '#009E73'} strokeWidth="2.5" />
          <text x="135" y="138" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="900">{eco.t1}</text>
          <text x="135" y="164" textAnchor="middle" fill={t3Gone ? '#D55E00' : '#009E73'} fontSize="13" fontWeight="800">
            {t3Gone ? '↓ Over-eaten!' : 'Producer (Healthy)'}
          </text>
        </g>

        <g onClick={() => onSelectPart('consumers')} className="cursor-pointer">
          <line x1="230" y1="145" x2="290" y2="145" stroke="#FFC83D" strokeWidth="4" className="bridge-flow" />
          <rect x="290" y="95" width="200" height="100" rx="16" fill="rgba(86,180,233,0.18)" stroke={isHi('consumers') ? '#FFC83D' : '#56B4E9'} strokeWidth="2.5" />
          <text x="390" y="138" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="900">{eco.t2}</text>
          <text x="390" y="164" textAnchor="middle" fill={t3Gone ? '#FFC83D' : 'currentColor'} fontSize="13" fontWeight="800">
            {t3Gone ? '↑ Population Explodes!' : 'Primary Consumer'}
          </text>

          <line x1="490" y1="145" x2="550" y2="145" stroke="#FFC83D" strokeWidth="4" className="bridge-flow" />
          <rect x="550" y="95" width="175" height="100" rx="16" fill={t3Gone ? 'rgba(213,94,0,0.22)' : 'rgba(0,114,178,0.18)'} stroke={t3Gone ? '#D55E00' : '#0072B2'} strokeWidth="2.5" />
          <text x="637" y="138" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="900">{eco.t3}</text>
          <text x="637" y="164" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="800">
            {t3Gone ? 'REMOVED ✕' : 'Secondary Consumer'}
          </text>

          <line x1="725" y1="145" x2="775" y2="145" stroke="#FFC83D" strokeWidth="4" className="bridge-flow" />
          <rect x="775" y="95" width="185" height="100" rx="16" fill="rgba(230,159,0,0.18)" stroke="#E69F00" strokeWidth="2.5" />
          <text x="867" y="138" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="900">{eco.t4}</text>
          <text x="867" y="164" textAnchor="middle" fill={t3Gone ? '#D55E00' : 'currentColor'} fontSize="13" fontWeight="800">
            {t3Gone ? '↓ Starves!' : 'Tertiary Consumer'}
          </text>
        </g>

        <g onClick={() => onSelectPart('decomposers')} className="cursor-pointer">
          <rect x="250" y="240" width="500" height="68" rx="16" fill="rgba(108,99,255,0.14)" stroke={isHi('decomposers') ? '#FFC83D' : '#6C63FF'} strokeWidth="2.5" />
          <text x="500" y="272" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="900">🍄 Decomposers (Bacteria &amp; Fungi)</text>
          <text x="500" y="294" textAnchor="middle" fill="#56B4E9" fontSize="13" fontWeight="700">Recycle dead matter back into soil nutrients for {eco.t1}!</text>
        </g>
      </svg>
    </div>
  )
}
