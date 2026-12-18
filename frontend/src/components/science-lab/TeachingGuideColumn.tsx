import { useEffect, useState } from 'react'
import type { Language } from '../../api/client'
import type { VisualSpec } from '../../types/visualSpec'
import { GroundedAiTutorBox } from '../ui/GroundedAiTutorBox'
import { GlassCard } from '../ui/Primitives'
import { QUICK_CHECKS } from './quickChecks'
import { TOPIC_STUDY_NOTES } from './topicStudyNotes'
import { TOPIC_VIDEOS } from './topicVideos'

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

type GuideTab = 'learn' | 'steps' | 'exam' | 'video' | 'ai'

export function TeachingGuideColumn({
  spec,
  stepIdx,
  stepPlaying,
  selectedPartId,
  lang,
  onSelectStep,
  onToggleStepPlay,
  onSelectPart,
}: Props) {
  const isHi = lang === 'hi'
  const [tab, setTab] = useState<GuideTab>('learn')
  const [quizChoice, setQuizChoice] = useState<number | null>(null)
  const [videoActive, setVideoActive] = useState(false)

  useEffect(() => {
    setQuizChoice(null)
    setVideoActive(false)
  }, [spec.id])

  const quickCheck = QUICK_CHECKS[spec.id]
  const note = TOPIC_STUDY_NOTES[spec.id]
  const video = TOPIC_VIDEOS[spec.id]
  const selectedPart = spec.parts.find((p) => p.id === selectedPartId) || null

  const tabs: { id: GuideTab; label: string }[] = [
    { id: 'learn', label: isHi ? '1. अवधारणा' : '1. Concept' },
    { id: 'steps', label: isHi ? `2. चरण (${spec.steps.length})` : `2. Steps (${spec.steps.length})` },
    { id: 'exam', label: isHi ? '3. क्विज़' : '3. Quiz' },
    { id: 'video', label: isHi ? '4. वीडियो' : '4. Video' },
    { id: 'ai', label: isHi ? '5. AI ट्यूटर' : '5. AI Tutor' },
  ]

  return (
    <aside
      aria-label={isHi ? 'शिक्षण मार्गदर्शिका और चरण-दर-चरण व्याख्या' : 'Structured Teaching & Study Guide'}
      className="space-y-4 min-w-0"
    >
      <GlassCard className="p-4 sm:p-5 space-y-4">
        {/* Clean 5-Tab Study Switcher */}
        <div
          role="tablist"
          aria-label={isHi ? 'अध्ययन अनुभाग' : 'Study guide sections'}
          className="grid grid-cols-2 sm:grid-cols-5 gap-1 p-1 rounded-xl border border-[var(--border-glass)] bg-[var(--surface-input)]"
        >
          {tabs.map((tItem) => {
            const active = tab === tItem.id
            return (
              <button
                key={tItem.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(tItem.id)}
                className={`min-h-[38px] px-2 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-b from-[#A7E86B] to-[#87D14E] text-[#0D2016] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tItem.label}
              </button>
            )
          })}
        </div>

        {/* TAB 1: CONCEPT, FORMULA & KEY POINTS */}
        {tab === 'learn' && (
          <div className="space-y-4">
            {/* Core Definition */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-amber-text)]">
                  {isHi ? 'मुख्य परिभाषा' : 'Core Definition'}
                </p>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--surface-accent)] border border-[var(--border-accent)] text-[var(--accent-violet-text)]">
                  {spec.chapter_code}
                </span>
              </div>
              <p className="text-sm sm:text-[15px] font-bold text-[var(--text-primary)] leading-snug">
                {isHi ? spec.short_desc_hi : spec.short_desc_en}
              </p>
            </div>

            {/* Key Formula / Rule Box */}
            {note?.keyFormula && (
              <div className="rounded-xl bg-[#08150F] border border-[#A7E86B]/35 p-3.5 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#A7E86B]">
                  {isHi ? 'मुख्य सूत्र / नियम' : 'Key Formula / Rule to Remember'}
                </p>
                <p className="font-mono text-xs sm:text-[13px] font-bold text-[#FAF8F2] leading-relaxed">
                  {note.keyFormula}
                </p>
              </div>
            )}

            {/* How & Why It Works */}
            <div className="rounded-xl bg-[var(--surface-input)] border border-[var(--border-glass)] p-3.5 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {isHi ? 'कैसे और क्यों काम करता है' : 'How & Why It Works'}
              </p>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {isHi ? spec.long_desc_hi : spec.long_desc_en}
              </p>
            </div>

            {/* 3 Scannable Key Exam Points */}
            {note?.keyPoints && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-amber-text)]">
                  {isHi ? '3 मुख्य बिंदु (याद रखें)' : '3 Key Points for Exams'}
                </p>
                <ul className="space-y-1.5">
                  {note.keyPoints.map((pt, i) => (
                    <li
                      key={i}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3 py-2 text-xs sm:text-[13px] text-[var(--text-secondary)] flex items-start gap-2 leading-relaxed"
                    >
                      <span className="w-4 h-4 rounded-full bg-[#1B4332] text-[#A7E86B] text-[10px] font-black inline-flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Real-Life Connection */}
            {note?.realLifeExample && (
              <div className="rounded-xl bg-[var(--status-pending-bg)] border border-[var(--status-pending-border)] p-3 space-y-0.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--status-pending-text)]">
                  {isHi ? 'दैनिक जीवन का उदाहरण' : 'Real-Life Connection'}
                </p>
                <p className="text-xs text-[var(--status-pending-text)] leading-relaxed">
                  {note.realLifeExample}
                </p>
              </div>
            )}

            {/* Live Selected Part Inspector */}
            {selectedPart && (
              <div className="rounded-xl bg-[var(--surface-accent)] border border-[var(--border-accent)] p-3 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-violet-text)]">
                  {isHi ? 'चयनित भाग:' : 'Inspecting Part:'} {isHi ? selectedPart.label_hi : selectedPart.label_en}
                </p>
                <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                  {isHi ? selectedPart.description_hi : selectedPart.description_en}
                </p>
              </div>
            )}

            {/* Quick Jump to Verified Video Explanation */}
            {video && (
              <button
                type="button"
                onClick={() => {
                  setTab('video')
                  setVideoActive(true)
                }}
                className="w-full rounded-xl border border-[#A7E86B]/35 bg-[#08150F] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:border-[#A7E86B] transition cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#A7E86B]">
                    {isHi ? 'सत्यापित व्याख्या वीडियो' : 'Verified Video Explanation'} • {video.channel}
                  </p>
                  <p className="text-xs font-bold text-[#FAF8F2] truncate">{video.title}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#A7E86B] text-[#0D2016] shrink-0">
                  ▶ {isHi ? 'देखें' : 'Watch'}
                </span>
              </button>
            )}

            {/* Grounded AI Study Tutor (Gemini 2.5 Flash + VisualSpec) */}
            <GroundedAiTutorBox
              mode="science_visual"
              lang={lang}
              contextKey={spec.id}
              titleEn="Ask AI Tutor About This Diagram"
              titleHi="इस आरेख के बारे में AI ट्यूटर से पूछें"
              suggestions={
                isHi
                  ? ['सरल भाषा में समझाएँ', 'मुख्य सूत्र क्या है?', 'बोर्ड परीक्षा में कौन-सी गलती से बचें?']
                  : ['Explain simply', 'Key formula / rule?', 'Common board mistake?', 'Real-life example?']
              }
              context={{
                title: isHi ? spec.title_hi : spec.title_en,
                short_desc: isHi ? spec.short_desc_hi : spec.short_desc_en,
                long_desc: isHi ? spec.long_desc_hi : spec.long_desc_en,
                formula: note?.keyFormula ?? '',
                common_mistake: note?.commonMistake ?? '',
                real_life: note?.realLifeExample ?? '',
                parts: spec.parts.map((p) => ({
                  label: isHi ? p.label_hi : p.label_en,
                  description: isHi ? p.description_hi : p.description_en,
                })),
              }}
            />
          </div>
        )}

        {/* TAB 2: STEP-BY-STEP GUIDED WALKTHROUGH */}
        {tab === 'steps' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-amber-text)]">
                  {isHi ? 'चरण-दर-चरण व्याख्या' : 'Guided Step-by-Step Process'}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {isHi
                    ? 'किसी भी चरण पर टैप करें — आरेख तुरंत वही चरण दिखाएगा।'
                    : 'Tap any step to animate & highlight it on the diagram.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleStepPlay}
                className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer shrink-0 ${
                  stepPlaying
                    ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B]'
                    : 'bg-[var(--surface-pill)] text-[var(--text-primary)] border-[var(--border-glass)] hover:border-[var(--border-accent)]'
                }`}
              >
                {stepPlaying ? (isHi ? '⏸ रोकें' : '⏸ Pause') : (isHi ? '▶ चलाएँ' : '▶ Play')}
              </button>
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
                      className={`w-full text-left rounded-xl border p-3.5 cursor-pointer space-y-1.5 transition ${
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
                          <span className="text-sm font-bold text-[var(--text-primary)]">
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
          </div>
        )}

        {/* TAB 3: COMMON MISTAKES & SELF-CHECK QUIZ */}
        {tab === 'exam' && (
          <div className="space-y-4">
            {/* Common Mistake Alert */}
            {note?.commonMistake && (
              <div className="rounded-xl bg-[var(--status-relapsed-bg)] border border-[var(--status-relapsed-border)] p-3.5 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--status-relapsed-text)]">
                  {isHi ? 'सामान्य बोर्ड गलती से बचें' : 'Common Board Mistake to Avoid'}
                </p>
                <p className="text-xs sm:text-sm text-[var(--status-relapsed-text)] leading-relaxed">
                  {note.commonMistake}
                </p>
              </div>
            )}

            {/* Additional Misconceptions from Spec */}
            {spec.misconceptions.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {isHi ? 'अन्य भ्रांतियाँ' : 'Watch-Out Misconceptions'}
                </p>
                {spec.misconceptions.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-3 text-xs text-[var(--text-secondary)]"
                  >
                    {isHi ? m.statement_hi : m.statement_en}
                  </div>
                ))}
              </div>
            )}

            {/* Interactive Quick Check Quiz (no spoiled answer!) */}
            {quickCheck && (
              <div className="rounded-xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-4 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-amber-text)]">
                  {isHi ? 'त्वरित परीक्षा जाँच — स्वयं परखें' : 'Quick Board Check — Test Yourself'}
                </p>
                <p className="text-sm font-bold text-[var(--text-primary)] leading-snug">
                  {quickCheck.question}
                </p>
                <div className="space-y-2">
                  {quickCheck.options.map((opt, idx) => {
                    const isPicked = quizChoice === idx
                    const isRight = idx === quickCheck.correctIdx
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuizChoice(idx)}
                        className={`w-full text-left min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                          isPicked
                            ? isRight
                              ? 'bg-[#047857] text-white border-[#34D399]'
                              : 'bg-[#B91C1C] text-white border-[#FB7185]'
                            : 'border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] hover:border-[var(--border-accent)]'
                        }`}
                      >
                        {opt}
                      </button>
                    )
                  })}
                </div>
                {quizChoice !== null && (
                  <div
                    aria-live="polite"
                    className={`rounded-xl p-3 text-xs sm:text-sm border ${
                      quizChoice === quickCheck.correctIdx
                        ? 'bg-[var(--status-repaired-bg)] border-[var(--status-repaired-border)] text-[var(--status-repaired-text)]'
                        : 'bg-[var(--status-active-bg)] border-[var(--status-active-border)] text-[var(--status-active-text)]'
                    }`}
                  >
                    <span className="font-bold">
                      {quizChoice === quickCheck.correctIdx
                        ? (isHi ? 'सही उत्तर! ' : 'Correct! ')
                        : (isHi ? 'अभी नहीं — ' : 'Not yet — ')}
                    </span>
                    {quickCheck.explanation}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: VERIFIED IN-SITE EXPLANATION VIDEO */}
        {tab === 'video' && video && (
          <div className="space-y-3.5">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-amber-text)]">
                  {isHi ? 'सत्यापित शिक्षक व्याख्या वीडियो' : 'Authentic Topic Explanation Video'}
                </p>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--status-repaired-bg)] border border-[var(--status-repaired-border)] text-[var(--status-repaired-text)]">
                  ✓ {video.channel}
                </span>
              </div>
              <h3 className="text-sm font-bold text-[var(--text-primary)] leading-snug">
                {video.title}
              </h3>
            </div>

            {videoActive ? (
              <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-[var(--border-accent)] bg-black shadow-lg">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                  title={video.title}
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setVideoActive(true)}
                className="group relative w-full aspect-video rounded-xl overflow-hidden border border-[#A7E86B]/40 bg-gradient-to-br from-[#0B1C13] via-[#122D1E] to-[#1B4332] flex flex-col items-center justify-center gap-3 p-5 text-center cursor-pointer"
              >
                <span className="w-14 h-14 rounded-full bg-gradient-to-b from-[#A7E86B] to-[#82CC4E] text-[#0D2016] flex items-center justify-center text-xl font-black shadow-[0_10px_28px_rgba(167,232,107,0.45)] transition-transform group-hover:scale-110">
                  ▶
                </span>
                <div className="space-y-1 max-w-xs">
                  <p className="text-sm font-extrabold text-white">
                    {isHi ? 'BRIDGE में वीडियो चलाएँ' : 'Play Video Inside BRIDGE'}
                  </p>
                  <p className="text-[11px] text-[#C6DACD]">
                    {video.channel} • {isHi ? 'प्राइवेसी-सक्षम प्लेयर (YouTube No-Cookie)' : 'Privacy-enhanced embed (youtube-nocookie)'}
                  </p>
                </div>
              </button>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)] pt-1">
              <span>
                {isHi ? 'यदि स्कूल नेटवर्क एम्बेड ब्लॉक करता है:' : 'If your school network blocks embeds:'}
              </span>
              <a
                href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[var(--accent-amber-text)] hover:underline"
              >
                {isHi ? 'YouTube पर खोलें ↗' : 'Watch on YouTube ↗'}
              </a>
            </div>
          </div>
        )}

        {/* TAB 5: DEDICATED GROUNDED AI TUTOR */}
        {tab === 'ai' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-amber-text)]">
                {isHi ? 'Gemini 2.5 Flash • आरेख आधारित AI ट्यूटर' : 'Gemini 2.5 Flash • Grounded Diagram Tutor'}
              </p>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {isHi
                  ? 'इस विषय के बारे में कोई भी सवाल पूछें — उत्तर केवल सत्यापित आरेख और NCERT सिद्धांतों पर आधारित होंगे।'
                  : 'Ask any doubt about this diagram — answers stay strictly grounded in the verified VisualSpec and CBSE Class 10 concepts.'}
              </p>
            </div>

            <GroundedAiTutorBox
              mode="science_visual"
              lang={lang}
              contextKey={`tab-${spec.id}`}
              titleEn={`Ask AI Tutor: ${spec.title_en}`}
              titleHi={`AI ट्यूटर से पूछें: ${spec.title_hi}`}
              suggestions={
                isHi
                  ? [
                      'सरल भाषा में समझाएँ',
                      'मुख्य सूत्र व नियम क्या है?',
                      'बोर्ड परीक्षा में कौन-सी गलती से बचें?',
                      'दैनिक जीवन का उदाहरण दें',
                    ]
                  : [
                      'Explain in simple words',
                      'Key formula & rule?',
                      'Common board mistake?',
                      'Real-life example?',
                    ]
              }
              context={{
                title: isHi ? spec.title_hi : spec.title_en,
                short_desc: isHi ? spec.short_desc_hi : spec.short_desc_en,
                long_desc: isHi ? spec.long_desc_hi : spec.long_desc_en,
                formula: note?.keyFormula ?? '',
                common_mistake: note?.commonMistake ?? '',
                real_life: note?.realLifeExample ?? '',
                parts: spec.parts.map((p) => ({
                  label: isHi ? p.label_hi : p.label_en,
                  description: isHi ? p.description_hi : p.description_en,
                })),
              }}
            />
          </div>
        )}
      </GlassCard>
    </aside>
  )
}
