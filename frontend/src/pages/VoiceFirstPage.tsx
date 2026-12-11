import { useEffect, useRef, useState } from 'react'
import {
  api,
  type BugInfo,
  type CatchAnswerResponse,
  type CatchResponse,
  type Language,
  type LessonResponse,
} from '../api/client'
import { t } from '../i18n/translations'
import {
  isSpeechRecognitionSupported,
  speakText,
  startDictation,
  stopSpeaking,
} from '../voice/speech'

interface Props {
  studentId: string
  lang: Language
  onAnnounce: (msg: string) => void
}

export function VoiceFirstPage({ studentId, lang, onAnnounce }: Props) {
  const s = t(lang)
  const [spokenLinesDraft, setSpokenLinesDraft] = useState(
    'open bracket x plus 3 close bracket squared\nx squared plus 9',
  )
  const [listening, setListening] = useState(false)
  const [hwResult, setHwResult] = useState<Awaited<ReturnType<typeof api.checkHomework>> | null>(null)
  const [busy, setBusy] = useState(false)

  // Guided audio formula coach & mistake listener
  const [bugs, setBugs] = useState<BugInfo[]>([])
  const [selectedBugId, setSelectedBugId] = useState('square_of_sum')
  const [lesson, setLesson] = useState<LessonResponse | null>(null)
  const [catchData, setCatchData] = useState<CatchResponse | null>(null)
  const [catchResult, setCatchResult] = useState<CatchAnswerResponse | null>(null)
  const [playingLine, setPlayingLine] = useState<number | null>(null)

  const [voiceFeedback, setVoiceFeedback] = useState('')
  const [transcriptLog, setTranscriptLog] = useState<{ time: string; speaker: string; text: string }[]>([])

  const stopRecRef = useRef<(() => void) | null>(null)
  const catchPlayingRef = useRef(false)

  const pushTranscript = (speaker: string, msg: string) => {
    setVoiceFeedback(msg)
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    setTranscriptLog((prev) => [{ time, speaker, text: msg }, ...prev].slice(0, 12))
  }

  useEffect(() => {
    api.getBugs().then((res) => setBugs(res.bugs)).catch(() => {})
    return () => {
      stopRecRef.current?.()
      catchPlayingRef.current = false
      stopSpeaking()
    }
  }, [])

  useEffect(() => {
    setCatchResult(null)
    api.getLesson(selectedBugId, lang).then(setLesson).catch(() => {})
    api.getCatch(selectedBugId, lang).then(setCatchData).catch(() => {})
  }, [selectedBugId, lang])

  const handleStartMic = () => {
    setListening(true)
    setVoiceFeedback(s.listeningNow)
    stopRecRef.current = startDictation(
      lang,
      (transcript) => {
        setListening(false)
        setSpokenLinesDraft((prev) => (prev.trim() ? `${prev.trim()}\n${transcript}` : transcript))
        pushTranscript('You', transcript)
      },
      (err) => {
        setListening(false)
        pushTranscript('Tutor', err)
      },
    )
  }

  const handleVerifyAndSpeak = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!spokenLinesDraft.trim()) return
    setBusy(true)
    try {
      // First normalize natural speech phrases line by line
      const parsed = await api.parseText(spokenLinesDraft, lang, 'voice')
      const normalizedBlock = parsed.lines.map((l) => l.latex).join('\n')
      const res = await api.checkHomework({
        student_id: studentId || undefined,
        steps_text: normalizedBlock,
        lang,
        save: true,
      })
      setHwResult(res)
      const feedbackText = lang === 'hi' ? res.feedback_hi : res.feedback_en
      const ruleNote =
        res.matched_bugs.length > 0
          ? lang === 'hi'
            ? ` नियम: ${res.matched_bugs[0].prerequisite_hi}`
            : ` Tip: ${res.matched_bugs[0].prerequisite_en}`
          : ''
      const spokenMsg = `${feedbackText}${ruleNote}`
      pushTranscript('Tutor', spokenMsg)
      onAnnounce(spokenMsg)
      speakText(spokenMsg, lang)
    } finally {
      setBusy(false)
    }
  }

  const handleAudioCatch = () => {
    if (!catchData) return
    catchPlayingRef.current = true
    setCatchResult(null)
    const playLine = (idx: number) => {
      if (!catchPlayingRef.current || idx >= catchData.spoken_lines.length) {
        catchPlayingRef.current = false
        setPlayingLine(null)
        return
      }
      setPlayingLine(idx)
      const label = lang === 'hi' ? `पंक्ति ${idx + 1}: ` : `Line ${idx + 1}: `
      speakText(label + catchData.spoken_lines[idx], lang, () => {
        if (catchPlayingRef.current) {
          setTimeout(() => playLine(idx + 1), 650)
        }
      })
    }
    playLine(0)
  }

  const handleCatchStop = async (idx: number) => {
    catchPlayingRef.current = false
    stopSpeaking()
    setPlayingLine(null)
    if (!catchData) return
    const res = await api.answerCatch({
      student_id: studentId,
      bug_id: catchData.bug_id,
      selected_line_index: idx,
    })
    setCatchResult(res)
    const msg = res.correct
      ? s.catchSuccess
      : `${s.catchWrong} ${lang === 'hi' ? res.explanation_hi : res.explanation_en}`
    pushTranscript('Tutor', msg)
    onAnnounce(msg)
    speakText(msg, lang)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && catchPlayingRef.current && playingLine !== null) {
        e.preventDefault()
        e.stopPropagation()
        void handleCatchStop(playingLine)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [playingLine, catchData, studentId, lang])

  return (
    <div className="space-y-6">
      {/* 1-Step Voice & Speech Homework Tutor */}
      <section aria-labelledby="voice-heading" className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-indigo-500 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 id="voice-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950">
              🎙 {s.voiceHeading}
            </h1>
            <p className="text-sm text-slate-700 mt-1">
              {lang === 'hi'
                ? 'बोलकर या शब्दों में गणित लिखें — ट्यूटर उसे समीकरण में बदलकर जाँचता है और ज़ोर से समझाता है।'
                : 'Speak or type math in plain words (English or Hindi). BRIDGE converts it into algebra, checks every step, and reads the fix aloud.'}
            </p>
          </div>
          <button
            type="button"
            onClick={stopSpeaking}
            className="min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold"
          >
            ⏹ {s.stopAudio}
          </button>
        </div>

        <form onSubmit={handleVerifyAndSpeak} className="space-y-3 p-4 rounded-xl bg-slate-50 border-2 border-slate-300">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="voice-steps-input" className="text-sm font-bold text-slate-950">
              {lang === 'hi'
                ? 'बोलें या शब्दों/चिह्नों में चरण लिखें (प्रति पंक्ति एक चरण):'
                : 'Speak with Mic or type math phrases (one step per line):'}
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setSpokenLinesDraft(
                    lang === 'hi'
                      ? 'तीन x धन पाँच बराबर सत्रह\nतीन x बराबर सत्रह धन पाँच'
                      : 'three x plus five equals seventeen\nthree x equals seventeen plus five',
                  )
                }
                className="text-xs font-bold text-indigo-800 hover:underline"
              >
                {lang === 'hi' ? 'बोलने वाला उदाहरण भरें' : 'Load spoken-word example'}
              </button>
            </div>
          </div>

          <textarea
            id="voice-steps-input"
            rows={4}
            value={spokenLinesDraft}
            onChange={(e) => setSpokenLinesDraft(e.target.value)}
            placeholder="e.g. open bracket x plus 3 close bracket squared"
            className="w-full p-3 rounded-xl border-2 border-slate-400 bg-white font-mono text-sm text-slate-950"
          />

          <div className="flex flex-wrap gap-2.5">
            {isSpeechRecognitionSupported() && (
              <button
                type="button"
                onClick={handleStartMic}
                className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-sm ${
                  listening
                    ? 'bg-rose-700 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                🎙 {listening ? s.listeningNow : s.speakStepBtn}
              </button>
            )}
            <button
              type="submit"
              disabled={busy || !spokenLinesDraft.trim()}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm disabled:opacity-50"
            >
              {busy ? 'Checking…' : '🔊 Check Steps & Explain Aloud'}
            </button>
            <button
              type="button"
              onClick={() => {
                setSpokenLinesDraft('')
                setHwResult(null)
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white border-2 border-slate-300 text-slate-800 font-bold text-sm"
            >
              {s.clearStepsBtn}
            </button>
          </div>
        </form>

        {voiceFeedback && (
          <div role="status" aria-live="assertive" className="p-3.5 rounded-xl bg-amber-50 border-2 border-amber-500 text-slate-950 font-semibold text-sm">
            🔊 {voiceFeedback}
          </div>
        )}

        {hwResult && (
          <div className="p-4 rounded-xl bg-white border-2 border-indigo-200 space-y-2">
            <div className="flex flex-wrap justify-between gap-2 text-xs font-bold text-indigo-900">
              <span>Converted Algebra & Spoken Math Check</span>
              {hwResult.expected_answer && <span>Expected Answer: {hwResult.expected_answer}</span>}
            </div>
            <ul className="space-y-1.5 text-xs">
              {hwResult.line_checks.map((lc) => (
                <li
                  key={lc.line_no}
                  className={`p-2 rounded-lg border flex flex-wrap justify-between gap-2 ${
                    lc.status === 'broken' ? 'bg-rose-50 border-rose-400' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div>
                    <span className="font-mono font-bold text-slate-950">{lc.normalized}</span>
                    <span className="block text-slate-600 italic">Read aloud: "{lc.spoken}"</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(lc.spoken, lang)}
                    className="self-center px-2.5 py-1 rounded bg-slate-900 text-white font-bold"
                  >
                    🔊 Speak Line
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Audio Concept Coach & Spot-the-Mistake Ear Training */}
      <section className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-950">
              🎧 {lang === 'hi' ? 'ऑडियो नियम कोच व गलती पकड़ें अभ्यास' : 'Hands-Free Audio Rule Coach'}
            </h2>
            <p className="text-xs text-slate-700">
              Listen to any CBSE/ICSE algebra rule explained aloud or pause on the broken step (Spacebar).
            </p>
          </div>
          {bugs.length > 0 && (
            <select
              value={selectedBugId}
              onChange={(e) => setSelectedBugId(e.target.value)}
              aria-label="Select rule for audio coaching"
              className="min-h-[42px] px-3 py-1.5 rounded-lg border-2 border-slate-400 bg-white text-xs font-bold"
            >
              {bugs.map((b) => (
                <option key={b.id} value={b.id}>
                  #{b.number} — {lang === 'hi' ? b.name_hi : b.name_en}
                </option>
              ))}
            </select>
          )}
        </div>

        {lesson && (
          <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-extrabold text-slate-950 text-sm">{lesson.title}</p>
              <button
                type="button"
                onClick={() => speakText(lesson.spoken_text, lang)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-indigo-700 text-white text-xs font-bold"
              >
                🔊 {lang === 'hi' ? 'यह नियम सुनें' : 'Hear 60s Explanation'}
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-800">{lesson.body}</p>
          </div>
        )}

        {catchData && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleAudioCatch}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                ▶ {s.voiceCatchStart}
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {catchData.spoken_lines.map((line, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => void handleCatchStop(idx)}
                  className={`p-3 rounded-xl border-2 text-left text-xs font-bold ${
                    playingLine === idx
                      ? 'bg-amber-100 border-amber-600 text-slate-950'
                      : 'bg-slate-50 border-slate-300 text-slate-900 hover:border-indigo-400'
                  }`}
                >
                  Line {idx + 1}: <span className="font-mono">{catchData.lines[idx]}</span>
                  <span className="block text-[11px] font-normal text-slate-600 mt-0.5">
                    "{line}" — Tap if mistake is here
                  </span>
                </button>
              ))}
            </div>
            {catchResult && (
              <p className={`text-xs font-bold ${catchResult.correct ? 'text-emerald-800' : 'text-rose-800'}`}>
                {catchResult.correct
                  ? `✓ ${s.catchSuccess}`
                  : `✗ ${lang === 'hi' ? catchResult.explanation_hi : catchResult.explanation_en}`}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Accessible Live Visual Transcript */}
      <section className="p-4 rounded-xl bg-white border-2 border-slate-300 space-y-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
          Visual Audio Transcript (Screen Reader & Accessibility Log)
        </p>
        {transcriptLog.length === 0 ? (
          <p className="text-xs text-slate-600">No audio events yet — click Check Steps & Explain Aloud above.</p>
        ) : (
          <ul className="space-y-1.5 text-xs">
            {transcriptLog.map((entry, idx) => (
              <li key={idx} className="p-2 rounded bg-slate-50 border border-slate-200 flex justify-between gap-2">
                <span>
                  <strong className="text-indigo-900">{entry.speaker}:</strong> {entry.text}
                </span>
                <span className="text-slate-500 font-mono shrink-0">{entry.time}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
