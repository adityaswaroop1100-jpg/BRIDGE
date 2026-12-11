import type { User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import {
  api,
  type ConfirmResponse,
  type HandwritingPreset,
  type Language,
  type ParsedLine,
  type Question,
  type Topic,
} from '../api/client'
import { StepConfirmEditor } from '../components/StepConfirmEditor'
import { saveAttemptToFirestore } from '../firebase/sync'
import { t } from '../i18n/translations'
import { compressImageFile } from '../utils/imageCompress'

interface Props {
  studentId: string
  topic: Topic
  onChangeTopic: (t: Topic) => void
  lang: Language
  onDiagnoseDone: () => void
  onAnnounce: (msg: string) => void
  firebaseUser?: User | null
}

export function DiagnosticPage({
  studentId,
  topic,
  onChangeTopic,
  lang,
  onDiagnoseDone,
  onAnnounce,
  firebaseUser,
}: Props) {
  const s = t(lang)
  const [checkerMode, setCheckerMode] = useState<'freeform' | 'guided'>('freeform')

  // Mode 1: Free-form student homework solver & step verifier
  const [homeworkText, setHomeworkText] = useState('(x + 4)^2\nx^2 + 16')
  const [hwResult, setHwResult] = useState<Awaited<ReturnType<typeof api.checkHomework>> | null>(null)
  const [hwBusy, setHwBusy] = useState(false)
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null)

  // Mode 2: Guided question bank + notebook photo upload
  const [questions, setQuestions] = useState<Question[]>([])
  const [activeIdx, setActiveIdx] = useState(0)
  const [presets, setPresets] = useState<HandwritingPreset[]>([])
  const [typedText, setTypedText] = useState('')
  const [parsedLines, setParsedLines] = useState<ParsedLine[] | null>(null)
  const [lastInputType, setLastInputType] = useState<'typed' | 'photo'>('typed')
  const [confirmResult, setConfirmResult] = useState<ConfirmResponse | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .getQuestions(topic, lang)
      .then((res) => {
        setQuestions(res.questions)
        setActiveIdx(0)
        setParsedLines(null)
        setConfirmResult(null)
      })
      .catch((e) => setError(String(e)))
  }, [topic, lang])

  useEffect(() => {
    api.getPresets().then((res) => setPresets(res.presets)).catch(() => {})
  }, [])

  const currentQ = questions[activeIdx]

  const handleCheckHomework = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!homeworkText.trim()) return
    setHwBusy(true)
    setError('')
    try {
      const res = await api.checkHomework({
        student_id: studentId || undefined,
        steps_text: homeworkText,
        lang,
        save: true,
      })
      setHwResult(res)
      onAnnounce(lang === 'hi' ? res.feedback_hi : res.feedback_en)
    } catch (err) {
      setError(String(err))
    } finally {
      setHwBusy(false)
    }
  }

  const handleParseText = async () => {
    if (!typedText.trim()) return
    setBusy(true)
    setError('')
    try {
      const res = await api.parseText(typedText, lang, 'typed')
      setParsedLines(res.lines)
      setLastInputType('typed')
      setConfirmResult(null)
      onAnnounce(`${res.lines.length} steps read. Please confirm.`)
    } catch (e) {
      setError(String(e))
    } finally {
      setBusy(false)
    }
  }

  const handleLoadPreset = async (presetId: string) => {
    setBusy(true)
    setError('')
    try {
      const res = await api.parsePreset(presetId, lang)
      setParsedLines(res.lines)
      setLastInputType('photo')
      setConfirmResult(null)
      if (res.question_id) {
        const foundIdx = questions.findIndex((q) => q.id === res.question_id)
        if (foundIdx >= 0) setActiveIdx(foundIdx)
      }
      onAnnounce(`${res.lines.length} handwritten steps read.`)
    } catch (e) {
      setError(String(e))
    } finally {
      setBusy(false)
    }
  }

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const preview = URL.createObjectURL(file)
      setPhotoPreviewUrl((old) => {
        if (old) URL.revokeObjectURL(old)
        return preview
      })
      const compressed = await compressImageFile(file)
      const res = await api.parseImage(compressed, lang)
      if (checkerMode === 'freeform') {
        const mathOnly = res.lines.filter((l) => l.is_math === true)
        const chosen = mathOnly.length > 0 ? mathOnly : res.lines
        setHomeworkText(chosen.map((l) => l.latex).join('\n'))
        setHwResult(null)
      } else {
        setParsedLines(res.lines)
        setLastInputType('photo')
        setConfirmResult(null)
      }
      onAnnounce(`${res.lines.length} handwritten steps read from photo.`)
    } catch (e) {
      setError(String(e))
    } finally {
      setBusy(false)
    }
  }

  const handleConfirmSubmit = async () => {
    if (!currentQ || !parsedLines) return
    setBusy(true)
    setError('')
    try {
      const res = await api.confirmAttempt({
        student_id: studentId,
        question_id: currentQ.id,
        input_type: lastInputType,
        steps: parsedLines.map((l) => l.latex),
      })
      setConfirmResult(res)
      if (firebaseUser) {
        void saveAttemptToFirestore(firebaseUser, res.attempt_id, {
          question_id: res.question_id,
          input_type: 'typed',
          steps: res.steps,
          final_answer: res.final_answer,
          is_correct: res.is_correct,
          broken_step_index: res.broken_step_index,
          matching_bug_ids: res.matching_bug_ids,
          created_at: new Date().toISOString(),
        }).catch(() => {})
      }
      onAnnounce(
        res.is_correct
          ? s.savedCorrect
          : `${s.savedBroken} ${res.broken_step_index !== null ? res.broken_step_index + 1 : '?'}`,
      )
    } catch (e) {
      setError(String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <section className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-950">
              {lang === 'hi' ? 'होमवर्क और चरण जाँच (SymPy सत्यापित)' : 'Homework Step Checker & Algebra Solver'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
              {lang === 'hi'
                ? 'अपना कोई भी बीजगणित प्रश्न जाँचें या बोर्ड अभ्यास प्रश्नों को हल करें।'
                : 'Check ANY algebra equation or notebook photo line-by-line, or drill board topics below.'}
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setCheckerMode('freeform')}
              aria-pressed={checkerMode === 'freeform'}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold ${
                checkerMode === 'freeform' ? 'bg-indigo-700 text-white shadow-sm' : 'text-slate-700'
              }`}
            >
              {lang === 'hi' ? 'मेरा होमवर्क जाँचें' : 'My Own Homework'}
            </button>
            <button
              type="button"
              onClick={() => setCheckerMode('guided')}
              aria-pressed={checkerMode === 'guided'}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold ${
                checkerMode === 'guided' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-700'
              }`}
            >
              {lang === 'hi' ? 'बोर्ड अभ्यास प्रश्न' : 'Guided Topic Bank'}
            </button>
          </div>
        </div>

        {checkerMode === 'freeform' ? (
          <form onSubmit={handleCheckHomework} className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="freeform-steps" className="text-sm font-bold text-slate-950">
                    {lang === 'hi'
                      ? 'अपने हल के सभी चरण (हर पंक्ति में एक चरण) लिखें:'
                      : 'Write your problem + every working step (one line per step):'}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setHomeworkText('2*(x - 3) + 4 = 10\n2*x - 3 + 4 = 10\n2*x = 9\nx = 9/2')
                      setHwResult(null)
                    }}
                    className="text-xs font-bold text-indigo-800 hover:underline"
                  >
                    Load bracket mistake example
                  </button>
                </div>
                <textarea
                  id="freeform-steps"
                  rows={5}
                  value={homeworkText}
                  onChange={(e) => setHomeworkText(e.target.value)}
                  placeholder={'Line 1: (x + 4)^2\nLine 2: x^2 + 8*x + 16'}
                  className="w-full p-3.5 rounded-xl border-2 border-slate-400 font-mono text-sm text-slate-950 bg-slate-50 focus:bg-white"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={hwBusy || !homeworkText.trim()}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm disabled:opacity-50"
                  >
                    {hwBusy ? 'Verifying with SymPy…' : 'Check Every Line & Solve'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHomeworkText('')}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white border-2 border-slate-300 text-slate-800 font-bold text-sm"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-300 space-y-3">
                <label htmlFor="photo-upload-free" className="block text-sm font-bold text-slate-900">
                  📷 {s.uploadPhotoLabel}
                </label>
                <p className="text-xs text-slate-700">
                  Snap your notebook page and SymPy will read the lines directly into the checker.
                </p>
                <label className="min-h-[44px] w-full px-3 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer">
                  <span>📸 {lang === 'hi' ? 'कैमरे से फोटो लें' : 'Snap with Camera'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handleFileUpload(e.target.files?.[0])}
                    className="sr-only"
                  />
                </label>
                <input
                  id="photo-upload-free"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                  className="block w-full text-xs text-slate-800 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-slate-900 file:text-white file:font-semibold"
                />
              </div>
            </div>

            {hwResult && (
              <div
                role="status"
                aria-live="polite"
                className={`p-4 sm:p-5 rounded-2xl border-2 space-y-3 ${
                  hwResult.is_valid
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                    : 'bg-rose-50 border-rose-500 text-rose-950'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-extrabold text-base">
                    {hwResult.is_valid ? '✓ ' : '⚠ '}
                    {lang === 'hi' ? hwResult.feedback_hi : hwResult.feedback_en}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {hwResult.expected_answer && (
                      <span className="rounded-lg bg-slate-900 text-white font-mono text-xs font-bold px-3 py-1">
                        Answer: {hwResult.expected_answer}
                      </span>
                    )}
                    {hwResult.factored_form && hwResult.factored_form !== hwResult.expected_answer && (
                      <span className="rounded-lg bg-indigo-800 text-white font-mono text-xs font-bold px-3 py-1">
                        Factored: {hwResult.factored_form}
                      </span>
                    )}
                  </div>
                </div>

                <div className={`grid gap-4 ${photoPreviewUrl ? 'md:grid-cols-2 items-start' : ''}`}>
                  {photoPreviewUrl && (
                    <div className="rounded-xl border-2 border-slate-300 bg-white p-2 space-y-1.5">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                        {lang === 'hi' ? 'स्कैन की गई कॉपी' : 'Snapped Notebook Page'}
                      </p>
                      <img
                        src={photoPreviewUrl}
                        alt={lang === 'hi' ? 'छात्र द्वारा अपलोड किया गया हल' : 'Uploaded student solution'}
                        className="w-full max-h-64 object-contain rounded-lg"
                      />
                    </div>
                  )}
                  <ol className="space-y-1.5 font-mono text-sm">
                  {hwResult.line_checks.map((lc) => (
                    <li
                      key={lc.line_no}
                      className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg border ${
                        lc.status === 'broken'
                          ? 'bg-rose-200 border-rose-700 font-bold text-rose-950'
                          : lc.status === 'valid'
                            ? 'bg-white border-emerald-500 text-emerald-950'
                            : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    >
                      <span>Line {lc.line_no}: {lc.normalized}</span>
                      <span className="text-xs font-sans font-extrabold">
                        {lc.status === 'start'
                          ? 'Starting Line'
                          : lc.status === 'valid'
                            ? '✓ Valid Step'
                            : lc.status === 'broken'
                              ? '✗ Broken Step'
                              : 'Unparsed'}
                      </span>
                    </li>
                  ))}
                  </ol>
                </div>

                {hwResult.matched_bugs.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-white border border-rose-300 space-y-1">
                    <p className="text-xs font-extrabold uppercase text-indigo-900">
                      Diagnosed Rule: {lang === 'hi' ? hwResult.matched_bugs[0].name_hi : hwResult.matched_bugs[0].name_en}
                    </p>
                    <p className="text-sm text-slate-800">
                      {lang === 'hi' ? hwResult.matched_bugs[0].prerequisite_hi : hwResult.matched_bugs[0].prerequisite_en}
                    </p>
                  </div>
                )}
              </div>
            )}
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Diagnostic questions">
                {questions.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIdx}
                    onClick={() => {
                      setActiveIdx(idx)
                      setParsedLines(null)
                      setConfirmResult(null)
                    }}
                    className={`min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-lg font-bold text-sm border-2 ${
                      idx === activeIdx
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-100 text-slate-900 border-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    Q{idx + 1}
                  </button>
                ))}
              </div>
              <div>
                <label htmlFor="diag-topic" className="sr-only">
                  {s.chooseTopic}
                </label>
                <select
                  id="diag-topic"
                  value={topic}
                  onChange={(e) => onChangeTopic(e.target.value as Topic)}
                  className="min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 bg-white font-semibold text-sm"
                >
                  <option value="brackets_and_signs">{s.topicBrackets}</option>
                  <option value="quadratics">{s.topicQuadratics}</option>
                  <option value="all">{s.topicAll}</option>
                </select>
              </div>
            </div>

            {currentQ && (
              <div className="p-4 rounded-xl bg-indigo-50 border-2 border-indigo-300">
                <p className="text-xs font-bold uppercase tracking-wide text-indigo-900">
                  {s.questionLabel} {activeIdx + 1} / {questions.length}
                </p>
                <p className="mt-1 text-lg sm:text-xl font-bold text-slate-950 font-mono">
                  {lang === 'hi' ? currentQ.text_hi : currentQ.text}
                </p>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-300 space-y-3">
                <label htmlFor="photo-upload" className="block text-sm font-bold text-slate-900">
                  📷 {s.uploadPhotoLabel}
                </label>
                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                  className="block w-full text-sm text-slate-800 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-slate-900 file:text-white file:font-semibold"
                />
                {presets.length > 0 && (
                  <details className="text-xs text-slate-700 pt-1">
                    <summary className="cursor-pointer font-semibold">Practice handwritten examples</summary>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {presets.map((pr) => (
                        <button
                          key={pr.id}
                          type="button"
                          disabled={busy}
                          onClick={() => handleLoadPreset(pr.id)}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white hover:bg-amber-50 border border-slate-400 text-xs font-bold text-slate-900"
                        >
                          {lang === 'hi' ? pr.label_hi : pr.label_en}
                        </button>
                      ))}
                    </div>
                  </details>
                )}
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-300 space-y-3">
                <label htmlFor="typed-steps" className="block text-sm font-bold text-slate-900">
                  ✏️ {s.typeStepsLabel}
                </label>
                <textarea
                  id="typed-steps"
                  rows={4}
                  value={typedText}
                  onChange={(e) => setTypedText(e.target.value)}
                  placeholder={'(x + 3)^2\nx^2 + 9'}
                  className="w-full p-3 rounded-lg border-2 border-slate-400 bg-white font-mono text-sm text-slate-950"
                />
                <button
                  type="button"
                  disabled={busy || !typedText.trim()}
                  onClick={handleParseText}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 text-white font-bold text-sm"
                >
                  {s.parseWorking}
                </button>
              </div>
            </div>

            {parsedLines && (
              <StepConfirmEditor
                lines={parsedLines}
                onChangeLines={setParsedLines}
                onConfirm={handleConfirmSubmit}
                lang={lang}
                submitting={busy}
              />
            )}

            {confirmResult && (
              <div
                role="status"
                aria-live="polite"
                className={`p-4 rounded-xl border-2 ${
                  confirmResult.is_correct
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                    : 'bg-rose-50 border-rose-500 text-rose-950'
                }`}
              >
                <p className="font-bold text-base">
                  {confirmResult.is_correct
                    ? `✓ ${s.savedCorrect}`
                    : `⚠ ${s.savedBroken} ${
                        confirmResult.broken_step_index !== null ? confirmResult.broken_step_index + 1 : '?'
                      }`}
                </p>
                {!confirmResult.is_correct && confirmResult.broken_step_index !== null && (
                  <ol className="mt-2 space-y-1 font-mono text-sm">
                    {confirmResult.steps.map((st, idx) => (
                      <li
                        key={idx}
                        className={`px-2 py-1 rounded ${
                          idx === confirmResult.broken_step_index
                            ? 'bg-rose-200 font-bold border border-rose-600'
                            : 'bg-white'
                        }`}
                      >
                        {idx + 1}. {st} {idx === confirmResult.broken_step_index ? '← ⚠' : ''}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            )}
          </div>
        )}

        {error && (
          <div role="alert" className="p-3 rounded-lg bg-rose-100 border-2 border-rose-500 text-rose-950 text-sm font-semibold">
            {error}
          </div>
        )}

        <div className="pt-4 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onDiagnoseDone}
            className="min-h-[48px] px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base"
          >
            🔬 {lang === 'hi' ? 'त्रुटि विश्लेषण व अभ्यास ड्रिल खोलें' : 'Open Mistake Proof & Confusion-Buster Drills'}
          </button>
        </div>
      </section>
    </div>
  )
}
