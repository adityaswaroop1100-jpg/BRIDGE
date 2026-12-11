import type { User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { api, type DiagnoseResponse, type Language, type TwinQuestion } from '../api/client'
import { saveBugRecordToFirestore } from '../firebase/sync'
import { t } from '../i18n/translations'
import { speakText } from '../voice/speech'

interface Props {
  studentId: string
  lang: Language
  onSelectLessonBug: (bugId: string) => void
  onAnnounce: (msg: string) => void
  firebaseUser?: User | null
}

const CONFUSION_PRESETS = [
  {
    id: 'squares',
    label_en: '(x + a)^2 vs (a*x)^2 — Squares & Brackets',
    label_hi: '(x + a)^2 बनाम (a*x)^2 — वर्ग नियम',
    bugA: 'square_of_sum',
    bugB: 'coefficient_not_squared',
  },
  {
    id: 'signs',
    label_en: 'Transposition Sign vs Distributing Minus',
    label_hi: 'पक्षांतर चिह्न बनाम ऋणात्मक कोष्ठक',
    bugA: 'sign_not_flipped_on_transposition',
    bugB: 'negative_not_distributed',
  },
  {
    id: 'fractions',
    label_en: 'Cancelling Across + vs Dividing One Term',
    label_hi: 'योग में काटना बनाम केवल एक पद को भाग देना',
    bugA: 'cancel_across_addition',
    bugB: 'divide_one_term_only',
  },
  {
    id: 'quadratics',
    label_en: 'Zero-Product = c vs Flipping Factor Signs',
    label_hi: 'शून्य गुणन नियम बनाम मूल चिह्न त्रुटि',
    bugA: 'zero_product_misuse',
    bugB: 'root_sign_flip',
  },
]

export function DiagnosisResultPage({
  studentId,
  lang,
  onSelectLessonBug,
  onAnnounce,
  firebaseUser,
}: Props) {
  const s = t(lang)
  const [data, setData] = useState<DiagnoseResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [twinChoices, setTwinChoices] = useState<Record<number, string>>({})
  const [twinResult, setTwinResult] = useState<{
    winning_bug_id: string | null
    hits_a: number
    hits_b: number
    correct_count: number
  } | null>(null)
  const [reportedBugs, setReportedBugs] = useState<Record<string, boolean>>({})
  const [error, setError] = useState('')

  // On-demand Confusion-Buster Drill state (useful anytime even when not ambiguous!)
  const [drillMeta, setDrillMeta] = useState<{
    bugA: string
    bugB: string
    titleA: string
    titleB: string
  } | null>(null)
  const [drillQuestions, setDrillQuestions] = useState<TwinQuestion[]>([])
  const [drillAnswers, setDrillAnswers] = useState<Record<number, string>>({})
  const [drillFeedback, setDrillFeedback] = useState<Awaited<ReturnType<typeof api.submitRuleDrill>> | null>(null)
  const [drillBusy, setDrillBusy] = useState(false)

  const runDiagnosis = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.diagnose(studentId)
      setData(res)
      if (firebaseUser && res.verified.length > 0) {
        const nowIso = new Date().toISOString()
        for (const p of res.verified) {
          void saveBugRecordToFirestore(firebaseUser, {
            bug_id: p.bug_id,
            status: 'active',
            hits: p.hits,
            applicable_count: p.applicable_count,
            evidence_attempt_ids: p.evidence_attempt_ids,
            retest_due: null,
            repaired_at: null,
            found_at: nowIso,
          }).catch(() => {})
        }
      }
      if (res.verified.length > 0) {
        const first = res.verified[0]
        onAnnounce(lang === 'hi' ? first.proof_sentence_hi : first.proof_sentence_en)
      }
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void runDiagnosis()
  }, [studentId])

  const startConfusionDrill = async (bugA: string, bugB?: string) => {
    setDrillBusy(true)
    setDrillFeedback(null)
    setDrillAnswers({})
    try {
      const res = await api.generateRuleDrill({
        student_id: studentId,
        bug_a_id: bugA,
        bug_b_id: bugB,
        count: 3,
        lang,
      })
      setDrillMeta({
        bugA: res.bug_a.id,
        bugB: res.bug_b.id,
        titleA: lang === 'hi' ? res.bug_a.name_hi : res.bug_a.name_en,
        titleB: lang === 'hi' ? res.bug_b.name_hi : res.bug_b.name_en,
      })
      setDrillQuestions(res.questions)
    } catch (e) {
      setError(String(e))
    } finally {
      setDrillBusy(false)
    }
  }

  const handleSubmitDrill = async () => {
    if (!drillMeta || drillQuestions.length === 0) return
    setDrillBusy(true)
    try {
      const res = await api.submitRuleDrill({
        student_id: studentId,
        bug_a_id: drillMeta.bugA,
        bug_b_id: drillMeta.bugB,
        items: drillQuestions.map((q, idx) => ({
          expr: q.expr,
          correct_answer: q.correct_answer,
          bug_a_answer: q.bug_a_answer,
          bug_b_answer: q.bug_b_answer,
          student_answer: drillAnswers[idx] ?? q.choices[0],
        })),
      })
      setDrillFeedback(res)
      onAnnounce(`Scored ${res.correct_count} of ${res.total} on targeted drill.`)
    } catch (e) {
      setError(String(e))
    } finally {
      setDrillBusy(false)
    }
  }

  const handleSubmitTwins = async () => {
    if (!data || !data.twin_pair) return
    const items = data.twin_questions.map((q, idx) => ({
      expr: q.expr,
      correct_answer: q.correct_answer,
      bug_a_answer: q.bug_a_answer,
      bug_b_answer: q.bug_b_answer,
      student_answer: twinChoices[idx] ?? q.choices[0],
    }))
    try {
      const res = await api.answerTwins({
        student_id: studentId,
        bug_a_id: data.twin_pair[0],
        bug_b_id: data.twin_pair[1],
        items,
      })
      setTwinResult(res)
      onAnnounce(`Twin check complete. Primary rule: ${res.winning_bug_id ?? 'All correct'}`)
    } catch (e) {
      setError(String(e))
    }
  }

  if (loading) {
    return <p className="p-6 bg-white rounded-xl border-2 border-slate-300 font-semibold">Running SymPy proof check…</p>
  }

  return (
    <div className="space-y-6">
      <section aria-labelledby="proof-heading" className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 id="proof-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950">
            {s.proofTitle}
          </h1>
          <span className="px-3 py-1 rounded-full bg-emerald-100 border-2 border-emerald-600 text-emerald-950 text-xs font-extrabold">
            ✓ {s.sympyBadge}
          </span>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-lg bg-rose-100 border-2 border-rose-500 text-rose-950 font-semibold">
            {error}
          </div>
        )}

        {data && data.verified.length === 0 && (
          <p className="p-4 rounded-xl bg-slate-50 border border-slate-300 text-slate-800 text-sm">
            {s.noVerifiedYet} You can still run any Confusion-Buster practice set right below to test sharp algebra edge cases.
          </p>
        )}

        {data && data.verified.length > 0 && (
          <div className="space-y-4">
            {data.verified.map((proof) => (
              <article
                key={proof.bug_id}
                className="p-4 sm:p-5 rounded-xl bg-amber-50 border-2 border-amber-500 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-950">
                      {lang === 'hi' ? proof.name_hi : proof.name_en}
                    </h2>
                    <p className="mt-1 text-base font-bold text-indigo-950">
                      {lang === 'hi' ? proof.proof_sentence_hi : proof.proof_sentence_en}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        lang === 'hi'
                          ? `${proof.name_hi}। ${proof.proof_sentence_hi}`
                          : `${proof.name_en}. ${proof.proof_sentence_en}`,
                        lang,
                      )
                    }
                    className="min-h-[44px] px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold"
                  >
                    🔊 {s.readAloud}
                  </button>
                </div>

                <div className="text-sm text-slate-800">
                  <span className="font-bold">{s.prerequisiteLabel}: </span>
                  {lang === 'hi' ? proof.prerequisite_hi : proof.prerequisite_en}
                </div>

                {proof.matching_steps.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase text-slate-700">
                      Step-Level SymPy Evidence ({proof.hits}/{proof.applicable_count})
                    </p>
                    <ul className="space-y-1.5">
                      {proof.matching_steps.map((ms, idx) => (
                        <li key={idx} className="p-2.5 rounded-lg bg-white border border-amber-300 font-mono text-xs sm:text-sm">
                          <span>{ms.prev_line}</span>
                          <span className="mx-2 text-rose-700 font-bold">→ {ms.broken_line}</span>
                          <span className="text-xs font-sans font-bold text-rose-900 bg-rose-100 px-2 py-0.5 rounded">
                            Step {ms.broken_step_index + 1}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectLessonBug(proof.bug_id)}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm"
                  >
                    📖 {s.startLessonBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => void startConfusionDrill(proof.bug_id)}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm"
                  >
                    🎯 Practise 3 Similar Problems
                  </button>
                  <button
                    type="button"
                    disabled={reportedBugs[proof.bug_id]}
                    onClick={async () => {
                      await api.reportFeedback({
                        bug_id: proof.bug_id,
                        attempt_id: proof.evidence_attempt_ids[0],
                        report_type: 'wrong_diagnosis',
                        note: `Student reported diagnosis ${proof.bug_id} for review.`,
                      })
                      setReportedBugs((prev) => ({ ...prev, [proof.bug_id]: true }))
                      onAnnounce('Diagnosis flagged for teacher review.')
                    }}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50 border-2 border-slate-400 text-slate-900 font-bold text-xs disabled:opacity-60"
                  >
                    {reportedBugs[proof.bug_id] ? '✓ Flagged' : `⚑ ${s.reportWrongDiag}`}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Auto Ambiguity Disambiguation */}
      {data?.needs_twins && data.twin_questions.length > 0 && (
        <section aria-labelledby="twins-heading" className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-indigo-400 space-y-4">
          <h2 id="twins-heading" className="text-lg font-extrabold text-slate-950">
            🔀 {s.twinHeading}
          </h2>
          <p className="text-sm text-slate-800">{s.twinSubtext}</p>

          <div className="space-y-4">
            {data.twin_questions.map((tq, idx) => (
              <fieldset key={tq.id} className="p-4 rounded-xl bg-slate-50 border border-slate-300 space-y-2">
                <legend className="font-bold text-slate-950 px-1">
                  {idx + 1}. {lang === 'hi' ? tq.prompt_hi : tq.prompt_en}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {tq.choices.map((choice) => {
                    const selected = (twinChoices[idx] ?? '') === choice
                    return (
                      <button
                        key={choice}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setTwinChoices((prev) => ({ ...prev, [idx]: choice }))}
                        className={`min-h-[44px] px-4 py-2 rounded-lg border-2 font-mono text-sm font-bold ${
                          selected
                            ? 'bg-indigo-700 text-white border-indigo-700'
                            : 'bg-white text-slate-900 border-slate-400 hover:bg-slate-100'
                        }`}
                      >
                        {choice}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSubmitTwins}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm"
          >
            {s.submitTwins}
          </button>

          {twinResult && (
            <div role="status" aria-live="polite" className="p-3 rounded-lg bg-emerald-50 border-2 border-emerald-500 text-emerald-950 font-bold text-sm">
              {s.twinWinner} {twinResult.winning_bug_id ?? 'All correct! No confusion remaining.'}
            </div>
          )}
        </section>
      )}

      {/* Always-Useful On-Demand Confusion-Buster Practice Builder */}
      <section aria-labelledby="confusion-buster-heading" className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-indigo-300 space-y-4">
        <div>
          <h2 id="confusion-buster-heading" className="text-lg font-extrabold text-slate-950">
            🎯 {lang === 'hi' ? 'कन्फ्यूजन-बस्टर अभ्यास ड्रिल (तुरंत आज़माएँ)' : 'Confusion-Buster Practice (Train Confusable Exam Rules)'}
          </h2>
          <p className="text-sm text-slate-700 mt-0.5">
            {lang === 'hi'
              ? 'उन नियमों का 3-प्रश्न टेस्ट लें जिनमें छात्र सबसे ज़्यादा उलझते हैं — हर गलत विकल्प का कारण तुरंत जानें।'
              : 'Drill commonly confused algebra traps. Every distractor option reveals the exact rule trap if picked.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CONFUSION_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={drillBusy}
              onClick={() => void startConfusionDrill(p.bugA, p.bugB)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl border-2 text-xs font-bold ${
                drillMeta?.bugA === p.bugA
                  ? 'bg-indigo-700 text-white border-indigo-700'
                  : 'bg-slate-50 text-slate-900 border-slate-300 hover:border-indigo-400'
              }`}
            >
              {lang === 'hi' ? p.label_hi : p.label_en}
            </button>
          ))}
        </div>

        {drillMeta && drillQuestions.length > 0 && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-300 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-indigo-950">
              <span>Comparing: {drillMeta.titleA} vs {drillMeta.titleB}</span>
              <button
                type="button"
                onClick={() => void startConfusionDrill(drillMeta.bugA, drillMeta.bugB)}
                className="text-indigo-700 hover:underline"
              >
                ↻ Generate Fresh Numbers
              </button>
            </div>

            {drillQuestions.map((dq, idx) => (
              <fieldset key={dq.id} className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2">
                <legend className="font-bold text-sm text-slate-950 px-1">
                  {idx + 1}. {lang === 'hi' ? dq.prompt_hi : dq.prompt_en}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {dq.choices.map((ch) => {
                    const selected = drillAnswers[idx] === ch
                    return (
                      <button
                        key={ch}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setDrillAnswers((prev) => ({ ...prev, [idx]: ch }))}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-lg border-2 font-mono text-xs sm:text-sm font-bold ${
                          selected
                            ? 'bg-indigo-700 text-white border-indigo-700'
                            : 'bg-slate-50 text-slate-900 border-slate-300 hover:border-indigo-400'
                        }`}
                      >
                        {ch}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            ))}

            <button
              type="button"
              disabled={drillBusy}
              onClick={handleSubmitDrill}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm"
            >
              Check Answers & Reveal Trap Feedback
            </button>

            {drillFeedback && (
              <div className="space-y-2 pt-2">
                <p className="font-extrabold text-sm text-slate-950">
                  Score: {drillFeedback.correct_count} / {drillFeedback.total}{' '}
                  {drillFeedback.mastery_updated && '· ✓ Rule marked Mastered in My Progress!'}
                </p>
                {drillFeedback.item_feedback.map((fb, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-lg border text-xs ${
                      fb.is_correct
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                        : 'bg-rose-50 border-rose-400 text-rose-950'
                    }`}
                  >
                    <p className="font-bold font-mono">
                      Q{i + 1}: {fb.expr} → You picked: {fb.chosen}{' '}
                      {fb.is_correct ? '✓ Correct!' : `✗ Correct is: ${fb.correct_answer}`}
                    </p>
                    {!fb.is_correct && fb.hit_bug_name_en && (
                      <p className="mt-1">
                        Why that option tricked you: matches <strong>{lang === 'hi' ? fb.hit_bug_name_hi : fb.hit_bug_name_en}</strong> — {fb.tip_en}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
