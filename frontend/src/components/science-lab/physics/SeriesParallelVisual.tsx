import type { VisualRenderProps } from '../registry'

export function SeriesParallelVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const isParallel = Math.round(params.mode ?? 1) === 1
  const r1 = Math.max(2, params.r1 ?? 4)
  const r2 = Math.max(2, params.r2 ?? 4)
  const req = isParallel ? (r1 * r2) / (r1 + r2) : r1 + r2
  const v = 12
  const totalI = v / req
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onParamChange?.('mode', 0)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            !isParallel ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
          }`}
        >
          Series (Rs = R₁ + R₂)
        </button>
        <button
          type="button"
          onClick={() => onParamChange?.('mode', 1)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            isParallel ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
          }`}
        >
          Parallel (1/Rp = 1/R₁ + 1/R₂)
        </button>
      </div>

      <svg viewBox="0 0 1000 330" className="w-full h-auto select-none" role="img" aria-label={`${isParallel ? 'Parallel' : 'Series'} circuit: Req = ${req.toFixed(2)} ohm, total current = ${totalI.toFixed(2)} A`}>
        <g onClick={() => onSelectPart('circuit_layout')} className="cursor-pointer">
          <rect x="30" y="20" width="460" height="290" rx="20" fill="rgba(108,99,255,0.1)" stroke={isHi('circuit_layout') ? '#FFC83D' : '#6C63FF'} strokeWidth="2" />
          {!isParallel ? (
            <>
              <line x1="70" y1="165" x2="450" y2="165" stroke="#FFC83D" strokeWidth="4" className="bridge-flow" />
              <rect x="130" y="140" width="110" height="50" rx="10" fill="#0072B2" />
              <text x="185" y="171" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="900">R₁ = {r1} Ω</text>
              <rect x="290" y="140" width="110" height="50" rx="10" fill="#009E73" />
              <text x="345" y="171" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="900">R₂ = {r2} Ω</text>
            </>
          ) : (
            <>
              <line x1="80" y1="165" x2="140" y2="165" stroke="#FFC83D" strokeWidth="4" className="bridge-flow-fast" />
              <line x1="140" y1="105" x2="140" y2="225" stroke="#FFC83D" strokeWidth="4" />
              <line x1="140" y1="105" x2="380" y2="105" stroke="#FFC83D" strokeWidth="4" className="bridge-flow" />
              <line x1="140" y1="225" x2="380" y2="225" stroke="#FFC83D" strokeWidth="4" className="bridge-flow" />
              <line x1="380" y1="105" x2="380" y2="225" stroke="#FFC83D" strokeWidth="4" />
              <line x1="380" y1="165" x2="440" y2="165" stroke="#FFC83D" strokeWidth="4" className="bridge-flow-fast" />
              <rect x="200" y="80" width="120" height="50" rx="10" fill="#0072B2" />
              <text x="260" y="111" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="900">R₁ = {r1} Ω</text>
              <rect x="200" y="200" width="120" height="50" rx="10" fill="#009E73" />
              <text x="260" y="231" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="900">R₂ = {r2} Ω</text>
            </>
          )}
        </g>

        <g onClick={() => onSelectPart('eq_resistance')} className="cursor-pointer">
          <rect x="520" y="20" width="450" height="290" rx="20" fill="rgba(0,158,115,0.12)" stroke={isHi('eq_resistance') ? '#FFC83D' : '#009E73'} strokeWidth="2" />
          <text x="745" y="74" textAnchor="middle" fill="#FFC83D" fontSize="22" fontWeight="900">
            {isParallel ? 'Parallel Result (12 V Battery)' : 'Series Result (12 V Battery)'}
          </text>
          <text x="745" y="142" textAnchor="middle" fill="#56B4E9" fontSize="34" fontWeight="900">
            Req = {req.toFixed(2)} Ω
          </text>
          <text x="745" y="196" textAnchor="middle" fill="currentColor" fontSize="22" fontWeight="800">
            Total Current I = {totalI.toFixed(2)} A
          </text>
          <text x="745" y="252" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700">
            {isParallel
              ? 'Each branch gets full 12 V — used in home wiring!'
              : 'Same current everywhere; if one breaks, circuit stops!'}
          </text>
        </g>
      </svg>
    </div>
  )
}
