import type { User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import {
  api,
  type CoursePathwayResponse,
  type DnaResponse,
  type Language,
  type TwinQuestion,
} from '../api/client'
import { StatusBadge } from '../components/StatusBadge'
import { UnitProgressGraph } from '../components/profile/UnitProgressGraph'
import { IconCheckCircle, IconGraduation, IconTrendUp } from '../components/ui/Icons'
import { BridgeButton, GlassCard } from '../components/ui/Primitives'
import { saveBugRecordToFirestore, saveRetestToFirestore } from '../firebase/sync'
import { t } from '../i18n/translations'
import {
  LEARNING_PROGRESS_EVENT,
  loadLearningProgress,
  setUnitCompleted,
  type LearningProgressState,
} from '../utils/learningProgress'
import {
  enqueueOfflineRetest,
  flushOfflineRetestQueue,
  getOfflineRetestQueue,
} from '../utils/offlineQueue'
import { speakText } from '../voice/speech'

interface Props {
  studentId: string
  lang: Language
  onOpenLesson: (bugId: string) => void
  onOpenLearningUnit?: (unitId?: number) => void
  onOpenAnalyze?: () => void
  onAnnounce: (msg: string) => void
  firebaseUser?: User | null
  onPreferencesSaved?: (prefs: {
    dyslexia_font: boolean
    high_contrast: boolean
    line_spacing: 'normal' | 'relaxed' | 'wide'
    line_length: 'standard' | 'narrow'
  }) => void
}

type CardFilter = 'all' | 'active' | 'pending' | 'repaired'

export function KnowledgeDnaPage({
  studentId,
  lang,
  onOpenLesson,
  onOpenLearningUnit,
  onOpenAnalyze,
  onAnnounce,
  firebaseUser,
  onPreferencesSaved,
}: Props) {
  const s = t(lang)
  const [dna, setDna] = useState<DnaResponse | null>(null)
  const [summary, setSummary] = useState<Awaited<ReturnType<typeof api.getStudentSummary>> | null>(null)
  const [pathway, setPathway] = useState<CoursePathwayResponse | null>(null)
  const [learningProgress, setLearningProgress] = useState<LearningProgressState>(() =>
    loadLearningProgress(studentId),
  )

  const [cardFilter, setCardFilter] = useState<CardFilter>('all')
  const [retestAnswers, setRetestAnswers] = useState<Record<string, string>>({})
  const [retestFeedback, setRetestFeedback] = useState<Record<string, string>>({})
  const [showAllRules, setShowAllRules] = useState(false)
  const [queuedCount, setQueuedCount] = useState(0)
  const [busy, setBusy] = useState(false)

  // Live instant practice drawer for any weak/pending rule
  const [practiceRuleId, setPracticeRuleId] = useState<string | null>(null)
  const [practiceMeta, setPracticeMeta] = useState<{ bugA: string; bugB: string; ruleName: string } | null>(null)
  const [practiceQs, setPracticeQs] = useState<TwinQuestion[]>([])
  const [practiceChoices, setPracticeChoices] = useState<Record<number, string>>({})
  const [practiceResult, setPracticeResult] = useState<Awaited<ReturnType<typeof api.submitRuleDrill>> | null>(null)

  // Classroom join
  const [classCode, setClassCode] = useState('')
  const [joinNotice, setJoinNotice] = useState('')

  // Saved accessibility, reading, audio, and gentle streak preferences
  const [prefs, setPrefs] = useState<{
    dyslexia_font: boolean
    line_spacing: 'normal' | 'relaxed' | 'wide'
    line_length: 'standard' | 'narrow'
    high_contrast: boolean
    reading_level: 'standard' | 'simple'
    voice_speed: number
    streaks_opt_in: boolean
  }>({
    dyslexia_font: false,
    line_spacing: 'normal',
    line_length: 'standard',
    high_contrast: false,
    reading_level: 'standard',
    voice_speed: 1.0,
    streaks_opt_in: false,
  })
  const [prefSavedMsg, setPrefSavedMsg] = useState('')

  useEffect(() => {
    setLearningProgress(loadLearningProgress(studentId))
    const onSync = () => setLearningProgress(loadLearningProgress(studentId))
    window.addEventListener(LEARNING_PROGRESS_EVENT, onSync)
    window.addEventListener('storage', onSync)
    return () => {
      window.removeEventListener(LEARNING_PROGRESS_EVENT, onSync)
      window.removeEventListener('storage', onSync)
    }
  }, [studentId])

  useEffect(() => {
    if (!studentId) return
    api.getStudentPreferences(studentId).then((p) => {
      setPrefs({
        dyslexia_font: p.dyslexia_font,
        line_spacing: p.line_spacing,
        line_length: p.line_length,
        high_contrast: p.high_contrast,
        reading_level: p.reading_level,
        voice_speed: p.voice_speed,
        streaks_opt_in: p.streaks_opt_in,
      })
    }).catch(() => {})
  }, [studentId])

  const refreshDna = async () => {
    try {
      const flushed = await flushOfflineRetestQueue()
      if (flushed.synced > 0) {
        onAnnounce(`Synced ${flushed.synced} offline revision answer(s).`)
      }
    } catch {
      // still offline
    }
    setQueuedCount(getOfflineRetestQueue().length)
    const [res, sum, course] = await Promise.all([
      api.getDna(studentId),
      api.getStudentSummary(studentId).catch(() => null),
      api.getCoursePathway({ student_id: studentId || undefined, lang }).catch(() => null),
    ])
    setDna(res)
    if (sum) setSummary(sum)
    if (course) setPathway(course)
  }

  useEffect(() => {
    void refreshDna()
    const onOnline = () => void refreshDna()
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId, lang])

  const handleSavePrefs = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!studentId) return
    setPrefSavedMsg('')
    try {
      await api.updateStudentPreferences(studentId, prefs)
      onPreferencesSaved?.({
        dyslexia_font: prefs.dyslexia_font,
        high_contrast: prefs.high_contrast,
        line_spacing: prefs.line_spacing,
        line_length: prefs.line_length,
      })
      const msg =
        lang === 'hi'
          ? '✓ आपकी पठन व ध्वनि प्राथमिकताएँ सहेजी गईं।'
          : '✓ Display & audio preferences saved to your account.'
      setPrefSavedMsg(msg)
      onAnnounce(msg)
    } catch (err) {
      setPrefSavedMsg((err as Error).message)
    }
  }

  const startInstantPractice = async (bugId: string) => {
    setBusy(true)
    setPracticeResult(null)
    setPracticeChoices({})
    try {
      const res = await api.generateRuleDrill({
        student_id: studentId,
        bug_a_id: bugId,
        count: 3,
        lang,
      })
      setPracticeRuleId(bugId)
      setPracticeMeta({
        bugA: res.bug_a.id,
        bugB: res.bug_b.id,
        ruleName: lang === 'hi' ? res.bug_a.name_hi : res.bug_a.name_en,
      })
      setPracticeQs(res.questions)
    } finally {
      setBusy(false)
    }
  }

  const submitInstantPractice = async () => {
    if (!practiceMeta || practiceQs.length === 0) return
    setBusy(true)
    try {
      const res = await api.submitRuleDrill({
        student_id: studentId,
        bug_a_id: practiceMeta.bugA,
        bug_b_id: practiceMeta.bugB,
        items: practiceQs.map((q, idx) => ({
          expr: q.expr,
          correct_answer: q.correct_answer,
          bug_a_answer: q.bug_a_answer,
          bug_b_answer: q.bug_b_answer,
          student_answer: practiceChoices[idx] ?? q.choices[0],
        })),
      })
      setPracticeResult(res)
      if (res.mastery_updated) {
        await refreshDna()
      }
      onAnnounce(`Scored ${res.correct_count}/${res.total} on ${practiceMeta.ruleName}`)
    } finally {
      setBusy(false)
    }
  }

  const handleRetestSubmit = async (bugRecordId: string, questionId: string) => {
    const ans = retestAnswers[bugRecordId]?.trim()
    if (!ans) return
    setBusy(true)
    try {
      const res = await api.answerRetest(bugRecordId, questionId, ans)
      if (firebaseUser) {
        const nowIso = new Date().toISOString()
        const matchingCard = dna?.cards.find((c) => c.id === bugRecordId)
        void saveRetestToFirestore(firebaseUser, `rr-${Date.now()}`, {
          bug_record_id: bugRecordId,
          question_id: questionId,
          passed: res.passed,
          answered_at: nowIso,
        }).catch(() => {})
        if (matchingCard) {
          void saveBugRecordToFirestore(firebaseUser, {
            bug_id: matchingCard.bug_id,
            status: res.passed ? 'repaired' : 'relapsed',
            hits: matchingCard.hits,
            applicable_count: matchingCard.applicable_count,
            evidence_attempt_ids: matchingCard.evidence_attempt_ids,
            retest_due: null,
            repaired_at: res.passed ? nowIso : null,
            found_at: nowIso,
          }).catch(() => {})
        }
      }
      const msg = res.passed ? s.retestPassed : `${s.retestFailed} (${res.correct_answer})`
      setRetestFeedback((prev) => ({ ...prev, [bugRecordId]: msg }))
      await refreshDna()
      onAnnounce(msg)
      speakText(msg, lang)
    } catch {
      const queued = enqueueOfflineRetest({
        bug_record_id: bugRecordId,
        question_id: questionId,
        answer: ans,
      })
      setQueuedCount(getOfflineRetestQueue().length)
      const qMsg = `Saved offline (${queued.client_event_id}). Will sync automatically when online.`
      setRetestFeedback((prev) => ({ ...prev, [bugRecordId]: qMsg }))
      onAnnounce(qMsg)
    } finally {
      setBusy(false)
    }
  }

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!classCode.trim()) return
    setJoinNotice('')
    try {
      const res = await api.joinClassByCode(studentId, classCode.trim())
      setJoinNotice(`✓ Connected to ${res.name} (${res.class_code})`)
      setClassCode('')
      await refreshDna()
    } catch (err) {
      setJoinNotice((err as Error).message)
    }
  }

  const handleToggleUnitFromGraph = (
    unitId: number,
    skillCodes: string[],
    currentlyAllDone: boolean,
  ) => {
    const next = setUnitCompleted(studentId, unitId, skillCodes, !currentlyAllDone)
    setLearningProgress(next)
    onAnnounce(
      !currentlyAllDone
        ? `Unit ${unitId} marked as completed`
        : `Unit ${unitId} marked incomplete`,
    )
  }

  if (!dna) {
    return (
      <GlassCard className="p-6 text-sm text-[var(--text-secondary)]">
        {lang === 'hi' ? 'आपकी गलती प्रोफ़ाइल लोड हो रही है…' : 'Loading your Mistake Profile & Mastery Graph…'}
      </GlassCard>
    )
  }

  const spokenSummary = lang === 'hi' ? dna.summary.spoken_summary_hi : dna.summary.spoken_summary_en
  const activeRulesList = (dna.all_rules || []).filter(
    (b) => b.status === 'active' || b.status === 'relapsed',
  )

  const unitsTotal = pathway?.units?.length ?? 0
  const unitsCompleted = (pathway?.units ?? []).filter(
    (u) =>
      u.skills.length > 0 &&
      u.skills.every((sk) => sk.status === 'mastered' || Boolean(learningProgress.completedSkills[sk.code])),
  ).length

  const filteredCards = dna.cards.filter((c) => {
    if (cardFilter === 'all') return true
    if (cardFilter === 'active') return c.status === 'active' || c.status === 'relapsed'
    if (cardFilter === 'pending') return c.status === 'repaired_pending_retest'
    return c.status === 'repaired'
  })

  return (
    <div className="space-y-6 min-w-0">
      {/* 1. Hero Readiness & KPI Overview */}
      <GlassCard variant="hero" className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#A7E86B]">
              <IconTrendUp size={14} />
              <span>{lang === 'hi' ? 'व्यक्तिगत सीखने का विश्लेषण' : 'Personal Learning & Mistake Analytics'}</span>
            </p>
            <h1 id="dna-heading" className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
              {s.dnaHeading}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl">
              {lang === 'hi'
                ? 'आपकी पूर्ण इकाइयाँ, सटीकता, बार-बार होने वाली गलतियाँ और बोर्ड अंक सुरक्षा — सब एक स्पष्ट डैशबोर्ड में।'
                : 'Track completed units from My Learning, pinpoint recurring algebra traps, and drill weak rules anytime with fresh SymPy problems.'}
            </p>
            {queuedCount > 0 && (
              <p className="text-xs font-bold text-amber-300 mt-1">
                ⏳ {queuedCount} offline revision answer(s) queued — auto-syncing when online
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenAnalyze && (
              <BridgeButton onClick={onOpenAnalyze} className="min-h-[40px] px-4 py-1.5 text-xs">
                {lang === 'hi' ? 'हल जाँचें →' : 'Analyze Solution →'}
              </BridgeButton>
            )}
            {onOpenLearningUnit && (
              <BridgeButton
                variant="secondary"
                onClick={() => onOpenLearningUnit()}
                className="min-h-[40px] px-3.5 py-1.5 text-xs"
              >
                <IconGraduation size={14} />
                <span>{lang === 'hi' ? 'मेरा अध्ययन' : 'My Learning'}</span>
              </BridgeButton>
            )}
            <BridgeButton
              variant="secondary"
              onClick={() => speakText(spokenSummary, lang)}
              className="min-h-[40px] px-3.5 py-1.5 text-xs"
            >
              🔊 {s.readAloud}
            </BridgeButton>
          </div>
        </div>

        {/* 6 Crisp Glass KPI Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {lang === 'hi' ? 'पूर्ण इकाइयाँ' : 'Units Done'}
            </p>
            <p className="text-2xl font-extrabold text-[#A7E86B] mt-1 tabular-nums">
              {unitsCompleted}/{unitsTotal || 9}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {lang === 'hi' ? 'जाँचे गए हल' : 'Checks Run'}
            </p>
            <p className="text-2xl font-extrabold text-[var(--text-primary)] mt-1 tabular-nums">
              {summary?.total_attempts ?? 0}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {lang === 'hi' ? 'सटीकता' : 'Accuracy'}
            </p>
            <p className="text-2xl font-extrabold text-sky-300 mt-1 tabular-nums">
              {summary?.accuracy_pct ?? 0}%
            </p>
          </div>

          <div className="rounded-2xl border border-rose-400/35 bg-rose-500/10 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
              ● {s.statusLabels.active}
            </p>
            <p className="text-2xl font-extrabold text-[var(--text-primary)] mt-1 tabular-nums">
              {dna.summary.active}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              ✓ {s.statusLabels.repaired}
            </p>
            <p className="text-2xl font-extrabold text-[var(--text-primary)] mt-1 tabular-nums">
              {dna.summary.repaired}
            </p>
          </div>

          <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              {s.marksAtStake}
            </p>
            <p className="text-2xl font-extrabold text-[var(--text-primary)] mt-1 tabular-nums">
              {dna.summary.total_marks_at_stake}
            </p>
          </div>
        </div>

        {/* Priority Marks-at-Stake Callout */}
        {activeRulesList.length > 0 && (
          <div
            data-testid="marks-at-stake-estimator"
            className="rounded-2xl border border-amber-400/45 bg-amber-500/12 p-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-amber-200">
                {lang === 'hi'
                  ? `बोर्ड परीक्षा प्रभाव: ${activeRulesList.length} सक्रिय गलतियाँ सुधारने से ~${dna.summary.total_marks_at_stake} अंक सुरक्षित होते हैं`
                  : `Board Marks-at-Stake: Fixing ${activeRulesList.length} active trap(s) protects ~${dna.summary.total_marks_at_stake} exam marks`}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {lang === 'hi' ? 'मुख्य फोकस:' : 'Top priority rules:'}{' '}
                {activeRulesList
                  .slice(0, 3)
                  .map((b) => (lang === 'hi' ? b.name_hi : b.name_en))
                  .join(' • ')}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <BridgeButton
                onClick={() => void startInstantPractice(activeRulesList[0].bug_id)}
                className="min-h-[38px] px-4 py-1.5 text-xs"
              >
                {lang === 'hi' ? 'तुरंत अभ्यास (3 प्रश्न)' : 'Practise Top Rule (3 Qs)'}
              </BridgeButton>
              <BridgeButton
                variant="secondary"
                onClick={() => onOpenLesson(activeRulesList[0].bug_id)}
                className="min-h-[38px] px-3.5 py-1.5 text-xs"
              >
                {lang === 'hi' ? '60s पाठ →' : '60s Concept Fix →'}
              </BridgeButton>
            </div>
          </div>
        )}
      </GlassCard>

      {/* 2. Unique Interactive My Learning Unit Completion Progress Graph */}
      <UnitProgressGraph
        pathway={pathway}
        progress={learningProgress}
        lang={lang}
        onOpenUnit={onOpenLearningUnit ? (unitId) => onOpenLearningUnit(unitId) : undefined}
        onToggleUnitComplete={handleToggleUnitFromGraph}
      />

      {/* 3. Live Instant Practice Drawer (when launched from any rule card) */}
      {practiceRuleId && practiceQs.length > 0 && practiceMeta && (
        <GlassCard className="p-5 sm:p-6 border-[#A7E86B]/55 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-[#A7E86B]">
                🎯 Instant Practice: {practiceMeta.ruleName}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Solve all 3 fresh SymPy problems correctly to mark this rule Mastered immediately.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPracticeRuleId(null)}
              className="px-3 py-1.5 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Close ✕
            </button>
          </div>

          <div className="space-y-3">
            {practiceQs.map((pq, idx) => (
              <fieldset
                key={pq.id}
                className="p-4 rounded-2xl bg-[var(--surface-input)] border border-[var(--border-glass)] space-y-2.5"
              >
                <legend className="font-bold text-sm text-[var(--text-primary)] px-1">
                  {idx + 1}. {lang === 'hi' ? pq.prompt_hi : pq.prompt_en}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {pq.choices.map((ch) => {
                    const active = practiceChoices[idx] === ch
                    return (
                      <button
                        key={ch}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setPracticeChoices((prev) => ({ ...prev, [idx]: ch }))}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border font-mono text-xs sm:text-sm font-bold transition cursor-pointer ${
                          active
                            ? 'bg-[#A7E86B] text-[#0A1F14] border-[#A7E86B]'
                            : 'bg-[var(--surface-pill)] text-[var(--text-primary)] border-[var(--border-glass)] hover:border-[#A7E86B]/60'
                        }`}
                      >
                        {ch}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          <BridgeButton disabled={busy} onClick={submitInstantPractice}>
            Check & Update Mastery
          </BridgeButton>

          {practiceResult && (
            <div className="p-4 rounded-2xl bg-[var(--surface-input)] border border-[var(--border-glass)] space-y-2 text-xs">
              <p className="font-extrabold text-sm text-[var(--text-primary)]">
                Score: {practiceResult.correct_count} / {practiceResult.total}{' '}
                {practiceResult.mastery_updated
                  ? '— ✓ Rule marked Mastered!'
                  : '— Try again with fresh numbers to master it!'}
              </p>
              {practiceResult.item_feedback.map((fb, idx) => (
                <p
                  key={idx}
                  className={fb.is_correct ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}
                >
                  Q{idx + 1}: {fb.expr} → {fb.is_correct ? '✓ Correct' : `✗ Correct is ${fb.correct_answer}`}
                </p>
              ))}
            </div>
          )}
        </GlassCard>
      )}

      {/* 4. Filterable Mistake Pattern Cards */}
      <GlassCard className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
              {lang === 'hi' ? 'आपके पहचाने गए गलती पैटर्न' : 'Detected Mistake Patterns'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {lang === 'hi'
                ? 'हर नियम के साथ ताज़ा अभ्यास और 60-सेकंड का सुधार पाठ उपलब्ध है।'
                : 'Each pattern links directly to a 3-question SymPy drill and a 60-second concept fix.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: lang === 'hi' ? 'सभी' : 'All', count: dna.cards.length },
                { id: 'active', label: lang === 'hi' ? 'सुधार बाकी' : 'Needs Fix', count: dna.summary.active },
                { id: 'pending', label: lang === 'hi' ? 'पुनः जाँच' : 'Pending', count: dna.summary.pending_retest },
                { id: 'repaired', label: lang === 'hi' ? 'पक्के' : 'Mastered', count: dna.summary.repaired },
              ] as { id: CardFilter; label: string; count: number }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCardFilter(tab.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                  cardFilter === tab.id
                    ? 'bg-[#1B4332] text-[#A7E86B] border-[#A7E86B]/70'
                    : 'border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
        </div>

        {filteredCards.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-5 text-sm text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-3">
            <span>
              {dna.cards.length === 0
                ? lang === 'hi'
                  ? 'अभी कोई गलती दर्ज नहीं हुई है! होमवर्क जाँचने के लिए हल जाँचें खोलें या नीचे किसी भी नियम का अभ्यास करें।'
                  : 'No mistake patterns recorded yet! Check a solution in Analyze Solution, or pick any rule in the 15-rule catalog below.'
                : lang === 'hi'
                  ? 'इस फ़िल्टर में कोई नियम नहीं है।'
                  : 'No mistake rules match this filter.'}
            </span>
            {onOpenAnalyze && dna.cards.length === 0 && (
              <BridgeButton onClick={onOpenAnalyze} className="min-h-[38px] px-4 py-1.5 text-xs">
                {lang === 'hi' ? 'हल जाँचें →' : 'Open Analyze Solution →'}
              </BridgeButton>
            )}
          </div>
        ) : (
          <ul className="grid md:grid-cols-2 gap-4">
            {filteredCards.map((card) => (
              <li
                key={card.id}
                className="bridge-3d-card rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-5 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={card.status} lang={lang} />
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--surface-pill)] border border-[var(--border-glass)] text-amber-300">
                      {s.marksAtStake}: {card.marks_at_stake}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
                    {lang === 'hi' ? card.name_hi : card.name_en}
                  </h3>

                  <p className="text-xs text-[var(--text-secondary)]">
                    <span className="font-bold text-[var(--text-primary)]">{s.prerequisiteLabel}: </span>
                    {lang === 'hi' ? card.prerequisite_hi : card.prerequisite_en}
                  </p>

                  <p className="text-xs text-[var(--text-secondary)]">
                    <span className="font-bold text-[var(--text-primary)]">{s.evidenceLabel}: </span>
                    {card.hits}/{card.applicable_count} matching checks
                    {card.past_papers.length > 0 && (
                      <> · {card.past_papers.map((p) => `${p.paper} (${p.marks}m)`).join(', ')}</>
                    )}
                  </p>
                </div>

                {card.due_retest && (
                  <div className="p-3.5 rounded-xl bg-purple-500/15 border border-purple-400/50 space-y-2">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-purple-200">
                      ! {s.retestDueTitle}
                    </p>
                    <p className="font-mono text-sm font-bold text-[var(--text-primary)]">
                      {lang === 'hi' ? card.due_retest.text_hi : card.due_retest.text}
                    </p>
                    <div className="flex gap-2">
                      <input
                        id={`retest-${card.id}`}
                        type="text"
                        placeholder="Your answer..."
                        value={retestAnswers[card.id] ?? ''}
                        onChange={(e) =>
                          setRetestAnswers((prev) => ({ ...prev, [card.id]: e.target.value }))
                        }
                        className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-purple-400/50 bg-[var(--surface-pill)] font-mono text-sm text-[var(--text-primary)]"
                      />
                      <BridgeButton
                        disabled={busy}
                        onClick={() => handleRetestSubmit(card.id, card.due_retest!.question_id)}
                        className="min-h-[40px] px-4 py-1.5 text-xs"
                      >
                        {s.submitRetest}
                      </BridgeButton>
                    </div>
                  </div>
                )}

                {retestFeedback[card.id] && (
                  <p role="status" aria-live="polite" className="text-xs font-bold text-[#A7E86B]">
                    {retestFeedback[card.id]}
                  </p>
                )}

                <div className="pt-1 flex flex-wrap gap-2">
                  <BridgeButton
                    disabled={busy}
                    onClick={() => void startInstantPractice(card.bug_id)}
                    className="min-h-[38px] px-3.5 py-1.5 text-xs"
                  >
                    🎯 Practise Now (3 Qs)
                  </BridgeButton>
                  <BridgeButton
                    variant="secondary"
                    onClick={() => onOpenLesson(card.bug_id)}
                    className="min-h-[38px] px-3.5 py-1.5 text-xs"
                  >
                    📖 {s.startLessonBtn}
                  </BridgeButton>
                </div>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>

      {/* 5. Recent Checked Problems + Classroom & Cloud Sync */}
      <div className="grid md:grid-cols-2 gap-4">
        <GlassCard className="p-5 space-y-3">
          <h2 className="text-base font-extrabold text-[var(--text-primary)]">
            {lang === 'hi' ? 'हाल ही में जाँचे गए प्रश्न' : 'Recent Checked Problems'}
          </h2>
          {!summary || summary.recent_attempts.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              {lang === 'hi' ? 'अभी तक कोई हल नहीं जाँचा गया।' : 'No homework checks recorded yet.'}
            </p>
          ) : (
            <ul className="space-y-2">
              {summary.recent_attempts.map((a) => (
                <li
                  key={a.id}
                  className="p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--border-glass)] flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-mono font-bold text-[var(--text-primary)] truncate">
                    {a.question_text}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold shrink-0 border ${
                      a.is_correct
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40'
                        : 'bg-rose-500/15 text-rose-300 border-rose-400/40'
                    }`}
                  >
                    {a.is_correct ? '✓ Solved' : `Step ${(a.broken_step_index ?? 0) + 1} Trap`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>

        <GlassCard className="p-5 space-y-3">
          <h2 className="text-base font-extrabold text-[var(--text-primary)]">
            {lang === 'hi' ? 'मेरी कक्षाएँ व क्लाउड सिंक' : 'My Classrooms & Cloud Sync'}
          </h2>
          {summary && summary.enrolled_classes.length > 0 ? (
            <ul className="space-y-1.5">
              {summary.enrolled_classes.map((c) => (
                <li
                  key={c.class_id}
                  className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs flex justify-between items-center"
                >
                  <span className="font-bold text-[var(--text-primary)]">
                    {c.name} ({c.grade})
                  </span>
                  <span className="font-mono font-bold text-[#A7E86B]">{c.class_code}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[var(--text-secondary)]">
              Not connected to a teacher classroom yet.
            </p>
          )}
          <form onSubmit={handleJoinClass} className="flex gap-2 pt-1">
            <input
              type="text"
              value={classCode}
              onChange={(e) => setClassCode(e.target.value.toUpperCase())}
              placeholder="Class Code (e.g. BRDG9A)"
              aria-label="Enter classroom code"
              className="flex-1 min-h-[40px] px-3 py-1 rounded-xl border border-[var(--border-glass)] font-mono text-xs uppercase bg-[var(--surface-input)] text-[var(--text-primary)]"
            />
            <BridgeButton type="submit" disabled={!classCode.trim()} className="min-h-[40px] px-4 py-1 text-xs">
              Join Class
            </BridgeButton>
          </form>
          {joinNotice && <p className="text-xs font-bold text-[#A7E86B]">{joinNotice}</p>}
          <p className="text-[11px] text-[var(--text-secondary)]">
            {firebaseUser
              ? `☁️ Cloud Sync Active (${firebaseUser.email ?? 'Signed in'})`
              : '💾 Progress saved locally and synced with server.'}
          </p>
        </GlassCard>
      </div>

      {/* 6. 15-Rule Reference Drawer with Instant Practice */}
      {dna.all_rules && dna.all_rules.length > 0 && (
        <GlassCard className="p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[var(--text-primary)]">
                {lang === 'hi' ? '15 मुख्य बीजगणित नियम संदर्भ' : 'All 15 Core Algebra Mistake Rules'}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {lang === 'hi'
                  ? 'किसी भी नियम का तुरंत 3-प्रश्न अभ्यास शुरू करें।'
                  : 'Launch an instant 3-question SymPy drill or 60s lesson on any rule.'}
              </p>
            </div>
            <BridgeButton
              variant="secondary"
              aria-expanded={showAllRules}
              onClick={() => setShowAllRules((v) => !v)}
              className="min-h-[38px] px-4 py-1.5 text-xs"
            >
              {showAllRules ? s.hideAllRules : s.showAllRules}
            </BridgeButton>
          </div>

          {showAllRules && (
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
              {dna.all_rules.map((r) => (
                <li
                  key={r.bug_id}
                  className="p-3.5 rounded-2xl bg-[var(--surface-input)] border border-[var(--border-glass)] text-xs space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-extrabold text-[#A7E86B]">#{r.number}</span>
                    <span className="font-bold px-2 py-0.5 rounded-full bg-[var(--surface-pill)] border border-[var(--border-glass)] text-[11px] text-[var(--text-secondary)]">
                      {r.status === 'not_tested'
                        ? lang === 'hi'
                          ? 'अभी जाँच नहीं'
                          : 'Not yet seen'
                        : s.statusLabels[r.status as keyof typeof s.statusLabels] ?? r.status}
                    </span>
                  </div>
                  <p className="font-bold text-[var(--text-primary)]">
                    {lang === 'hi' ? r.name_hi : r.name_en}
                  </p>
                  <div className="flex gap-3 pt-0.5">
                    <button
                      type="button"
                      onClick={() => void startInstantPractice(r.bug_id)}
                      className="text-[#A7E86B] hover:underline font-bold cursor-pointer"
                    >
                      Practise Now
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLesson(r.bug_id)}
                      className="text-sky-300 hover:underline font-semibold cursor-pointer"
                    >
                      60s Lesson →
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      )}

      {/* 7. Collapsible Display, Reading & Audio Preferences */}
      <details className="bridge-glass rounded-[24px] p-5">
        <summary className="cursor-pointer text-sm font-extrabold text-[var(--text-primary)] select-none flex items-center gap-2">
          <IconCheckCircle size={15} />
          <span>
            {lang === 'hi'
              ? 'पठन, सुलभता और ऑडियो प्राथमिकताएँ (Accessibility & Audio)'
              : 'Display, Reading & Audio Preferences (Accessibility Settings)'}
          </span>
        </summary>
        <form onSubmit={handleSavePrefs} className="pt-4 space-y-4">
          <p className="text-xs text-[var(--text-secondary)]">
            Calm personal comfort settings — no public leaderboards or streak guilt. Streaks stay OFF unless you opt in.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <label className="flex items-center gap-2 p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--border-glass)] text-[var(--text-primary)] font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.dyslexia_font}
                onChange={(e) => setPrefs((p) => ({ ...p, dyslexia_font: e.target.checked }))}
              />
              Dyslexia-Friendly Spacing
            </label>
            <label className="flex items-center gap-2 p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--border-glass)] text-[var(--text-primary)] font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.high_contrast}
                onChange={(e) => setPrefs((p) => ({ ...p, high_contrast: e.target.checked }))}
              />
              High-Contrast Theme
            </label>
            <label className="flex items-center gap-2 p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--border-glass)] text-[var(--text-primary)] font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.line_length === 'narrow'}
                onChange={(e) =>
                  setPrefs((p) => ({ ...p, line_length: e.target.checked ? 'narrow' : 'standard' }))
                }
              />
              Narrow Column (58ch)
            </label>
            <label className="flex items-center gap-2 p-3 rounded-xl bg-[var(--surface-input)] border border-[var(--border-glass)] text-[var(--text-primary)] font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.streaks_opt_in}
                onChange={(e) => setPrefs((p) => ({ ...p, streaks_opt_in: e.target.checked }))}
              />
              Optional Gentle Streak
            </label>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label htmlFor="pref-line-spacing" className="block font-bold text-[var(--text-primary)] mb-1">
                Line Spacing
              </label>
              <select
                id="pref-line-spacing"
                value={prefs.line_spacing}
                onChange={(e) =>
                  setPrefs((p) => ({ ...p, line_spacing: e.target.value as 'normal' | 'relaxed' | 'wide' }))
                }
                className="w-full min-h-[40px] px-2.5 rounded-xl border border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-primary)] font-semibold"
              >
                <option value="normal">Normal (1.5)</option>
                <option value="relaxed">Relaxed (1.85)</option>
                <option value="wide">Wide (2.2)</option>
              </select>
            </div>
            <div>
              <label htmlFor="pref-reading-level" className="block font-bold text-[var(--text-primary)] mb-1">
                Explanation Reading Level
              </label>
              <select
                id="pref-reading-level"
                value={prefs.reading_level}
                onChange={(e) =>
                  setPrefs((p) => ({ ...p, reading_level: e.target.value as 'standard' | 'simple' }))
                }
                className="w-full min-h-[40px] px-2.5 rounded-xl border border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-primary)] font-semibold"
              >
                <option value="standard">Standard Textbook</option>
                <option value="simple">Simple Short Sentences</option>
              </select>
            </div>
            <div>
              <label htmlFor="pref-voice-speed" className="block font-bold text-[var(--text-primary)] mb-1">
                Voice Playback Speed
              </label>
              <select
                id="pref-voice-speed"
                value={String(prefs.voice_speed)}
                onChange={(e) => setPrefs((p) => ({ ...p, voice_speed: Number(e.target.value) }))}
                className="w-full min-h-[40px] px-2.5 rounded-xl border border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-primary)] font-semibold"
              >
                <option value="0.75">Slow (0.75x)</option>
                <option value="1">Normal (1.0x)</option>
                <option value="1.25">Fast (1.25x)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <BridgeButton type="submit" className="min-h-[40px] px-5 py-2 text-xs">
              Save Preferences
            </BridgeButton>
            {prefSavedMsg && (
              <span role="status" className="text-xs font-extrabold text-[#A7E86B]">
                {prefSavedMsg}
              </span>
            )}
          </div>
        </form>
      </details>
    </div>
  )
}
