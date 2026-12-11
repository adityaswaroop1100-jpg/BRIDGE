import type { User } from 'firebase/auth'
import { useEffect, useRef, useState } from 'react'
import {
  api,
  type BugInfo,
  type CatchAnswerResponse,
  type CatchResponse,
  type Language,
  type LessonResponse,
} from '../api/client'
import { saveBugRecordToFirestore } from '../firebase/sync'
import { t } from '../i18n/translations'
import { speakText, stopSpeaking } from '../voice/speech'

interface Props {
  studentId: string
  bugId: string
  onChangeBugId: (bugId: string) => void
  lang: Language
  onGoToDna: () => void
  onAnnounce: (msg: string) => void
  firebaseUser?: User | null
}

export function LessonCatchPage({
  studentId,
  bugId,
  onChangeBugId,
  lang,
  onGoToDna,
  onAnnounce,
  firebaseUser,
}: Props) {
  const s = t(lang)
  const [bugs, setBugs] = useState<BugInfo[]>([])
  const [lesson, setLesson] = useState<LessonResponse | null>(null)
  const [catchData, setCatchData] = useState<CatchResponse | null>(null)
  const [selectedLine, setSelectedLine] = useState<number | null>(null)
  const [catchResult, setCatchResult] = useState<CatchAnswerResponse | null>(null)
  const [audioLineIdx, setAudioLineIdx] = useState<number | null>(null)
  const audioPlayingRef = useRef(false)
  const [challengeActive, setChallengeActive] = useState(false)
  const [challengeSeconds, setChallengeSeconds] = useState(30)
  const [challengeScore, setChallengeScore] = useState({ caught: 0, total: 0 })

  useEffect(() => {
    api.getBugs().then((res) => setBugs(res.bugs)).catch(() => {})
  }, [])

  useEffect(() => {
    setSelectedLine(null)
    setCatchResult(null)
    setAudioLineIdx(null)
    audioPlayingRef.current = false
    api.getLesson(bugId, lang).then(setLesson).catch(() => {})
    api.getCatch(bugId, lang).then(setCatchData).catch(() => {})
    return () => {
      audioPlayingRef.current = false
      stopSpeaking()
    }
  }, [bugId, lang])

  useEffect(() => {
    if (!challengeActive) return
    if (challengeSeconds <= 0) {
      setChallengeActive(false)
      onAnnounce(
        lang === 'hi'
          ? `30-सेकंड चुनौती पूर्ण! आपने ${challengeScore.total} में से ${challengeScore.caught} त्रुटियाँ पकड़ीं।`
          : `30-Second Challenge complete! Caught ${challengeScore.caught} of ${challengeScore.total} bugs.`,
      )
      return
    }
    const timer = window.setTimeout(() => setChallengeSeconds((tSec) => tSec - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [challengeActive, challengeSeconds, challengeScore, lang, onAnnounce])

  const submitCatchLine = async (idx: number) => {
    audioPlayingRef.current = false
    stopSpeaking()
    setAudioLineIdx(null)
    setSelectedLine(idx)
    const res = await api.answerCatch({
      student_id: studentId,
      bug_id: bugId,
      selected_line_index: idx,
    })
    setCatchResult(res)
    if (challengeActive) {
      setChallengeScore((prev) => ({
        caught: prev.caught + (res.correct ? 1 : 0),
        total: prev.total + 1,
      }))
      if (bugs.length > 1) {
        const nextIdx = (bugs.findIndex((b) => b.id === bugId) + 1) % bugs.length
        window.setTimeout(() => {
          onChangeBugId(bugs[nextIdx].id)
        }, 700)
      }
    }
    if (firebaseUser && res.correct) {
      void saveBugRecordToFirestore(firebaseUser, {
        bug_id: bugId,
        status: 'repaired',
        hits: 2,
        applicable_count: 2,
        evidence_attempt_ids: [],
        retest_due: res.retest_due,
        repaired_at: null,
        found_at: new Date().toISOString(),
      }).catch(() => {})
    }
    const msg = res.correct
      ? s.catchSuccess
      : `${s.catchWrong} ${lang === 'hi' ? res.explanation_hi : res.explanation_en}`
    onAnnounce(msg)
    speakText(msg, lang)
  }

  const playLineByLine = () => {
    if (!catchData) return
    audioPlayingRef.current = true
    const playAt = (idx: number) => {
      if (!audioPlayingRef.current || idx >= catchData.spoken_lines.length) {
        audioPlayingRef.current = false
        setAudioLineIdx(null)
        return
      }
      setAudioLineIdx(idx)
      const prefix = lang === 'hi' ? `पंक्ति ${idx + 1}: ` : `Line ${idx + 1}: `
      speakText(prefix + catchData.spoken_lines[idx], lang, () => {
        if (audioPlayingRef.current) {
          setTimeout(() => playAt(idx + 1), 650)
        }
      })
    }
    playAt(0)
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && audioPlayingRef.current && audioLineIdx !== null) {
        e.preventDefault()
        e.stopPropagation()
        void submitCatchLine(audioLineIdx)
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [audioLineIdx, catchData, studentId, bugId, lang])

  return (
    <div className="space-y-6">
      {bugs.length > 0 && (
        <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="lesson-bug-select" className="text-sm font-bold text-slate-900">
            {s.selectBugLesson}:
          </label>
          <select
            id="lesson-bug-select"
            value={bugId}
            onChange={(e) => onChangeBugId(e.target.value)}
            className="flex-1 min-w-[240px] min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 bg-white text-sm font-semibold text-slate-950"
          >
            {bugs.map((b) => (
              <option key={b.id} value={b.id}>
                #{b.number} — {lang === 'hi' ? b.name_hi : b.name_en}
              </option>
            ))}
          </select>
        </div>
      )}

      {lesson && (
        <section aria-labelledby="lesson-heading" className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase text-indigo-800">{s.lessonHeading}</p>
              <h1 id="lesson-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950">
                {lesson.title}
              </h1>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => speakText(lesson.spoken_text, lang)}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-bold"
              >
                🔊 {s.readAloud}
              </button>
              <button
                type="button"
                onClick={stopSpeaking}
                className="min-h-[44px] px-3 py-2 rounded-lg bg-white border-2 border-slate-400 text-slate-900 text-sm font-bold"
              >
                ⏹ {s.stopAudio}
              </button>
            </div>
          </div>

          <p className="text-sm font-semibold text-slate-700">
            {s.prerequisiteLabel}: {lesson.prerequisite}
          </p>

          <p className="text-base leading-relaxed text-slate-900">{lesson.body}</p>

          <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-400">
            <p className="text-xs font-bold uppercase text-amber-950 mb-1">{s.everydayExample}</p>
            <p className="text-sm sm:text-base font-semibold text-slate-950">{lesson.example}</p>
          </div>
        </section>
      )}

      {catchData && (
        <section aria-labelledby="catch-heading" className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-indigo-400 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-indigo-50 border border-indigo-200 p-3">
            <div className="text-xs sm:text-sm font-bold text-slate-900">
              {challengeActive ? (
                <span data-testid="catch-challenge-timer">
                  ⏱️ {challengeSeconds}s {lang === 'hi' ? 'शेष' : 'left'} •{' '}
                  {lang === 'hi' ? 'पकड़ी गईं:' : 'Caught:'} {challengeScore.caught}/{challengeScore.total}
                </span>
              ) : challengeScore.total > 0 ? (
                <span>
                  ✓ {lang === 'hi' ? 'पिछली 30-सेकंड चुनौती:' : 'Last 30s Challenge:'} {challengeScore.caught}/{challengeScore.total}
                </span>
              ) : (
                <span>
                  ⚡ {lang === 'hi' ? '30-सेकंड त्रुटि-पकड़ चुनौती (टैप या Space दबाएँ)' : '30-Second Judge Challenge: tap the broken line fast'}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                if (challengeActive) {
                  setChallengeActive(false)
                } else {
                  setChallengeScore({ caught: 0, total: 0 })
                  setChallengeSeconds(30)
                  setChallengeActive(true)
                }
              }}
              className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold"
            >
              {challengeActive
                ? (lang === 'hi' ? 'चुनौती रोकें' : 'Stop Challenge')
                : (lang === 'hi' ? '⚡ 30-सेकंड चुनौती शुरू करें' : '⚡ Start 30s Challenge')}
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="catch-heading" className="text-xl font-extrabold text-slate-950">
                🕵️ {s.catchHeading}
              </h2>
              <p className="text-sm text-slate-800 mt-1">{catchData.prompt}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={playLineByLine}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-bold"
              >
                🎧 {s.voiceCatchStart}
              </button>
              {audioLineIdx !== null && (
                <button
                  type="button"
                  onClick={() => submitCatchLine(audioLineIdx)}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-sm font-extrabold"
                >
                  ✋ {s.voiceCatchStop}
                </button>
              )}
            </div>
          </div>

          <p className="text-sm font-semibold text-slate-700">{s.catchInstruction}</p>

          <div className="space-y-2">
            {catchData.lines.map((line, idx) => {
              const isAudioActive = audioLineIdx === idx
              const isSelected = selectedLine === idx
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => submitCatchLine(idx)}
                  aria-pressed={isSelected}
                  className={`w-full min-h-[52px] p-3.5 rounded-xl border-2 text-left flex items-center justify-between gap-3 font-mono text-base transition ${
                    isAudioActive
                      ? 'bg-amber-100 border-amber-600 text-slate-950 font-bold'
                      : isSelected
                      ? 'bg-indigo-50 border-indigo-700 text-slate-950 font-bold'
                      : 'bg-slate-50 border-slate-300 hover:bg-slate-100 text-slate-900'
                  }`}
                >
                  <span>
                    <span className="font-sans text-xs font-bold uppercase mr-3 px-2 py-0.5 rounded bg-white border border-slate-400">
                      {lang === 'hi' ? `पंक्ति ${idx + 1}` : `Line ${idx + 1}`}
                    </span>
                    {line}
                  </span>
                  <span className="font-sans text-xs text-slate-600 hidden sm:inline">
                    {catchData.spoken_lines[idx]}
                  </span>
                </button>
              )
            })}
          </div>

          {catchResult && (
            <div
              role="status"
              aria-live="polite"
              className={`p-4 rounded-xl border-2 space-y-2 ${
                catchResult.correct
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                  : 'bg-rose-50 border-rose-500 text-rose-950'
              }`}
            >
              <p className="font-extrabold text-base">
                {catchResult.correct ? `✓ ${s.catchSuccess}` : `✕ ${s.catchWrong}`}
              </p>
              <p className="text-sm">
                {lang === 'hi' ? catchResult.explanation_hi : catchResult.explanation_en}
              </p>
              {catchResult.correct && (
                <button
                  type="button"
                  onClick={onGoToDna}
                  className="min-h-[44px] mt-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm"
                >
                  🧬 {s.goToDna}
                </button>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
