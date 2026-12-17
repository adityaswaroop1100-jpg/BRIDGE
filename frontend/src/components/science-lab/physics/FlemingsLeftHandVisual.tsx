import type { VisualRenderProps } from '../registry'

export function FlemingsLeftHandVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const fieldLeft = Math.round(params.field_dir ?? 0) === 1
  const currentOut = Math.round(params.current_dir ?? 0) === 1
  const forceUp = fieldLeft === currentOut
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)
  const rodY = forceUp ? 118 : 212

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onParamChange?.('field_dir', fieldLeft ? 0 : 1)}
          className="px-3 py-1.5 rounded-xl text-xs font-bold border border-[var(--border-glass)] bg-[#4F46E5] text-white"
        >
          Magnetic Field (B): {fieldLeft ? '← Left (S←N)' : 'Right (N→S) →'}
        </button>
        <button
          type="button"
          onClick={() => onParamChange?.('current_dir', currentOut ? 0 : 1)}
          className="px-3 py-1.5 rounded-xl text-xs font-bold border border-[var(--border-glass)] bg-[#FFC83D] text-[#0B1033]"
        >
          Current (I): {currentOut ? '⊙ Out of Page' : '⊗ Into Page'}
        </button>
      </div>

      <svg viewBox="0 0 1000 330" className="w-full h-auto select-none" role="img" aria-label={`Fleming's Left-Hand Rule: Force points ${forceUp ? 'UP' : 'DOWN'}`}>
        {/* Magnet Poles */}
        <g onClick={() => onSelectPart('left_hand_rule')} className="cursor-pointer">
          <rect x="60" y="95" width="110" height="140" rx="14" fill={fieldLeft ? '#0072B2' : '#D55E00'} stroke={isHi('left_hand_rule') ? '#FFC83D' : '#FFFFFF'} strokeWidth="2.5" />
          <text x="115" y="174" textAnchor="middle" fill="#FFFFFF" fontSize="34" fontWeight="900">{fieldLeft ? 'S' : 'N'}</text>

          <rect x="470" y="95" width="110" height="140" rx="14" fill={fieldLeft ? '#D55E00' : '#0072B2'} stroke={isHi('left_hand_rule') ? '#FFC83D' : '#FFFFFF'} strokeWidth="2.5" />
          <text x="525" y="174" textAnchor="middle" fill="#FFFFFF" fontSize="34" fontWeight="900">{fieldLeft ? 'N' : 'S'}</text>

          {/* Animated Magnetic Field Lines B */}
          {[125, 165, 205].map((y) => (
            <line key={y} x1="175" y1={y} x2="465" y2={y} stroke="#56B4E9" strokeWidth="3" className="bridge-flow" />
          ))}
          <text x="320" y="258" textAnchor="middle" fill="#56B4E9" fontSize="14" fontWeight="800">
            Magnetic Field B ({fieldLeft ? '←' : '→'})
          </text>
        </g>

        {/* Moving Copper Conductor Rod */}
        <g onClick={() => onSelectPart('force_arrow')} className="cursor-pointer">
          <circle cx="320" cy={rodY} r="26" fill="#E69F00" stroke={isHi('force_arrow') ? '#FFFFFF' : '#0B1033'} strokeWidth="3" className="bridge-pulse" />
          <text x="320" y={rodY + 7} textAnchor="middle" fill="#0B1033" fontSize="22" fontWeight="900">
            {currentOut ? '⊙' : '⊗'}
          </text>
          <text x="320" y={rodY + (forceUp ? -36 : 44)} textAnchor="middle" fill="#FFC83D" fontSize="18" fontWeight="900">
            {forceUp ? '⬆ FORCE UP!' : '⬇ FORCE DOWN!'}
          </text>
        </g>

        {/* FBI Rule Card */}
        <rect x="625" y="42" width="335" height="245" rx="20" fill="rgba(0,158,115,0.14)" stroke="#009E73" strokeWidth="2" />
        <text x="792" y="88" textAnchor="middle" fill="#FFC83D" fontSize="19" fontWeight="900">FLEMING&apos;S LEFT-HAND RULE</text>
        <text x="792" y="138" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="800">👍 Thumb = Force ({forceUp ? 'UP' : 'DOWN'})</text>
        <text x="792" y="180" textAnchor="middle" fill="#56B4E9" fontSize="16" fontWeight="800">☝️ Forefinger = Field B</text>
        <text x="792" y="222" textAnchor="middle" fill="#009E73" fontSize="16" fontWeight="800">🖕 Middle Finger = Current I</text>
      </svg>
    </div>
  )
}
