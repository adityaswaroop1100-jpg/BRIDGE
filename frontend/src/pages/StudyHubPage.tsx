import { useEffect, useState } from 'react'
import { api, type Language, type StudyMaterialItem } from '../api/client'
import { speakText, stopSpeaking } from '../voice/speech'

interface Props {
  studentId: string
  lang: Language
  onOpenBugLesson: (bugId: string) => void
  onAnnounce: (msg: string) => void
}

type GradeFilter = 'all' | '8' | '9' | '10'

export function StudyHubPage({ studentId, lang, onOpenBugLesson, onAnnounce }: Props) {
  const [grade, setGrade] = useState<GradeFilter>('all')
  const [search, setSearch] = useState('')
  const [materials, setMaterials] = useState<StudyMaterialItem[]>([])
  const [openVideoIds, setOpenVideoIds] = useState<Record<string, boolean>>({})
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({})
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(`bridge_study_done_${studentId || 'guest'}`)
      return raw ? (JSON.parse(raw) as string[]) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      const raw = localStorage.getItem(`bridge_study_done_${studentId || 'guest'}`)
      setCompletedIds(raw ? (JSON.parse(raw) as string[]) : [])
    } catch {
      setCompletedIds([])
    }
  }, [studentId])

  useEffect(() => {
    api.getStudyMaterials('all').then((res) => setMaterials(res.materials)).catch(() => {})
    return () => stopSpeaking()
  }, [])

  const visible = materials.filter((item) => {
    if (grade !== 'all' && item.grade !== grade) return false
    const q = search.trim().toLowerCase()
    if (!q) return true
    return (
      item.title_en.toLowerCase().includes(q) ||
      item.title_hi.toLowerCase().includes(q) ||
      item.chapter_en.toLowerCase().includes(q) ||
      item.key_rule_en.toLowerCase().includes(q)
    )
  })

  const markCompleted = (id: string) => {
    if (completedIds.includes(id)) return
    const next = [...completedIds, id]
    setCompletedIds(next)
    try {
      localStorage.setItem(`bridge_study_done_${studentId || 'guest'}`, JSON.stringify(next))
    } catch {
      // ignore storage quota errors
    }
  }

  const handleQuizPick = (item: StudyMaterialItem, option: string) => {
    setSelectedAnswers((prev) => ({ ...prev, [item.id]: option }))
    const correct = option === item.quiz.answer
    if (correct) {
      markCompleted(item.id)
      const msg =
        lang === 'hi'
          ? `सही जवाब! ${item.quiz.explanation_hi}`
          : `Correct! ${item.quiz.explanation_en}`
      onAnnounce(msg)
    } else {
      onAnnounce(
        lang === 'hi'
          ? 'यह विकल्प सही नहीं है — नियम दोबारा पढ़कर कोशिश करें।'
          : 'Not quite — check the Golden Rule above and try another choice!',
      )
    }
  }

  const gradeBadgeStyle = (g: string) => {
    if (g === '8') return 'bg-emerald-100 text-emerald-950 border-emerald-400'
    if (g === '9') return 'bg-indigo-100 text-indigo-950 border-indigo-400'
    return 'bg-amber-100 text-amber-950 border-amber-500'
  }

  const xp = completedIds.length * 10

  return (
    <div className="space-y-6">
      {/* Header + Progress Bar */}
      <section aria-labelledby="study-heading" className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 id="study-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950">
              {lang === 'hi'
                ? 'कक्षा 8, 9 और 10 के मज़ेदार पाठ और वीडियो'
                : 'Class 8, 9 & 10 Study Lessons + Video Guides'}
            </h1>
            <p className="text-sm text-slate-700">
              {lang === 'hi'
                ? 'हर विषय को आसान कहानी, मुख्य नियम, YouTube वीडियो व्याख्या और त्वरित क्विज़ के साथ सीखें।'
                : 'Bite-sized visual analogies, golden rules, verified YouTube video explanations, and quick brain teasers.'}
            </p>
          </div>

          <div className="px-4 py-2.5 rounded-xl bg-indigo-950 text-white text-right shrink-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              {lang === 'hi' ? 'अध्ययन प्रगति' : 'Study Progress'}
            </p>
            <p className="text-lg font-extrabold">
              {completedIds.length} / {materials.length || 12} {lang === 'hi' ? 'पूर्ण' : 'Topics'} · {xp} XP
            </p>
          </div>
        </div>

        {/* Grade Filters & Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by Class">
            {(
              [
                { id: 'all', label: lang === 'hi' ? 'सभी (कक्षा 8–10)' : 'All (Class 8–10)' },
                { id: '8', label: lang === 'hi' ? 'कक्षा 8' : 'Class 8' },
                { id: '9', label: lang === 'hi' ? 'कक्षा 9' : 'Class 9' },
                { id: '10', label: lang === 'hi' ? 'कक्षा 10' : 'Class 10' },
              ] as const
            ).map((btn) => {
              const active = grade === btn.id
              return (
                <button
                  key={btn.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setGrade(btn.id)}
                  className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {btn.label}
                </button>
              )
            })}
          </div>

          <div className="flex-1 min-w-[200px] max-w-xs">
            <label htmlFor="study-search" className="sr-only">
              Search topics
            </label>
            <input
              id="study-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'hi' ? 'विषय खोजें (जैसे बहुपद, घातांक)…' : 'Search topics (e.g. exponents, roots)…'}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border-2 border-slate-300 text-sm bg-white"
            />
          </div>
        </div>
      </section>

      {/* Topic Cards Grid */}
      <div className="grid md:grid-cols-2 gap-5">
        {visible.map((item) => {
          const picked = selectedAnswers[item.id]
          const isCorrect = picked === item.quiz.answer
          const done = completedIds.includes(item.id)
          const videoOpen = Boolean(openVideoIds[item.id])

          return (
            <article
              key={item.id}
              className={`bg-white p-5 rounded-2xl border-2 flex flex-col justify-between gap-4 shadow-sm ${
                done ? 'border-emerald-500' : 'border-slate-300'
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold ${gradeBadgeStyle(item.grade)}`}>
                    {lang === 'hi' ? item.chapter_hi : item.chapter_en}
                  </span>
                  {done && (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-950 border border-emerald-400 text-xs font-extrabold">
                      ★ {lang === 'hi' ? 'पूर्ण (+10 XP)' : 'Completed (+10 XP)'}
                    </span>
                  )}
                </div>

                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-slate-950">
                    {lang === 'hi' ? item.title_hi : item.title_en}
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        lang === 'hi'
                          ? `${item.title_hi}। ${item.fun_hook_hi} मुख्य नियम: ${item.key_rule_hi}`
                          : `${item.title_en}. ${item.fun_hook_en} Golden rule: ${item.key_rule_en}`,
                        lang,
                      )
                    }
                    aria-label={`Read aloud ${item.title_en}`}
                    className="min-h-[40px] min-w-[40px] px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs font-bold shrink-0"
                  >
                    🔊
                  </button>
                </div>

                <p className="text-sm text-slate-800 leading-relaxed bg-amber-50/70 p-3 rounded-xl border border-amber-200">
                  <strong className="text-amber-950">
                    {lang === 'hi' ? 'आसान समझ: ' : 'Fun Intuition: '}
                  </strong>
                  {lang === 'hi' ? item.fun_hook_hi : item.fun_hook_en}
                </p>

                <p className="text-xs sm:text-sm font-mono font-bold text-indigo-950 bg-indigo-50 p-3 rounded-xl border border-indigo-200">
                  {lang === 'hi' ? item.key_rule_hi : item.key_rule_en}
                </p>

                {/* YouTube Explanation Link + Embed Toggle */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-300 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-950 truncate">
                        🎬 {item.video_title}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-600">
                        YouTube · {item.video_channel}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenVideoIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-extrabold"
                    >
                      {videoOpen
                        ? (lang === 'hi' ? 'वीडियो बंद करें' : 'Hide Video Player')
                        : (lang === 'hi' ? '▶ यहाँ वीडियो देखें' : '▶ Watch Video Explanation')}
                    </button>
                    <a
                      href={item.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-400 text-slate-900 text-xs font-bold inline-flex items-center"
                    >
                      {lang === 'hi' ? 'YouTube पर खोलें ↗' : 'Open on YouTube ↗'}
                    </a>
                  </div>

                  {videoOpen && (
                    <div className="aspect-video w-full rounded-xl overflow-hidden border border-slate-300 bg-black">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${item.youtube_id}`}
                        title={item.video_title}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Fun Quick Brain Teaser Quiz + Catch-the-Bug link */}
              <div className="pt-3 border-t border-slate-200 space-y-2.5">
                <p className="text-xs font-extrabold text-slate-950">
                  ⚡ {lang === 'hi' ? 'त्वरित दिमागी पहेली: ' : 'Quick Brain Teaser: '}
                  <span className="font-mono">{lang === 'hi' ? item.quiz.question_hi : item.quiz.question_en}</span>
                </p>

                <div className="flex flex-wrap gap-2">
                  {item.quiz.options.map((opt) => {
                    const isPicked = picked === opt
                    let btnCls = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500'
                    if (isPicked) {
                      btnCls =
                        opt === item.quiz.answer
                          ? 'bg-emerald-900 text-white border-emerald-900'
                          : 'bg-rose-900 text-white border-rose-900'
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleQuizPick(item, opt)}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg border-2 font-mono text-xs font-bold ${btnCls}`}
                      >
                        {opt}
                      </button>
                    )
                  })}
                </div>

                {picked && (
                  <p
                    role="status"
                    className={`text-xs font-bold p-2 rounded-lg ${
                      isCorrect ? 'bg-emerald-50 text-emerald-950' : 'bg-rose-50 text-rose-950'
                    }`}
                  >
                    {isCorrect
                      ? `✓ ${lang === 'hi' ? item.quiz.explanation_hi : item.quiz.explanation_en}`
                      : lang === 'hi'
                        ? 'फिर से सोचें — ऊपर दिया गया मुख्य नियम मदद करेगा!'
                        : 'Try again — look at the Golden Rule above!'}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onOpenBugLesson(item.bug_id)}
                    className="text-xs font-extrabold text-indigo-800 hover:underline"
                  >
                    {lang === 'hi'
                      ? 'गलती पकड़ें गेम खेलें →'
                      : 'Play Spot-the-Mistake Challenge →'}
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
