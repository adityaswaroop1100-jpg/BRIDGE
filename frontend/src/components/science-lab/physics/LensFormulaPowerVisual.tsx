import type { VisualRenderProps } from '../registry'

export function LensFormulaPowerVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const isConcave = Math.round(params.lens_type ?? 0) === 1
  const fMag = Math.max(5, params.f_mag ?? 20)
  const uMag = Math.max(5, params.u_mag ?? 40)
  const f = isConcave ? -fMag : fMag
  const u = -uMag
  const denom = 1 / f + 1 / u
  const v = Math.abs(denom) < 1e-5 ? null : 1 / denom
  const m = v === null ? null : v / u
  const power = 100 / f
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  const px = 2.8
  const centerX = 255
  const objX = Math.max(50, centerX + u * px)
  const imgX = v === null ? 450 : Math.min(460, Math.max(50, centerX + v * px))
  const imgH = m === null ? 45 : Math.max(-55, Math.min(55, 36 * m))

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onParamChange?.('lens_type', 0)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            !isConcave ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
          }`}
        >
          Convex Lens (+f, +D)
        </button>
        <button
          type="button"
          onClick={() => onParamChange?.('lens_type', 1)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            isConcave ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
          }`}
        >
          Concave Lens (-f, -D)
        </button>
      </div>

      <svg viewBox="0 0 1000 320" className="w-full h-auto select-none" role="img" aria-label={`Lens Power ${power.toFixed(2)} D, v = ${v === null ? 'infinity' : v.toFixed(2)} cm`}>
        <g onClick={() => onSelectPart('lens_calc')} className="cursor-pointer">
          <rect x="30" y="24" width="450" height="272" rx="20" fill="rgba(0,114,178,0.14)" stroke={isHi('lens_calc') ? '#FFC83D' : '#0072B2'} strokeWidth="2.5" />
          <line x1="45" y1="145" x2="465" y2="145" stroke="currentColor" strokeOpacity="0.4" strokeWidth="2" />
          <ellipse cx={centerX} cy="145" rx={isConcave ? 7 : 12} ry="78" fill="rgba(86,180,233,0.28)" stroke="#56B4E9" strokeWidth="2.5" />
          <line x1={objX} y1="145" x2={objX} y2="109" stroke="#56B4E9" strokeWidth="4" />
          {v !== null && (
            <>
              <line x1={objX} y1="109" x2={imgX} y2={145 - imgH} stroke="#FFC83D" strokeWidth="2" className="bridge-flow" />
              <line x1={imgX} y1="145" x2={imgX} y2={145 - imgH} stroke="#009E73" strokeWidth="4" />
            </>
          )}
          <text x="255" y="268" textAnchor="middle" fill="#FFC83D" fontSize="16" fontWeight="900">
            1/f = 1/v - 1/u  ⇒  v = {v === null ? '∞' : `${v.toFixed(1)} cm`} (m = {m === null ? '∞' : m.toFixed(2)})
          </text>
        </g>

        <g onClick={() => onSelectPart('power_dial')} className="cursor-pointer">
          <rect x="520" y="24" width="450" height="272" rx="20" fill="rgba(230,159,0,0.14)" stroke={isHi('power_dial') ? '#FFC83D' : '#E69F00'} strokeWidth="2.5" />
          <text x="745" y="74" textAnchor="middle" fill="#FFC83D" fontSize="21" fontWeight="900">P = 1 / f(m) = 100 / f(cm)</text>
          <text x="745" y="160" textAnchor="middle" fill="#009E73" fontSize="44" fontWeight="900">
            {power > 0 ? `+${power.toFixed(2)}` : power.toFixed(2)} D
          </text>
          <text x="745" y="226" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="700">
            {power > 0 ? 'Positive Dioptre = Converging (Convex)' : 'Negative Dioptre = Diverging (Concave)'}
          </text>
        </g>
      </svg>
    </div>
  )
}
