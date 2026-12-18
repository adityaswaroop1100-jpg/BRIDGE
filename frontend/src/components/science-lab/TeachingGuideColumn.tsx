import type { Language } from '../../api/client'
import type { VisualSpec } from '../../types/visualSpec'
import { GlassCard } from '../ui/Primitives'
import { QUICK_CHECKS } from './quickChecks'

interface Props {
  spec: VisualSpec
  stepIdx: number
  stepPlaying: boolean
  stepMode: boolean
  selectedPartId: string | null
  lang: Language
  onSelectStep: (idx: number) => void
  onToggleStepPlay: () => void
  onSelectPart: (partId: string) => void
}

export function TeachingGuideColumn({
  spec,
  stepIdx,
  selectedPartId,
  lang,
  onSelectStep,
  onSelectPart,
}: Props) {
  const isHi = lang === 'hi'
  const quickCheck = QUICK_CHECKS[spec.id]
  const selectedPart = spec.parts.find((p) => p.id === selectedPartId) || null

  return (
    <aside
      aria-label={isHi ? 'शिक्षण मार्गदर्शिका और चरण-दर-चरण व्याख्या' : 'Step-by-Step Teaching & Definition Guide'}
      className="space-y-4 min-w-0"
    >
      {/* 1. Simple Definition, How It Works & Active Part Breakdown */}
      <GlassCard className="p-4 sm:p-5 space-y-3 border-l-4 border-l-[#A7E86B]">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-amber-text)]">
            {isHi ? 'परिभाषा और मुख्य अवधारणा' : 'What Is It? (Definition)'}
          </p>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--surface-accent)] border border-[var(--border-accent)] text-[var(--accent-violet-text)]">
            {spec.chapter_code}
          </span>
        </div>

        <p className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] leading-snug">
          {isHi ? spec.short_desc_hi : spec.short_desc_en}
        </p>

        <div className="rounded-xl bg-[var(--surface-input)] border border-[var(--border-glass)] p-3 space-y-1">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            {isHi ? 'कैसे और क्यों काम करता है' : 'How & Why It Works'}
          </p>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {isHi ? spec.long_desc_hi : spec.long_desc_en}
          </p>
        </div>

        {selectedPart && (
          <div className="rounded-xl bg-[var(--surface-accent)] border border-[var(--border-accent)] p-3 space-y-1">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-violet-text)]">
              {isHi ? 'चयनित भाग:' : 'Selected Part:'} {isHi ? selectedPart.label_hi : selectedPart.label_en}
            </p>
            <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
              {isHi ? selectedPart.description_hi : selectedPart.description_en}
            </p>
          </div>
        )}
      </GlassCard>

      {/* 2. Clean Step-by-Step Explanation */}
      <GlassCard className="p-4 sm:p-5 space-y-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-amber-text)]">
            {isHi ? 'चरण-दर-चरण व्याख्या' : 'Step-by-Step Explanation'}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            {isHi
              ? 'किसी भी चरण पर टैप करें — आरेख तुरंत वही चरण दिखाएगा।'
              : 'Tap any step to see it on the diagram and inspect its parts.'}
          </p>
        </div>

        <ol className="space-y-2.5">
          {spec.steps.map((st, idx) => {
            const isActive = idx === stepIdx
            const stepParts = spec.parts.filter((p) => st.highlight_part_ids.includes(p.id))
            return (
              <li key={st.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectStep(idx)
                    if (stepParts[0]) onSelectPart(stepParts[0].id)
                  }}
                  aria-current={isActive ? 'step' : undefined}
                  className={`bridge-3d-card w-full text-left rounded-xl border p-3.5 cursor-pointer space-y-1.5 ${
                    isActive
                      ? 'bg-[var(--surface-accent)] border-[var(--border-accent)]'
                      : 'bg-[var(--surface-input)] border-[var(--border-glass)] hover:border-[var(--border-accent)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-[#1B4332] text-[#A7E86B] ring-2 ring-[#A7E86B]/50'
                            : 'bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-[var(--border-glass)]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-sm font-extrabold text-[var(--text-primary)]">
                        {isHi ? st.title_hi : st.title_en}
                      </span>
                    </div>
                    {isActive && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#A7E86B] text-[#0D2016]">
                        {isHi ? 'सक्रिय' : 'Active'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed pl-8">
                    {isHi ? st.narration_hi : st.narration_en}
                  </p>
                </button>
              </li>
            )
          })}
        </ol>

        {quickCheck && (
          <div className="rounded-xl bg-[var(--status-repaired-bg)] border border-[var(--status-repaired-border)] p-3 space-y-1">
            <p className="text-xs font-extrabold text-[var(--status-repaired-text)]">
              {isHi ? 'परीक्षा मुख्य बिंदु:' : 'Board Exam Takeaway:'}{' '}
              <span className="font-semibold">{quickCheck.explanation}</span>
            </p>
          </div>
        )}
      </GlassCard>
    </aside>
  )
}
