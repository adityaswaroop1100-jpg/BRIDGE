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
  stepPlaying,
  stepMode,
  selectedPartId,
  lang,
  onSelectStep,
  onToggleStepPlay,
  onSelectPart,
}: Props) {
  const isHi = lang === 'hi'
  const selectedPart = spec.parts.find((p) => p.id === selectedPartId) || null
  const quickCheck = QUICK_CHECKS[spec.id]

  return (
    <aside
      aria-label={isHi ? 'शिक्षण मार्गदर्शिका और चरण-दर-चरण व्याख्या' : 'Step-by-Step Teaching & Definition Guide'}
      className="space-y-4 min-w-0"
    >
      {/* 1. Definition & Core Concept */}
      <GlassCard className="p-4 sm:p-5 space-y-3 border-l-4 border-l-[#A7E86B]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-amber-text)]">
            {isHi ? 'परिभाषा और मुख्य अवधारणा' : 'Definition & Core Concept'}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--surface-accent)] border border-[var(--border-accent)] text-[var(--accent-violet-text)]">
            {spec.chapter_code}
          </span>
        </div>
        <p className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] leading-snug">
          {isHi ? spec.short_desc_hi : spec.short_desc_en}
        </p>
        <div className="rounded-xl bg-[var(--surface-input)] border border-[var(--border-glass)] p-3 space-y-1">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            {isHi ? 'यह कैसे काम करता है (कैसे और क्यों)' : 'How It Works — Concept Overview'}
          </p>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {isHi ? spec.long_desc_hi : spec.long_desc_en}
          </p>
        </div>

        {selectedPart && (
          <div className="rounded-xl bg-[var(--surface-accent)] border border-[var(--border-accent)] p-3 space-y-1">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-violet-text)]">
              {isHi ? 'चयनित भाग की परिभाषा:' : 'Selected Part Definition:'}{' '}
              {isHi ? selectedPart.label_hi : selectedPart.label_en}
            </p>
            <p className="text-xs text-[var(--text-primary)] leading-relaxed">
              {isHi ? selectedPart.description_hi : selectedPart.description_en}
            </p>
          </div>
        )}
      </GlassCard>

      {/* 2. Interactive Step-by-Step Visual Explanation */}
      <GlassCard className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-amber-text)]">
              {isHi ? 'चरण-दर-चरण क्या हो रहा है' : "Step-by-Step: What's Happening"}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              {isHi
                ? 'किसी भी चरण पर क्लिक करें — आरेख तुरंत वही चरण दिखाएगा।'
                : 'Click any step to update the live visual and highlight its parts.'}
            </p>
          </div>
          {spec.steps.length > 1 && (
            <button
              type="button"
              disabled={stepMode}
              onClick={onToggleStepPlay}
              className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-extrabold border transition cursor-pointer disabled:opacity-45 ${
                stepPlaying
                  ? 'bg-[#1B4332] text-[#A7E86B] border-[#A7E86B]'
                  : 'bg-gradient-to-r from-[#A7E86B] to-[#82CC4E] text-[#0D2016] border-transparent'
              }`}
            >
              {stepPlaying
                ? (isHi ? '⏸ रोकें' : '⏸ Pause')
                : (isHi ? '▶ सभी चरण चलाएँ' : '▶ Play Steps')}
            </button>
          )}
        </div>

        <ol className="space-y-2.5">
          {spec.steps.map((st, idx) => {
            const isActive = idx === stepIdx
            const stepTitle = isHi ? st.title_hi : st.title_en
            const stepBody = isHi ? st.narration_hi : st.narration_en
            const linkedParts = spec.parts.filter((p) => st.highlight_part_ids.includes(p.id))

            return (
              <li key={st.id}>
                <button
                  type="button"
                  onClick={() => onSelectStep(idx)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`w-full text-left rounded-2xl border p-3.5 transition cursor-pointer space-y-2 ${
                    isActive
                      ? 'bg-[var(--surface-accent)] border-[var(--border-accent)] shadow-[0_8px_24px_rgba(16,36,25,0.12)]'
                      : 'bg-[var(--surface-input)] border-[var(--border-glass)] hover:border-[var(--border-accent)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-[#1B4332] text-[#A7E86B] ring-2 ring-[#A7E86B]/50'
                            : 'bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-[var(--border-glass)]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-sm font-extrabold text-[var(--text-primary)] truncate">
                        {stepTitle}
                      </span>
                    </div>
                    {isActive && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#A7E86B] text-[#0D2016] shrink-0">
                        {isHi ? 'सक्रिय' : 'Active'}
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed pl-8">
                    {stepBody}
                  </p>

                  {linkedParts.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pl-8 pt-0.5">
                      {linkedParts.map((pt) => (
                        <span
                          key={pt.id}
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation()
                            onSelectStep(idx)
                            onSelectPart(pt.id)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              e.stopPropagation()
                              onSelectStep(idx)
                              onSelectPart(pt.id)
                            }
                          }}
                          className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[var(--surface-pill)] border border-[var(--border-glass)] text-[var(--text-primary)] hover:border-[var(--border-accent)]"
                        >
                          {isHi ? pt.label_hi : pt.label_en}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              </li>
            )
          })}
        </ol>

        {quickCheck && (
          <div className="rounded-xl bg-[var(--status-repaired-bg)] border border-[var(--status-repaired-border)] p-3 space-y-1">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--status-repaired-text)]">
              {isHi ? 'परीक्षा मुख्य बिंदु' : 'Board Exam Takeaway'}
            </p>
            <p className="text-xs text-[var(--status-repaired-text)] leading-relaxed">
              {quickCheck.explanation}
            </p>
          </div>
        )}
      </GlassCard>
    </aside>
  )
}
