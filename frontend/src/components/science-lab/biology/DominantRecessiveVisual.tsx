import type { VisualRenderProps } from '../registry'

export function DominantRecessiveVisual({
  params,
  selectedPartId,
  highlightedPartIds,
  onSelectPart,
  onParamChange,
}: VisualRenderProps) {
  const a1 = Math.round(params.allele1 ?? 1) === 1 ? 'T' : 't'
  const a2 = Math.round(params.allele2 ?? 0) === 1 ? 'T' : 't'
  const geno = [a1, a2].sort().join('')
  const isTall = geno.includes('T')
  const isHi = (id: string) => selectedPartId === id || highlightedPartIds.includes(id)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onParamChange?.('allele1', a1 === 'T' ? 0 : 1)}
          className="px-3 py-1.5 rounded-xl text-xs font-bold border border-[var(--border-glass)] bg-[#4F46E5] text-white"
        >
          Mother Allele: {a1} ({a1 === 'T' ? 'Dominant' : 'Recessive'}) — Tap to Flip
        </button>
        <button
          type="button"
          onClick={() => onParamChange?.('allele2', a2 === 'T' ? 0 : 1)}
          className="px-3 py-1.5 rounded-xl text-xs font-bold border border-[var(--border-glass)] bg-[#FFC83D] text-[#0B1033]"
        >
          Father Allele: {a2} ({a2 === 'T' ? 'Dominant' : 'Recessive'}) — Tap to Flip
        </button>
      </div>

      <svg viewBox="0 0 1000 320" className="w-full h-auto select-none" role="img" aria-label={`Genotype ${geno} expresses ${isTall ? 'Tall' : 'Dwarf'} phenotype`}>
        <g onClick={() => onSelectPart('allele_pair')} className="cursor-pointer">
          <rect x="60" y="34" width="380" height="240" rx="20" fill="rgba(0,114,178,0.14)" stroke={isHi('allele_pair') ? '#FFC83D' : '#0072B2'} strokeWidth={isHi('allele_pair') ? 4 : 2} />
          <text x="250" y="76" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="800">GENOTYPE (ALLELE PAIR)</text>
          <text x="250" y="168" textAnchor="middle" fill="#FFC83D" fontSize="64" fontWeight="900">{geno}</text>
          <text x="250" y="226" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="700">
            {geno === 'TT' ? 'Homozygous Dominant' : geno === 'Tt' ? 'Heterozygous (T masks t!)' : 'Homozygous Recessive'}
          </text>
        </g>

        <text x="500" y="162" textAnchor="middle" fill="#FFC83D" fontSize="42" fontWeight="900">→</text>

        <g onClick={() => onSelectPart('expressed_trait')} className="cursor-pointer">
          <rect x="560" y="34" width="380" height="240" rx="20" fill={isTall ? 'rgba(0,158,115,0.18)' : 'rgba(213,94,0,0.18)'} stroke={isHi('expressed_trait') ? '#FFC83D' : isTall ? '#009E73' : '#D55E00'} strokeWidth="3" />
          <text x="750" y="76" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="800">VISIBLE TRAIT (PHENOTYPE)</text>
          {/* Plant Height Bar */}
          <rect x="720" y={isTall ? 98 : 178} width="60" height={isTall ? 120 : 40} rx="12" fill={isTall ? '#009E73' : '#E69F00'} />
          <text x="750" y="252" textAnchor="middle" fill="currentColor" fontSize="22" fontWeight="900">
            {isTall ? 'TALL PLANT ✓' : 'DWARF PLANT'}
          </text>
        </g>
      </svg>
    </div>
  )
}
