import { useEffect, useState } from 'react'
import { api, type Language } from '../api/client'
import { ControlPanel } from '../components/science-lab/ControlPanel'
import { DescriptionPanel } from '../components/science-lab/DescriptionPanel'
import { PartsList } from '../components/science-lab/PartsList'
import { QUICK_CHECKS } from '../components/science-lab/quickChecks'
import { Stage } from '../components/science-lab/Stage'
import { STEP_DEMO_PARAMS } from '../components/science-lab/stepDemoChoreography'
import { StepPlayer } from '../components/science-lab/StepPlayer'
import { TeachingGuideColumn } from '../components/science-lab/TeachingGuideColumn'
import { StatePanel } from '../components/ui/FeedbackAndData'
import { GlassCard } from '../components/ui/Primitives'
import type { VisualSpec } from '../types/visualSpec'

interface Props {
  lang: Language
  onAnnounce: (msg: string) => void
}

const CHAPTER_LABELS: Record<string, { en: string; hi: string }> = {
  ALL: { en: 'All Chapters', hi: 'सभी अध्याय' },
  CH01: { en: 'Ch 1: Chemical Reactions', hi: 'अध्याय 1: रासायनिक अभिक्रियाएँ' },
  CH02: { en: 'Ch 2: Acids, Bases & Salts', hi: 'अध्याय 2: अम्ल, क्षारक एवं लवण' },
  CH03: { en: 'Ch 3: Metals & Non-Metals', hi: 'अध्याय 3: धातु एवं अधातु' },
  CH04: { en: 'Ch 4: Carbon & Compounds', hi: 'अध्याय 4: कार्बन एवं उसके यौगिक' },
  CH05: { en: 'Ch 5: Life Processes', hi: 'अध्याय 5: जैव प्रक्रम' },
  CH06: { en: 'Ch 6: Control & Coordination', hi: 'अध्याय 6: नियंत्रण एवं समन्वय' },
  CH07: { en: 'Ch 7: Reproduction', hi: 'अध्याय 7: जीव जनन कैसे करते हैं' },
  CH08: { en: 'Ch 8: Heredity', hi: 'अध्याय 8: आनुवंशिकता' },
  CH09: { en: 'Ch 9: Light (Mirrors & Lenses)', hi: 'अध्याय 9: प्रकाश (परावर्तन व अपवर्तन)' },
  CH10: { en: 'Ch 10: Human Eye & Colour', hi: 'अध्याय 10: मानव नेत्र एवं रंगबिरंगा संसार' },
  CH11: { en: 'Ch 11: Electricity', hi: 'अध्याय 11: विद्युत' },
  CH12: { en: 'Ch 12: Magnetic Effects', hi: 'अध्याय 12: विद्युत धारा के चुंबकीय प्रभाव' },
  CH13: { en: 'Ch 13: Our Environment', hi: 'अध्याय 13: हमारा पर्यावरण' },
}

export function ScienceLabPage({ lang, onAnnounce }: Props) {
  const [visuals, setVisuals] = useState<VisualSpec[]>([])
  const [selectedChapter, setSelectedChapter] = useState<string>('ALL')
  const [activeId, setActiveId] = useState<string>('')
  const [params, setParams] = useState<Record<string, number>>({})
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null)
  const [stepIdx, setStepIdx] = useState(0)
  const [stepPlaying, setStepPlaying] = useState(false)
  const [liveDemo, setLiveDemo] = useState(false)
  const [quizChoice, setQuizChoice] = useState<number | null>(null)
  const [stepMode, setStepMode] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadVisuals = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.listScienceVisuals(true)
      setVisuals(res.visuals)
      if (res.visuals.length > 0) {
        const first = res.visuals[0]
        setActiveId(first.id)
        const defaults: Record<string, number> = {}
        first.parameters.forEach((p) => {
          defaults[p.id] = p.default_value
        })
        setParams(defaults)
        setSelectedPartId(first.parts[0]?.id ?? null)
        setStepIdx(0)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load Visual Science Lab')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadVisuals()
  }, [])

  const activeSpec = visuals.find((v) => v.id === activeId) || null

  useEffect(() => {
    if (!liveDemo || stepMode || !activeSpec || activeSpec.parameters.length === 0) return
    const p = activeSpec.parameters[0]
    const timer = window.setInterval(() => {
      setParams((prev) => {
        const cur = prev[p.id] ?? p.default_value
        const next = cur + p.step > p.max_value ? p.min_value : Math.round((cur + p.step) * 100) / 100
        return { ...prev, [p.id]: next }
      })
    }, 1100)
    return () => window.clearInterval(timer)
  }, [liveDemo, stepMode, activeSpec])

  const handleSelectVisual = (spec: VisualSpec) => {
    setActiveId(spec.id)
    const defaults: Record<string, number> = {}
    spec.parameters.forEach((p) => {
      defaults[p.id] = p.default_value
    })
    setParams(defaults)
    setSelectedPartId(spec.parts[0]?.id ?? null)
    setStepIdx(0)
    setStepPlaying(false)
    setLiveDemo(false)
    setQuizChoice(null)
    onAnnounce(lang === 'hi' ? spec.title_hi : spec.title_en)
  }

  const handleResetParams = () => {
    if (!activeSpec) return
    const defaults: Record<string, number> = {}
    activeSpec.parameters.forEach((p) => {
      defaults[p.id] = p.default_value
    })
    setParams(defaults)
  }

  if (loading && visuals.length === 0) {
    return (
      <GlassCard className="p-6 space-y-3" aria-busy="true">
        <div className="h-5 w-52 rounded-lg bg-[var(--surface-pill)] animate-pulse" />
        <div className="h-48 w-full rounded-2xl bg-[var(--surface-pill)] animate-pulse" />
      </GlassCard>
    )
  }

  if (error || !activeSpec) {
    return (
      <StatePanel
        kind={error ? 'error' : 'empty'}
        title={lang === 'hi' ? 'विज्ञान प्रयोगशाला लोड नहीं हो सकी' : 'Could not load Visual Science Lab'}
        message={error || (lang === 'hi' ? 'कोई आरेख उपलब्ध नहीं है।' : 'No science visuals available yet.')}
        actionLabel={lang === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
        onAction={() => void loadVisuals()}
      />
    )
  }

  const chapters = Array.from(new Set(visuals.map((v) => v.chapter_code))).sort()
  const filteredVisuals =
    selectedChapter === 'ALL' ? visuals : visuals.filter((v) => v.chapter_code === selectedChapter)
  const highlightedPartIds = activeSpec.steps[stepIdx]?.highlight_part_ids ?? []

  const currentFilteredIdx = filteredVisuals.findIndex((v) => v.id === activeSpec.id)

  return (
    <div className="space-y-5 min-w-0">
      {/* 1. Clean 1-Row Topic Selector */}
      <GlassCard className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--accent-amber-text)]">
              {lang === 'hi' ? 'CBSE कक्षा 10 विज्ञान • विज़ुअल लैब' : 'CBSE Class 10 Science • Visual Lab'}
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
              {lang === 'hi' ? activeSpec.title_hi : activeSpec.title_en}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentFilteredIdx <= 0}
              onClick={() => currentFilteredIdx > 0 && handleSelectVisual(filteredVisuals[currentFilteredIdx - 1])}
              className="min-h-[38px] px-3 py-1 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] hover:border-[var(--border-accent)] disabled:opacity-40 cursor-pointer"
            >
              ← {lang === 'hi' ? 'पिछला' : 'Prev'}
            </button>
            <span className="text-xs font-bold text-[var(--text-muted)] px-1">
              {currentFilteredIdx >= 0 ? `${currentFilteredIdx + 1} / ${filteredVisuals.length}` : ''}
            </span>
            <button
              type="button"
              disabled={currentFilteredIdx < 0 || currentFilteredIdx >= filteredVisuals.length - 1}
              onClick={() =>
                currentFilteredIdx >= 0 &&
                currentFilteredIdx < filteredVisuals.length - 1 &&
                handleSelectVisual(filteredVisuals[currentFilteredIdx + 1])
              }
              className="min-h-[38px] px-3 py-1 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] hover:border-[var(--border-accent)] disabled:opacity-40 cursor-pointer"
            >
              {lang === 'hi' ? 'अगला' : 'Next'} →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {lang === 'hi' ? '1. अध्याय चुनें' : '1. Choose Chapter'}
            </span>
            <select
              aria-label={lang === 'hi' ? 'अध्याय चुनें' : 'Choose Chapter'}
              value={selectedChapter}
              onChange={(e) => {
                const ch = e.target.value
                setSelectedChapter(ch)
                const list = ch === 'ALL' ? visuals : visuals.filter((v) => v.chapter_code === ch)
                if (list.length > 0 && !list.some((v) => v.id === activeSpec.id)) {
                  handleSelectVisual(list[0])
                }
              }}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[var(--border-input)] bg-[var(--surface-input)] text-sm font-bold text-[var(--text-primary)]"
            >
              {['ALL', ...chapters].map((ch) => (
                <option key={ch} value={ch}>
                  {CHAPTER_LABELS[ch]?.[lang] ?? ch}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {lang === 'hi' ? '2. विषय चुनें' : '2. Choose Topic'}
            </span>
            <select
              aria-label={lang === 'hi' ? 'विषय चुनें' : 'Choose Topic'}
              value={activeSpec.id}
              onChange={(e) => {
                const found = filteredVisuals.find((v) => v.id === e.target.value)
                if (found) handleSelectVisual(found)
              }}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[var(--border-input)] bg-[var(--surface-input)] text-sm font-bold text-[var(--text-primary)]"
            >
              {filteredVisuals.map((v) => (
                <option key={v.id} value={v.id}>
                  {lang === 'hi' ? v.title_hi : v.title_en}
                </option>
              ))}
            </select>
          </label>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-5">
          <Stage
            spec={activeSpec}
            params={params}
            selectedPartId={selectedPartId}
            highlightedPartIds={highlightedPartIds}
            lang={lang}
            stepMode={stepMode}
            activeStep={activeSpec.steps[stepIdx]}
            stepIdx={stepIdx}
            totalSteps={activeSpec.steps.length}
            stepPlaying={stepPlaying}
            onToggleStepPlay={() => {
              if (!stepPlaying) {
                const startIdx = stepIdx >= activeSpec.steps.length - 1 ? 0 : stepIdx
                setStepIdx(startIdx)
                setLiveDemo(false)
                const demoState = STEP_DEMO_PARAMS[activeSpec.id]?.[startIdx]
                if (demoState) setParams((prev) => ({ ...prev, ...demoState }))
                setStepPlaying(true)
              } else {
                setStepPlaying(false)
              }
            }}
            liveDemoActive={liveDemo}
            onToggleLiveDemo={() => {
              setStepPlaying(false)
              setLiveDemo((v) => !v)
            }}
            onParamChange={(pid, val) => {
              setLiveDemo(false)
              setStepPlaying(false)
              setParams((prev) => ({ ...prev, [pid]: val }))
            }}
            onSelectPart={(pid) => {
              setSelectedPartId(pid)
              const p = activeSpec.parts.find((item) => item.id === pid)
              if (p) onAnnounce(lang === 'hi' ? p.label_hi : p.label_en)
            }}
          />

          <StepPlayer
            steps={activeSpec.steps}
            currentIdx={stepIdx}
            stepMode={stepMode}
            lang={lang}
            playing={stepPlaying}
            onPlayingChange={(p) => {
              if (p) setLiveDemo(false)
              setStepPlaying(p)
            }}
            onChangeIdx={(nextIdx) => {
              setStepIdx(nextIdx)
              setLiveDemo(false)
              const demoState = STEP_DEMO_PARAMS[activeSpec.id]?.[nextIdx]
              if (demoState) {
                setParams((prev) => ({ ...prev, ...demoState }))
              }
            }}
            onToggleStepMode={() => setStepMode((s) => !s)}
          />

          <ControlPanel
            parameters={activeSpec.parameters}
            values={params}
            lang={lang}
            onChange={(pid, val) => setParams((prev) => ({ ...prev, [pid]: val }))}
            onReset={handleResetParams}
          />

          {QUICK_CHECKS[activeSpec.id] && (
            <GlassCard className="p-4 sm:p-5 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-amber-text)]">
                {lang === 'hi' ? 'त्वरित जाँच — स्वयं परखें!' : 'Quick Check — Test Yourself!'}
              </p>
              <p className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                {QUICK_CHECKS[activeSpec.id].question}
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_CHECKS[activeSpec.id].options.map((opt, idx) => {
                  const isPicked = quizChoice === idx
                  const isRight = idx === QUICK_CHECKS[activeSpec.id].correctIdx
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setQuizChoice(idx)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                        isPicked
                          ? isRight
                            ? 'bg-[#047857] text-white border-[#047857]'
                            : 'bg-[#B91C1C] text-white border-[#B91C1C]'
                          : 'border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-primary)]'
                      }`}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>
              {quizChoice !== null && (
                <p className="text-xs sm:text-sm font-semibold text-[var(--text-secondary)]" aria-live="polite">
                  {quizChoice === QUICK_CHECKS[activeSpec.id].correctIdx ? '✓ Correct! ' : 'Not quite — '}
                  {QUICK_CHECKS[activeSpec.id].explanation}
                </p>
              )}
            </GlassCard>
          )}

          <details className="bridge-glass rounded-[24px] p-4 sm:p-5">
            <summary className="cursor-pointer text-sm font-extrabold text-[var(--text-primary)] select-none">
              {lang === 'hi' ? 'आरेख के भाग देखें व प्रश्न पूछें' : 'Explore Diagram Parts & Ask a Question'}
            </summary>
            <div className="pt-4 space-y-5">
              <PartsList
                parts={activeSpec.parts}
                selectedPartId={selectedPartId}
                highlightedPartIds={highlightedPartIds}
                lang={lang}
                onSelectPart={(pid) => {
                  setSelectedPartId(pid)
                  const p = activeSpec.parts.find((item) => item.id === pid)
                  if (p) onAnnounce(lang === 'hi' ? p.label_hi : p.label_en)
                }}
              />
              <DescriptionPanel
                spec={activeSpec}
                selectedPartId={selectedPartId}
                lang={lang}
                onSelectPart={setSelectedPartId}
                onAskQuestion={(q) => api.explainScienceVisual(activeSpec.id, q, lang)}
              />
            </div>
          </details>
        </div>

        <div className="lg:col-span-5">
          <TeachingGuideColumn
            spec={activeSpec}
            stepIdx={stepIdx}
            stepPlaying={stepPlaying}
            stepMode={stepMode}
            selectedPartId={selectedPartId}
            lang={lang}
            onSelectStep={(nextIdx) => {
              setStepPlaying(false)
              setLiveDemo(false)
              setStepIdx(nextIdx)
              const demoState = STEP_DEMO_PARAMS[activeSpec.id]?.[nextIdx]
              if (demoState) {
                setParams((prev) => ({ ...prev, ...demoState }))
              }
              const firstPart = activeSpec.steps[nextIdx]?.highlight_part_ids?.[0]
              if (firstPart) setSelectedPartId(firstPart)
            }}
            onToggleStepPlay={() => {
              if (!stepPlaying) {
                const startIdx = stepIdx >= activeSpec.steps.length - 1 ? 0 : stepIdx
                setStepIdx(startIdx)
                setLiveDemo(false)
                const demoState = STEP_DEMO_PARAMS[activeSpec.id]?.[startIdx]
                if (demoState) setParams((prev) => ({ ...prev, ...demoState }))
                setStepPlaying(true)
              } else {
                setStepPlaying(false)
              }
            }}
            onSelectPart={(pid) => {
              setSelectedPartId(pid)
              const p = activeSpec.parts.find((item) => item.id === pid)
              if (p) onAnnounce(lang === 'hi' ? p.label_hi : p.label_en)
            }}
          />
        </div>
      </div>
    </div>
  )
}
