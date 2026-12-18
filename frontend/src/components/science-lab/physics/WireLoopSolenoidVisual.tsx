import { useState } from 'react'
import type { VisualRenderProps } from '../registry'

export function WireLoopSolenoidVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const [ironCore, setIronCore] = useState(false)
  const shape = Math.min(2, Math.max(0, Math.round(params.shape_idx ?? 2)))
  const rev = Math.round(params.reverse_current ?? 0) === 1
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {['Straight Wire', 'Circular Loop', 'Solenoid'].map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => onParamChange?.('shape_idx', idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                shape === idx ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
              }`}
            >
              {label}
            </button>
          ))}
          {shape === 2 && (
            <button
              type="button"
              onClick={() => setIronCore((c) => !c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                ironCore ? 'bg-[#047857] text-white border-[#047857]' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
              }`}
            >
              {ironCore ? 'Soft Iron Core IN (Electromagnet ✓)' : '+ Insert Soft Iron Core'}
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => onParamChange?.('reverse_current', rev ? 0 : 1)}
          className="px-3 py-1.5 rounded-xl text-xs font-bold border border-[var(--border-glass)] bg-[#FFC83D] text-[#0B1033]"
        >
          Current: {rev ? 'Reversed ⟲' : 'Forward ⟳'}
        </button>
      </div>

      <svg viewBox="0 0 1000 320" className="w-full h-auto select-none" role="img" aria-label={`Magnetic field around ${shape === 0 ? 'straight wire' : shape === 1 ? 'circular loop' : 'solenoid'}`}>
        <g onClick={() => onSelectPart('magnetic_pattern')} className="cursor-pointer">
          {shape === 0 && (
            <>
              <ellipse cx="500" cy="160" rx="110" ry="38" fill="none" stroke={isHi('magnetic_pattern') ? '#FFC83D' : '#56B4E9'} strokeWidth="3" className="bridge-flow" />
              <ellipse cx="500" cy="160" rx="185" ry="62" fill="none" stroke={isHi('magnetic_pattern') ? '#FFC83D' : '#56B4E9'} strokeWidth="2.5" className="bridge-flow" />
            </>
          )}
          {shape === 1 && (
            <>
              <circle cx="500" cy="160" r="95" fill="none" stroke="#FFC83D" strokeWidth="6" className="bridge-flow" />
              <line x1="500" y1="35" x2="500" y2="285" stroke="#56B4E9" strokeWidth="4" className="bridge-flow" />
            </>
          )}
          {shape === 2 && (
            <>
              {ironCore && (
                <rect x="275" y="132" width="450" height="56" rx="12" fill="rgba(148, 163, 184, 0.38)" stroke="#E2E8F0" strokeWidth="2" />
              )}
              {(ironCore ? [105, 132, 160, 188, 215] : [120, 160, 200]).map((y) => (
                <line key={y} x1="200" y1={y} x2="800" y2={y} stroke="#56B4E9" strokeWidth={ironCore ? 4 : 3} className="bridge-flow" />
              ))}
              {[320, 390, 460, 530, 600, 670].map((x) => (
                <ellipse key={x} cx={x} cy="160" rx="22" ry="70" fill="none" stroke="#FFC83D" strokeWidth="5" />
              ))}
              <text x="235" y="96" textAnchor="middle" fill="#FFC83D" fontSize="20" fontWeight="900">{rev ? 'S' : 'N'}</text>
              <text x="765" y="96" textAnchor="middle" fill="#56B4E9" fontSize="20" fontWeight="900">{rev ? 'N' : 'S'}</text>
            </>
          )}
        </g>

        <g onClick={() => onSelectPart('conductor')} className="cursor-pointer">
          {shape === 0 && <line x1="500" y1="30" x2="500" y2="290" stroke={isHi('conductor') ? '#FFFFFF' : '#FFC83D'} strokeWidth="8" />}
          <text x="500" y="302" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="800">
            {shape === 0
              ? `Straight Wire: Concentric circles (${rev ? 'Clockwise' : 'Anti-clockwise'} by Right-Hand Thumb Rule)`
              : shape === 1
                ? 'Circular Loop: Field lines add up strongly at the centre!'
                : `Solenoid${ironCore ? ' + Soft Iron Core = Strong Electromagnet!' : ': Uniform parallel field inside'}`}
          </text>
        </g>
      </svg>
    </div>
  )
}
