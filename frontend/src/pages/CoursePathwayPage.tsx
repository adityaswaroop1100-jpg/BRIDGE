import { useEffect, useState } from 'react'
import {
  api,
  type CourseBugItem,
  type CourseCheckResponse,
  type CoursePathwayResponse,
  type CoursePlacementResponse,
  type CourseSkillDetail,
  type Language,
} from '../api/client'
import {
  AudioTranscriptPlayer,
  DialogOverlay,
  MathBlock,
  StatePanel,
  Stepper,
} from '../components/ui/FeedbackAndData'
import {
  BridgeLogo,
  IconAlertTriangle,
  IconCheckCircle,
  IconGraduation,
  IconLayers,
} from '../components/ui/Icons'
import { BridgeButton, GlassCard, ProgressBar } from '../components/ui/Primitives'
import {
  LEARNING_PROGRESS_EVENT,
  loadLearningProgress,
  setUnitCompleted,
  toggleSkillCompleted,
  type LearningProgressState,
} from '../utils/learningProgress'

interface Props {
  studentId: string
  lang: Language
  onAnnounce: (msg: string) => void
  initialUnitId?: number | null
}

const UI = {
  en: {
    eyebrow: 'Class 8–10 • CBSE & ICSE Algebra',
    title: 'Complete Algebra Course',
    subtitle: '9 units, 49 guided lessons, 4 practice tests, and step-by-step mistake checking.',
    coreSkills: 'Lessons',
    masterySets: 'Practice Tests',
    bugRules: 'Mistake Patterns',
    mastered: 'Completed',
    placementBtn: 'Quick Level Check',
    placementTitle: 'Find Your Starting Level (6 Quick Questions)',
    placementDesc: 'Answer 6 short questions to see which unit fits you best or if you should warm up with Unit 0 basics.',
    placementSubmit: 'Find My Best Unit →',
    placementHide: 'Close Level Check',
    showUnit0: 'Basics Warm-Up (Unit 0)',
    hideUnit0: 'Hide Basics Warm-Up',
    unit0AutoNotice: 'Unit 0 Basics Warm-Up has been unlocked to strengthen your foundations first.',
    bugLibraryBtn: 'Common Mistake Guide',
    bugLibraryTitle: '31 Common Algebra Mistakes & How to Fix Them',
    cloHeading: 'What You Will Master (Course Outcomes)',
    unitsHeading: 'Choose a Unit',
    termBridgeHeading: 'Bilingual Term Bridge (English ↔ Hindi)',
    syllabusHeading: 'Board Alignment (CBSE / ICSE)',
    verifyTag: 'Verify syllabus',
    statusNotStarted: 'Not started',
    statusInProgress: 'In progress',
    statusMastered: 'Completed',
    openSkill: 'Start Lesson →',
    backToCourse: '← Back to All Units',
    prereqs: 'Review first:',
    microLesson: 'Quick Concept Lesson',
    workedEx: 'Worked Example',
    fadedEx: 'Try the Last Step',
    practiceTitle: 'Guided Practice (3 Problems)',
    problemLabel: 'Problem',
    hintBtn: 'Show Next Hint',
    stepsLabel: 'Write your working steps (one step per line):',
    stepsPlaceholder: 'e.g.\nx^2 + 8x + 16',
    checkBtn: 'Check My Steps',
    checking: 'Checking…',
    correctMsg: 'Verified! Your working is algebraically sound.',
    notYetMsg: 'Not yet — check the mistake explanation below and try again.',
    expectedLabel: 'Expected:',
    reviewPrereq: 'Review Prerequisite Lesson:',
    nextProblem: 'Next Problem →',
    errorTitle: 'Could not load algebra course',
    retry: 'Retry',
  },
  hi: {
    eyebrow: 'कक्षा 8–10 • CBSE व ICSE बीजगणित',
    title: 'संपूर्ण बीजगणित पाठ्यक्रम',
    subtitle: '9 इकाइयाँ, 49 चरणबद्ध पाठ, 4 अभ्यास टेस्ट और सटीक गलती जाँच।',
    coreSkills: 'पाठ',
    masterySets: 'अभ्यास टेस्ट',
    bugRules: 'गलती पैटर्न',
    mastered: 'पूर्ण',
    placementBtn: 'त्वरित स्तर जाँच',
    placementTitle: 'अपना शुरुआती स्तर जानें (6 प्रश्न)',
    placementDesc: '6 छोटे प्रश्न हल करें ताकि हम आपके लिए सही इकाई या बुनियादी अभ्यास (इकाई 0) चुन सकें।',
    placementSubmit: 'मेरी सही इकाई चुनें →',
    placementHide: 'स्तर जाँच बंद करें',
    showUnit0: 'बुनियादी अभ्यास (इकाई 0)',
    hideUnit0: 'इकाई 0 छिपाएँ',
    unit0AutoNotice: 'आपकी नींव मजबूत करने के लिए इकाई 0 (बुनियादी अभ्यास) खोली गई है।',
    bugLibraryBtn: 'सामान्य गलतियाँ गाइड',
    bugLibraryTitle: '31 सामान्य बीजगणित गलतियाँ और उन्हें सुधारने के तरीके',
    cloHeading: 'पाठ्यक्रम के मुख्य लक्ष्य',
    unitsHeading: 'इकाई चुनें',
    termBridgeHeading: 'द्विभाषी शब्द सेतु (English ↔ हिन्दी)',
    syllabusHeading: 'बोर्ड संरेखण (CBSE / ICSE)',
    verifyTag: 'पाठ्यक्रम जाँचें',
    statusNotStarted: 'शुरू नहीं',
    statusInProgress: 'जारी है',
    statusMastered: 'पूर्ण',
    openSkill: 'पाठ शुरू करें →',
    backToCourse: '← सभी इकाइयों पर लौटें',
    prereqs: 'पहले दोहराएँ:',
    microLesson: 'संक्षिप्त अवधारणा पाठ',
    workedEx: 'हल किया गया उदाहरण',
    fadedEx: 'अंतिम चरण स्वयं लिखें',
    practiceTitle: 'मार्गदर्शित अभ्यास (3 प्रश्न)',
    problemLabel: 'प्रश्न',
    hintBtn: 'अगला संकेत दिखाएँ',
    stepsLabel: 'अपने चरण लिखें (प्रति पंक्ति एक चरण):',
    stepsPlaceholder: 'जैसे:\nx^2 + 8x + 16',
    checkBtn: 'मेरे चरण जाँचें',
    checking: 'जाँच हो रही है…',
    correctMsg: 'सत्यापित! आपका हल बीजगणित के अनुसार सही है।',
    notYetMsg: 'अभी नहीं — नीचे दी गई त्रुटि सुधारें और फिर प्रयास करें।',
    expectedLabel: 'अपेक्षित उत्तर:',
    reviewPrereq: 'पूर्व-आवश्यक कौशल का अभ्यास करें:',
    nextProblem: 'अगला प्रश्न →',
    errorTitle: 'पाठ्यक्रम लोड नहीं हो सका',
    retry: 'पुनः प्रयास करें',
  },
}

export function CoursePathwayPage({ studentId, lang, onAnnounce, initialUnitId }: Props) {
  const copy = UI[lang]
  const [pathway, setPathway] = useState<CoursePathwayResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showFoundations, setShowFoundations] = useState(false)
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(initialUnitId ?? null)
  const [progress, setProgress] = useState<LearningProgressState>(() =>
    loadLearningProgress(studentId),
  )

  useEffect(() => {
    if (initialUnitId != null) {
      setSelectedUnitId(initialUnitId)
    }
  }, [initialUnitId])

  useEffect(() => {
    setProgress(loadLearningProgress(studentId))
    const onSync = () => setProgress(loadLearningProgress(studentId))
    window.addEventListener(LEARNING_PROGRESS_EVENT, onSync)
    window.addEventListener('storage', onSync)
    return () => {
      window.removeEventListener(LEARNING_PROGRESS_EVENT, onSync)
      window.removeEventListener('storage', onSync)
    }
  }, [studentId])

  // Placement diagnostic state
  const [showPlacement, setShowPlacement] = useState(false)
  const [placementAnswers, setPlacementAnswers] = useState<Record<string, string>>({})
  const [placementResult, setPlacementResult] = useState<CoursePlacementResponse | null>(null)
  const [placementLoading, setPlacementLoading] = useState(false)

  // 31-bug library modal
  const [showBugsModal, setShowBugsModal] = useState(false)
  const [bugsList, setBugsList] = useState<CourseBugItem[]>([])

  // Active skill player state
  const [activeSkill, setActiveSkill] = useState<CourseSkillDetail | null>(null)
  const [skillStage, setSkillStage] = useState(0)
  const [fadedInput, setFadedInput] = useState('')
  const [fadedOk, setFadedOk] = useState<boolean | null>(null)
  const [problemIdx, setProblemIdx] = useState(0)
  const [hintCount, setHintCount] = useState(0)
  const [stepsText, setStepsText] = useState('')
  const [checking, setChecking] = useState(false)
  const [checkResult, setCheckResult] = useState<CourseCheckResponse | null>(null)

  const loadPathway = async (forceFoundations = showFoundations) => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.getCoursePathway({
        student_id: studentId || undefined,
        lang,
        show_foundations: forceFoundations,
      })
      setPathway(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load course')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadPathway(showFoundations)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId, lang, showFoundations])

  const openSkill = async (code: string) => {
    try {
      const detail = await api.getCourseSkill(code, lang)
      setActiveSkill(detail)
      setSkillStage(0)
      setFadedInput('')
      setFadedOk(null)
      setProblemIdx(0)
      setHintCount(0)
      setStepsText('')
      setCheckResult(null)
      onAnnounce(`${detail.code}: ${detail.title}`)
    } catch (e) {
      onAnnounce(e instanceof Error ? e.message : 'Could not open skill')
    }
  }

  const handleOpenBugLibrary = async () => {
    setShowBugsModal(true)
    if (bugsList.length === 0) {
      try {
        const res = await api.getCourseBugs()
        setBugsList(res.bugs)
      } catch {
        // ignore
      }
    }
  }

  const handlePlacementSubmit = async () => {
    setPlacementLoading(true)
    try {
      const res = await api.runCoursePlacement({
        student_id: studentId || undefined,
        answers: placementAnswers,
      })
      setPlacementResult(res)
      if (res.unlock_unit_0) {
        setShowFoundations(true)
      }
      onAnnounce(`Placement complete: ${res.score}/${res.total}`)
    } finally {
      setPlacementLoading(false)
    }
  }

  const handleCheckProblem = async () => {
    if (!activeSkill || !stepsText.trim()) return
    setChecking(true)
    try {
      const res = await api.checkCourseSkill(activeSkill.code, {
        student_id: studentId || undefined,
        problem_idx: problemIdx,
        steps_text: stepsText,
      })
      setCheckResult(res)
      if (res.unlock_unit_0) {
        setShowFoundations(true)
      }
      onAnnounce(res.is_correct ? copy.correctMsg : copy.notYetMsg)
      void loadPathway(showFoundations || res.unlock_unit_0)
    } finally {
      setChecking(false)
    }
  }

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    window.speechSynthesis.speak(utter)
  }

  if (loading && !pathway) {
    return (
      <GlassCard className="p-6 sm:p-8 space-y-3" aria-busy="true">
        <div className="h-5 w-48 rounded-lg bg-[var(--surface-pill)] animate-pulse" />
        <div className="h-4 w-full rounded-lg bg-[var(--surface-pill)] animate-pulse" />
        <div className="h-4 w-2/3 rounded-lg bg-[var(--surface-pill)] animate-pulse" />
      </GlassCard>
    )
  }

  if (error || !pathway) {
    return (
      <StatePanel
        kind="error"
        title={copy.errorTitle}
        message={error || 'Unknown error'}
        actionLabel={copy.retry}
        onAction={() => void loadPathway()}
      />
    )
  }

  // ---------------- ACTIVE SKILL LESSON & PRACTICE VIEW ----------------
  if (activeSkill) {
    const prob = activeSkill.problems[problemIdx]
    const lessonBody = lang === 'hi' ? activeSkill.lesson_hi : activeSkill.lesson_en
    const stageSteps = [
      lang === 'hi' ? 'सूक्ष्म-पाठ' : 'Micro-Lesson',
      lang === 'hi' ? 'उदाहरण' : 'Examples',
      lang === 'hi' ? 'अभ्यास (3)' : 'Practice (3)',
    ]

    return (
      <div className="space-y-5 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BridgeButton variant="secondary" onClick={() => setActiveSkill(null)}>
            {copy.backToCourse}
          </BridgeButton>
          <div className="flex flex-wrap items-center gap-2">
            {activeSkill.verify_syllabus && (
              <span className="px-3 py-1 rounded-full text-xs font-bold border border-amber-400/50 bg-amber-500/15 text-[var(--accent-amber)]">
                {copy.verifyTag}
              </span>
            )}
            <span className="px-3 py-1 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-secondary)]">
              {activeSkill.code} • Unit {activeSkill.unit_id}
            </span>
            {(() => {
              const unitObj = pathway.units.find((u) => u.id === activeSkill.unit_id)
              const unitCodes = unitObj ? unitObj.skills.map((s) => s.code) : []
              const isDone = Boolean(progress.completedSkills[activeSkill.code])
              return (
                <button
                  type="button"
                  onClick={() => {
                    const next = toggleSkillCompleted(
                      studentId,
                      activeSkill.code,
                      activeSkill.unit_id,
                      unitCodes,
                    )
                    setProgress(next)
                    onAnnounce(
                      next.completedSkills[activeSkill.code]
                        ? `${activeSkill.code} marked completed`
                        : `${activeSkill.code} unmarked`,
                    )
                  }}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                    isDone
                      ? 'bg-[#A7E86B] text-[#0A1F14] border-[#A7E86B] shadow-sm'
                      : 'border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-primary)] hover:border-[#A7E86B]/70'
                  }`}
                >
                  <IconCheckCircle size={14} />
                  <span>
                    {isDone
                      ? lang === 'hi'
                        ? 'पूर्ण चिह्नित ✓'
                        : 'Completed ✓'
                      : lang === 'hi'
                        ? 'पूर्ण चिह्नित करें'
                        : 'Mark as Completed'}
                  </span>
                </button>
              )
            })()}
          </div>
        </div>

        <GlassCard className="p-5 sm:p-8 space-y-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] break-words">
              {activeSkill.code}: {activeSkill.title}
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[var(--text-secondary)]">{activeSkill.can_do}</p>
            {activeSkill.prerequisites.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-[var(--text-muted)]">{copy.prereqs}</span>
                {activeSkill.prerequisites.map((pre) => (
                  <button
                    key={pre}
                    type="button"
                    onClick={() => void openSkill(pre)}
                    className="px-2.5 py-1 rounded-full font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] hover:border-[var(--accent-amber)]"
                  >
                    {pre}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Stepper steps={stageSteps} current={skillStage} />

          {/* Stage 0: Term Bridge + 60-120s Micro-Lesson */}
          <div className="space-y-4 pt-2">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <BridgeLogo size={18} />
              <span>{copy.microLesson}</span>
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-primary)] bg-[var(--surface-input)] border border-[var(--border-subtle)] rounded-2xl p-4">
              {lessonBody}
            </p>
            <AudioTranscriptPlayer
              transcript={lessonBody}
              playLabel={lang === 'hi' ? 'सुनें' : 'Read Aloud'}
              stopLabel={lang === 'hi' ? 'रोकें' : 'Stop Audio'}
              speedLabel="1.0x"
            />

            {activeSkill.term_bridge.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeSkill.term_bridge.map((tb) => (
                  <div
                    key={tb.en}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-pill)] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-[var(--text-primary)]">{tb.en} ↔ {tb.hi}</span>
                      <code className="text-[var(--accent-amber)] font-bold">{tb.symbol}</code>
                    </div>
                    <p className="text-[var(--text-muted)]">{lang === 'hi' ? tb.note_hi : tb.note_en}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end">
              <BridgeButton onClick={() => setSkillStage(1)}>
                {copy.workedEx} →
              </BridgeButton>
            </div>
          </div>

          {/* Stage 1: Worked + Faded Examples */}
          {skillStage >= 1 && (
            <div className="border-t border-[var(--border-subtle)] pt-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-4 space-y-2.5">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-[var(--accent-amber)]">
                    {copy.workedEx}
                  </h3>
                  <MathBlock expr={activeSkill.worked_example.prompt} spoken={activeSkill.worked_example.prompt} />
                  <ul className="space-y-1.5 text-sm font-mono text-[var(--text-primary)]">
                    {activeSkill.worked_example.steps.map((st, idx) => (
                      <li key={idx} className="px-2.5 py-1 rounded-lg bg-[var(--surface-pill)]">
                        {st}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-[var(--text-muted)]">
                    {lang === 'hi' ? activeSkill.worked_example.note_hi : activeSkill.worked_example.note_en}
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-4 space-y-2.5">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-indigo-300">
                    {copy.fadedEx}
                  </h3>
                  <MathBlock expr={activeSkill.faded_example.prompt} spoken={activeSkill.faded_example.prompt} />
                  <ul className="space-y-1 text-xs font-mono text-[var(--text-secondary)]">
                    {activeSkill.faded_example.given_steps.map((st, idx) => (
                      <li key={idx}>{st}</li>
                    ))}
                  </ul>
                  <label className="block text-xs font-bold text-[var(--text-primary)]">
                    {lang === 'hi' ? activeSkill.faded_example.blank_prompt_hi : activeSkill.faded_example.blank_prompt_en}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={fadedInput}
                      onChange={(e) => setFadedInput(e.target.value)}
                      autoComplete="off"
                      className="flex-1 min-w-0 min-h-[44px] px-3 rounded-xl bg-[var(--surface-pill)] border border-[var(--border-glass)] text-sm text-[var(--text-primary)]"
                      placeholder={lang === 'hi' ? 'अंतिम चरण लिखें' : 'Type final step'}
                    />
                    <BridgeButton
                      variant="secondary"
                      onClick={() =>
                        setFadedOk(
                          fadedInput.replace(/\s+/g, '').toLowerCase() ===
                            activeSkill.faded_example.answer.replace(/\s+/g, '').toLowerCase(),
                        )
                      }
                    >
                      {lang === 'hi' ? 'जाँचें' : 'Check'}
                    </BridgeButton>
                  </div>
                  {fadedOk !== null && (
                    <p
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                        fadedOk
                          ? 'bg-[var(--status-repaired-bg)] text-[var(--status-repaired-text)] border-[var(--status-repaired-border)]'
                          : 'bg-[var(--status-retest-bg)] text-[var(--status-retest-text)] border-[var(--status-retest-border)]'
                      }`}
                    >
                      {fadedOk
                        ? (lang === 'hi' ? 'सही!' : 'Spot on!')
                        : `${copy.expectedLabel} ${activeSkill.faded_example.answer}`}
                    </p>
                  )}
                </div>
              </div>

              {skillStage < 2 && (
                <div className="flex justify-end">
                  <BridgeButton onClick={() => setSkillStage(2)}>
                    {copy.practiceTitle} →
                  </BridgeButton>
                </div>
              )}
            </div>
          )}

          {/* Stage 2: 3 SymPy-Verified Problems */}
          {skillStage >= 2 && prob && (
            <div className="border-t border-[var(--border-subtle)] pt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-[var(--text-primary)]">{copy.practiceTitle}</h3>
                <div className="flex gap-1.5" role="tablist" aria-label="Problem selector">
                  {activeSkill.problems.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={problemIdx === idx}
                      onClick={() => {
                        setProblemIdx(idx)
                        setHintCount(0)
                        setStepsText('')
                        setCheckResult(null)
                      }}
                      className={`min-h-[40px] px-3.5 rounded-full text-xs font-extrabold border ${
                        problemIdx === idx
                          ? 'bg-gradient-to-r from-[#5B67EA] to-[#4A53C7] text-white border-transparent'
                          : 'bg-[var(--surface-pill)] text-[var(--text-secondary)] border-[var(--border-glass)]'
                      }`}
                    >
                      {copy.problemLabel} {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <p className="text-base font-bold text-[var(--text-primary)]">{prob.prompt}</p>
                  <BridgeButton
                    variant="secondary"
                    onClick={() => speakText(lang === 'hi' ? prob.spoken_hi : prob.spoken_en)}
                  >
                    {lang === 'hi' ? 'प्रश्न सुनें' : 'Speak Problem'}
                  </BridgeButton>
                </div>
                <MathBlock expr={prob.expr} spoken={lang === 'hi' ? prob.spoken_hi : prob.spoken_en} />

                <div className="flex flex-wrap items-center gap-2">
                  <BridgeButton
                    variant="secondary"
                    disabled={hintCount >= prob.hints.length}
                    onClick={() => setHintCount((c) => Math.min(prob.hints.length, c + 1))}
                  >
                    {copy.hintBtn} ({hintCount}/{prob.hints.length})
                  </BridgeButton>
                </div>
                {hintCount > 0 && (
                  <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] bg-[var(--surface-pill)] rounded-xl p-3">
                    {prob.hints.slice(0, hintCount).map((h, i) => (
                      <li key={i}>
                        <strong className="text-[var(--accent-amber)]">Hint {i + 1}:</strong> {h}
                      </li>
                    ))}
                  </ul>
                )}

                <div>
                  <label htmlFor="course-steps-input" className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                    {copy.stepsLabel}
                  </label>
                  <textarea
                    id="course-steps-input"
                    rows={3}
                    autoComplete="off"
                    value={stepsText}
                    onChange={(e) => setStepsText(e.target.value)}
                    placeholder={copy.stepsPlaceholder}
                    className="w-full rounded-xl bg-[var(--surface-pill)] border border-[var(--border-glass)] p-3 text-sm font-mono text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC83D]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <BridgeButton onClick={handleCheckProblem} disabled={checking || !stepsText.trim()}>
                    {checking ? copy.checking : `${copy.checkBtn} →`}
                  </BridgeButton>
                  {problemIdx < activeSkill.problems.length - 1 && (
                    <BridgeButton
                      variant="secondary"
                      onClick={() => {
                        setProblemIdx((i) => i + 1)
                        setHintCount(0)
                        setStepsText('')
                        setCheckResult(null)
                      }}
                    >
                      {copy.nextProblem}
                    </BridgeButton>
                  )}
                </div>

                {checkResult && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`rounded-2xl border p-4 space-y-3 ${
                      checkResult.is_correct
                        ? 'border-emerald-400/50 bg-emerald-500/15'
                        : 'border-amber-400/60 bg-amber-500/15'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-extrabold text-sm text-[var(--text-primary)]">
                      {checkResult.is_correct ? (
                        <IconCheckCircle size={18} className="text-emerald-400 shrink-0" />
                      ) : (
                        <IconAlertTriangle size={18} className="text-amber-400 shrink-0" />
                      )}
                      <span>{checkResult.is_correct ? copy.correctMsg : copy.notYetMsg}</span>
                    </div>

                    {!checkResult.is_correct && (
                      <p className="text-xs font-mono text-[var(--text-secondary)]">
                        {copy.expectedLabel} <strong>{checkResult.expected_answer}</strong>
                      </p>
                    )}

                    {checkResult.matched_bugs.length > 0 && (
                      <div className="space-y-2">
                        {checkResult.matched_bugs.map((mb) => (
                          <div key={mb.code} className="rounded-xl bg-[var(--surface-glass-strong)] border border-[var(--border-glass)] p-3 text-xs space-y-1">
                            <div className="font-extrabold text-[var(--accent-amber)]">
                              {mb.code}: {lang === 'hi' ? mb.name_hi : mb.name_en}
                            </div>
                            <p className="text-[var(--text-primary)]">
                              {lang === 'hi' ? mb.lesson_hi : mb.lesson_en}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {!checkResult.is_correct && checkResult.prerequisite_route && (
                      <BridgeButton
                        variant="secondary"
                        onClick={() => void openSkill(checkResult.prerequisite_route!)}
                      >
                        {copy.reviewPrereq} {checkResult.prerequisite_route}
                      </BridgeButton>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </GlassCard>
      </div>
    )
  }

  // ---------------- MAIN COURSE PATHWAY OVERVIEW ----------------
  const activeUnit =
    pathway.units.find((u) => u.id === selectedUnitId) || pathway.units[0] || null

  const isSkillDone = (code: string, status: string) =>
    status === 'mastered' || Boolean(progress.completedSkills[code])

  const totalSkillsInPathway = pathway.units.reduce((acc, u) => acc + u.skills.length, 0)
  const totalCompletedSkills = pathway.units.reduce(
    (acc, u) => acc + u.skills.filter((sk) => isSkillDone(sk.code, sk.status)).length,
    0,
  )
  const completedUnitsCount = pathway.units.filter(
    (u) => u.skills.length > 0 && u.skills.every((sk) => isSkillDone(sk.code, sk.status)),
  ).length
  const overallProgressPct = Math.round(
    (totalCompletedSkills / Math.max(1, totalSkillsInPathway)) * 100,
  )

  const handleToggleSkill = (skillCode: string, unitId: number, unitSkillCodes: string[]) => {
    const next = toggleSkillCompleted(studentId, skillCode, unitId, unitSkillCodes)
    setProgress(next)
    const nowDone = Boolean(next.completedSkills[skillCode])
    onAnnounce(
      nowDone
        ? lang === 'hi'
          ? `${skillCode} पूर्ण के रूप में चिह्नित`
          : `${skillCode} marked as completed`
        : lang === 'hi'
          ? `${skillCode} अपूर्ण किया गया`
          : `${skillCode} marked incomplete`,
    )
  }

  const handleToggleUnit = (unitId: number, unitSkillCodes: string[], currentlyAllDone: boolean) => {
    const next = setUnitCompleted(studentId, unitId, unitSkillCodes, !currentlyAllDone)
    setProgress(next)
    onAnnounce(
      !currentlyAllDone
        ? lang === 'hi'
          ? `इकाई ${unitId} पूर्ण के रूप में चिह्नित`
          : `Unit ${unitId} marked as completed`
        : lang === 'hi'
          ? `इकाई ${unitId} अपूर्ण की गई`
          : `Unit ${unitId} unmarked`,
    )
  }

  return (
    <div className="space-y-5 min-w-0">
      {/* 1. Compact Course Header & Inline Progress */}
      <GlassCard variant="hero" className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-amber-text)]">
              <IconGraduation size={14} />
              <span>{copy.eyebrow}</span>
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">
              {copy.title}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">{copy.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <BridgeButton onClick={() => setShowPlacement((v) => !v)} className="min-h-[40px] px-4 py-1.5 text-xs">
              {showPlacement ? copy.placementHide : copy.placementBtn}
            </BridgeButton>
            <BridgeButton
              variant="secondary"
              onClick={() => setShowFoundations((v) => !v)}
              className="min-h-[40px] px-3.5 py-1.5 text-xs"
            >
              {showFoundations || pathway.unit_0_unlocked ? copy.hideUnit0 : copy.showUnit0}
            </BridgeButton>
            <BridgeButton
              variant="secondary"
              onClick={() => void handleOpenBugLibrary()}
              className="min-h-[40px] px-3.5 py-1.5 text-xs"
            >
              {copy.bugLibraryBtn}
            </BridgeButton>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {[
              { label: copy.coreSkills, val: totalSkillsInPathway || pathway.core_skills_count },
              { label: copy.masterySets, val: pathway.mastery_sets_count },
              { label: lang === 'hi' ? 'पूर्ण इकाइयाँ' : 'Units Completed', val: `${completedUnitsCount}/${pathway.units.length}` },
              { label: copy.mastered, val: totalCompletedSkills },
            ].map((m) => (
              <span
                key={m.label}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-secondary)] font-semibold"
              >
                <strong className="text-[var(--text-primary)] tabular-nums font-extrabold">{m.val}</strong>
                <span>{m.label}</span>
              </span>
            ))}
          </div>

          <div className="w-full md:w-64 shrink-0">
            <ProgressBar
              value={overallProgressPct}
              label={lang === 'hi' ? 'पाठ्यक्रम प्रगति' : 'Course Progress'}
            />
          </div>
        </div>

        {pathway.unit_0_unlocked && (
          <div className="rounded-xl border border-[var(--border-accent)] bg-[var(--surface-accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-violet-text)]">
            {copy.unit0AutoNotice}
          </div>
        )}
      </GlassCard>

      {/* Interactive Placement Diagnostic */}
      {showPlacement && (
        <GlassCard className="p-5 sm:p-6 space-y-4">
          <h2 className="text-xl font-extrabold text-[var(--text-primary)]">{copy.placementTitle}</h2>
          <p className="text-sm text-[var(--text-secondary)]">{copy.placementDesc}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pathway.placement_items.map((item) => (
              <div key={item.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-input)] p-3 space-y-2">
                <label htmlFor={`pl-${item.id}`} className="block text-xs font-bold text-[var(--text-primary)]">
                  {item.skill}: {lang === 'hi' ? item.prompt_hi : item.prompt_en}
                </label>
                <input
                  id={`pl-${item.id}`}
                  type="text"
                  autoComplete="off"
                  value={placementAnswers[item.id] || ''}
                  onChange={(e) => setPlacementAnswers((prev) => ({ ...prev, [item.id]: e.target.value }))}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--surface-pill)] border border-[var(--border-glass)] text-sm font-mono text-[var(--text-primary)]"
                  placeholder={lang === 'hi' ? 'उत्तर लिखें' : 'Enter answer'}
                />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <BridgeButton onClick={handlePlacementSubmit} disabled={placementLoading}>
              {copy.placementSubmit}
            </BridgeButton>
            {placementResult && (
              <div role="status" aria-live="polite" className="text-sm font-bold text-[var(--text-primary)]">
                Score: {placementResult.score}/{placementResult.total} •{' '}
                <button
                  type="button"
                  onClick={() => void openSkill(placementResult.recommended_skill)}
                  className="underline text-[var(--accent-amber-text)] cursor-pointer"
                >
                  Start {placementResult.recommended_skill} →
                </button>
              </div>
            )}
          </div>
        </GlassCard>
      )}

      {/* 2. Focused Unit-by-Unit Selector + Active Unit Skills */}
      <GlassCard className="p-5 sm:p-6 space-y-5">
        <div className="space-y-2">
          <h2 className="text-lg font-extrabold text-[var(--text-primary)]">{copy.unitsHeading}</h2>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label={copy.unitsHeading}>
            {pathway.units.map((unit) => {
              const isSelected = activeUnit?.id === unit.id
              const unitDoneCount = unit.skills.filter((sk) => isSkillDone(sk.code, sk.status)).length
              const unitAllDone = unit.skills.length > 0 && unitDoneCount === unit.skills.length
              return (
                <button
                  key={unit.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedUnitId(unit.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-[#1B4332] text-[#A7E86B] border-[#A7E86B]/70 font-extrabold shadow-sm'
                      : unitAllDone
                        ? 'border-[#A7E86B]/45 bg-[#1B4332]/40 text-[#C8F59C] hover:border-[#A7E86B]'
                        : 'border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-secondary)] hover:border-[var(--border-accent)]'
                  }`}
                >
                  {unitAllDone && <span aria-hidden="true">✓</span>}
                  <span>{unit.title}</span>
                  {unitDoneCount > 0 && !unitAllDone && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#A7E86B]/20 text-[#A7E86B] tabular-nums">
                      {unitDoneCount}/{unit.skills.length}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {activeUnit && (() => {
          const unitSkillCodes = activeUnit.skills.map((s) => s.code)
          const unitDoneCount = activeUnit.skills.filter((sk) => isSkillDone(sk.code, sk.status)).length
          const unitAllDone = activeUnit.skills.length > 0 && unitDoneCount === activeUnit.skills.length
          return (
          <div className="space-y-4 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h3 className="text-xl font-extrabold text-[var(--text-primary)]">{activeUnit.title}</h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)]">{activeUnit.summary}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-secondary)] tabular-nums">
                  {unitDoneCount}/{activeUnit.skills.length} {lang === 'hi' ? 'पूर्ण' : 'completed'}
                </span>
                <button
                  type="button"
                  onClick={() => handleToggleUnit(activeUnit.id, unitSkillCodes, unitAllDone)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                    unitAllDone
                      ? 'bg-[#A7E86B] text-[#0A1F14] border-[#A7E86B] shadow-sm'
                      : 'border-[#A7E86B]/50 bg-[#1B4332]/60 text-[#A7E86B] hover:bg-[#1B4332]'
                  }`}
                >
                  <IconCheckCircle size={14} />
                  <span>
                    {unitAllDone
                      ? lang === 'hi'
                        ? 'इकाई पूर्ण ✓'
                        : 'Unit Completed ✓'
                      : lang === 'hi'
                        ? 'पूरी इकाई पूर्ण चिह्नित करें'
                        : 'Mark Unit Completed'}
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {activeUnit.skills.map((sk) => {
                const done = isSkillDone(sk.code, sk.status)
                const statusLabel = done
                  ? copy.statusMastered
                  : sk.status === 'in_progress'
                    ? copy.statusInProgress
                    : copy.statusNotStarted
                const statusTone = done
                  ? 'border-[#A7E86B]/55 bg-[#1B4332]/70 text-[#A7E86B]'
                  : sk.status === 'in_progress'
                    ? 'border-[var(--status-retest-border)] bg-[var(--status-retest-bg)] text-[var(--status-retest-text)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-pill)] text-[var(--text-secondary)]'

                return (
                  <div
                    key={sk.code}
                    className={`bridge-3d-card rounded-2xl border p-4 flex flex-col justify-between gap-3 transition ${
                      done
                        ? 'border-[#A7E86B]/45 bg-[#122E1E]/60'
                        : 'border-[var(--border-glass)] bg-[var(--surface-input)]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[var(--accent-amber-text)]">{sk.code}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusTone}`}>
                          {done ? '✓ ' : ''}{statusLabel}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold text-[var(--text-primary)]">{sk.title}</h4>
                      <p className="text-xs text-[var(--text-secondary)]">{sk.can_do}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <BridgeButton variant="secondary" className="flex-1" onClick={() => void openSkill(sk.code)}>
                        {copy.openSkill}
                      </BridgeButton>
                      <button
                        type="button"
                        aria-pressed={done}
                        onClick={() => handleToggleSkill(sk.code, activeUnit.id, unitSkillCodes)}
                        title={
                          done
                            ? lang === 'hi'
                              ? 'अपूर्ण चिह्नित करें'
                              : 'Unmark completed'
                            : lang === 'hi'
                              ? 'पूर्ण चिह्नित करें'
                              : 'Mark as completed'
                        }
                        className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
                          done
                            ? 'bg-[#A7E86B] text-[#0A1F14] border-[#A7E86B] hover:bg-[#95dc58]'
                            : 'border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] hover:border-[#A7E86B]/70 hover:text-[#A7E86B]'
                        }`}
                      >
                        <IconCheckCircle size={14} />
                        <span>
                          {done
                            ? lang === 'hi'
                              ? 'पूर्ण'
                              : 'Done'
                            : lang === 'hi'
                              ? 'पूर्ण करें'
                              : 'Mark Done'}
                        </span>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          )
        })()}
      </GlassCard>

      {/* 3. Collapsible Course Reference (Outcomes, Term Bridge & Syllabus) */}
      <details className="bridge-glass rounded-[24px] p-5">
        <summary className="cursor-pointer text-sm font-extrabold text-[var(--text-primary)] select-none">
          {lang === 'hi'
            ? 'पाठ्यक्रम संदर्भ: लक्ष्य, शब्द सेतु और बोर्ड संरेखण'
            : 'Course Reference: Learning Outcomes, Bilingual Glossary & Board Alignment'}
        </summary>
        <div className="pt-5 space-y-5">
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <IconLayers size={16} />
              <span>{copy.cloHeading}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {pathway.outcomes.map((clo) => (
                <div key={clo.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-input)] p-3 space-y-1">
                  <div className="text-xs font-extrabold text-[var(--accent-amber-text)]">{clo.id}</div>
                  <div className="text-sm font-bold text-[var(--text-primary)]">{clo.title}</div>
                  <p className="text-xs text-[var(--text-muted)]">{clo.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <h2 className="text-base font-extrabold text-[var(--text-primary)]">{copy.termBridgeHeading}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {Object.entries(pathway.term_bridge).map(([key, term]) => (
                  <div key={key} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-input)] p-3 text-xs space-y-1">
                    <div className="font-extrabold text-[var(--text-primary)]">{term.en} ↔ {term.hi}</div>
                    <div className="font-mono text-[var(--accent-amber-text)]">{term.symbol}</div>
                    <p className="text-[var(--text-muted)]">{lang === 'hi' ? term.note_hi : term.note_en}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-base font-extrabold text-[var(--text-primary)]">{copy.syllabusHeading}</h2>
              <div className="space-y-2">
                {pathway.syllabus_mapping.map((row) => (
                  <div
                    key={row.unit_id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-input)] p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-extrabold text-[var(--accent-amber-text)]">Unit {row.unit_id}</span>{' '}
                      <span className="font-bold text-[var(--text-primary)]">({row.board} • Class {row.classes})</span>
                      <div className="text-[var(--text-secondary)]">{row.topic}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </details>

      {/* 31-Bug Library Dialog */}
      <DialogOverlay
        open={showBugsModal}
        title={copy.bugLibraryTitle}
        onClose={() => setShowBugsModal(false)}
      >
        <div className="space-y-2.5 max-h-[65vh] overflow-y-auto pr-1">
          {bugsList.map((b) => (
            <div key={b.code} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-input)] p-3 text-xs space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-extrabold text-[var(--accent-amber)]">{b.code}</span>
                <span className="text-[11px] text-[var(--text-muted)]">Prereq: {b.prerequisite_skill}</span>
              </div>
              <div className="font-bold text-[var(--text-primary)]">
                {lang === 'hi' ? b.name_hi : b.name_en}
              </div>
              <p className="text-[var(--text-secondary)]">{lang === 'hi' ? b.lesson_hi : b.lesson_en}</p>
            </div>
          ))}
        </div>
      </DialogOverlay>
    </div>
  )
}
