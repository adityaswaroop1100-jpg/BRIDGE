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
import { GroundedAiTutorBox } from '../components/ui/GroundedAiTutorBox'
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

  const runHomeworkCheck = async (stepsToCheck: string) => {
    if (!stepsToCheck.trim()) return
    setHwBusy(true)
    setError('')
    try {
      const res = await api.checkHomework({
        student_id: studentId || undefined,
        steps_text: stepsToCheck,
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

  const handleCheckHomework = async (e: React.FormEvent) => {
    e.preventDefault()
    await runHomeworkCheck(homeworkText)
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
        const extracted = chosen.map((l) => l.latex).join('\n')
        setHomeworkText(extracted)
        if (extracted.trim()) {
          void runHomeworkCheck(extracted)
        } else {
          setHwResult(null)
        }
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
      <section className="bridge-glass-hero p-5 sm:p-7 rounded-[28px] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
              {lang === 'hi' ? 'होमवर्क और चरण जाँच (SymPy सत्यापित)' : 'Homework Step Checker & Algebra Solver'}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
              {lang === 'hi'
                ? 'अपना कोई भी बीजगणित प्रश्न जाँचें या बोर्ड अभ्यास प्रश्नों को हल करें।'
                : 'Check ANY algebra equation or notebook photo line-by-line, or drill board topics below.'}
            </p>
          </div>

          <div className="inline-flex rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-1">
            <button
              type="button"
              onClick={() => setCheckerMode('freeform')}
              aria-pressed={checkerMode === 'freeform'}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                checkerMode === 'freeform'
                  ? 'bg-[#1B4332] text-[#A7E86B] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {lang === 'hi' ? 'मेरा होमवर्क जाँचें' : 'My Own Homework'}
            </button>
            <button
              type="button"
              onClick={() => setCheckerMode('guided')}
              aria-pressed={checkerMode === 'guided'}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                checkerMode === 'guided'
                  ? 'bg-[#1B4332] text-[#A7E86B] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {lang === 'hi' ? 'बोर्ड अभ्यास प्रश्न' : 'Guided Topic Bank'}
            </button>
          </div>
        </div>

        {checkerMode === 'freeform' ? (
          <form onSubmit={handleCheckHomework} className="space-y-5">
            {/* 1-Click Presentation Demo Examples */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {lang === 'hi' ? 'त्वरित उदाहरण आज़माएँ:' : 'Try a 1-Click Example:'}
              </span>
              {[
                {
                  label: lang === 'hi' ? 'सर्वसमिका त्रुटि (x+4)²' : 'Identity Trap: (x+4)²',
                  steps: '(x + 4)^2\nx^2 + 16',
                },
                {
                  label: lang === 'hi' ? 'कोष्ठक चिह्न त्रुटि' : 'Bracket Sign Error',
                  steps: '2*(x - 3) + 4 = 10\n2*x - 3 + 4 = 10\n2*x = 9\nx = 9/2',
                },
                {
                  label: lang === 'hi' ? 'पक्षांतरण चिह्न त्रुटि' : 'Transposition Flip',
                  steps: '3*x - 7 = 14\n3*x = 14 - 7\nx = 7/3',
                },
                {
                  label: lang === 'hi' ? 'सही हल ✓' : 'Correct Solution ✓',
                  steps: '(x + 3)^2\nx^2 + 6*x + 9',
                },
              ].map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  disabled={hwBusy}
                  onClick={() => {
                    setHomeworkText(ex.steps)
                    setPhotoPreviewUrl(null)
                    void runHomeworkCheck(ex.steps)
                  }}
                  className="min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold border border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-secondary)] hover:border-[var(--border-accent)] hover:text-[var(--text-primary)] transition cursor-pointer disabled:opacity-50"
                >
                  {ex.label}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="freeform-steps" className="block text-sm font-bold text-[var(--text-primary)]">
                    {lang === 'hi'
                      ? 'अपने हल के सभी चरण (हर पंक्ति में एक चरण) लिखें:'
                      : 'Write your problem + every working step (one line per step):'}
                  </label>
                  {/* Math Quick-Insert Keypad */}
                  <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Insert math symbol">
                    {[
                      { label: 'x²', insert: '^2' },
                      { label: '( )', insert: '()' },
                      { label: '×', insert: '*' },
                      { label: '÷', insert: '/' },
                      { label: '=', insert: ' = ' },
                      { label: '√', insert: 'sqrt()' },
                    ].map((sym) => (
                      <button
                        key={sym.label}
                        type="button"
                        onClick={() => setHomeworkText((prev) => `${prev}${sym.insert}`)}
                        className="min-w-[30px] h-[28px] px-2 rounded-lg border border-[var(--border-glass)] bg-[var(--surface-pill)] text-xs font-mono font-bold text-[var(--text-primary)] hover:border-[var(--border-accent)] transition cursor-pointer"
                      >
                        {sym.label}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  id="freeform-steps"
                  rows={5}
                  value={homeworkText}
                  onChange={(e) => setHomeworkText(e.target.value)}
                  placeholder={'Line 1: (x + 4)^2\nLine 2: x^2 + 8*x + 16'}
                  className="w-full p-3.5 rounded-2xl border border-[var(--border-input)] font-mono text-sm text-[var(--text-primary)] bg-[var(--surface-input)] leading-relaxed"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    disabled={hwBusy || !homeworkText.trim()}
                    className="min-h-[44px] px-5 py-2.5 rounded-full bg-gradient-to-b from-[#B3F078] via-[#A0E264] to-[#82CC4E] text-[#0B1E14] font-extrabold text-sm shadow-[0_6px_18px_-4px_rgba(130,204,78,0.45)] hover:brightness-105 disabled:opacity-50 cursor-pointer transition"
                  >
                    {hwBusy
                      ? (lang === 'hi' ? 'SymPy से जाँच हो रही है…' : 'Verifying with SymPy…')
                      : (lang === 'hi' ? 'हर पंक्ति जाँचें व हल देखें →' : 'Check Every Line & Solve →')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHomeworkText('')
                      setHwResult(null)
                    }}
                    className="min-h-[44px] px-4 py-2.5 rounded-full bg-[var(--surface-pill)] border border-[var(--border-glass)] text-[var(--text-primary)] font-bold text-sm hover:border-[var(--border-accent)] cursor-pointer transition"
                  >
                    {lang === 'hi' ? 'साफ़ करें' : 'Clear'}
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[var(--surface-input)] border border-dashed border-[var(--border-glass)] flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="photo-upload-free" className="block text-sm font-bold text-[var(--text-primary)]">
                    {s.uploadPhotoLabel}
                  </label>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {lang === 'hi'
                      ? 'अपनी कॉपी की फोटो लें — Gemini 2.5 Flash Vision OCR हर पंक्ति मेमोरी में पढ़कर जाँचेगा (फोटो सेव नहीं होती)।'
                      : 'Snap your notebook page — Gemini 2.5 Flash Vision OCR reads your steps in memory (photo is never stored).'}
                  </p>
                </div>
                <div className="space-y-2">
                  <label className="min-h-[42px] w-full px-3.5 py-2 rounded-full bg-[#1B4332] hover:bg-[#13291E] text-[#A7E86B] border border-[#A7E86B]/40 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition">
                    <span>{busy ? (lang === 'hi' ? 'फोटो पढ़ी जा रही है…' : 'Reading photo…') : (lang === 'hi' ? 'कैमरे से फोटो लें' : 'Snap with Camera')}</span>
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
                    className="block w-full text-xs text-[var(--text-secondary)] file:mr-2.5 file:py-1.5 file:px-3 file:rounded-full file:border file:border-[var(--border-glass)] file:bg-[var(--surface-pill)] file:text-[var(--text-primary)] file:font-semibold"
                  />
                </div>
              </div>
            </div>

            {hwResult && (
              <div
                role="status"
                aria-live="polite"
                className="bridge-blueprint-plate p-4 sm:p-5 rounded-2xl space-y-4 text-white"
              >
                {/* Verdict Header + SymPy Verified Answer */}
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-white/12">
                  <div className="space-y-1">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider border ${
                        hwResult.is_valid
                          ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                          : 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                      }`}
                    >
                      {hwResult.is_valid
                        ? (lang === 'hi' ? '✓ सभी चरण सत्यापित' : '✓ All Steps Verified')
                        : (lang === 'hi' ? '⚠ चरण में गलती मिली' : '⚠ Mistake Pinpointed')}
                    </span>
                    <p className="font-bold text-sm sm:text-base text-[#FAF8F2] leading-snug">
                      {lang === 'hi' ? hwResult.feedback_hi : hwResult.feedback_en}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    {hwResult.expected_answer && (
                      <span className="rounded-xl bg-[#1B4332] border border-[#A7E86B]/50 text-[#A7E86B] font-mono text-xs font-extrabold px-3 py-1.5">
                        SymPy Answer: {hwResult.expected_answer}
                      </span>
                    )}
                    {hwResult.factored_form && hwResult.factored_form !== hwResult.expected_answer && (
                      <span className="rounded-xl bg-white/10 border border-white/20 text-[#E2EFE5] font-mono text-xs font-bold px-3 py-1.5">
                        Factored: {hwResult.factored_form}
                      </span>
                    )}
                  </div>
                </div>

                {/* Line-by-Line Microscope Timeline + Optional Photo Preview */}
                <div className={`grid gap-4 ${photoPreviewUrl ? 'md:grid-cols-2 items-start' : ''}`}>
                  {photoPreviewUrl && (
                    <div className="rounded-xl border border-white/15 bg-black/35 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#A7E86B]">
                          {lang === 'hi' ? 'स्कैन की गई कॉपी' : 'Snapped Notebook Page'}
                        </p>
                        <button
                          type="button"
                          onClick={() => setPhotoPreviewUrl(null)}
                          className="text-[11px] font-bold text-white/65 hover:text-white cursor-pointer"
                        >
                          {lang === 'hi' ? 'हटाएँ' : 'Remove'}
                        </button>
                      </div>
                      <img
                        src={photoPreviewUrl}
                        alt={lang === 'hi' ? 'छात्र द्वारा अपलोड किया गया हल' : 'Uploaded student solution'}
                        className="w-full max-h-64 object-contain rounded-lg bg-white/5"
                      />
                    </div>
                  )}

                  <ol className="space-y-2 font-mono text-xs sm:text-sm">
                    {hwResult.line_checks.map((lc) => (
                      <li
                        key={lc.line_no}
                        className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border ${
                          lc.status === 'broken'
                            ? 'bg-rose-500/20 border-rose-400/60 font-bold text-rose-100'
                            : lc.status === 'valid'
                              ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-100'
                              : 'bg-white/[0.06] border-white/12 text-[#E2EFE5]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="px-2 py-0.5 rounded-md bg-black/35 text-[11px] font-sans font-bold text-white/75">
                            L{lc.line_no}
                          </span>
                          <span>{lc.normalized}</span>
                        </span>
                        <span
                          className={`text-[11px] font-sans font-extrabold px-2.5 py-0.5 rounded-full ${
                            lc.status === 'broken'
                              ? 'bg-rose-500/35 text-rose-100'
                              : lc.status === 'valid'
                                ? 'bg-emerald-500/30 text-emerald-200'
                                : 'bg-white/10 text-white/75'
                          }`}
                        >
                          {lc.status === 'start'
                            ? 'Starting Line'
                            : lc.status === 'valid'
                              ? '✓ Valid Step'
                              : lc.status === 'broken'
                                ? '✗ Rule Broke Here'
                                : 'Check Syntax'}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                {hwResult.matched_bugs.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-amber-500/12 border border-amber-400/35 space-y-1">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                      Diagnosed Mistake Pattern: {lang === 'hi' ? hwResult.matched_bugs[0].name_hi : hwResult.matched_bugs[0].name_en}
                    </p>
                    <p className="text-xs sm:text-sm text-[#FAF8F2]/90 leading-relaxed">
                      {lang === 'hi' ? hwResult.matched_bugs[0].prerequisite_hi : hwResult.matched_bugs[0].prerequisite_en}
                    </p>
                  </div>
                )}

                {/* Full Correct Step-by-Step Worked Solution + Fix-It Similar Practice */}
                {(hwResult.correct_steps && hwResult.correct_steps.length > 0) && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1">
                    <div className="lg:col-span-7 rounded-xl border border-[#A7E86B]/30 bg-black/30 p-4 space-y-2.5">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#A7E86B]">
                        {lang === 'hi' ? 'सही चरणबद्ध हल (SymPy सत्यापित)' : 'Correct Step-by-Step Solution (SymPy Verified)'}
                      </p>
                      <ol className="space-y-2">
                        {hwResult.correct_steps.map((st) => (
                          <li key={st.label} className="rounded-lg bg-white/[0.05] border border-white/10 px-3 py-2 space-y-0.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-[#A7E86B]">{st.label}</span>
                              <code className="font-mono text-xs sm:text-sm font-bold text-white">{st.expr}</code>
                            </div>
                            <p className="text-[11px] text-[#B8CEBF]">{st.note}</p>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {hwResult.similar_problem && (
                      <div className="lg:col-span-5 rounded-xl border border-sky-400/30 bg-sky-950/30 p-4 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-extrabold uppercase tracking-wider text-sky-300">
                            {lang === 'hi' ? 'तुरंत सुधारें — मिलता-जुलता प्रश्न' : 'Fix It Now — Try a Similar Problem'}
                          </p>
                          <p className="font-mono text-sm sm:text-base font-extrabold text-white">
                            {hwResult.similar_problem.prompt}
                          </p>
                          <p className="text-xs text-sky-100/80 leading-relaxed">
                            {lang === 'hi' ? 'संकेत: ' : 'Hint: '}{hwResult.similar_problem.hint}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (!hwResult.similar_problem) return
                            setHomeworkText(hwResult.similar_problem.starter)
                            setHwResult(null)
                            document.getElementById('freeform-steps')?.focus()
                          }}
                          className="min-h-[38px] w-full px-3.5 py-2 rounded-full bg-gradient-to-b from-[#A7E86B] to-[#82CC4E] text-[#0D2016] text-xs font-extrabold cursor-pointer hover:brightness-105 transition"
                        >
                          {lang === 'hi' ? 'यह प्रश्न हल करें →' : 'Load & Solve This Practice Problem →'}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <GroundedAiTutorBox
                  mode="algebra_step"
                  lang={lang}
                  contextKey={`${homeworkText}-${hwResult.expected_answer}`}
                  titleEn="Ask AI Tutor to Explain This Step"
                  titleHi="इस चरण को सरल भाषा में समझने के लिए AI ट्यूटर से पूछें"
                  suggestions={
                    lang === 'hi'
                      ? ['सरल भाषा में समझाएँ', 'दैनिक जीवन का उदाहरण दें', 'यह नियम क्यों काम करता है?']
                      : ['Explain simply', 'Give a real-life analogy', 'Why does this rule work?']
                  }
                  context={{
                    broken_line:
                      hwResult.line_checks.find((lc) => lc.status === 'broken')?.normalized ?? '',
                    expected_answer: hwResult.expected_answer,
                    bug_name:
                      hwResult.matched_bugs[0]
                        ? (lang === 'hi' ? hwResult.matched_bugs[0].name_hi : hwResult.matched_bugs[0].name_en)
                        : '',
                    prerequisite:
                      hwResult.matched_bugs[0]
                        ? (lang === 'hi' ? hwResult.matched_bugs[0].prerequisite_hi : hwResult.matched_bugs[0].prerequisite_en)
                        : '',
                    feedback: lang === 'hi' ? hwResult.feedback_hi : hwResult.feedback_en,
                  }}
                />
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
              <div className="p-4 rounded-2xl bg-[var(--surface-accent)] border border-[var(--border-accent)]">
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent-violet-text)]">
                  {s.questionLabel} {activeIdx + 1} / {questions.length}
                </p>
                <p className="mt-1 text-lg sm:text-xl font-bold text-[var(--text-primary)] font-mono">
                  {lang === 'hi' ? currentQ.text_hi : currentQ.text}
                </p>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[var(--surface-input)] border border-[var(--border-glass)] space-y-3">
                <label htmlFor="photo-upload" className="block text-sm font-semibold text-[var(--text-primary)]">
                  {s.uploadPhotoLabel}
                </label>
                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                  className="block w-full text-sm text-[var(--text-secondary)] file:mr-3 file:py-2 file:px-4 file:rounded-full file:border file:border-[var(--border-glass)] file:bg-[var(--surface-pill)] file:text-[var(--text-primary)] file:font-semibold"
                />
                {presets.length > 0 && (
                  <details className="text-xs text-[var(--text-secondary)] pt-1">
                    <summary className="cursor-pointer font-semibold">Practice handwritten examples</summary>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {presets.map((pr) => (
                        <button
                          key={pr.id}
                          type="button"
                          disabled={busy}
                          onClick={() => handleLoadPreset(pr.id)}
                          className="min-h-[38px] px-3 py-1.5 rounded-full bg-[var(--surface-pill)] hover:border-[var(--border-accent)] border border-[var(--border-glass)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
                        >
                          {lang === 'hi' ? pr.label_hi : pr.label_en}
                        </button>
                      ))}
                    </div>
                  </details>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-[var(--surface-input)] border border-[var(--border-glass)] space-y-3">
                <label htmlFor="typed-steps" className="block text-sm font-semibold text-[var(--text-primary)]">
                  {s.typeStepsLabel}
                </label>
                <textarea
                  id="typed-steps"
                  rows={4}
                  value={typedText}
                  onChange={(e) => setTypedText(e.target.value)}
                  placeholder={'(x + 3)^2\nx^2 + 9'}
                  className="w-full p-3 rounded-xl border border-[var(--border-input)] bg-[var(--surface-pill)] font-mono text-sm text-[var(--text-primary)]"
                />
                <button
                  type="button"
                  disabled={busy || !typedText.trim()}
                  onClick={handleParseText}
                  className="min-h-[44px] px-5 py-2 rounded-full bg-gradient-to-r from-[#B8F27C] via-[#A7E86B] to-[#7DC946] text-[#0D2016] disabled:opacity-50 font-extrabold text-sm shadow-sm cursor-pointer"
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
            {lang === 'hi' ? 'त्रुटि विश्लेषण व अभ्यास ड्रिल खोलें →' : 'Open Mistake Proof & Confusion-Buster Drills →'}
          </button>
        </div>
      </section>
    </div>
  )
}
