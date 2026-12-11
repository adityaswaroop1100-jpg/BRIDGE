import type { User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { api, type DnaResponse, type Language, type TwinQuestion } from '../api/client'
import { StatusBadge } from '../components/StatusBadge'
import { saveBugRecordToFirestore, saveRetestToFirestore } from '../firebase/sync'
import { t } from '../i18n/translations'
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
  onAnnounce: (msg: string) => void
  firebaseUser?: User | null
  onPreferencesSaved?: (prefs: {
    dyslexia_font: boolean
    high_contrast: boolean
    line_spacing: 'normal' | 'relaxed' | 'wide'
    line_length: 'standard' | 'narrow'
  }) => void
}

export function KnowledgeDnaPage({
  studentId,
  lang,
  onOpenLesson,
  onAnnounce,
  firebaseUser,
  onPreferencesSaved,
}: Props) {
  const s = t(lang)
  const [dna, setDna] = useState<DnaResponse | null>(null)
  const [summary, setSummary] = useState<Awaited<ReturnType<typeof api.getStudentSummary>> | null>(null)
  const [retestAnswers, setRetestAnswers] = useState<Record<string, string>>({})
  const [retestFeedback, setRetestFeedback] = useState<Record<string, string>>({})
  const [showAllRules, setShowAllRules] = useState(false)
  const [queuedCount, setQueuedCount] = useState(0)
  const [busy, setBusy] = useState(false)

  // Live instant practice drawer for any weak/pending rule (no waiting 3 days!)
  const [practiceRuleId, setPracticeRuleId] = useState<string | null>(null)
  const [practiceMeta, setPracticeMeta] = useState<{ bugA: string; bugB: string; ruleName: string } | null>(null)
  const [practiceQs, setPracticeQs] = useState<TwinQuestion[]>([])
  const [practiceChoices, setPracticeChoices] = useState<Record<number, string>>({})
  const [practiceResult, setPracticeResult] = useState<Awaited<ReturnType<typeof api.submitRuleDrill>> | null>(null)

  // Classroom join
  const [classCode, setClassCode] = useState('')
  const [joinNotice, setJoinNotice] = useState('')

  // M4: Saved accessibility, reading, audio, and gentle streak preferences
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
      const msg = lang === 'hi' ? '✓ आपकी पठन व ध्वनि प्राथमिकताएँ सहेजी गईं।' : '✓ Display & audio preferences saved to your account.'
      setPrefSavedMsg(msg)
      onAnnounce(msg)
    } catch (err) {
      setPrefSavedMsg((err as Error).message)
    }
  }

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
    const [res, sum] = await Promise.all([
      api.getDna(studentId),
      api.getStudentSummary(studentId).catch(() => null),
    ])
    setDna(res)
    if (sum) setSummary(sum)
  }

  useEffect(() => {
    void refreshDna()
    const onOnline = () => void refreshDna()
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [studentId])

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

  if (!dna) {
    return <p className="p-6 bg-white rounded-xl border-2 border-slate-300">Loading your study progress…</p>
  }

  const spokenSummary = lang === 'hi' ? dna.summary.spoken_summary_hi : dna.summary.spoken_summary_en

  return (
    <div className="space-y-6">
      {/* Top Progress Header + Live Metrics */}
      <section aria-labelledby="dna-heading" className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 id="dna-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950">
              {s.dnaHeading}
            </h1>
            <p className="text-sm text-slate-700 mt-1">
              {lang === 'hi'
                ? 'आपने कितने प्रश्न हल किए, किन नियमों पर अभ्यास बाकी है और कौन-से पक्के हो गए — सब यहाँ एक जगह।'
                : 'Track every homework step check, practise weak rules anytime with fresh problems, and manage classroom sync.'}
            </p>
            {queuedCount > 0 && (
              <p className="text-xs font-bold text-amber-950 mt-1">
                ⏳ {queuedCount} offline revision answer(s) queued — auto-syncing when online
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => speakText(spokenSummary, lang)}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-bold"
          >
            🔊 {s.readAloud}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-300">
            <p className="text-xs font-bold text-slate-700">Checks Run</p>
            <p className="text-2xl font-extrabold text-slate-950">{summary?.total_attempts ?? 0}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-300">
            <p className="text-xs font-bold text-slate-700">Accuracy</p>
            <p className="text-2xl font-extrabold text-indigo-800">{summary?.accuracy_pct ?? 0}%</p>
          </div>
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-300">
            <p className="text-xs font-bold text-rose-900">● {s.statusLabels.active}</p>
            <p className="text-2xl font-extrabold text-slate-950">{dna.summary.active}</p>
          </div>
          <div className="p-3 rounded-xl bg-sky-50 border border-sky-300">
            <p className="text-xs font-bold text-sky-900">⏳ {s.statusLabels.repaired_pending_retest}</p>
            <p className="text-2xl font-extrabold text-slate-950">{dna.summary.pending_retest}</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300">
            <p className="text-xs font-bold text-emerald-900">✓ {s.statusLabels.repaired}</p>
            <p className="text-2xl font-extrabold text-slate-950">{dna.summary.repaired}</p>
          </div>
          <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-300">
            <p className="text-xs font-bold text-indigo-950">{s.marksAtStake}</p>
            <p className="text-2xl font-extrabold text-slate-950">{dna.summary.total_marks_at_stake}</p>
          </div>
        </div>

        {(() => {
          const activeList = (dna.all_rules || []).filter((b) => b.status === 'active' || b.status === 'relapsed')
          if (activeList.length === 0) return null
          const topNames = activeList.slice(0, 3).map((b) => (lang === 'hi' ? b.name_hi : b.name_en))
          return (
            <div
              data-testid="marks-at-stake-estimator"
              className="p-4 rounded-xl bg-amber-50 border-2 border-amber-400 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-slate-950">
                  {lang === 'hi'
                    ? `बोर्ड परीक्षा प्रभाव अनुमान: ${activeList.length} सक्रिय त्रुटियाँ सुधारने से ~${dna.summary.total_marks_at_stake} अंक सुरक्षित होते हैं`
                    : `CBSE / ICSE Marks-at-Stake Estimator: Fixing ${activeList.length} active bug(s) unlocks ~${dna.summary.total_marks_at_stake} board marks`}
                </p>
                <p className="text-xs text-slate-800">
                  {lang === 'hi' ? 'मुख्य फोकस:' : 'Top priority rules:'} {topNames.join(' • ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenLesson(activeList[0].bug_id)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold"
              >
                {lang === 'hi' ? 'पहली त्रुटि सुधारें →' : 'Fix Top Bug Now →'}
              </button>
            </div>
          )
        })()}
      </section>

      {/* Live Practise Now Modal/Panel when launched from any rule card */}
      {practiceRuleId && practiceQs.length > 0 && practiceMeta && (
        <section className="bg-indigo-50 p-5 sm:p-6 rounded-2xl border-2 border-indigo-500 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-950">
                🎯 Instant Practice: {practiceMeta.ruleName}
              </h2>
              <p className="text-xs text-slate-700">
                Solve all 3 fresh SymPy problems correctly to mark this rule Mastered immediately!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPracticeRuleId(null)}
              className="text-xs font-bold text-slate-800 underline"
            >
              Close
            </button>
          </div>

          <div className="space-y-3">
            {practiceQs.map((pq, idx) => (
              <fieldset key={pq.id} className="p-3.5 rounded-xl bg-white border border-indigo-200 space-y-2">
                <legend className="font-bold text-sm text-slate-950 px-1">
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
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-lg border-2 font-mono text-xs sm:text-sm font-bold ${
                          active
                            ? 'bg-indigo-700 text-white border-indigo-700'
                            : 'bg-slate-50 text-slate-900 border-slate-300'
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

          <button
            type="button"
            disabled={busy}
            onClick={submitInstantPractice}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm"
          >
            Check & Update Mastery
          </button>

          {practiceResult && (
            <div className="p-3.5 rounded-xl bg-white border border-indigo-300 space-y-2 text-xs">
              <p className="font-extrabold text-sm text-slate-950">
                Score: {practiceResult.correct_count} / {practiceResult.total}{' '}
                {practiceResult.mastery_updated ? '— ✓ Rule marked Mastered!' : '— Try again with fresh numbers to master it!'}
              </p>
              {practiceResult.item_feedback.map((fb, idx) => (
                <p key={idx} className={fb.is_correct ? 'text-emerald-800 font-semibold' : 'text-rose-800 font-semibold'}>
                  Q{idx + 1}: {fb.expr} → {fb.is_correct ? '✓ Correct' : `✗ Correct is ${fb.correct_answer}`}
                </p>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Rule Cards (Weak, Pending, Mastered) */}
      <section aria-label="Rule mastery cards" className="space-y-3">
        {dna.cards.length === 0 ? (
          <div className="p-5 rounded-2xl bg-white border-2 border-slate-300 text-sm text-slate-800">
            No mistakes recorded yet! Open <strong>Check Steps</strong> to verify homework, or click <strong>Practise Any Rule</strong> in the 15-rule reference below.
          </div>
        ) : (
          <ul className="grid md:grid-cols-2 gap-4">
            {dna.cards.map((card) => (
              <li
                key={card.id}
                className="p-5 rounded-2xl bg-white border-2 border-slate-300 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={card.status} lang={lang} />
                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-slate-100 border border-slate-300 text-slate-900">
                      {s.marksAtStake}: {card.marks_at_stake}
                    </span>
                  </div>

                  <h2 className="text-lg font-extrabold text-slate-950">
                    {lang === 'hi' ? card.name_hi : card.name_en}
                  </h2>

                  <p className="text-xs text-slate-700">
                    <span className="font-bold">{s.prerequisiteLabel}: </span>
                    {lang === 'hi' ? card.prerequisite_hi : card.prerequisite_en}
                  </p>

                  <p className="text-xs text-slate-800">
                    <span className="font-bold">{s.evidenceLabel}: </span>
                    {card.hits}/{card.applicable_count} matching checks
                    {card.past_papers.length > 0 && (
                      <> · {card.past_papers.map((p) => `${p.paper} (${p.marks}m)`).join(', ')}</>
                    )}
                  </p>
                </div>

                {card.due_retest && (
                  <div className="p-3.5 rounded-xl bg-purple-50 border-2 border-purple-500 space-y-2">
                    <p className="text-xs font-extrabold uppercase text-purple-950">
                      ! {s.retestDueTitle}
                    </p>
                    <p className="font-mono text-sm font-bold text-slate-950">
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
                        className="flex-1 min-h-[44px] px-3 py-1.5 rounded-lg border-2 border-purple-400 bg-white font-mono text-sm"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleRetestSubmit(card.id, card.due_retest!.question_id)}
                        className="min-h-[44px] px-4 py-2 rounded-lg bg-purple-800 hover:bg-purple-900 text-white text-xs font-bold"
                      >
                        {s.submitRetest}
                      </button>
                    </div>
                  </div>
                )}

                {retestFeedback[card.id] && (
                  <p role="status" aria-live="polite" className="text-xs font-bold text-slate-900">
                    {retestFeedback[card.id]}
                  </p>
                )}

                <div className="pt-1 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void startInstantPractice(card.bug_id)}
                    className="min-h-[40px] px-3.5 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold"
                  >
                    🎯 Practise Now (3 Qs)
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLesson(card.bug_id)}
                    className="min-h-[40px] px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-400 text-slate-900 text-xs font-bold"
                  >
                    📖 {s.startLessonBtn}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Real Attempt History + Classroom Connection */}
      <div className="grid md:grid-cols-2 gap-4">
        <section className="bg-white p-5 rounded-2xl border-2 border-slate-300 space-y-3">
          <h2 className="text-base font-extrabold text-slate-950">Recent Checked Problems</h2>
          {!summary || summary.recent_attempts.length === 0 ? (
            <p className="text-xs text-slate-600">No homework checks recorded yet.</p>
          ) : (
            <ul className="space-y-2">
              {summary.recent_attempts.map((a) => (
                <li key={a.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-slate-900 truncate">{a.question_text}</span>
                  <span className={`px-2 py-0.5 rounded font-bold shrink-0 ${a.is_correct ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}>
                    {a.is_correct ? '✓ Solved' : `Step ${(a.broken_step_index ?? 0) + 1} Mistake`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white p-5 rounded-2xl border-2 border-slate-300 space-y-3">
          <h2 className="text-base font-extrabold text-slate-950">My Classrooms & Cloud Sync</h2>
          {summary && summary.enrolled_classes.length > 0 ? (
            <ul className="space-y-1.5">
              {summary.enrolled_classes.map((c) => (
                <li key={c.class_id} className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-300 text-xs flex justify-between">
                  <span className="font-bold text-slate-950">{c.name} ({c.grade})</span>
                  <span className="font-mono font-bold text-emerald-900">{c.class_code}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-600">Not connected to a teacher classroom yet.</p>
          )}
          <form onSubmit={handleJoinClass} className="flex gap-2 pt-1">
            <input
              type="text"
              value={classCode}
              onChange={(e) => setClassCode(e.target.value.toUpperCase())}
              placeholder="Class Code (e.g. BRDG9A)"
              aria-label="Enter classroom code"
              className="flex-1 min-h-[40px] px-3 py-1 rounded-lg border-2 border-slate-300 font-mono text-xs uppercase bg-white"
            />
            <button
              type="submit"
              disabled={!classCode.trim()}
              className="min-h-[40px] px-4 py-1 rounded-lg bg-slate-900 disabled:opacity-40 text-white text-xs font-bold"
            >
              Join Class
            </button>
          </form>
          {joinNotice && <p className="text-xs font-bold text-indigo-900">{joinNotice}</p>}
          <p className="text-[11px] text-slate-600">
            {firebaseUser
              ? `☁️ Cloud Sync Active (${firebaseUser.email ?? 'Signed in'})`
              : '💾 Progress saved locally and synced with server.'}
          </p>
        </section>
      </div>

      {/* M4: Saved Accessibility, Reading Level, Voice Speed & Gentle Streak Preferences */}
      <form onSubmit={handleSavePrefs} className="bg-white p-5 rounded-2xl border-2 border-slate-300 space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-950">
            {lang === 'hi' ? 'मेरी पठन और ऑडियो प्राथमिकताएँ (सहेजी हुई)' : 'My Display, Reading & Audio Preferences'}
          </h2>
          <p className="text-xs text-slate-700">
            Calm personal comfort settings — no public leaderboards or streak guilt. Streaks stay OFF unless you opt in.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <label className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-300 font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={prefs.dyslexia_font}
              onChange={(e) => setPrefs((p) => ({ ...p, dyslexia_font: e.target.checked }))}
            />
            Dyslexia-Friendly Spacing
          </label>
          <label className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-300 font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={prefs.high_contrast}
              onChange={(e) => setPrefs((p) => ({ ...p, high_contrast: e.target.checked }))}
            />
            High-Contrast Theme
          </label>
          <label className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-300 font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={prefs.line_length === 'narrow'}
              onChange={(e) => setPrefs((p) => ({ ...p, line_length: e.target.checked ? 'narrow' : 'standard' }))}
            />
            Narrow Column (58ch)
          </label>
          <label className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-300 font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={prefs.streaks_opt_in}
              onChange={(e) => setPrefs((p) => ({ ...p, streaks_opt_in: e.target.checked }))}
            />
            Optional Gentle Streak (Opt-In)
          </label>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label htmlFor="pref-line-spacing" className="block font-bold mb-1">Line Spacing</label>
            <select
              id="pref-line-spacing"
              value={prefs.line_spacing}
              onChange={(e) => setPrefs((p) => ({ ...p, line_spacing: e.target.value as 'normal' | 'relaxed' | 'wide' }))}
              className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-400 bg-white font-semibold"
            >
              <option value="normal">Normal (1.5)</option>
              <option value="relaxed">Relaxed (1.85)</option>
              <option value="wide">Wide (2.2)</option>
            </select>
          </div>
          <div>
            <label htmlFor="pref-reading-level" className="block font-bold mb-1">Explanation Reading Level</label>
            <select
              id="pref-reading-level"
              value={prefs.reading_level}
              onChange={(e) => setPrefs((p) => ({ ...p, reading_level: e.target.value as 'standard' | 'simple' }))}
              className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-400 bg-white font-semibold"
            >
              <option value="standard">Standard Textbook</option>
              <option value="simple">Simple Short Sentences</option>
            </select>
          </div>
          <div>
            <label htmlFor="pref-voice-speed" className="block font-bold mb-1">Voice Playback Speed</label>
            <select
              id="pref-voice-speed"
              value={String(prefs.voice_speed)}
              onChange={(e) => setPrefs((p) => ({ ...p, voice_speed: Number(e.target.value) }))}
              className="w-full min-h-[40px] px-2.5 rounded-lg border border-slate-400 bg-white font-semibold"
            >
              <option value="0.75">Slow (0.75x)</option>
              <option value="1">Normal (1.0x)</option>
              <option value="1.25">Fast (1.25x)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
          >
            Save Preferences
          </button>
          {prefSavedMsg && <span role="status" className="text-xs font-extrabold text-emerald-900">{prefSavedMsg}</span>}
        </div>
      </form>

      {/* 15-Rule Reference Drawer with Instant Practice */}
      {dna.all_rules && dna.all_rules.length > 0 && (
        <section className="bg-white p-5 rounded-2xl border-2 border-slate-300 space-y-3">
          <button
            type="button"
            aria-expanded={showAllRules}
            onClick={() => setShowAllRules((v) => !v)}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-400 text-sm font-bold text-slate-900"
          >
            {showAllRules ? s.hideAllRules : s.showAllRules}
          </button>

          {showAllRules && (
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
              {dna.all_rules.map((r) => (
                <li key={r.bug_id} className="p-3 rounded-xl bg-slate-50 border border-slate-300 text-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-700">#{r.number}</span>
                    <span className="font-bold px-2 py-0.5 rounded bg-white border border-slate-300">
                      {r.status === 'not_tested'
                        ? lang === 'hi'
                          ? 'अभी जाँच नहीं'
                          : 'Not yet seen'
                        : s.statusLabels[r.status as keyof typeof s.statusLabels] ?? r.status}
                    </span>
                  </div>
                  <p className="font-bold text-slate-950">{lang === 'hi' ? r.name_hi : r.name_en}</p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => void startInstantPractice(r.bug_id)}
                      className="text-emerald-800 underline font-bold"
                    >
                      Practise Now
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLesson(r.bug_id)}
                      className="text-indigo-800 underline font-semibold"
                    >
                      60s Lesson →
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
