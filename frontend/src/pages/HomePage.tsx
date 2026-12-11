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
        <section aria-label="Study summary" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-600">
              {lang === 'hi' ? 'हल किए गए प्रश्न' : 'Checks Done'}
            </p>
            <p className="text-2xl font-extrabold text-slate-950 mt-1">{summary.total_attempts}</p>
          </div>
          <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-600">
              {lang === 'hi' ? 'सटीकता' : 'Accuracy'}
            </p>
            <p className="text-2xl font-extrabold text-indigo-800 mt-1">{summary.accuracy_pct}%</p>
          </div>
          <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-600">
              {lang === 'hi' ? 'कक्षा जुड़ाव' : 'Classrooms'}
            </p>
            <p className="text-sm font-extrabold text-emerald-800 mt-1.5">
              {summary.enrolled_classes.length > 0
                ? summary.enrolled_classes.map((c) => c.class_code).join(', ')
                : lang === 'hi' ? 'व्यक्तिगत मोड' : 'Personal Study'}
            </p>
          </div>
          <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 shadow-sm flex flex-col justify-between">
            <p className="text-xs font-bold uppercase text-slate-600">
              {lang === 'hi' ? 'बैकअप स्थिति' : 'Sync Status'}
            </p>
            <p className="text-xs font-bold text-slate-900 mt-1">
              {firebaseUser ? '☁️ Cloud + Local Active' : '💾 Local Saved'}
            </p>
          </div>
        </section>
      )}

      {/* M2: Single Primary Daily 10-Minute Plan CTA & Interactive Runner */}
      <section aria-labelledby="daily-plan-heading" className="bg-indigo-950 text-white p-6 rounded-2xl border-4 border-amber-400 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 id="daily-plan-heading" className="text-xl sm:text-2xl font-extrabold text-amber-300">
              {lang === 'hi' ? 'आज की 10-मिनट की योजना' : "Start Today's 10-Minute Plan"}
            </h2>
            <p className="text-sm text-indigo-100">
              {lang === 'hi'
                ? 'आज के देय पुनरीक्षण + मुख्य नियम अभ्यास + 2-चरण संकेत सीढ़ी (बिना किसी रैंकिंग दबाव के)'
                : 'Due spaced retests + active misconception repair + 2-step Hint Ladder (calm, no leaderboards).'}
            </p>
          </div>
          <button
            type="button"
            data-testid="start-daily-session-btn"
            onClick={() => void handleOpenDailySession()}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm sm:text-base shadow"
          >
            {sessionOpen
              ? lang === 'hi' ? 'योजना ताज़ा करें' : 'Refresh Today’s Plan'
              : lang === 'hi' ? '10-मिनट सत्र शुरू करें →' : "Start Today's 10-Minute Plan →"}
          </button>
        </div>

        {sessionErr && (
          <p role="alert" className="p-3 rounded-xl bg-rose-900 text-white text-xs font-bold">
            {sessionErr}
          </p>
        )}

        {sessionOpen && dailySession && activeDailyItem && (
          <div className="bg-white text-slate-900 p-5 rounded-xl border-2 border-indigo-300 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700">
              <span>
                Item {itemIdx + 1} of {dailySession.items.length} · Type: {activeDailyItem.item_type}
              </span>
              <button
                type="button"
                onClick={handleNextDailyItem}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold"
              >
                Next Item →
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-base font-extrabold text-slate-950">{activeDailyItem.prompt}</p>
              <p className="font-mono text-lg font-bold text-indigo-900 bg-indigo-50 px-3 py-2 rounded-lg border border-indigo-200">
                {activeDailyItem.expr}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={sessionBusy}
                onClick={() => void handleRequestHint()}
                className="min-h-[42px] px-4 py-2 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-500 text-amber-950 text-xs font-extrabold"
              >
                💡 Get Hint ({hintsShown.length}/3){workedUnlocked ? ' · Worked Solution Unlocked' : ''}
              </button>
            </div>

            {hintsShown.length > 0 && (
              <ul className="space-y-1.5 bg-amber-50 p-3 rounded-xl border border-amber-300 text-xs text-slate-900">
                {hintsShown.map((ht, i) => (
                  <li key={i} className="font-semibold">
                    {ht}
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleAnswerDailyItem} className="space-y-2">
              <label htmlFor="daily-steps-input" className="block text-xs font-extrabold text-slate-900">
                {lang === 'hi' ? 'अपना हल चरणबद्ध लिखें:' : 'Write your working steps line by line:'}
              </label>
              <textarea
                id="daily-steps-input"
                rows={3}
                value={sessionInput}
                onChange={(e) => setSessionInput(e.target.value)}
                className="w-full p-3 rounded-lg border-2 border-slate-400 font-mono text-sm text-slate-950 bg-white"
              />
              <button
                type="submit"
                disabled={sessionBusy}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold text-sm"
              >
                Check My Answer
              </button>
            </form>

            {sessionFeedback && (
              <div className={`p-4 rounded-xl border-2 space-y-3 ${sessionFeedback.is_correct ? 'bg-emerald-50 border-emerald-400' : 'bg-rose-50 border-rose-400'}`}>
                {sessionFeedback.is_correct ? (
                  <p className="text-sm font-extrabold text-emerald-950">
                    ✓ Verified correct! Expected: <span className="font-mono">{sessionFeedback.correct_answer}</span>
                  </p>
                ) : (
                  <>
                    <p className="text-sm font-extrabold text-rose-950">
                      {sessionFeedback.matched_bug?.proof_sentence || sessionFeedback.message}
                    </p>
                    {sessionFeedback.auto_fix && (
                      <div className="p-3.5 rounded-xl bg-white border border-amber-400 space-y-1.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong className="text-sm text-slate-950">60-Second Fix: {sessionFeedback.auto_fix.title}</strong>
                          <span className="px-2 py-0.5 rounded bg-amber-100 border border-amber-500 text-amber-950 font-bold">
                            {sessionFeedback.auto_fix.review_badge}
                          </span>
                        </div>
                        <p className="text-slate-800">{sessionFeedback.auto_fix.body}</p>
                        {sessionFeedback.auto_fix.example && (
                          <p className="font-mono font-semibold text-indigo-900">Example: {sessionFeedback.auto_fix.example}</p>
                        )}
                      </div>
                    )}
                    {sessionFeedback.redo_question && (
                      <form onSubmit={handleCompleteRedo} className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-300 space-y-2">
                        <p className="text-xs font-extrabold text-indigo-950">
                          Immediate Twin Redo: {sessionFeedback.redo_question.prompt}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="text"
                            required
                            value={redoInput}
                            onChange={(e) => setRedoInput(e.target.value)}
                            placeholder="Enter final answer for twin problem"
                            className="flex-1 min-w-[180px] min-h-[42px] px-3 py-1.5 rounded-lg border-2 border-indigo-400 font-mono text-sm bg-white"
                          />
                          <button
                            type="submit"
                            disabled={sessionBusy}
                            className="min-h-[42px] px-4 py-1.5 rounded-lg bg-indigo-800 text-white font-bold text-xs"
                          >
                            Verify Redo &amp; Schedule 3d Retest
                          </button>
                        </div>
                        {redoResult && <p className="text-xs font-extrabold text-emerald-900">{redoResult}</p>}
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
      <section aria-labelledby="hero-heading" className="bg-white p-6 sm:p-8 rounded-2xl border-2 border-slate-300 shadow-sm space-y-5">
        <div className="space-y-2">
          <h1 id="hero-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-950">
            {lang === 'hi'
              ? 'बीजगणित के हल में छिपी सटीक गलती पकड़ें'
              : 'Spot the exact algebra rule that broke in your steps'}
          </h1>
          <p className="text-sm sm:text-base text-slate-700 max-w-2xl">
            {lang === 'hi'
              ? 'अपना कोई भी गृहकार्य प्रश्न और हर चरण लिखें — SymPy हर पंक्ति की जाँच कर सही उत्तर और छूटा नियम तुरंत बताता है।'
              : 'Paste or type ANY Class 8–10 homework working line by line. BRIDGE checks every step with SymPy, proves where an equation broke, and shows the right answer.'}
          </p>
        </div>

        <form onSubmit={handleQuickCheck} className="p-4 sm:p-5 rounded-xl bg-slate-50 border-2 border-slate-300 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="quick-check-steps" className="text-sm font-extrabold text-slate-950">
              {lang === 'hi' ? 'तुरंत होमवर्क चरण जाँचें' : 'Instant Homework Step Checker (Any Equation or Expression)'}
            </label>
            <div className="flex flex-wrap gap-3 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setQuickExpr('3*x + 5 = 17\n3*x = 17 + 5\nx = 22/3')
                  setQuickResult(null)
                }}
                className="text-indigo-800 hover:underline"
              >
                {lang === 'hi' ? 'समीकरण उदाहरण' : 'Try linear equation'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickExpr('(2*x + 3)^2\n4*x^2 + 9')
                  setQuickResult(null)
                }}
                className="text-indigo-800 hover:underline"
              >
                {lang === 'hi' ? 'विस्तार उदाहरण' : 'Try expansion'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickExpr('(x - 2)*(x - 3) = 6\nx = 2 or x = 3')
                  setQuickResult(null)
                }}
                className="text-indigo-800 hover:underline"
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
            className="w-full p-3 rounded-lg border-2 border-slate-400 font-mono text-sm text-slate-950 bg-white"
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={checking}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm disabled:opacity-50"
            >
              {checking
                ? (lang === 'hi' ? 'SymPy जाँच रहा है…' : 'Verifying Steps…')
                : (lang === 'hi' ? 'मेरे चरण जाँचें' : 'Check These Steps')}
            </button>
            <button
              type="button"
              onClick={onStartDiagnostic}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-400 text-slate-950 font-bold text-sm"
            >
              📷 {lang === 'hi' ? 'फ़ोटो अपलोड / पूर्ण हल' : 'Upload Photo / Full Solver'}
            </button>
            <button
              type="button"
              onClick={onOpenStudy}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-500 text-slate-950 font-bold text-sm"
            >
              🎬 {lang === 'hi' ? 'कक्षा 8–10 पाठ और वीडियो' : 'Class 8–10 Study & Videos'}
            </button>
            <button
              type="button"
              onClick={onOpenSyllabus}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border-2 border-indigo-400 text-indigo-950 font-bold text-sm"
            >
              📚 {lang === 'hi' ? 'CBSE व ICSE पाठ्यक्रम व PDF' : 'CBSE & ICSE Syllabus + PDFs'}
            </button>
            <button
              type="button"
              onClick={onOpenVoice}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-400 text-slate-950 font-bold text-sm"
            >
              🎙 {s.openVoiceMode}
            </button>
          </div>

          {quickResult && (
            <div
              role="status"
              className={`p-4 rounded-xl border-2 space-y-3 ${
                quickResult.is_valid
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                  : 'bg-amber-50 border-amber-500 text-slate-950'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-extrabold text-sm">
                  {quickResult.is_valid
                    ? `✓ ${lang === 'hi' ? quickResult.feedback_hi : quickResult.feedback_en}`
                    : `⚠ ${s.savedBroken} ${(quickResult.broken_step_index ?? 0) + 1}: ${lang === 'hi' ? quickResult.feedback_hi : quickResult.feedback_en}`}
                </p>
                {quickResult.expected_answer && (
                  <span className="rounded-lg bg-slate-900 text-white font-mono text-xs font-bold px-3 py-1">
                    {lang === 'hi' ? 'सही परिणाम:' : 'Expected:'} {quickResult.expected_answer}
                  </span>
                )}
              </div>

              <ol className="space-y-1.5 font-mono text-xs sm:text-sm">
                {quickResult.line_checks.map((lc) => (
                  <li
                    key={lc.line_no}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-1.5 border ${
                      lc.status === 'broken'
                        ? 'bg-rose-100 border-rose-500 text-rose-950 font-bold'
                        : lc.status === 'valid'
                          ? 'bg-emerald-100/70 border-emerald-400 text-emerald-950'
                          : 'bg-white border-slate-300 text-slate-900'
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
                <div className="rounded-lg bg-white p-3 border border-amber-300 space-y-1">
                  <p className="text-xs font-extrabold text-indigo-900 uppercase">
                    {lang === 'hi' ? 'पकड़ा गया नियम' : 'Rule to Fix'}:{' '}
                    {lang === 'hi' ? quickResult.matched_bugs[0].name_hi : quickResult.matched_bugs[0].name_en}
                  </p>
                  <p className="text-xs text-slate-800">
                    {lang === 'hi' ? quickResult.matched_bugs[0].prerequisite_hi : quickResult.matched_bugs[0].prerequisite_en}
                  </p>
                </div>
              )}

              {!quickResult.is_valid && (
                <button
                  type="button"
                  onClick={onRunSeededDiagnosis}
                  className="min-h-[40px] px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold"
                >
                  {lang === 'hi' ? 'लक्षित अभ्यास और 60-सेकंड पाठ →' : 'Open Proof & Confusion-Buster Drill →'}
                </button>
              )}
            </div>
          )}
        </form>
      </section>

      {/* Topic Practice + Classroom Connect */}
      <section aria-labelledby="topics-heading" className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="topics-heading" className="text-lg font-extrabold text-slate-950">
            {s.chooseTopic}
          </h2>
          {!firebaseUser && (
            <button
              type="button"
              onClick={onSignInGoogle}
              className="text-xs font-bold text-indigo-800 hover:underline"
            >
              ☁️ {s.googleSignIn} (Sync Across Devices)
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          {(
            [
              { id: 'brackets_and_signs', title: s.topicBrackets, desc: 'FOIL, minus distribution, transposition, cancellation' },
              { id: 'quadratics', title: s.topicQuadratics, desc: 'Roots, zero-product property, formula & square roots' },
              { id: 'all', title: s.topicAll, desc: 'Full 15-rule NCERT/CBSE/ICSE Class 8–10 algebra drill' },
            ] as const
          ).map((item) => {
            const active = topic === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onChangeTopic(item.id)
                  onStartDiagnostic()
                }}
                className={`p-4 rounded-xl border-2 text-left transition ${
                  active
                    ? 'bg-indigo-50 border-indigo-700 text-slate-950'
                    : 'bg-slate-50 border-slate-300 hover:bg-slate-100 text-slate-900'
                }`}
              >
                <p className="font-extrabold text-base">{item.title}</p>
                <p className="text-xs text-slate-700 mt-1">{item.desc}</p>
              </button>
            )
          })}
        </div>

        {/* Real Join Classroom Bar */}
        <form onSubmit={handleJoinClass} className="pt-3 border-t border-slate-200 flex flex-wrap items-center gap-3">
          <label htmlFor="home-class-code" className="text-xs font-extrabold uppercase text-slate-700">
            {lang === 'hi' ? 'शिक्षक की कक्षा से जुड़ें:' : 'Join Teacher Classroom:'}
          </label>
          <input
            id="home-class-code"
            type="text"
            value={classCodeInput}
            onChange={(e) => setClassCodeInput(e.target.value.toUpperCase())}
            placeholder="e.g. BRDG9A"
            className="min-h-[38px] px-3 py-1 rounded-lg border-2 border-slate-300 font-mono text-xs uppercase text-slate-950 bg-white w-36"
          />
          <button
            type="submit"
            disabled={!classCodeInput.trim()}
            className="min-h-[38px] px-3.5 py-1 rounded-lg bg-slate-900 disabled:opacity-40 text-white text-xs font-bold"
          >
            {lang === 'hi' ? 'कक्षा जोड़ें' : 'Connect Class'}
          </button>
          {joinMsg && <span className="text-xs font-bold text-indigo-900">{joinMsg}</span>}
        </form>
      </section>
    </div>
  )
}
