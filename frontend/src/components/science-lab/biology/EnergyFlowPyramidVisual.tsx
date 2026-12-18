import type { VisualRenderProps } from '../registry'

export function EnergyFlowPyramidVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const t1 = Math.max(1000, params.producer_energy ?? 10000)
  const t2 = Math.round(t1 * 0.1)
  const t3 = Math.round(t1 * 0.01)
  const t4 = Math.round(t1 * 0.001)
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {[1000, 5000, 10000, 20000].map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => onParamChange?.('producer_energy', val)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              t1 === val ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            Start: {val.toLocaleString()} J
          </button>
        ))}
      </div>

      <svg viewBox="0 0 1000 340" className="w-full h-auto select-none" role="img" aria-label={`10 percent energy pyramid: T1 ${t1} J, T2 ${t2} J, T3 ${t3} J, T4 ${t4} J`}>
        {/* T4 Apex */}
        <g onClick={() => onSelectPart('t4_apex')} className="cursor-pointer">
          <rect x="380" y="34" width="240" height="58" rx="14" fill="rgba(213,94,0,0.28)" stroke={isHi('t4_apex') ? '#FFC83D' : '#D55E00'} strokeWidth="2.5" />
          <text x="500" y="68" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="900">T4 Lion: {t4} J (0.1%)</text>
        </g>

        {/* T3 & T2 */}
        <g onClick={() => onSelectPart('t2_t3_consumers')} className="cursor-pointer">
          <rect x="300" y="106" width="400" height="62" rx="14" fill="rgba(230,159,0,0.24)" stroke={isHi('t2_t3_consumers') ? '#FFC83D' : '#E69F00'} strokeWidth="2.5" />
          <text x="500" y="143" textAnchor="middle" fill="currentColor" fontSize="17" fontWeight="900">T3 Fox: {t3} J (1%)</text>

          <rect x="210" y="182" width="580" height="64" rx="14" fill="rgba(86,180,233,0.24)" stroke={isHi('t2_t3_consumers') ? '#FFC83D' : '#56B4E9'} strokeWidth="2.5" />
          <text x="500" y="220" textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="900">T2 Deer: {t2} J (10%)</text>
        </g>

        {/* T1 Producers */}
        <g onClick={() => onSelectPart('t1_producers')} className="cursor-pointer">
          <rect x="110" y="260" width="780" height="64" rx="14" fill="rgba(0,158,115,0.26)" stroke={isHi('t1_producers') ? '#FFC83D' : '#009E73'} strokeWidth="3" />
          <text x="500" y="298" textAnchor="middle" fill="currentColor" fontSize="20" fontWeight="900">T1 Plants (Producers): {t1.toLocaleString()} J (100%)</text>
        </g>

        {/* Animated 90% Heat Loss Arrows */}
        {[
          { y: 292, x: 895 },
          { y: 214, x: 795 },
          { y: 137, x: 705 },
        ].map((h) => (
          <g key={h.y} className="bridge-float">
            <line x1={h.x} y1={h.y} x2={h.x + 65} y2={h.y - 18} stroke="#D55E00" strokeWidth="3" />
            <text x={h.x + 70} y={h.y - 16} fill="#FFC83D" fontSize="12" fontWeight="800">90% Heat 🔥</text>
          </g>
        ))}
      </svg>
    </div>
  )
}
