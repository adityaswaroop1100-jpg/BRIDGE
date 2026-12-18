import type { VisualRenderProps } from '../registry'

export function MirrorImageFormationVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const isConvex = Math.round(params.mirror_type ?? 0) === 1
  const uMag = Math.min(45, Math.max(8, params.object_u ?? 36))
  const f = isConvex ? 15 : -15
  const u = -uMag
  const denom = 1 / f - 1 / u
  const v = Math.abs(denom) < 1e-4 ? null : 1 / denom
  const m = v === null ? null : -v / u
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  const pxPerCm = 9
  const poleX = 680
  const objX = poleX + u * pxPerCm
  const imgX = v === null ? 100 : Math.min(930, Math.max(60, poleX + v * pxPerCm))
  const objH = 60
  const imgH = m === null ? 120 : Math.max(-110, Math.min(110, objH * m))

  const nature =
    v === null
      ? 'At Infinity (Parallel reflected rays, highly enlarged)'
      : v < 0
        ? `Real & Inverted • ${Math.abs(m ?? 1) > 1.05 ? 'Magnified' : Math.abs(m ?? 1) < 0.95 ? 'Diminished' : 'Same Size'}`
        : `Virtual & Erect • ${Math.abs(m ?? 1) > 1.05 ? 'Magnified' : 'Diminished'}`

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => onParamChange?.('mirror_type', 0)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              !isConvex ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            Concave
          </button>
          <button
            type="button"
            onClick={() => onParamChange?.('mirror_type', 1)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              isConvex ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            Convex
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'Beyond C', u: 38 },
            { label: 'At C', u: 30 },
            { label: 'Between C & F', u: 22 },
            { label: 'At F', u: 15 },
            { label: 'Inside F', u: 10 },
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => onParamChange?.('object_u', p.u)}
              className="px-2.5 py-1 rounded-xl text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)]"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 1000 340" className="w-full h-auto select-none" role="img" aria-label={`Mirror ray diagram for u = -${uMag} cm: ${nature}`}>
        <line x1="40" y1="180" x2="960" y2="180" stroke="currentColor" strokeOpacity="0.4" strokeWidth="2" />
        <path d="M 665 55 Q 695 180 665 305" fill="none" stroke="#56B4E9" strokeWidth="6" />
        <circle cx={poleX} cy="180" r="5" fill="#009E73" />
        <text x={poleX + 10} y="198" fill="#009E73" fontSize="13" fontWeight="900">P</text>
        <circle cx={poleX + f * pxPerCm} cy="180" r="5" fill="#FFC83D" />
        <text x={poleX + f * pxPerCm} y="200" textAnchor="middle" fill="#FFC83D" fontSize="13" fontWeight="900">F</text>
        <circle cx={poleX + 2 * f * pxPerCm} cy="180" r="5" fill="#D55E00" />
        <text x={poleX + 2 * f * pxPerCm} y="200" textAnchor="middle" fill="#D55E00" fontSize="13" fontWeight="900">C</text>

        {/* Object Arrow */}
        <g onClick={() => onSelectPart('object_arrow')} className="cursor-pointer">
          <line x1={objX} y1="180" x2={objX} y2={180 - objH} stroke={isHi('object_arrow') ? '#FFFFFF' : '#56B4E9'} strokeWidth="5" />
          <polygon points={`${objX},${180 - objH - 10} ${objX - 7},${180 - objH + 4} ${objX + 7},${180 - objH + 4}`} fill="#56B4E9" />
          <text x={objX} y="198" textAnchor="middle" fill="#56B4E9" fontSize="12" fontWeight="800">Object</text>
        </g>

        {/* Ray 1: Parallel -> F, and Ray 2: Through Pole P */}
        <line x1={objX} y1={180 - objH} x2={poleX} y2={180 - objH} stroke="#FFC83D" strokeWidth="2.5" className="bridge-flow" />
        <line x1={objX} y1={180 - objH} x2={poleX} y2={180} stroke="#56B4E9" strokeWidth="2" className="bridge-flow" />
        {v !== null && (
          <>
            <line x1={poleX} y1={180 - objH} x2={imgX} y2={180 - imgH} stroke="#FFC83D" strokeWidth="2.5" strokeDasharray={v > 0 ? '5 4' : 'none'} />
            <line x1={poleX} y1={180} x2={imgX} y2={180 - imgH} stroke="#56B4E9" strokeWidth="2" strokeDasharray={v > 0 ? '5 4' : 'none'} />
          </>
        )}

        {/* Image Arrow */}
        {v !== null && (
          <g onClick={() => onSelectPart('image_arrow')} className="cursor-pointer">
            <line x1={imgX} y1="180" x2={imgX} y2={180 - imgH} stroke={isHi('image_arrow') ? '#FFFFFF' : '#009E73'} strokeWidth="5" />
            <text x={imgX} y={imgH < 0 ? 180 - imgH + 18 : 180 - imgH - 12} textAnchor="middle" fill="#009E73" fontSize="12" fontWeight="800">
              Image ({v.toFixed(1)} cm)
            </text>
          </g>
        )}

        <text x="500" y="325" textAnchor="middle" fill="#FFC83D" fontSize="15" fontWeight="800">
          u = -{uMag} cm | f = {f} cm | v = {v === null ? '∞' : `${v.toFixed(1)} cm`} | {nature}
        </text>
      </svg>
    </div>
  )
}
