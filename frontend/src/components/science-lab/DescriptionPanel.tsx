import { useState } from 'react'
import type { Language } from '../../api/client'
import type { VisualSpec } from '../../types/visualSpec'
import { BridgeButton, GlassCard } from '../ui/Primitives'

interface Props {
  spec: VisualSpec
  selectedPartId: string | null
  lang: Language
  onAskQuestion: (question: string) => Promise<{ in_diagram: boolean; answer: string; matched_part_ids: string[] }>
  onSelectPart: (partId: string) => void
}

export function DescriptionPanel({ spec, selectedPartId, lang, onAskQuestion, onSelectPart }: Props) {
  const [showLong, setShowLong] = useState(false)
  const [question, setQuestion] = useState('')
  const [qaBusy, setQaBusy] = useState(false)
  const [qaReply, setQaReply] = useState<{ in_diagram: boolean; answer: string } | null>(null)

  const selectedPart = spec.parts.find((p) => p.id === selectedPartId) || null

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question.trim()) return
    setQaBusy(true)
    try {
      const res = await onAskQuestion(question.trim())
      setQaReply(res)
      if (res.matched_part_ids.length > 0) {
        onSelectPart(res.matched_part_ids[0])
      }
    } finally {
      setQaBusy(false)
    }
  }

  return (
    <GlassCard className="p-4 sm:p-5 space-y-4">
      <div className="space-y-1.5">
        <h2 className="text-base font-extrabold text-[var(--text-primary)]">
          {lang === 'hi' ? 'विवरण और प्रमाणित स्रोत' : 'Description & Source'}
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          {lang === 'hi' ? spec.short_desc_hi : spec.short_desc_en}
        </p>
        {showLong && (
          <p className="text-sm leading-relaxed text-[var(--text-primary)] bg-[var(--surface-input)] border border-[var(--border-subtle)] rounded-xl p-3">
            {lang === 'hi' ? spec.long_desc_hi : spec.long_desc_en}
          </p>
        )}
        <button
          type="button"
          onClick={() => setShowLong((v) => !v)}
          className="text-xs font-extrabold text-[var(--accent-amber-text)] underline"
        >
          {showLong
            ? (lang === 'hi' ? 'संक्षिप्त विवरण दिखाएँ' : 'Show short description')
            : (lang === 'hi' ? 'विस्तृत विवरण पढ़ें' : 'Read full description')}
        </button>
      </div>

      {selectedPart && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-3.5 space-y-1"
        >
          <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-amber-text)]">
            {lang === 'hi' ? 'चयनित भाग' : 'Selected Part'}
          </p>
          <p className="text-sm font-extrabold text-[var(--text-primary)]">
            {lang === 'hi' ? selectedPart.label_hi : selectedPart.label_en}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            {lang === 'hi' ? selectedPart.description_hi : selectedPart.description_en}
          </p>
        </div>
      )}

      {/* Grounded Explainer (Rule 2: strictly from VisualSpec) */}
      <form onSubmit={handleAsk} className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
        <label htmlFor="visual-qa-input" className="block text-xs font-bold text-[var(--text-primary)]">
          {lang === 'hi' ? 'इस आरेख के बारे में पूछें (केवल आरेख आधारित):' : 'Ask about this diagram (grounded in VisualSpec):'}
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            id="visual-qa-input"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={lang === 'hi' ? 'जैसे: आलंब क्या है?' : 'e.g. What is the fulcrum?'}
            className="flex-1 min-w-[180px] min-h-[44px] px-3 rounded-xl bg-[var(--surface-input)] border border-[var(--border-glass)] text-sm text-[var(--text-primary)]"
          />
          <BridgeButton type="submit" disabled={qaBusy || !question.trim()}>
            {qaBusy ? '…' : (lang === 'hi' ? 'पूछें' : 'Ask')}
          </BridgeButton>
        </div>
        {qaReply && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border p-3 text-xs font-semibold ${
              qaReply.in_diagram
                ? 'border-[var(--status-repaired-border)] bg-[var(--status-repaired-bg)] text-[var(--status-repaired-text)]'
                : 'border-[var(--status-relapsed-border)] bg-[var(--status-relapsed-bg)] text-[var(--status-relapsed-text)]'
            }`}
          >
            {qaReply.answer}
          </div>
        )}
      </form>

      <div className="text-[11px] text-[var(--text-muted)] border-t border-[var(--border-subtle)] pt-2.5 flex flex-wrap justify-between gap-2">
        <span>Source: {spec.source}</span>
        <span>Licence: {spec.licence}</span>
      </div>
    </GlassCard>
  )
}
