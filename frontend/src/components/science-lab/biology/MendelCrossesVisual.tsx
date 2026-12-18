import { useState } from 'react'
import type { VisualRenderProps } from '../registry'

const TRAITS = [
  { name: 'Pea Height', dom: 'T', rec: 't', domLabel: 'Tall', recLabel: 'Dwarf' },
  { name: 'Seed Shape', dom: 'R', rec: 'r', domLabel: 'Round', recLabel: 'Wrinkled' },
  { name: 'Flower Colour', dom: 'P', rec: 'p', domLabel: 'Purple', recLabel: 'White' },
]

export function MendelCrossesVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const [traitIdx, setTraitIdx] = useState(0)
  const tr = TRAITS[traitIdx]
  const GENOTYPES = [
    { label: `${tr.dom}${tr.dom}`, alleles: [tr.dom, tr.dom] },
    { label: `${tr.dom}${tr.rec}`, alleles: [tr.dom, tr.rec] },
    { label: `${tr.rec}${tr.rec}`, alleles: [tr.rec, tr.rec] },
  ]
  const p1 = GENOTYPES[Math.min(2, Math.max(0, Math.round(params.p1_type ?? 1)))]
  const p2 = GENOTYPES[Math.min(2, Math.max(0, Math.round(params.p2_type ?? 1)))]
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  const cells = p1.alleles.flatMap((a) =>
    p2.alleles.map((b) => {
      const sorted = [a, b].sort().join('')
      return {
        geno: sorted,
        isDom: sorted.includes(tr.dom),
      }
    }),
  )
  const domCount = cells.filter((c) => c.isDom).length
  const recCount = 4 - domCount

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {TRAITS.map((t, i) => (
            <button
              key={t.name}
              type="button"
              onClick={() => setTraitIdx(i)}
              className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                traitIdx === i ? 'bg-[#047857] text-white border-[#047857]' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
              }`}
            >
              {t.name} ({t.dom}/{t.rec})
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold text-[var(--text-muted)]">P1:</span>
            {GENOTYPES.map((g, idx) => (
              <button
                key={g.label}
                type="button"
                onClick={() => onParamChange?.('p1_type', idx)}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                  p1.label === g.label ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold shadow-sm' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold text-[var(--text-muted)]">P2:</span>
            {GENOTYPES.map((g, idx) => (
              <button
                key={g.label}
                type="button"
                onClick={() => onParamChange?.('p2_type', idx)}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                  p2.label === g.label ? 'bg-[#FFC83D] text-[#0B1033] border-[#FFC83D]' : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-glass)]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <svg viewBox="0 0 1000 330" className="w-full h-auto select-none" role="img" aria-label={`Punnett square ${p1.label} cross ${p2.label}: ${domCount} ${tr.domLabel}, ${recCount} ${tr.recLabel}`}>
        <g onClick={() => onSelectPart('punnett_grid')} className="cursor-pointer">
          <rect x="60" y="24" width="420" height="280" rx="20" fill="rgba(108,99,255,0.08)" stroke={isHi('punnett_grid') ? '#FFC83D' : 'rgba(148,163,184,0.35)'} strokeWidth={isHi('punnett_grid') ? 4 : 1.5} />
          <text x="235" y="62" textAnchor="middle" fill="#FFC83D" fontSize="20" fontWeight="900">{p2.alleles[0]}</text>
          <text x="375" y="62" textAnchor="middle" fill="#FFC83D" fontSize="20" fontWeight="900">{p2.alleles[1]}</text>
          <text x="125" y="135" textAnchor="middle" fill="#56B4E9" fontSize="20" fontWeight="900">{p1.alleles[0]}</text>
          <text x="125" y="235" textAnchor="middle" fill="#56B4E9" fontSize="20" fontWeight="900">{p1.alleles[1]}</text>

          {cells.map((c, idx) => {
            const col = idx % 2
            const row = Math.floor(idx / 2)
            const x = 175 + col * 140
            const y = 84 + row * 100
            return (
              <g key={idx}>
                <rect x={x} y={y} width="120" height="84" rx="14" fill={c.isDom ? 'rgba(0,158,115,0.28)' : 'rgba(213,94,0,0.28)'} stroke={c.isDom ? '#009E73' : '#D55E00'} strokeWidth="2.5" />
                <text x={x + 60} y={y + 38} textAnchor="middle" fill="currentColor" fontSize="22" fontWeight="900">{c.geno}</text>
                <text x={x + 60} y={y + 64} textAnchor="middle" fill={c.isDom ? '#009E73' : '#FFC83D'} fontSize="13" fontWeight="800">
                  {c.isDom ? tr.domLabel : tr.recLabel}
                </text>
              </g>
            )
          })}
        </g>

        <g onClick={() => onSelectPart('ratio_panel')} className="cursor-pointer">
          <rect x="520" y="24" width="420" height="280" rx="20" fill="rgba(0,158,115,0.12)" stroke={isHi('ratio_panel') ? '#FFC83D' : '#009E73'} strokeWidth={isHi('ratio_panel') ? 4 : 2} />
          <text x="730" y="74" textAnchor="middle" fill="#FFC83D" fontSize="22" fontWeight="900">
            {tr.name}: {p1.label} × {p2.label}
          </text>
          <text x="730" y="136" textAnchor="middle" fill="currentColor" fontSize="24" fontWeight="900">
            {tr.domLabel}: {domCount * 25}% ({domCount}/4)
          </text>
          <text x="730" y="182" textAnchor="middle" fill="currentColor" fontSize="24" fontWeight="900">
            {tr.recLabel}: {recCount * 25}% ({recCount}/4)
          </text>
          <text x="730" y="244" textAnchor="middle" fill="#56B4E9" fontSize="16" fontWeight="800">
            Phenotype Ratio = {domCount}:{recCount}
          </text>
        </g>
      </svg>
    </div>
  )
}
