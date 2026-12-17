import type { VisualRenderProps } from '../registry'

export function PhotosynthesisStomataVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  lang,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const sun = Math.min(100, Math.max(0, params.sunlight ?? 80))
  const open = Math.round(params.stomata_open ?? 1) === 1
  const rate = open ? Math.round(sun * 0.95) : Math.round(sun * 0.1)
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {[0, 50, 100].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onParamChange?.('sunlight', v)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                sun === v
                  ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]'
                  : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
              }`}
            >
              {lang === 'hi' ? `प्रकाश ${v}%` : `Sunlight ${v}%`}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onParamChange?.('stomata_open', open ? 0 : 1)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            open ? 'bg-[#047857] text-white border-[#047857]' : 'bg-[#D55E00] text-white border-[#D55E00]'
          }`}
        >
          {open ? (lang === 'hi' ? 'रंध्र खुले (CO₂ अंदर)' : 'Stomata OPEN (CO₂ enters)') : lang === 'hi' ? 'रंध्र बंद' : 'Stomata CLOSED'}
        </button>
      </div>

      <svg
        viewBox="0 0 1000 350"
        className="w-full h-auto select-none"
        role="img"
        aria-label={`Photosynthesis at ${sun}% sunlight, stomata ${open ? 'open' : 'closed'}, rate ${rate}%`}
      >
        <text x="500" y="34" textAnchor="middle" fill="#FFC83D" fontSize="18" fontWeight="900">
          6CO₂ + 6H₂O —(Sunlight + Chlorophyll)→ C₆H₁₂O₆ (Glucose) + 6O₂
        </text>

        {/* Sun & Animated Light Rays */}
        {sun > 0 && (
          <g>
            <circle cx="80" cy="84" r={18 + sun * 0.1} fill="#FFC83D" className="bridge-pulse" />
            <line x1="102" y1="98" x2="170" y2="132" stroke="#FFC83D" strokeWidth="3.5" className="bridge-flow" />
          </g>
        )}

        {/* Chloroplast */}
        <g onClick={() => onSelectPart('chloroplast')} className="cursor-pointer">
          <ellipse
            cx="290"
            cy="185"
            rx="210"
            ry="105"
            fill="rgba(0, 158, 115, 0.22)"
            stroke={isHi('chloroplast') ? '#FFC83D' : '#009E73'}
            strokeWidth={isHi('chloroplast') ? 4 : 3}
          />
          <text x="290" y="135" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="800">
            {lang === 'hi' ? 'हरितलवक (Chloroplast)' : 'CHLOROPLAST'}
          </text>
          <text x="290" y="185" textAnchor="middle" fill="#FFC83D" fontSize="28" fontWeight="900">
            {rate}% {lang === 'hi' ? 'उत्पादन' : 'Output'}
          </text>
          <text x="290" y="220" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700">
            {open && sun > 0
              ? 'CO₂ + H₂O → Glucose + O₂ ✓'
              : !open
                ? 'Blocked: Stomata closed (no CO₂)!'
                : 'Paused: Needs sunlight!'}
          </text>
        </g>

        {/* Guard Cells & Stomata */}
        <g onClick={() => onSelectPart('guard_cells')} className="cursor-pointer">
          <rect
            x="550"
            y="72"
            width="410"
            height="228"
            rx="20"
            fill="rgba(86, 180, 233, 0.08)"
            stroke={isHi('guard_cells') ? '#FFC83D' : 'rgba(148,163,184,0.35)'}
            strokeWidth={isHi('guard_cells') ? 4 : 1.5}
          />
          <text x="755" y="102" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="800">
            {lang === 'hi' ? 'रक्षक कोशिकाएँ और रंध्र' : 'GUARD CELLS & STOMATAL PORE'}
          </text>

          {/* Left & Right Bean-shaped Guard Cells */}
          <path
            d={open ? 'M 730 128 Q 665 185 730 242 Q 705 185 730 128 Z' : 'M 752 128 Q 690 185 752 242 Z'}
            fill="#009E73"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <path
            d={open ? 'M 780 128 Q 845 185 780 242 Q 805 185 780 128 Z' : 'M 758 128 Q 820 185 758 242 Z'}
            fill="#009E73"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          {open && (
            <>
              <ellipse cx="755" cy="185" rx="18" ry="42" fill="#0B1033" stroke="#56B4E9" strokeWidth="2" />
              {/* Flowing CO2 in & O2 bubbles out */}
              <line x1="650" y1="185" x2="735" y2="185" stroke="#56B4E9" strokeWidth="3.5" className="bridge-flow" />
              <circle cx="845" cy="155" r="9" fill="#FFC83D" className="bridge-float" />
              <text x="845" y="159" textAnchor="middle" fill="#0B1033" fontSize="9" fontWeight="900">O₂</text>
              <circle cx="875" cy="205" r="9" fill="#FFC83D" className="bridge-float" />
              <text x="875" y="209" textAnchor="middle" fill="#0B1033" fontSize="9" fontWeight="900">O₂</text>
            </>
          )}
          <text x="755" y="274" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700">
            {open ? 'Pore Open: CO₂ in, O₂ out' : 'Pore Closed: Saves water'}
          </text>
        </g>
      </svg>
    </div>
  )
}
