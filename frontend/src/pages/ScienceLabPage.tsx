import { useEffect, useState } from 'react'
import { api, type Language } from '../api/client'
import { ControlPanel } from '../components/science-lab/ControlPanel'
import { Stage } from '../components/science-lab/Stage'
import { STEP_DEMO_PARAMS } from '../components/science-lab/stepDemoChoreography'
import { TeachingGuideColumn } from '../components/science-lab/TeachingGuideColumn'
import { CHAPTER_BRANCH, type ScienceLabBranch } from '../components/science-lab/topicStudyNotes'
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
  const isHi = lang === 'hi'
  const [visuals, setVisuals] = useState<VisualSpec[]>([])
  const [branch, setBranch] = useState<'all' | ScienceLabBranch>('all')
  const [selectedChapter, setSelectedChapter] = useState<string>('ALL')
  const [topicDrawerOpen, setTopicDrawerOpen] = useState(false)
  const [activeId, setActiveId] = useState<string>('')
  const [params, setParams] = useState<Record<string, number>>({})
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null)
  const [stepIdx, setStepIdx] = useState(0)
  const [stepPlaying, setStepPlaying] = useState(false)
  const [liveDemo, setLiveDemo] = useState(false)
  const [stepMode] = useState(() =>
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
    onAnnounce(isHi ? spec.title_hi : spec.title_en)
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
        title={isHi ? 'विज्ञान प्रयोगशाला लोड नहीं हो सकी' : 'Could not load Visual Science Lab'}
        message={error || (isHi ? 'कोई आरेख उपलब्ध नहीं है।' : 'No science visuals available yet.')}
        actionLabel={isHi ? 'पुनः प्रयास करें' : 'Retry'}
        onAction={() => void loadVisuals()}
      />
    )
  }

  const branchVisuals =
    branch === 'all'
      ? visuals
      : visuals.filter((v) => CHAPTER_BRANCH[v.chapter_code] === branch)

  const chapters = Array.from(new Set(branchVisuals.map((v) => v.chapter_code))).sort()
  const filteredVisuals =
    selectedChapter === 'ALL'
      ? branchVisuals
      : branchVisuals.filter((v) => v.chapter_code === selectedChapter)

  const highlightedPartIds = activeSpec.steps[stepIdx]?.highlight_part_ids ?? []
  const currentFilteredIdx = filteredVisuals.findIndex((v) => v.id === activeSpec.id)
  const activeBranch = CHAPTER_BRANCH[activeSpec.chapter_code] ?? 'physics'

  const branchCounts = {
    all: visuals.length,
    chemistry: visuals.filter((v) => CHAPTER_BRANCH[v.chapter_code] === 'chemistry').length,
    biology: visuals.filter((v) => CHAPTER_BRANCH[v.chapter_code] === 'biology').length,
    physics: visuals.filter((v) => CHAPTER_BRANCH[v.chapter_code] === 'physics').length,
  }

  const handleBranchChange = (nextBranch: 'all' | ScienceLabBranch) => {
    setBranch(nextBranch)
    setSelectedChapter('ALL')
    const nextList =
      nextBranch === 'all'
        ? visuals
        : visuals.filter((v) => CHAPTER_BRANCH[v.chapter_code] === nextBranch)
    if (nextList.length > 0 && !nextList.some((v) => v.id === activeSpec.id)) {
      handleSelectVisual(nextList[0])
    }
  }

  return (
    <div className="space-y-5 min-w-0">
      {/* 1. Organized Subject, Chapter & Topic Navigator */}
      <GlassCard variant="hero" className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-amber-text)]">
                {isHi ? 'CBSE कक्षा 10 विज्ञान • विज़ुअल लैब' : 'CBSE Class 10 Science • Visual Lab'}
              </p>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[var(--surface-accent)] border border-[var(--border-accent)] text-[var(--accent-violet-text)]">
                {activeBranch} • {activeSpec.chapter_code}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">
              {isHi ? activeSpec.title_hi : activeSpec.title_en}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={currentFilteredIdx <= 0}
              onClick={() => currentFilteredIdx > 0 && handleSelectVisual(filteredVisuals[currentFilteredIdx - 1])}
              className="min-h-[36px] px-3 py-1 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] hover:border-[var(--border-accent)] disabled:opacity-40 cursor-pointer"
            >
              ← {isHi ? 'पिछला' : 'Prev'}
            </button>
            <span className="text-xs font-bold tabular-nums text-[var(--text-muted)] px-1">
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
              className="min-h-[36px] px-3 py-1 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] hover:border-[var(--border-accent)] disabled:opacity-40 cursor-pointer"
            >
              {isHi ? 'अगला' : 'Next'} →
            </button>
          </div>
        </div>

        {/* Compact Subject + Chapter + Topic Controls */}
        <div className="flex flex-col gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={isHi ? 'विज्ञान शाखा चुनें' : 'Filter by Science subject'}>
              {(
                [
                  { id: 'all', label: isHi ? `सभी (${branchCounts.all})` : `All (${branchCounts.all})` },
                  { id: 'physics', label: isHi ? `भौतिक (${branchCounts.physics})` : `Physics (${branchCounts.physics})` },
                  { id: 'chemistry', label: isHi ? `रसायन (${branchCounts.chemistry})` : `Chemistry (${branchCounts.chemistry})` },
                  { id: 'biology', label: isHi ? `जीव (${branchCounts.biology})` : `Biology (${branchCounts.biology})` },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleBranchChange(opt.id)}
                  className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                    branch === opt.id
                      ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B]'
                      : 'border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-secondary)] hover:border-[var(--border-accent)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              aria-expanded={topicDrawerOpen}
              onClick={() => setTopicDrawerOpen((v) => !v)}
              className="min-h-[34px] px-3.5 py-1 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] hover:border-[var(--border-accent)] transition cursor-pointer"
            >
              {topicDrawerOpen
                ? (isHi ? 'विषय सूची बंद करें ▲' : 'Hide Topic Directory ▲')
                : (isHi ? `सभी विषय देखें (${filteredVisuals.length}) ▼` : `Browse All Topics (${filteredVisuals.length}) ▼`)}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {isHi ? 'अध्याय (Chapter)' : 'Chapter'}
              </span>
              <select
                aria-label={isHi ? 'अध्याय चुनें' : 'Filter by Chapter'}
                value={selectedChapter}
                onChange={(e) => {
                  const ch = e.target.value
                  setSelectedChapter(ch)
                  const list = ch === 'ALL' ? branchVisuals : branchVisuals.filter((v) => v.chapter_code === ch)
                  if (list.length > 0 && !list.some((v) => v.id === activeSpec.id)) {
                    handleSelectVisual(list[0])
                  }
                }}
                className="w-full min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[var(--border-input)] bg-[var(--surface-input)] text-xs sm:text-sm font-semibold text-[var(--text-primary)]"
              >
                {['ALL', ...chapters].map((ch) => (
                  <option key={ch} value={ch}>
                    {CHAPTER_LABELS[ch]?.[lang] ?? ch}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {isHi ? 'विषय (Topic)' : 'Topic'}
              </span>
              <select
                aria-label={isHi ? 'विषय चुनें' : 'Choose Topic'}
                value={activeSpec.id}
                onChange={(e) => {
                  const found = filteredVisuals.find((v) => v.id === e.target.value)
                  if (found) handleSelectVisual(found)
                }}
                className="w-full min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[var(--border-input)] bg-[var(--surface-input)] text-xs sm:text-sm font-semibold text-[var(--text-primary)]"
              >
                {filteredVisuals.map((v) => (
                  <option key={v.id} value={v.id}>
                    {(isHi ? v.title_hi : v.title_en).replace(/\s*★$/, '')}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Collapsible Chapter-Grouped Directory (Hidden by default so visual stage stays above the fold) */}
          {topicDrawerOpen && (
            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {chapters
                .filter((ch) => selectedChapter === 'ALL' || ch === selectedChapter)
                .map((ch) => {
                  const chItems = filteredVisuals.filter((v) => v.chapter_code === ch)
                  if (chItems.length === 0) return null
                  return (
                    <div key={ch} className="space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-amber-text)]">
                        {CHAPTER_LABELS[ch]?.[lang] ?? ch}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                        {chItems.map((v) => {
                          const isCurrent = v.id === activeSpec.id
                          return (
                            <button
                              key={v.id}
                              type="button"
                              aria-pressed={isCurrent}
                              onClick={() => {
                                handleSelectVisual(v)
                                setTopicDrawerOpen(false)
                              }}
                              className={`text-left px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer truncate ${
                                isCurrent
                                  ? 'bg-[#1B4332] text-[#A7E86B] border-[#A7E86B]/60 font-bold'
                                  : 'border-[var(--border-subtle)] bg-[var(--surface-input)] text-[var(--text-secondary)] hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]'
                              }`}
                            >
                              {(isHi ? v.title_hi : v.title_en).replace(/\s*★$/, '')}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
            </div>
          )}
        </div>
      </GlassCard>

      {/* 2. Two-Column Teaching Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive Visual Stage + Parts Explorer + Experiment Sliders */}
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
            onChangeStepIdx={(nextIdx) => {
              setStepIdx(nextIdx)
              setLiveDemo(false)
              const demoState = STEP_DEMO_PARAMS[activeSpec.id]?.[nextIdx]
              if (demoState) setParams((prev) => ({ ...prev, ...demoState }))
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
              if (p) onAnnounce(isHi ? p.label_hi : p.label_en)
            }}
          />

          {/* Interactive Parts Explorer Strip */}
          {activeSpec.parts.length > 0 && (
            <GlassCard className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-amber-text)]">
                  {isHi ? 'आरेख के मुख्य भाग (जाँचने के लिए टैप करें)' : 'Key Diagram Parts — Tap to Inspect'}
                </p>
                <span className="text-[11px] text-[var(--text-muted)] font-semibold">
                  {activeSpec.parts.length} {isHi ? 'भाग' : 'parts'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeSpec.parts.map((part) => {
                  const isSelected = part.id === selectedPartId
                  return (
                    <button
                      key={part.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelectedPartId(part.id)
                        onAnnounce(isHi ? part.label_hi : part.label_en)
                      }}
                      className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold'
                          : 'border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-secondary)] hover:border-[var(--border-accent)]'
                      }`}
                    >
                      {isHi ? part.label_hi : part.label_en}
                    </button>
                  )
                })}
              </div>
              {selectedPartId && (() => {
                const p = activeSpec.parts.find((item) => item.id === selectedPartId)
                if (!p) return null
                return (
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] bg-[var(--surface-input)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 leading-relaxed">
                    <span className="font-bold text-[var(--text-primary)]">{isHi ? p.label_hi : p.label_en}: </span>
                    {isHi ? p.description_hi : p.description_en}
                  </p>
                )
              })()}
            </GlassCard>
          )}

          {/* Only render Experiment Controls when this topic has sliders */}
          {activeSpec.parameters.length > 0 && (
            <ControlPanel
              parameters={activeSpec.parameters}
              values={params}
              lang={lang}
              onChange={(pid, val) => setParams((prev) => ({ ...prev, [pid]: val }))}
              onReset={handleResetParams}
            />
          )}
        </div>

        {/* Right: Structured 3-Tab Teaching Guide */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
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
              if (p) onAnnounce(isHi ? p.label_hi : p.label_en)
            }}
          />
        </div>
      </div>
    </div>
  )
}
