import type { VisualRenderProps } from '../registry'

export function MagnetFieldLinesVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const flipped = Math.round(params.flip_poles ?? 0) === 1
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)
  const leftPole = flipped ? 'S' : 'N'
  const rightPole = flipped ? 'N' : 'S'

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => onParamChange?.('flip_poles', flipped ? 0 : 1)}
        className="px-3 py-1.5 rounded-xl text-xs font-bold border border-[var(--border-glass)] bg-[#4F46E5] text-white"
      >
        Flip Magnet Poles ({leftPole} – {rightPole})
      </button>

      <svg viewBox="0 0 1000 330" className="w-full h-auto select-none" role="img" aria-label={`Bar magnet with ${leftPole} on left and ${rightPole} on right; magnetic field lines emerge from North and enter South`}>
        {/* Field Loops */}
        <g onClick={() => onSelectPart('field_loops')} className="cursor-pointer">
          {[55, 95, 130].map((ry) => (
            <g key={ry}>
              <ellipse cx="500" cy="165" rx="260" ry={ry} fill="none" stroke={isHi('field_loops') ? '#FFC83D' : '#56B4E9'} strokeWidth="2.5" className="bridge-flow" />
            </g>
          ))}
          <text x="500" y="24" textAnchor="middle" fill="#FFC83D" fontSize="15" fontWeight="900">
            Outside: N → S   |   Inside: S → N   |   Lines NEVER intersect!
          </text>
        </g>

        {/* Bar Magnet */}
        <g onClick={() => onSelectPart('poles')} className="cursor-pointer">
          <rect x="330" y="135" width="170" height="60" rx="8" fill={leftPole === 'N' ? '#D55E00' : '#0072B2'} stroke={isHi('poles') ? '#FFC83D' : '#FFFFFF'} strokeWidth="3" />
          <text x="415" y="173" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="900">{leftPole}</text>
          <rect x="500" y="135" width="170" height="60" rx="8" fill={rightPole === 'N' ? '#D55E00' : '#0072B2'} stroke={isHi('poles') ? '#FFC83D' : '#FFFFFF'} strokeWidth="3" />
          <text x="585" y="173" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="900">{rightPole}</text>
        </g>

        <text x="500" y="314" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700">
          {flipped ? '← Field points Right to Left outside (N → S)' : 'Field points Left to Right outside (N → S) →'}
        </text>
      </svg>
    </div>
  )
}
