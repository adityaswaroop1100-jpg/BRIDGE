import type { VisualRenderProps } from '../registry'

export function MirrorFormulaVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const isConvex = Math.round(params.mirror_type ?? 0) === 1
  const fMag = Math.max(5, params.f_mag ?? 15)
  const uMag = Math.max(5, params.u_mag ?? 30)
  const f = isConvex ? fMag : -fMag
  const u = -uMag
  const denom = 1 / f - 1 / u
  const v = Math.abs(denom) < 1e-5 ? null : 1 / denom
  const m = v === null ? null : -v / u
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  const px = 4
  const poleX = 330
  const objX = Math.max(55, poleX + u * px)
  const imgX = v === null ? 60 : Math.min(455, Math.max(55, poleX + v * px))
  const imgH = m === null ? 45 : Math.max(-55, Math.min(55, 36 * m))

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onParamChange?.('mirror_type', 0)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            !isConvex ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
          }`}
        >
          Concave Mirror (f = -{fMag} cm)
        </button>
        <button
          type="button"
          onClick={() => onParamChange?.('mirror_type', 1)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            isConvex ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
          }`}
        >
          Convex Mirror (f = +{fMag} cm)
        </button>
      </div>

      <svg viewBox="0 0 1000 320" className="w-full h-auto select-none" role="img" aria-label={`Mirror formula result: f = ${f} cm, u = ${u} cm, v = ${v === null ? 'infinity' : v.toFixed(2)} cm`}>
        {/* Live Scaled Ray Preview */}
        <g onClick={() => onSelectPart('formula_box')} className="cursor-pointer">
          <rect x="30" y="24" width="450" height="272" rx="20" fill="rgba(0,114,178,0.14)" stroke={isHi('formula_box') ? '#FFC83D' : '#0072B2'} strokeWidth="2.5" />
          <line x1="50" y1="145" x2="460" y2="145" stroke="currentColor" strokeOpacity="0.4" strokeWidth="2" />
          <path d="M 322 65 Q 342 145 322 225" fill="none" stroke="#56B4E9" strokeWidth="5" />
          <line x1={objX} y1="145" x2={objX} y2="109" stroke="#56B4E9" strokeWidth="4" />
          <line x1={objX} y1="109" x2={poleX} y2="109" stroke="#FFC83D" strokeWidth="2" className="bridge-flow" />
          {v !== null && (
            <>
              <line x1={poleX} y1="109" x2={imgX} y2={145 - imgH} stroke="#FFC83D" strokeWidth="2" className="bridge-flow" />
              <line x1={imgX} y1="145" x2={imgX} y2={145 - imgH} stroke="#009E73" strokeWidth="4" />
            </>
          )}
          <text x="255" y="268" textAnchor="middle" fill="#FFC83D" fontSize="16" fontWeight="900">
            1/f = 1/v + 1/u  ⇒  v = {v === null ? '∞' : `${v.toFixed(1)} cm`}
          </text>
        </g>

        <g onClick={() => onSelectPart('mag_box')} className="cursor-pointer">
          <rect x="520" y="24" width="450" height="272" rx="20" fill="rgba(0,158,115,0.14)" stroke={isHi('mag_box') ? '#FFC83D' : '#009E73'} strokeWidth="2.5" />
          <text x="745" y="74" textAnchor="middle" fill="#FFC83D" fontSize="22" fontWeight="900">m = -v / u</text>
          <text x="745" y="156" textAnchor="middle" fill="#009E73" fontSize="42" fontWeight="900">
            m = {m === null ? '∞' : m.toFixed(2)}
          </text>
          <text x="745" y="220" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="800">
            {m === null ? 'Highly Magnified' : `${m < 0 ? 'Real & Inverted' : 'Virtual & Erect'} (${Math.abs(m) > 1.02 ? 'Magnified' : Math.abs(m) < 0.98 ? 'Diminished' : 'Same Size'})`}
          </text>
        </g>
      </svg>
    </div>
  )
}
