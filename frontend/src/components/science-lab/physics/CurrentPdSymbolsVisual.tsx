import type { VisualRenderProps } from '../registry'

export function CurrentPdSymbolsVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const closed = Math.round(params.switch_closed ?? 1) === 1
  const v = Math.max(2, params.voltage ?? 6)
  const r = 3
  const current = closed ? (v / r).toFixed(2) : '0.00'
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onParamChange?.('switch_closed', closed ? 0 : 1)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
            closed ? 'bg-[#047857] text-white border-[#047857]' : 'bg-[#D55E00] text-white border-[#D55E00]'
          }`}
        >
          {closed ? 'Switch CLOSED (Bulb ON ✓)' : 'Switch OPEN (Circuit Broken)'}
        </button>
      </div>

      <svg viewBox="0 0 1000 340" className="w-full h-auto select-none" role="img" aria-label={`Circuit with ${v} V battery, switch ${closed ? 'closed' : 'open'}, current ${current} A`}>
        {/* Loop Wire */}
        <rect x="160" y="65" width="680" height="210" rx="22" fill="none" stroke={closed ? '#FFC83D' : '#64748B'} strokeWidth="4.5" className={closed ? (v >= 8 ? 'bridge-flow-fast' : 'bridge-flow') : ''} />

        {/* Battery */}
        <rect x="120" y="135" width="80" height="65" rx="12" fill="#0B1033" stroke="#56B4E9" strokeWidth="2.5" />
        <text x="160" y="173" textAnchor="middle" fill="#56B4E9" fontSize="16" fontWeight="900">{v} V</text>

        {/* Bulb + Voltmeter in Parallel + Ammeter in Series */}
        <g onClick={() => onSelectPart('meters')} className="cursor-pointer">
          {closed && <circle cx="500" cy="65" r="38" fill="rgba(255, 200, 61, 0.25)" className="bridge-pulse" />}
          <circle cx="500" cy="65" r="28" fill={closed ? '#FFC83D' : '#334155'} stroke="#FFFFFF" strokeWidth="2.5" />
          <text x="500" y="70" textAnchor="middle" fill={closed ? '#0B1033' : '#FFFFFF'} fontSize="13" fontWeight="900">Bulb</text>

          {/* Voltmeter across Bulb (Parallel) */}
          <line x1="420" y1="65" x2="420" y2="140" stroke="#56B4E9" strokeWidth="2.5" />
          <line x1="580" y1="65" x2="580" y2="140" stroke="#56B4E9" strokeWidth="2.5" />
          <line x1="420" y1="140" x2="580" y2="140" stroke="#56B4E9" strokeWidth="2.5" />
          <circle cx="500" cy="140" r="24" fill="#0B1033" stroke={isHi('meters') ? '#FFC83D' : '#56B4E9'} strokeWidth="3" />
          <text x="500" y="145" textAnchor="middle" fill="#56B4E9" fontSize="13" fontWeight="900">V: {closed ? v : 0}V</text>

          {/* Ammeter in Series */}
          <circle cx="840" cy="170" r="28" fill="#0B1033" stroke={isHi('meters') ? '#FFC83D' : '#009E73'} strokeWidth="3" />
          <text x="840" y="175" textAnchor="middle" fill="#009E73" fontSize="13" fontWeight="900">A: {current}A</text>
        </g>

        {/* Switch */}
        <g onClick={() => onSelectPart('switch_part')} className="cursor-pointer">
          <rect x="435" y="252" width="130" height="44" rx="12" fill="#0B1033" stroke={isHi('switch_part') ? '#FFC83D' : '#E69F00'} strokeWidth="3" />
          <text x="500" y="279" textAnchor="middle" fill={closed ? '#009E73' : '#FFC83D'} fontSize="14" fontWeight="900">
            {closed ? '( • ) Closed' : '(   ) Open'}
          </text>
        </g>

        <text x="500" y="325" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="800">
          Ammeter (A) = Series • Voltmeter (V) = Parallel • Current I = {current} A
        </text>
      </svg>
    </div>
  )
}
