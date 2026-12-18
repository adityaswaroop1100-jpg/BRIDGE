import type { VisualRenderProps } from '../registry'

export function LensImageFormationVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const isConcave = Math.round(params.lens_type ?? 0) === 1
  const uMag = Math.min(45, Math.max(8, params.object_u ?? 30))
  const f = isConcave ? -15 : 15
  const u = -uMag
  const denom = 1 / f + 1 / u
  const v = Math.abs(denom) < 1e-4 ? null : 1 / denom
  const m = v === null ? null : v / u
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  const pxPerCm = 8
  const centerX = 500
  const objX = centerX + u * pxPerCm
  const imgX = v === null ? 920 : Math.min(940, Math.max(60, centerX + v * pxPerCm))
  const objH = 56
  const imgH = m === null ? 100 : Math.max(-100, Math.min(100, objH * m))

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => onParamChange?.('lens_type', 0)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              !isConcave ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            Convex Lens (Converging)
          </button>
          <button
            type="button"
            onClick={() => onParamChange?.('lens_type', 1)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              isConcave ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            Concave Lens (Diverging)
          </button>
        </div>
        <div className="flex gap-1.5">
          {[{ label: '2F₁ (30cm)', u: 30 }, { label: 'Between F₁ & 2F₁', u: 22 }, { label: 'Inside F₁ (10cm)', u: 10 }].map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => onParamChange?.('object_u', b.u)}
              className="px-2.5 py-1 rounded-xl text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)]"
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 1000 340" className="w-full h-auto select-none" role="img" aria-label={`Lens ray diagram for u = -${uMag} cm`}>
        <line x1="40" y1="175" x2="960" y2="175" stroke="currentColor" strokeOpacity="0.4" strokeWidth="2" />
        {/* Lens Body */}
        <g onClick={() => onSelectPart('optical_centre')} className="cursor-pointer">
          <ellipse cx={centerX} cy="175" rx={isConcave ? 10 : 18} ry="115" fill="rgba(86, 180, 233, 0.25)" stroke={isHi('optical_centre') ? '#FFC83D' : '#56B4E9'} strokeWidth="3" />
          <circle cx={centerX} cy="175" r="5" fill="#FFC83D" />
          <text x={centerX + 12} y="195" fill="#FFC83D" fontSize="13" fontWeight="900">O</text>
        </g>

        {/* F1 & F2 */}
        <circle cx={centerX - 15 * pxPerCm} cy="175" r="4.5" fill="#FFC83D" />
        <text x={centerX - 15 * pxPerCm} y="196" textAnchor="middle" fill="#FFC83D" fontSize="12" fontWeight="800">F₁</text>
        <circle cx={centerX + 15 * pxPerCm} cy="175" r="4.5" fill="#FFC83D" />
        <text x={centerX + 15 * pxPerCm} y="196" textAnchor="middle" fill="#FFC83D" fontSize="12" fontWeight="800">F₂</text>

        {/* Object */}
        <line x1={objX} y1="175" x2={objX} y2={175 - objH} stroke="#56B4E9" strokeWidth="5" />
        <text x={objX} y="196" textAnchor="middle" fill="#56B4E9" fontSize="12" fontWeight="800">Object</text>

        {/* Ray 1: Parallel -> F2, and Ray 2: Straight through O */}
        <line x1={objX} y1={175 - objH} x2={centerX} y2={175 - objH} stroke="#56B4E9" strokeWidth="2.5" className="bridge-flow" />
        {v !== null && (
          <>
            <line x1={centerX} y1={175 - objH} x2={imgX} y2={175 - imgH} stroke="#56B4E9" strokeWidth="2.5" strokeDasharray={v < 0 ? '5 4' : 'none'} />
            <line x1={objX} y1={175 - objH} x2={imgX} y2={175 - imgH} stroke="#FFC83D" strokeWidth="2.5" strokeDasharray={v < 0 ? '5 4' : 'none'} className="bridge-flow" />
          </>
        )}

        {/* Image */}
        {v !== null && (
          <g onClick={() => onSelectPart('lens_image')} className="cursor-pointer">
            <line x1={imgX} y1="175" x2={imgX} y2={175 - imgH} stroke={isHi('lens_image') ? '#FFFFFF' : '#009E73'} strokeWidth="5" />
            <text x={imgX} y={imgH < 0 ? 175 - imgH + 18 : 175 - imgH - 12} textAnchor="middle" fill="#009E73" fontSize="12" fontWeight="800">
              Image ({v.toFixed(1)} cm)
            </text>
          </g>
        )}

        <text x="500" y="324" textAnchor="middle" fill="#FFC83D" fontSize="15" fontWeight="800">
          u = -{uMag} cm | f = {f} cm | v = {v === null ? '∞' : `${v.toFixed(1)} cm`} • {v === null ? 'At Infinity' : v > 0 ? 'Real & Inverted' : 'Virtual & Erect'}
        </text>
      </svg>
    </div>
  )
}
