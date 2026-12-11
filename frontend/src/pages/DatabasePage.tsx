import type { User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { api, type DatabaseOverviewResponse, type Language, type Mode } from '../api/client'
import {
  fetchUserFirestoreSnapshot,
  type FirestoreWorkspaceSnapshot,
} from '../firebase/sync'
import { t } from '../i18n/translations'

interface Props {
  lang: Language
  onStudentCreated: () => Promise<void> | void
  onAnnounce: (msg: string) => void
  firebaseUser: User | null
  onSignInGoogle: () => void
}

type TableKey = keyof DatabaseOverviewResponse['tables']

export function DatabasePage({
  lang,
  onStudentCreated,
  onAnnounce,
  firebaseUser,
  onSignInGoogle,
}: Props) {
  const s = t(lang)
  const [data, setData] = useState<DatabaseOverviewResponse | null>(null)
  const [cloudData, setCloudData] = useState<FirestoreWorkspaceSnapshot | null>(null)
  const [cloudError, setCloudError] = useState('')
  const [activeTable, setActiveTable] = useState<TableKey>('students')

  // Add Student form
  const [studentName, setStudentName] = useState('')
  const [studentLang, setStudentLang] = useState<Language>(lang)
  const [studentMode, setStudentMode] = useState<Mode>('universal')

  // Add Question form
  const [qTopic, setQTopic] = useState<'brackets_and_signs' | 'quadratics'>('brackets_and_signs')
  const [qText, setQText] = useState('')
  const [qTextHi, setQTextHi] = useState('')
  const [qAnswer, setQAnswer] = useState('')
  const [qStep0, setQStep0] = useState('')
  const [statusMsg, setStatusMsg] = useState('')

  const refresh = async () => {
    const res = await api.getDbOverview()
    setData(res)
    if (firebaseUser) {
      try {
        setCloudError('')
        const snap = await fetchUserFirestoreSnapshot(firebaseUser)
        setCloudData(snap)
      } catch (e) {
        setCloudError(String(e))
      }
    } else {
      setCloudData(null)
    }
  }

  useEffect(() => {
    void refresh()
  }, [firebaseUser])

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!studentName.trim()) return
    const created = await api.createStudent({
      name: studentName.trim(),
      language: studentLang,
      mode: studentMode,
    })
    setStudentName('')
    await onStudentCreated()
    await refresh()
    const msg = `Saved learner "${created.name}" (${created.id}) in SQLite.`
    setStatusMsg(msg)
    onAnnounce(msg)
  }

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!qText.trim() || !qAnswer.trim() || !qStep0.trim()) return
    const created = await api.createQuestion({
      topic: qTopic,
      text: qText.trim(),
      text_hi: qTextHi.trim() || qText.trim(),
      correct_answer: qAnswer.trim(),
      solution_steps: [qStep0.trim(), qAnswer.trim()],
    })
    setQText('')
    setQTextHi('')
    setQAnswer('')
    setQStep0('')
    await refresh()
    const msg = `Saved question "${created.id}" in SQLite.`
    setStatusMsg(msg)
    onAnnounce(msg)
  }

  if (!data) {
    return <p className="p-6 bg-white rounded-xl border-2 border-slate-300">Loading database…</p>
  }

  const tableKeys: { key: TableKey; label: string; count: number }[] = [
    { key: 'students', label: 'students', count: data.counts.students },
    { key: 'questions', label: 'questions', count: data.counts.questions },
    { key: 'attempts', label: 'attempts', count: data.counts.attempts },
    { key: 'bug_records', label: 'bug_records', count: data.counts.bug_records },
    { key: 'retest_results', label: 'retest_results', count: data.counts.retest_results },
    { key: 'past_paper_links', label: 'past_paper_links', count: data.counts.past_paper_links },
  ]

  const rows = data.tables[activeTable] as Record<string, unknown>[]
  const columns = rows.length > 0 ? Object.keys(rows[0]) : []

  return (
    <div className="space-y-6">
      <section aria-labelledby="cloud-db-heading" className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-emerald-500 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="cloud-db-heading" className="text-lg sm:text-xl font-extrabold text-slate-950">
              ☁️ Firebase Cloud Firestore (bridge-ghci-27)
            </h2>
            {firebaseUser ? (
              <p className="text-sm font-semibold text-emerald-900 mt-1">
                Signed in as {firebaseUser.email} · UID: <span className="font-mono">{firebaseUser.uid}</span>
              </p>
            ) : (
              <p className="text-sm text-slate-700 mt-1">{s.cloudOptionalNote}</p>
            )}
          </div>
          {!firebaseUser && (
            <button
              type="button"
              onClick={onSignInGoogle}
              className="min-h-[44px] px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold"
            >
              {s.googleSignIn}
            </button>
          )}
        </div>

        {cloudError && (
          <p role="alert" className="text-xs font-semibold text-rose-900 bg-rose-50 p-2 rounded border border-rose-300">
            {cloudError}
          </p>
        )}

        {firebaseUser && cloudData && (
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300">
              <p className="text-xs font-bold text-emerald-950">Cloud Attempts</p>
              <p className="text-xl font-extrabold text-slate-950">{cloudData.attempts.length}</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300">
              <p className="text-xs font-bold text-emerald-950">Cloud Bug DNA</p>
              <p className="text-xl font-extrabold text-slate-950">{cloudData.bug_records.length}</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300">
              <p className="text-xs font-bold text-emerald-950">Cloud Retests</p>
              <p className="text-xl font-extrabold text-slate-950">{cloudData.retest_results.length}</p>
            </div>
          </div>
        )}
      </section>

      <section aria-labelledby="db-heading" className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 id="db-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950">
              🗄 {s.dbHeading}
            </h1>
            <p className="text-sm text-slate-700 mt-1">{s.dbSubtext}</p>
            <p className="text-xs font-mono text-slate-600 mt-1">
              {data.engine} · {data.database_url}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-bold"
          >
            ↻ Refresh DB
          </button>
        </div>

        {statusMsg && (
          <div role="status" aria-live="polite" className="p-3 rounded-xl bg-emerald-50 border-2 border-emerald-500 text-emerald-950 text-sm font-bold">
            ✓ {statusMsg}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {tableKeys.map((tb) => {
            const selected = activeTable === tb.key
            return (
              <button
                key={tb.key}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveTable(tb.key)}
                className={`min-h-[56px] p-3 rounded-xl border-2 text-left transition ${
                  selected
                    ? 'bg-indigo-700 text-white border-indigo-700'
                    : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <p className="text-xs font-mono font-bold">{tb.label}</p>
                <p className="text-xl font-extrabold">{tb.count}</p>
              </button>
            )
          })}
        </div>
      </section>

      <div className="grid md:grid-cols-2 gap-5">
        <form onSubmit={handleAddStudent} className="bg-white p-5 rounded-2xl border-2 border-slate-300 space-y-3">
          <h2 className="text-lg font-extrabold text-slate-950">{s.addStudentHeading}</h2>
          <div>
            <label htmlFor="new-student-name" className="block text-xs font-bold text-slate-800 mb-1">
              Name
            </label>
            <input
              id="new-student-name"
              type="text"
              required
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="e.g. Priya"
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="new-student-lang" className="block text-xs font-bold text-slate-800 mb-1">
                Language
              </label>
              <select
                id="new-student-lang"
                value={studentLang}
                onChange={(e) => setStudentLang(e.target.value as Language)}
                className="w-full min-h-[44px] px-2 py-2 rounded-lg border-2 border-slate-400 text-sm bg-white"
              >
                <option value="hi">Hindi (hi)</option>
                <option value="en">English (en)</option>
              </select>
            </div>
            <div>
              <label htmlFor="new-student-mode" className="block text-xs font-bold text-slate-800 mb-1">
                Mode
              </label>
              <select
                id="new-student-mode"
                value={studentMode}
                onChange={(e) => setStudentMode(e.target.value as Mode)}
                className="w-full min-h-[44px] px-2 py-2 rounded-lg border-2 border-slate-400 text-sm bg-white"
              >
                <option value="universal">Universal</option>
                <option value="voice">Voice-First</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm"
          >
            + Save Learner
          </button>
        </form>

        <form onSubmit={handleAddQuestion} className="bg-white p-5 rounded-2xl border-2 border-slate-300 space-y-3">
          <h2 className="text-lg font-extrabold text-slate-950">{s.addQuestionHeading}</h2>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="new-q-topic" className="block text-xs font-bold text-slate-800 mb-1">
                Topic
              </label>
              <select
                id="new-q-topic"
                value={qTopic}
                onChange={(e) => setQTopic(e.target.value as 'brackets_and_signs' | 'quadratics')}
                className="w-full min-h-[44px] px-2 py-2 rounded-lg border-2 border-slate-400 text-sm bg-white"
              >
                <option value="brackets_and_signs">Brackets &amp; Signs</option>
                <option value="quadratics">Quadratics</option>
              </select>
            </div>
            <div>
              <label htmlFor="new-q-step0" className="block text-xs font-bold text-slate-800 mb-1">
                Start Expression / Equation
              </label>
              <input
                id="new-q-step0"
                type="text"
                required
                value={qStep0}
                onChange={(e) => setQStep0(e.target.value)}
                placeholder="(x + 6)^2"
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 font-mono text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="new-q-text" className="block text-xs font-bold text-slate-800 mb-1">
                Prompt (English)
              </label>
              <input
                id="new-q-text"
                type="text"
                required
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder="Expand: (x + 6)^2"
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 text-sm"
              />
            </div>
            <div>
              <label htmlFor="new-q-ans" className="block text-xs font-bold text-slate-800 mb-1">
                Correct Answer
              </label>
              <input
                id="new-q-ans"
                type="text"
                required
                value={qAnswer}
                onChange={(e) => setQAnswer(e.target.value)}
                placeholder="x^2 + 12*x + 36"
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 font-mono text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="new-q-hi" className="block text-xs font-bold text-slate-800 mb-1">
              Prompt (Hindi optional)
            </label>
            <input
              id="new-q-hi"
              type="text"
              value={qTextHi}
              onChange={(e) => setQTextHi(e.target.value)}
              placeholder="विस्तार कीजिए: (x + 6)^2"
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 text-sm"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm"
          >
            + Save Question
          </button>
        </form>
      </div>

      <section aria-label={`Rows in ${activeTable}`} className="bg-white p-5 rounded-2xl border-2 border-slate-300 space-y-3">
        <h2 className="text-lg font-extrabold text-slate-950 font-mono">
          Table: {activeTable} ({rows.length} shown)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-slate-400 bg-slate-100">
                {columns.map((col) => (
                  <th key={col} scope="col" className="p-2.5 font-extrabold text-slate-950 font-mono">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="border-b border-slate-200 hover:bg-slate-50">
                  {columns.map((col) => {
                    const val = row[col]
                    const display =
                      val === null || val === undefined
                        ? '—'
                        : typeof val === 'object'
                        ? JSON.stringify(val)
                        : String(val)
                    return (
                      <td key={col} className="p-2.5 font-mono text-xs text-slate-900 max-w-xs break-words">
                        {display}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
