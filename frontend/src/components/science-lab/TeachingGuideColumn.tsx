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
  lang,
  onSelectStep,
}: Props) {
  const isHi = lang === 'hi'
  const quickCheck = QUICK_CHECKS[spec.id]

  return (
    <aside
      aria-label={isHi ? 'शिक्षण मार्गदर्शिका और चरण-दर-चरण व्याख्या' : 'Step-by-Step Teaching & Definition Guide'}
      className="space-y-4 min-w-0"
    >
      {/* 1. Simple Definition & How It Works */}
      <GlassCard className="p-4 sm:p-5 space-y-2.5 border-l-4 border-l-[#A7E86B]">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-amber-text)]">
          {isHi ? 'परिभाषा और मुख्य अवधारणा' : 'What Is It? (Definition)'}
        </p>
        <p className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] leading-snug">
          {isHi ? spec.short_desc_hi : spec.short_desc_en}
        </p>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          {isHi ? spec.long_desc_hi : spec.long_desc_en}
        </p>
      </GlassCard>

      {/* 2. Clean Step-by-Step Explanation */}
      <GlassCard className="p-4 sm:p-5 space-y-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-amber-text)]">
            {isHi ? 'चरण-दर-चरण व्याख्या' : 'Step-by-Step Explanation'}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            {isHi ? 'किसी भी चरण पर टैप करें।' : 'Tap any step to see it on the diagram.'}
          </p>
        </div>

        <ol className="space-y-2">
          {spec.steps.map((st, idx) => {
            const isActive = idx === stepIdx
            return (
              <li key={st.id}>
                <button
                  type="button"
                  onClick={() => onSelectStep(idx)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`bridge-3d-card w-full text-left rounded-xl border p-3 cursor-pointer space-y-1 ${
                    isActive
                      ? 'bg-[var(--surface-accent)] border-[var(--border-accent)]'
                      : 'bg-[var(--surface-input)] border-[var(--border-glass)] hover:border-[var(--border-accent)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-[#1B4332] text-[#A7E86B]'
                          : 'bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-[var(--border-glass)]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-sm font-extrabold text-[var(--text-primary)]">
                      {isHi ? st.title_hi : st.title_en}
                    </span>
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
              {isHi ? 'परीक्षा मुख्य बिंदु:' : 'Exam Tip:'}{' '}
              <span className="font-semibold">{quickCheck.explanation}</span>
            </p>
          </div>
        )}
      </GlassCard>
    </aside>
  )
}
