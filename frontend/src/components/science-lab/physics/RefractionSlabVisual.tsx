import type { VisualRenderProps } from '../registry'

export function RefractionSlabVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const angleI = Math.min(75, Math.max(15, params.angle_i ?? 45))
  const n = Math.min(2.4, Math.max(1.3, params.refractive_n ?? 1.5))
  const radI = (angleI * Math.PI) / 180
  const sinR = Math.sin(radI) / n
  const radR = Math.asin(Math.min(0.99, sinR))
  const angleR = (radR * 180) / Math.PI
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  const entryX = 430
  const entryY = 105
  const slabH = 135
  const exitX = entryX + Math.tan(radR) * slabH
  const exitY = entryY + slabH
  const incX = entryX - Math.tan(radI) * 80
  const incY = entryY - 80
  const emX = exitX + Math.tan(radI) * 80
  const emY = exitY + 80

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {[
          { label: 'Water (n=1.3)', n: 1.3 },
          { label: 'Glass (n=1.5)', n: 1.5 },
          { label: 'Diamond (n=2.4)', n: 2.4 },
        ].map((m) => (
          <button
            key={m.label}
            type="button"
            onClick={() => onParamChange?.('refractive_n', m.n)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              Math.abs(n - m.n) < 0.05 ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 1000 340" className="w-full h-auto select-none" role="img" aria-label={`Refraction through slab: angle i = ${angleI} deg, angle r = ${angleR.toFixed(1)} deg, n = ${n}`}>
        {/* Glass Slab */}
        <rect x="220" y={entryY} width="560" height={slabH} rx="10" fill="rgba(86, 180, 233, 0.18)" stroke="#56B4E9" strokeWidth="2.5" />
        <text x="240" y={entryY + 26} fill="#56B4E9" fontSize="13" fontWeight="800">Denser Medium (n = {n.toFixed(1)})</text>

        {/* Normals */}
        <line x1={entryX} y1="25" x2={entryX} y2="260" stroke="currentColor" strokeOpacity="0.4" strokeWidth="2" strokeDasharray="5 4" />
        <line x1={exitX} y1="100" x2={exitX} y2="320" stroke="currentColor" strokeOpacity="0.4" strokeWidth="2" strokeDasharray="5 4" />

        {/* Incident Ray */}
        <g onClick={() => onSelectPart('incident_ray')} className="cursor-pointer">
          <line x1={incX} y1={incY} x2={entryX} y2={entryY} stroke={isHi('incident_ray') ? '#FFFFFF' : '#FFC83D'} strokeWidth="4" className="bridge-flow" />
          <text x={incX - 10} y={incY + 14} textAnchor="end" fill="#FFC83D" fontSize="13" fontWeight="800">i = {angleI}°</text>
        </g>

        {/* Refracted Ray */}
        <g onClick={() => onSelectPart('refracted_ray')} className="cursor-pointer">
          <line x1={entryX} y1={entryY} x2={exitX} y2={exitY} stroke={isHi('refracted_ray') ? '#FFFFFF' : '#009E73'} strokeWidth="4" className="bridge-flow" />
          <text x={(entryX + exitX) / 2 + 14} y={(entryY + exitY) / 2} fill="#009E73" fontSize="13" fontWeight="800">r = {angleR.toFixed(1)}°</text>
        </g>

        {/* Emergent Ray */}
        <g onClick={() => onSelectPart('emergent_ray')} className="cursor-pointer">
          <line x1={exitX} y1={exitY} x2={emX} y2={emY} stroke={isHi('emergent_ray') ? '#FFFFFF' : '#FFC83D'} strokeWidth="4" className="bridge-flow" />
          <text x={emX + 12} y={emY - 6} fill="#FFC83D" fontSize="13" fontWeight="800">e = {angleI}° (Parallel!)</text>
        </g>

        <text x="500" y="330" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="800">
          Snell&apos;s Law: sin({angleI}°) / sin({angleR.toFixed(1)}°) = {n.toFixed(2)} • Bends toward normal entering, away exiting!
        </text>
      </svg>
    </div>
  )
}
