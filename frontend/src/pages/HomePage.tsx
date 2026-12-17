import type { User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { api, type Language, type Mode, type Student, type Topic } from '../api/client'
import { t } from '../i18n/translations'

interface Props {
  studentId: string
  students: Student[]
  selectedStudentId: string
  onSelectStudent: (id: string) => void
  lang: Language
  onChangeLang: (l: Language) => void
  mode: Mode
  onChangeMode: (m: Mode) => void
  topic: Topic
  onChangeTopic: (t: Topic) => void
  onStartDiagnostic: () => void
  onOpenStudy: () => void
  onOpenSyllabus: () => void
  onRunSeededDiagnosis: () => void
  onOpenVoice: () => void
  onAnnounce: (msg: string) => void
  firebaseUser: User | null
  onSignInGoogle: () => void
  autoOpenSession?: boolean
}

export function HomePage({
  studentId,
  lang,
  topic,
  onChangeTopic,
  onStartDiagnostic,
  onOpenStudy,
  onOpenSyllabus,
  onRunSeededDiagnosis,
  onOpenVoice,
  onAnnounce,
  firebaseUser,
  onSignInGoogle,
  autoOpenSession,
}: Props) {
  const s = t(lang)
  const [quickExpr, setQuickExpr] = useState('(x + 3)^2\nx^2 + 9')
  const [quickResult, setQuickResult] = useState<{
    is_valid: boolean
    broken_step_index: number | null
    expected_answer: string
    line_checks: { line_no: number; raw: string; normalized: string; status: string }[]
    matched_bugs: { bug_id: string; name_en: string; name_hi: string; prerequisite_en: string; prerequisite_hi: string }[]
    feedback_en: string
    feedback_hi: string
  } | null>(null)
  const [checking, setChecking] = useState(false)
  const [summary, setSummary] = useState<{
    total_attempts: number
    correct_attempts: number
    accuracy_pct: number
    enrolled_classes: { class_id: string; class_code: string; name: string; grade: string }[]
  } | null>(null)
  const [classCodeInput, setClassCodeInput] = useState('')
  const [joinMsg, setJoinMsg] = useState('')

  // M2: Daily 10-Minute Session runner
  const [sessionOpen, setSessionOpen] = useState(false)
  const [dailySession, setDailySession] = useState<Awaited<ReturnType<typeof api.getDailySession>> | null>(null)
  const [itemIdx, setItemIdx] = useState(0)
  const [sessionInput, setSessionInput] = useState('')
  const [hintsShown, setHintsShown] = useState<string[]>([])
  const [workedUnlocked, setWorkedUnlocked] = useState(false)
  const [sessionFeedback, setSessionFeedback] = useState<Awaited<ReturnType<typeof api.answerSessionItem>> | null>(null)
  const [redoInput, setRedoInput] = useState('')
  const [redoResult, setRedoResult] = useState<string>('')
  const [sessionBusy, setSessionBusy] = useState(false)
  const [sessionErr, setSessionErr] = useState('')

  const handleOpenDailySession = async () => {
    if (!studentId) return
    setSessionBusy(true)
    setSessionErr('')
    setSessionOpen(true)
    setHintsShown([])
    setWorkedUnlocked(false)
    setSessionFeedback(null)
    setRedoInput('')
    setRedoResult('')
    try {
      const res = await api.getDailySession(studentId)
      setDailySession(res)
      setItemIdx(0)
      if (res.items[0]) {
        setSessionInput(`${res.items[0].expr}\n`)
      }
      try {
        localStorage.setItem(`bridge_daily_cache_${studentId}`, JSON.stringify(res))
      } catch {
        // storage optional
      }
      onAnnounce(lang === 'hi' ? 'आज की 10-मिनट की योजना खुल गई।' : "Opened Today's 10-Minute Plan.")
    } catch (err) {
      const cached = localStorage.getItem(`bridge_daily_cache_${studentId}`)
      if (cached) {
        try {
          setDailySession(JSON.parse(cached))
        } catch {
          setSessionErr((err as Error).message)
        }
      } else {
        setSessionErr((err as Error).message)
      }
    } finally {
      setSessionBusy(false)
    }
  }

  useEffect(() => {
    if (autoOpenSession && studentId && !sessionOpen) {
      void handleOpenDailySession()
    }
  }, [autoOpenSession, studentId])

  const activeDailyItem = dailySession?.items[itemIdx]

  const handleRequestHint = async () => {
    if (!dailySession || !activeDailyItem) return
    setSessionBusy(true)
    try {
      const h = await api.requestItemHint(dailySession.session.id, activeDailyItem.id)
      setHintsShown((prev) => (prev.includes(h.hint_text) ? prev : [...prev, h.hint_text]))
      setWorkedUnlocked(h.worked_unlocked)
      onAnnounce(h.hint_text)
    } finally {
      setSessionBusy(false)
    }
  }

  const handleAnswerDailyItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!dailySession || !activeDailyItem || !sessionInput.trim()) return
    setSessionBusy(true)
    setSessionErr('')
    setRedoResult('')
    try {
      const res = await api.answerSessionItem(dailySession.session.id, activeDailyItem.id, sessionInput)
      setSessionFeedback(res)
      onAnnounce(res.is_correct ? 'Correct answer!' : res.matched_bug?.proof_sentence || res.message || 'Check your step.')
    } catch (err) {
      setSessionErr((err as Error).message)
    } finally {
      setSessionBusy(false)
    }
  }

  const handleCompleteRedo = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!dailySession || !activeDailyItem || !sessionFeedback?.redo_question || !sessionFeedback?.matched_bug || !redoInput.trim()) return
    setSessionBusy(true)
    try {
      const res = await api.completeItemRedo(
        dailySession.session.id,
        activeDailyItem.id,
        sessionFeedback.redo_question.expr,
        sessionFeedback.matched_bug.bug_id,
        redoInput.trim(),
      )
      setRedoResult(
        res.passed
          ? lang === 'hi'
            ? `✓ बहुत बढ़िया! नियम सुधरा और ${res.scheduled_retest_days} दिन बाद पुनरीक्षण तय हुआ।`
            : `✓ Great job! Rule repaired and scheduled for ${res.scheduled_retest_days}-day spaced retest.`
          : lang === 'hi'
            ? `पुनः प्रयास करें — अपेक्षित रूप: ${res.expected_answer}`
            : `Try again — check target form: ${res.expected_answer}`,
      )
    } finally {
      setSessionBusy(false)
    }
  }

  const handleNextDailyItem = () => {
    if (!dailySession) return
    const nextIdx = (itemIdx + 1) % dailySession.items.length
    setItemIdx(nextIdx)
    setHintsShown([])
    setWorkedUnlocked(false)
    setSessionFeedback(null)
    setRedoInput('')
    setRedoResult('')
    setSessionInput(`${dailySession.items[nextIdx].expr}\n`)
  }

  useEffect(() => {
    if (!studentId) return
    api.getStudentSummary(studentId).then(setSummary).catch(() => {})
  }, [studentId, quickResult])

  const handleQuickCheck = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!quickExpr.trim()) return
    setChecking(true)
    try {
      const res = await api.checkHomework({
        student_id: studentId || undefined,
        steps_text: quickExpr,
        lang,
        save: true,
      })
      setQuickResult(res)
      onAnnounce(lang === 'hi' ? res.feedback_hi : res.feedback_en)
    } finally {
      setChecking(false)
    }
  }

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!studentId || !classCodeInput.trim()) return
    setJoinMsg('')
    try {
      const res = await api.joinClassByCode(studentId, classCodeInput.trim())
      setJoinMsg(
        lang === 'hi'
          ? `✓ कक्षा "${res.name}" (${res.class_code}) से जुड़ गए!`
          : `✓ Connected to "${res.name}" (${res.class_code})!`,
      )
      setClassCodeInput('')
      const updated = await api.getStudentSummary(studentId)
      setSummary(updated)
    } catch (err) {
      setJoinMsg((err as Error).message)
    }
  }

  return (
    <div className="space-y-6">
      {/* Live Student Quick Stats */}
      {summary && (
        <section aria-label="Study summary" className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="bridge-glass bridge-3d-card p-4 rounded-2xl">
            <p className="text-xs font-bold uppercase text-[var(--text-muted)]">
              {lang === 'hi' ? 'हल किए गए प्रश्न' : 'Checks Done'}
            </p>
            <p className="text-2xl font-extrabold text-[var(--text-primary)] mt-1">{summary.total_attempts}</p>
          </div>
          <div className="bridge-glass bridge-3d-card p-4 rounded-2xl">
            <p className="text-xs font-bold uppercase text-[var(--text-muted)]">
              {lang === 'hi' ? 'सटीकता' : 'Accuracy'}
            </p>
            <p className="text-2xl font-extrabold text-[var(--accent-amber-text)] mt-1">{summary.accuracy_pct}%</p>
          </div>
          <div className="bridge-glass bridge-3d-card p-4 rounded-2xl">
            <p className="text-xs font-bold uppercase text-[var(--text-muted)]">
              {lang === 'hi' ? 'कक्षा जुड़ाव' : 'Classrooms'}
            </p>
            <p className="text-sm font-extrabold text-[var(--accent-violet-text)] mt-1.5">
              {summary.enrolled_classes.length > 0
                ? summary.enrolled_classes.map((c) => c.class_code).join(', ')
                : lang === 'hi' ? 'व्यक्तिगत मोड' : 'Personal Study'}
            </p>
          </div>
          <div className="bridge-glass bridge-3d-card p-4 rounded-2xl flex flex-col justify-between">
            <p className="text-xs font-bold uppercase text-[var(--text-muted)]">
              {lang === 'hi' ? 'बैकअप स्थिति' : 'Sync Status'}
            </p>
            <p className="text-xs font-bold text-[var(--text-primary)] mt-1">
              {firebaseUser ? '☁️ Cloud + Local Active' : '💾 Local Saved'}
            </p>
          </div>
        </section>
      )}

      {/* M2: Single Primary Daily 10-Minute Plan CTA & Interactive Runner */}
      <section
        aria-labelledby="daily-plan-heading"
        className="rounded-[24px] bg-gradient-to-br from-[#13291E]/86 via-[#1A3728]/82 to-[#224634]/86 backdrop-blur-2xl backdrop-saturate-150 text-white p-6 border border-[#A7E86B]/45 shadow-[0_20px_50px_rgba(8,22,15,0.34),inset_0_1px_0_rgba(255,255,255,0.2)] space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 id="daily-plan-heading" className="text-xl sm:text-2xl font-extrabold text-[#A7E86B]">
              {lang === 'hi' ? 'आज की 10-मिनट की योजना' : "Start Today's 10-Minute Plan"}
            </h2>
            <p className="text-sm text-[#D4E4D8]">
              {lang === 'hi'
                ? 'आज के देय पुनरीक्षण + मुख्य नियम अभ्यास + 2-चरण संकेत सीढ़ी (बिना किसी रैंकिंग दबाव के)'
                : 'Due spaced retests + active misconception repair + 2-step Hint Ladder (calm, no leaderboards).'}
            </p>
          </div>
          <button
            type="button"
            data-testid="start-daily-session-btn"
            onClick={() => void handleOpenDailySession()}
            className="min-h-[48px] px-6 py-3 rounded-full bg-gradient-to-r from-[#A7E86B] to-[#82CC4E] hover:brightness-105 text-[#0D2016] font-extrabold text-sm sm:text-base shadow-[0_8px_22px_rgba(130,204,78,0.32)] transition cursor-pointer"
          >
            {sessionOpen
              ? lang === 'hi' ? 'योजना ताज़ा करें' : 'Refresh Today’s Plan'
              : lang === 'hi' ? '10-मिनट सत्र शुरू करें →' : "Start Today's 10-Minute Plan →"}
          </button>
        </div>

        {sessionErr && (
          <p role="alert" className="p-3 rounded-xl bg-rose-950/90 border border-rose-400/50 text-white text-xs font-bold">
            {sessionErr}
          </p>
        )}

        {sessionOpen && dailySession && activeDailyItem && (
          <div className="bridge-glass text-[var(--text-primary)] p-5 rounded-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--text-muted)]">
              <span>
                Item {itemIdx + 1} of {dailySession.items.length} · Type: {activeDailyItem.item_type}
              </span>
              <button
                type="button"
                onClick={handleNextDailyItem}
                className="min-h-[36px] px-3.5 py-1 rounded-full bg-[var(--surface-pill)] border border-[var(--border-glass)] hover:border-[var(--border-accent)] text-[var(--text-primary)] font-bold cursor-pointer"
              >
                Next Item →
              </button>
            </div>

            <div className="space-y-1.5">
              <p className="text-base font-extrabold text-[var(--text-primary)]">{activeDailyItem.prompt}</p>
              <p className="font-mono text-lg font-bold text-[var(--accent-violet-text)] bg-[var(--surface-input)] px-3.5 py-2.5 rounded-xl border border-[var(--border-glass)]">
                {activeDailyItem.expr}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={sessionBusy}
                onClick={() => void handleRequestHint()}
                className="min-h-[42px] px-4 py-2 rounded-full bg-[var(--surface-accent)] hover:brightness-105 border border-[var(--border-accent)] text-[var(--accent-violet-text)] text-xs font-extrabold cursor-pointer"
              >
                💡 Get Hint ({hintsShown.length}/3){workedUnlocked ? ' · Worked Solution Unlocked' : ''}
              </button>
            </div>

            {hintsShown.length > 0 && (
              <ul className="space-y-1.5 bg-[var(--surface-accent)] p-3.5 rounded-xl border border-[var(--border-accent)] text-xs text-[var(--text-primary)]">
                {hintsShown.map((ht, i) => (
                  <li key={i} className="font-semibold">
                    {ht}
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleAnswerDailyItem} className="space-y-2.5">
              <label htmlFor="daily-steps-input" className="block text-xs font-extrabold text-[var(--text-secondary)]">
                {lang === 'hi' ? 'अपना हल चरणबद्ध लिखें:' : 'Write your working steps line by line:'}
              </label>
              <textarea
                id="daily-steps-input"
                rows={3}
                value={sessionInput}
                onChange={(e) => setSessionInput(e.target.value)}
                className="w-full p-3 rounded-xl border border-[var(--border-input)] font-mono text-sm text-[var(--text-primary)] bg-[var(--surface-input)]"
              />
              <button
                type="submit"
                disabled={sessionBusy}
                className="min-h-[44px] px-5 py-2 rounded-full bg-gradient-to-r from-[#A7E86B] to-[#82CC4E] text-[#0D2016] font-extrabold text-sm shadow-sm cursor-pointer"
              >
                Check My Answer
              </button>
            </form>

            {sessionFeedback && (
              <div
                className={`p-4 rounded-xl border space-y-3 ${
                  sessionFeedback.is_correct
                    ? 'bg-[var(--status-repaired-bg)] border-[var(--status-repaired-border)] text-[var(--status-repaired-text)]'
                    : 'bg-[var(--status-active-bg)] border-[var(--status-active-border)] text-[var(--status-active-text)]'
                }`}
              >
                {sessionFeedback.is_correct ? (
                  <p className="text-sm font-extrabold">
                    ✓ Verified correct! Expected: <span className="font-mono">{sessionFeedback.correct_answer}</span>
                  </p>
                ) : (
                  <>
                    <p className="text-sm font-extrabold">
                      {sessionFeedback.matched_bug?.proof_sentence || sessionFeedback.message}
                    </p>
                    {sessionFeedback.auto_fix && (
                      <div className="p-3.5 rounded-xl bg-[var(--surface-glass-strong)] border border-[var(--border-glass)] text-[var(--text-primary)] space-y-1.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong className="text-sm">60-Second Fix: {sessionFeedback.auto_fix.title}</strong>
                          <span className="px-2 py-0.5 rounded-full bg-[var(--surface-accent)] border border-[var(--border-accent)] text-[var(--accent-violet-text)] font-bold">
                            {sessionFeedback.auto_fix.review_badge}
                          </span>
                        </div>
                        <p className="text-[var(--text-secondary)]">{sessionFeedback.auto_fix.body}</p>
                        {sessionFeedback.auto_fix.example && (
                          <p className="font-mono font-semibold text-[var(--accent-amber-text)]">Example: {sessionFeedback.auto_fix.example}</p>
                        )}
                      </div>
                    )}
                    {sessionFeedback.redo_question && (
                      <form onSubmit={handleCompleteRedo} className="p-3.5 rounded-xl bg-[var(--surface-input)] border border-[var(--border-glass)] text-[var(--text-primary)] space-y-2">
                        <p className="text-xs font-extrabold">
                          Immediate Twin Redo: {sessionFeedback.redo_question.prompt}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="text"
                            required
                            value={redoInput}
                            onChange={(e) => setRedoInput(e.target.value)}
                            placeholder="Enter final answer for twin problem"
                            className="flex-1 min-w-[180px] min-h-[42px] px-3 py-1.5 rounded-xl border border-[var(--border-input)] font-mono text-sm bg-[var(--surface-pill)] text-[var(--text-primary)]"
                          />
                          <button
                            type="submit"
                            disabled={sessionBusy}
                            className="min-h-[42px] px-4 py-1.5 rounded-full bg-[#2D6A4F] hover:bg-[#1B4332] text-white font-bold text-xs cursor-pointer"
                          >
                            Verify Redo &amp; Schedule 3d Retest
                          </button>
                        </div>
                        {redoResult && <p className="text-xs font-extrabold text-[var(--status-success)]">{redoResult}</p>}
                      </form>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Real SymPy Homework Step Checker */}
      <section aria-labelledby="hero-heading" className="bridge-glass p-6 sm:p-8 rounded-[28px] space-y-5">
        <div className="space-y-2">
          <h1 id="hero-heading" className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            {lang === 'hi'
              ? 'बीजगणित के हल में छिपी सटीक गलती पकड़ें'
              : 'Spot the exact algebra rule that broke in your steps'}
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl">
            {lang === 'hi'
              ? 'अपना कोई भी गृहकार्य प्रश्न और हर चरण लिखें — SymPy हर पंक्ति की जाँच कर सही उत्तर और छूटा नियम तुरंत बताता है।'
              : 'Paste or type ANY Class 8–10 homework working line by line. BRIDGE checks every step with SymPy, proves where an equation broke, and shows the right answer.'}
          </p>
        </div>

        <form onSubmit={handleQuickCheck} className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-input)] border border-[var(--border-glass)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="quick-check-steps" className="text-sm font-extrabold text-[var(--text-primary)]">
              {lang === 'hi' ? 'तुरंत होमवर्क चरण जाँचें' : 'Instant Homework Step Checker (Any Equation or Expression)'}
            </label>
            <div className="flex flex-wrap gap-3 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setQuickExpr('3*x + 5 = 17\n3*x = 17 + 5\nx = 22/3')
                  setQuickResult(null)
                }}
                className="text-[var(--accent-amber-text)] hover:underline cursor-pointer"
              >
                {lang === 'hi' ? 'समीकरण उदाहरण' : 'Try linear equation'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickExpr('(2*x + 3)^2\n4*x^2 + 9')
                  setQuickResult(null)
                }}
                className="text-[var(--accent-amber-text)] hover:underline cursor-pointer"
              >
                {lang === 'hi' ? 'विस्तार उदाहरण' : 'Try expansion'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickExpr('(x - 2)*(x - 3) = 6\nx = 2 or x = 3')
                  setQuickResult(null)
                }}
                className="text-[var(--accent-amber-text)] hover:underline cursor-pointer"
              >
                {lang === 'hi' ? 'द्विघात उदाहरण' : 'Try quadratic'}
              </button>
            </div>
          </div>

          <textarea
            id="quick-check-steps"
            rows={3}
            value={quickExpr}
            onChange={(e) => setQuickExpr(e.target.value)}
            placeholder={'(x + 3)^2\nx^2 + 9'}
            className="w-full p-3 rounded-xl border border-[var(--border-input)] font-mono text-sm text-[var(--text-primary)] bg-[var(--surface-pill)]"
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={checking}
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-gradient-to-r from-[#A7E86B] to-[#82CC4E] text-[#0D2016] font-extrabold text-sm shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {checking
                ? (lang === 'hi' ? 'SymPy जाँच रहा है…' : 'Verifying Steps…')
                : (lang === 'hi' ? 'मेरे चरण जाँचें' : 'Check These Steps')}
            </button>
            <button
              type="button"
              onClick={onStartDiagnostic}
              className="min-h-[44px] px-4 py-2.5 rounded-full bg-[var(--surface-pill)] hover:border-[var(--border-accent)] border border-[var(--border-glass)] text-[var(--text-primary)] font-bold text-sm cursor-pointer"
            >
              📷 {lang === 'hi' ? 'फ़ोटो अपलोड / पूर्ण हल' : 'Snap Photo / Full Solver'}
            </button>
          </div>

          {quickResult && (
            <div
              role="status"
              className={`p-4 rounded-xl border space-y-3 ${
                quickResult.is_valid
                  ? 'bg-[var(--status-repaired-bg)] border-[var(--status-repaired-border)] text-[var(--status-repaired-text)]'
                  : 'bg-[var(--status-relapsed-bg)] border-[var(--status-relapsed-border)] text-[var(--status-relapsed-text)]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-extrabold text-sm">
                  {quickResult.is_valid
                    ? `✓ ${lang === 'hi' ? quickResult.feedback_hi : quickResult.feedback_en}`
                    : `⚠ ${s.savedBroken} ${(quickResult.broken_step_index ?? 0) + 1}: ${lang === 'hi' ? quickResult.feedback_hi : quickResult.feedback_en}`}
                </p>
                {quickResult.expected_answer && (
                  <span className="rounded-full bg-[#13291E] text-[#A7E86B] font-mono text-xs font-bold px-3 py-1">
                    {lang === 'hi' ? 'सही परिणाम:' : 'Expected:'} {quickResult.expected_answer}
                  </span>
                )}
              </div>

              <ol className="space-y-1.5 font-mono text-xs sm:text-sm">
                {quickResult.line_checks.map((lc) => (
                  <li
                    key={lc.line_no}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-1.5 border ${
                      lc.status === 'broken'
                        ? 'bg-[var(--status-active-bg)] border-[var(--status-active-border)] text-[var(--status-active-text)] font-bold'
                        : lc.status === 'valid'
                          ? 'bg-[var(--status-repaired-bg)] border-[var(--status-repaired-border)] text-[var(--status-repaired-text)]'
                          : 'bg-[var(--surface-pill)] border-[var(--border-glass)] text-[var(--text-primary)]'
                    }`}
                  >
                    <span>Step {lc.line_no}: {lc.normalized}</span>
                    <span className="text-[11px] font-sans font-extrabold uppercase">
                      {lc.status === 'start'
                        ? 'Given'
                        : lc.status === 'valid'
                          ? '✓ Equivalent'
                          : lc.status === 'broken'
                            ? '✗ Rule Broke Here'
                            : 'Check Syntax'}
                    </span>
                  </li>
                ))}
              </ol>

              {quickResult.matched_bugs.length > 0 && (
                <div className="rounded-xl bg-[var(--surface-glass-strong)] p-3 border border-[var(--border-glass)] text-[var(--text-primary)] space-y-1">
                  <p className="text-xs font-extrabold text-[var(--accent-amber-text)] uppercase">
                    {lang === 'hi' ? 'पकड़ा गया नियम' : 'Rule to Fix'}:{' '}
                    {lang === 'hi' ? quickResult.matched_bugs[0].name_hi : quickResult.matched_bugs[0].name_en}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {lang === 'hi' ? quickResult.matched_bugs[0].prerequisite_hi : quickResult.matched_bugs[0].prerequisite_en}
                  </p>
                </div>
              )}

              {!quickResult.is_valid && (
                <button
                  type="button"
                  onClick={onRunSeededDiagnosis}
                  className="min-h-[40px] px-4 py-1.5 rounded-full bg-[#1B4332] hover:bg-[#13291E] text-white text-xs font-bold cursor-pointer"
                >
                  {lang === 'hi' ? 'लक्षित अभ्यास और 60-सेकंड पाठ →' : 'Open Proof & Confusion-Buster Drill →'}
                </button>
              )}
            </div>
          )}
        </form>
      </section>
    </div>
  )
}
