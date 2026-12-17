import { useRef } from 'react'
import type { Language } from '../../api/client'
import type { VisualPart } from '../../types/visualSpec'
import { GlassCard } from '../ui/Primitives'

interface Props {
  parts: VisualPart[]
  selectedPartId: string | null
  highlightedPartIds: string[]
  lang: Language
  onSelectPart: (partId: string) => void
}

export function PartsList({ parts, selectedPartId, highlightedPartIds, lang, onSelectPart }: Props) {
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([])

  const handleKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (parts.length === 0) return
    let nextIdx: number | null = null
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') nextIdx = (idx + 1) % parts.length
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') nextIdx = (idx - 1 + parts.length) % parts.length
    else if (e.key === 'Home') nextIdx = 0
    else if (e.key === 'End') nextIdx = parts.length - 1

    if (nextIdx !== null) {
      e.preventDefault()
      const nextPart = parts[nextIdx]
      onSelectPart(nextPart.id)
      btnRefs.current[nextIdx]?.focus()
    }
  }

  return (
    <GlassCard className="p-4 sm:p-5 space-y-3">
      <div>
        <h2 className="text-base font-extrabold text-[var(--text-primary)]">
          {lang === 'hi' ? 'आरेख के भाग (कीबोर्ड से चुनें)' : 'Diagram Parts (Keyboard Navigable)'}
        </h2>
        <p className="text-xs text-[var(--text-muted)]">
          {lang === 'hi' ? 'ऊपर/नीचे तीर कुंजियों का उपयोग करें।' : 'Use Up/Down arrow keys or click to inspect a part.'}
        </p>
      </div>

      <ul aria-label={lang === 'hi' ? 'आरेख के भाग' : 'Diagram parts'} className="space-y-2">
        {parts.map((part, idx) => {
          const selected = selectedPartId === part.id
          const highlighted = highlightedPartIds.includes(part.id)
          return (
            <li key={part.id}>
              <button
                ref={(el) => {
                  btnRefs.current[idx] = el
                }}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelectPart(part.id)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
                  selected
                    ? 'bg-gradient-to-r from-[#6C63FF] to-[#4F46E5] text-white border-transparent shadow'
                    : highlighted
                      ? 'border-[var(--status-retest-border)] bg-[var(--status-retest-bg)] text-[var(--status-retest-text)]'
                      : 'border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-primary)] hover:border-[var(--accent-amber-text)]'
                }`}
              >
                <span className="text-sm font-bold">{lang === 'hi' ? part.label_hi : part.label_en}</span>
                <span className="text-[11px] font-mono opacity-80">#{idx + 1}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </GlassCard>
  )
}
