import { useEffect, useRef, useState } from 'react'
import { api, type Language } from '../../api/client'
import { speakText } from '../../voice/speech'
import { IconCheckCircle, IconGraduation, IconVolume } from '../ui/Icons'
import { BridgeButton, GlassCard, ProgressRing } from '../ui/Primitives'

interface TeachBackTopic {
  id: string
  subject: 'Math' | 'Physics' | 'Biology'
  title_en: string
  title_hi: string
  prompt_en: string
  prompt_hi: string
  sample_en: string
  sample_hi: string
  rubric_points: string[]
}

const TEACH_BACK_TOPICS: TeachBackTopic[] = [
  {
    id: 'identity_2ab',
    subject: 'Math',
    title_en: 'Why (a + b)² ≠ a² + b²',
    title_hi: '(a + b)² ≠ a² + b² क्यों होता है?',
    prompt_en: 'Explain to a friend in 1–2 sentences why (a + b)² has an extra +2ab term.',
    prompt_hi: 'अपने दोस्त को 1–2 वाक्यों में समझाएँ कि (a + b)² में +2ab क्यों आता है।',
    sample_en: 'Because (a + b)² means (a + b) multiplied by (a + b), which gives a² + ab + ba + b², so we get two middle ab terms making a² + 2ab + b².',
    sample_hi: 'क्योंकि (a + b)² का अर्थ (a + b) × (a + b) है, जिससे a² + ab + ba + b² मिलता है और बीच में +2ab जुड़ता है।',
    rubric_points: [
      '(a + b)² means multiplying (a + b) by itself, not squaring each term separately.',
      'Expanding gives four products: a², ab, ba, and b², combining to a² + 2ab + b².',
    ],
  },
  {
    id: 'sign_flip',
    subject: 'Math',
    title_en: 'Why Signs Flip Across "="',
    title_hi: '"=" के दूसरी तरफ जाने पर चिह्न क्यों बदलता है?',
    prompt_en: 'Why does x - 5 = 12 become x = 12 + 5? Explain using the balance-scale idea.',
    prompt_hi: 'x - 5 = 12 से x = 12 + 5 कैसे बनता है? तराज़ू के उदाहरण से समझाएँ।',
    sample_en: 'An equation is like a balanced scale, so to cancel -5 on the left we add +5 to both sides, keeping both sides equal and giving x = 12 + 5.',
    sample_hi: 'समीकरण तराज़ू जैसा है, इसलिए बाईं ओर से -5 हटाने के लिए दोनों पक्षों में +5 जोड़ते हैं जिससे x = 12 + 5 मिलता है।',
    rubric_points: [
      'Both sides of an equation must stay equal like a balanced scale.',
      'Applying the inverse operation (+5 to both sides) cancels -5 on the left.',
    ],
  },
  {
    id: 'prism_vibgyor',
    subject: 'Physics',
    title_en: 'Why Violet Bends More Than Red',
    title_hi: 'प्रिज़्म में बैंगनी रंग लाल से ज़्यादा क्यों मुड़ता है?',
    prompt_en: 'Explain in simple words why white light splits into VIBGYOR inside a glass prism.',
    prompt_hi: 'सरल शब्दों में समझाएँ कि काँच के प्रिज़्म में श्वेत प्रकाश VIBGYOR में क्यों बंटता है।',
    sample_en: 'White light contains 7 colours with different wavelengths; violet has the shortest wavelength so it slows down and bends the most in glass, while red bends the least.',
    sample_hi: 'श्वेत प्रकाश में 7 रंग होते हैं; बैंगनी की तरंगदैर्घ्य सबसे छोटी होती है इसलिए वह काँच में सबसे ज़्यादा मुड़ता है और लाल सबसे कम।',
    rubric_points: [
      'Different colours of light have different wavelengths and speeds in glass.',
      'Violet has the shortest wavelength and bends most; red has the longest wavelength and bends least.',
    ],
  },
  {
    id: 'pulmonary_exception',
    subject: 'Biology',
    title_en: 'Heart: Pulmonary Artery Exception',
    title_hi: 'हृदय: फुफ्फुसीय धमनी (Pulmonary Artery) का अपवाद',
    prompt_en: 'Why does the pulmonary artery carry deoxygenated blood even though most arteries carry oxygenated blood?',
    prompt_hi: 'जबकि अधिकांश धमनियाँ शुद्ध रक्त ले जाती हैं, फुफ्फुसीय धमनी अशुद्ध रक्त क्यों ले जाती है?',
    sample_en: 'Arteries are defined by direction—carrying blood away from the heart—so the pulmonary artery carries deoxygenated blood from the right ventricle to the lungs to pick up oxygen.',
    sample_hi: 'धमनियाँ हृदय से बाहर रक्त ले जाती हैं, इसलिए फुफ्फुसीय धमनी दाएँ निलय से अशुद्ध रक्त को ऑक्सीजन लेने के लिए फेफड़ों तक ले जाती है।',
    rubric_points: [
      'Arteries carry blood away from the heart (defined by direction, not oxygen).',
      'The pulmonary artery pumps deoxygenated blood from the right ventricle to the lungs for oxygenation.',
    ],
  },
  {
    id: 'ohms_law',
    subject: 'Physics',
    title_en: "Ohm's Law (V = IR)",
    title_hi: 'ओम का नियम (V = IR)',
    prompt_en: 'Explain how voltage (V), current (I), and resistance (R) affect each other in a circuit.',
    prompt_hi: 'सरल भाषा में समझाएँ कि परिपथ में विभवांतर (V), धारा (I) और प्रतिरोध (R) कैसे जुड़े हैं।',
    sample_en: 'At constant temperature, current is directly proportional to voltage (V = IR): increasing voltage pushes more current, while higher resistance opposes and reduces current.',
    sample_hi: 'स्थिर तापमान पर धारा विभवांतर के अनुक्रमानुपाती होती है (V = IR): वोल्टेज बढ़ाने पर धारा बढ़ती है और प्रतिरोध बढ़ाने पर घटती है।',
    rubric_points: [
      'At constant temperature, current I is directly proportional to potential difference V (V = IR).',
      'Higher resistance R reduces current for the same voltage.',
    ],
  },
]

const MASTERED_STORAGE_KEY = 'bridge_feynman_mastered_v1'

interface TeachBackResult {
  score: number
  verdict: 'mastered' | 'almost' | 'keep_going'
  nailed: string
  missing_link: string
  pro_summary: string
  engine: string
}

interface SpeechRecognitionLike {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

export function FeynmanTeachBackStudio({
  lang,
  studentId,
}: {
  lang: Language
  studentId: string
}) {
  const [selectedId, setSelectedId] = useState<string>(TEACH_BACK_TOPICS[0].id)
  const [explanation, setExplanation] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<TeachBackResult | null>(null)
  const [listening, setListening] = useState(false)
  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(`${MASTERED_STORAGE_KEY}:${studentId || 'guest'}`)
      return raw ? (JSON.parse(raw) as string[]) : []
    } catch {
      return []
    }
  })
  const recRef = useRef<SpeechRecognitionLike | null>(null)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(`${MASTERED_STORAGE_KEY}:${studentId || 'guest'}`)
      setMasteredIds(raw ? (JSON.parse(raw) as string[]) : [])
    } catch {
      setMasteredIds([])
    }
  }, [studentId])

  const topic = TEACH_BACK_TOPICS.find((item) => item.id === selectedId) ?? TEACH_BACK_TOPICS[0]

  const selectTopic = (id: string) => {
    setSelectedId(id)
    setResult(null)
    setExplanation('')
  }

  const toggleVoiceMic = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike
      webkitSpeechRecognition?: new () => SpeechRecognitionLike
    }
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition
    if (!Ctor) return

    if (listening && recRef.current) {
      recRef.current.stop()
      setListening(false)
      return
    }

    const rec = new Ctor()
    rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    rec.interimResults = false
    rec.continuous = false
    rec.onresult = (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript || ''
      if (spoken) {
        setExplanation((prev) => (prev ? `${prev.trim()} ${spoken}` : spoken))
      }
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    recRef.current = rec
    setListening(true)
    rec.start()
  }

  const handleEvaluate = async () => {
    const text = explanation.trim()
    if (text.length < 3 || loading) return
    setLoading(true)
    try {
      const res = await api.evaluateTeachBack({
        topic_id: topic.id,
        topic_title: lang === 'hi' ? topic.title_hi : topic.title_en,
        concept_prompt: lang === 'hi' ? topic.prompt_hi : topic.prompt_en,
        rubric_points: topic.rubric_points,
        student_explanation: text,
        lang,
      })
      setResult(res)
      if (res.score >= 80 && !masteredIds.includes(topic.id)) {
        const next = [...masteredIds, topic.id]
        setMasteredIds(next)
        try {
          window.localStorage.setItem(
            `${MASTERED_STORAGE_KEY}:${studentId || 'guest'}`,
            JSON.stringify(next),
          )
        } catch {
          // ignore storage errors
        }
      }
    } catch {
      // ignore — backend has deterministic offline fallback
    } finally {
      setLoading(false)
    }
  }

  const micSupported =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
        (window as unknown as Record<string, unknown>).webkitSpeechRecognition,
    )

  return (
    <GlassCard variant="hero" className="p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider bg-[#A7E86B]/18 border border-[#A7E86B]/45 text-[#C6F695]">
              <IconGraduation size={13} />
              {lang === 'hi' ? 'फ़ाइनमैन टीच-बैक स्टूडियो' : 'Feynman Teach-Back Studio'}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-sky-500/15 border border-sky-400/35 text-sky-200">
              {lang === 'hi' ? 'बोलें या लिखें • EN / हिन्दी / Hinglish' : 'Speak or Type • EN / Hindi / Hinglish'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">
            {lang === 'hi'
              ? 'खुद समझाएँ — सबसे पक्का सीखें'
              : 'Explain It Back to Master It (90% Retention)'}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            {lang === 'hi'
              ? 'किसी अवधारणा को अपने शब्दों में बोलकर या लिखकर समझाएँ — Gemini AI तुरंत आपकी स्पष्टता स्कोर और छूटा हुआ बिंदु बताएगा।'
              : 'Teach a concept in your own words by voice or text — Gemini 2.5 Flash scores your clarity against verified CBSE rubrics.'}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#A7E86B]/40 bg-[var(--surface-input)] text-xs font-extrabold text-[var(--text-primary)] shrink-0">
          <IconCheckCircle size={15} />
          <span>
            {masteredIds.length}/{TEACH_BACK_TOPICS.length}{' '}
            {lang === 'hi' ? 'अवधारणाएँ पक्की' : 'Explained'}
          </span>
        </div>
      </div>

      {/* Topic Selector Pills */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Teach-back topics">
        {TEACH_BACK_TOPICS.map((item) => {
          const active = item.id === topic.id
          const done = masteredIds.includes(item.id)
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectTopic(item.id)}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                active
                  ? 'bg-[#A7E86B] text-[#091A11] border-[#A7E86B] font-extrabold shadow-sm'
                  : done
                    ? 'border-[#A7E86B]/50 bg-[#1B4332]/50 text-[#D5F8B2]'
                    : 'border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-secondary)] hover:border-[var(--border-accent)]'
              }`}
            >
              {done && <span aria-hidden="true">✓</span>}
              <span className="opacity-75 text-[10px] uppercase">{item.subject}</span>
              <span>{lang === 'hi' ? item.title_hi : item.title_en}</span>
            </button>
          )
        })}
      </div>

      {/* Main Split: Prompt + Voice/Text Input | Live Clarity Evaluation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-4 sm:p-5 space-y-3.5 flex flex-col justify-between">
          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent-amber-text)]">
              {lang === 'hi' ? 'आपकी चुनौती' : 'Your Teach-Back Prompt'}
            </p>
            <p className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
              {lang === 'hi' ? topic.prompt_hi : topic.prompt_en}
            </p>
          </div>

          <textarea
            rows={3}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder={
              lang === 'hi'
                ? 'यहाँ अपने शब्दों में लिखें या माइक दबाकर बोलें…'
                : 'Type in your own words (English, Hindi, or Hinglish) or tap Speak…'
            }
            aria-label="Your own-words explanation"
            className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--surface-glass-strong)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] resize-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {micSupported && (
                <button
                  type="button"
                  onClick={toggleVoiceMic}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                    listening
                      ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                      : 'border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] hover:border-[var(--border-accent)]'
                  }`}
                >
                  <IconVolume size={14} />
                  <span>
                    {listening
                      ? lang === 'hi'
                        ? 'सुन रहा है… रोकें'
                        : 'Listening… Stop'
                      : lang === 'hi'
                        ? 'बोलकर समझाएँ'
                        : 'Speak Answer'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setExplanation(lang === 'hi' ? topic.sample_hi : topic.sample_en)}
                className="min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-accent)] transition cursor-pointer"
              >
                {lang === 'hi' ? 'उदाहरण भरें' : 'Try Sample Answer'}
              </button>
            </div>

            <BridgeButton
              type="button"
              disabled={loading || explanation.trim().length < 3}
              onClick={() => void handleEvaluate()}
              className="min-h-[42px] px-5 py-1.5 text-xs"
            >
              {loading
                ? lang === 'hi'
                  ? 'जाँच हो रही है…'
                  : 'Scoring Clarity…'
                : lang === 'hi'
                  ? 'मेरी समझ जाँचें →'
                  : 'Check My Explanation →'}
            </BridgeButton>
          </div>
        </div>

        {/* Right: Clarity Score & Constructive Coaching */}
        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-4 sm:p-5 flex flex-col justify-between gap-3">
          {!result ? (
            <div className="my-auto text-center space-y-2.5 py-4">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-[#A7E86B]/15 border border-[#A7E86B]/35 flex items-center justify-center text-[#A7E86B] font-black text-lg">
                ?
              </div>
              <p className="text-sm font-extrabold text-[var(--text-primary)]">
                {lang === 'hi' ? 'सीखने का सबसे तेज़ तरीका: खुद सिखाना' : 'The Protégé Effect in Action'}
              </p>
              <p className="text-xs text-[var(--text-secondary)] max-w-xs mx-auto leading-relaxed">
                {lang === 'hi'
                  ? 'अपना उत्तर बोलें या लिखें (या "उदाहरण भरें" दबाएँ) और तुरंत 0–100% स्पष्टता स्कोर पाएँ।'
                  : 'Speak or type your explanation (or tap "Try Sample Answer") to get an instant 0–100% Clarity Score and one focused tip.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <ProgressRing
                    value={result.score}
                    label={lang === 'hi' ? 'स्पष्टता' : 'Clarity'}
                  />
                  <div>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                        result.verdict === 'mastered'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                          : result.verdict === 'almost'
                            ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                            : 'bg-sky-500/20 text-sky-200 border-sky-400/50'
                      }`}
                    >
                      {result.verdict === 'mastered'
                        ? lang === 'hi'
                          ? '✓ अवधारणा पक्की!'
                          : '✓ Concept Mastered!'
                        : result.verdict === 'almost'
                          ? lang === 'hi'
                            ? 'लगभग सही!'
                            : 'Almost There!'
                          : lang === 'hi'
                            ? 'अच्छी शुरुआत!'
                            : 'Good Start!'}
                    </span>
                    <p className="text-[10.5px] text-[var(--text-muted)] mt-1 font-mono">
                      {result.engine}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    speakText(`${result.nailed} ${result.missing_link} ${result.pro_summary}`, lang)
                  }
                  className="min-h-[36px] px-3 py-1 rounded-full border border-[var(--border-glass)] bg-[var(--surface-pill)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--border-accent)] cursor-pointer inline-flex items-center gap-1"
                >
                  <IconVolume size={13} />
                  <span>{lang === 'hi' ? 'सुनें' : 'Listen'}</span>
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-emerald-500/12 border border-emerald-400/30 text-[var(--text-primary)]">
                  <strong className="text-emerald-300 block mb-0.5">
                    ✓ {lang === 'hi' ? 'आपने बढ़िया समझाया:' : 'What You Nailed:'}
                  </strong>
                  {result.nailed}
                </div>
                <div className="p-2.5 rounded-xl bg-amber-500/12 border border-amber-400/30 text-[var(--text-primary)]">
                  <strong className="text-amber-200 block mb-0.5">
                    💡 {lang === 'hi' ? 'एक और बिंदु:' : 'One Missing Link:'}
                  </strong>
                  {result.missing_link}
                </div>
                <div className="p-2.5 rounded-xl bg-sky-500/12 border border-sky-400/30 text-[var(--text-primary)]">
                  <strong className="text-sky-300 block mb-0.5">
                    ★ {lang === 'hi' ? 'बोर्ड परीक्षा सार:' : 'Board-Ready Takeaway:'}
                  </strong>
                  {result.pro_summary}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  )
}
