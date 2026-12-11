import { useEffect, useState } from 'react'
import { api, type Language, type SyllabusSection, type SyllabusSubjectFilter } from '../api/client'

interface Props {
  studentId: string
  lang: Language
  onOpenBugLesson: (bugId: string) => void
  onAnnounce: (msg: string) => void
}

const SUBJECT_BADGE: Record<string, string> = {
  Mathematics: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  Science: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Physics: 'bg-sky-100 text-sky-900 border-sky-200',
  Chemistry: 'bg-amber-100 text-amber-900 border-amber-200',
  Biology: 'bg-emerald-100 text-emerald-900 border-emerald-200',
}

export function SyllabusHubPage({ studentId, lang, onOpenBugLesson, onAnnounce }: Props) {
  const [board, setBoard] = useState<'CBSE' | 'ICSE'>('CBSE')
  const [grade, setGrade] = useState<'8' | '9' | '10'>('8')
  const [subject, setSubject] = useState<SyllabusSubjectFilter>('all')
  const [viewTab, setViewTab] = useState<'syllabus' | 'questions'>('syllabus')
  const [sections, setSections] = useState<SyllabusSection[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({})
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({})
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({})
  const [revisedChapters, setRevisedChapters] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(`bridge_revised_${studentId}`)
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {}
    } catch {
      return {}
    }
  })

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`bridge_revised_${studentId}`)
      setRevisedChapters(saved ? (JSON.parse(saved) as Record<string, boolean>) : {})
    } catch {
      setRevisedChapters({})
    }
  }, [studentId])

  const toggleRevised = (chapterId: string) => {
    setRevisedChapters((prev) => {
      const next = { ...prev, [chapterId]: !prev[chapterId] }
      try {
        localStorage.setItem(`bridge_revised_${studentId}`, JSON.stringify(next))
      } catch {
        // storage quota fallback
      }
      return next
    })
  }

  useEffect(() => {
    setLoading(true)
    api
      .getSyllabus({ board, grade, subject })
      .then((res) => {
        setSections(res.sections)
        const chCount = res.sections.reduce((acc, s) => acc + s.chapters.length, 0)
        onAnnounce(
          `Loaded ${res.sections.length} ${board} Class ${grade} curriculum sections (${chCount} chapters)`
        )
      })
      .catch(() => setSections([]))
      .finally(() => setLoading(false))
  }, [board, grade, subject, onAnnounce])

  const subjectOptions: { id: SyllabusSubjectFilter; label: string; labelHi: string }[] =
    board === 'CBSE'
      ? [
          { id: 'all', label: 'All Subjects', labelHi: 'सभी विषय' },
          { id: 'Mathematics', label: 'Mathematics', labelHi: 'गणित' },
          { id: 'Science', label: 'Science', labelHi: 'विज्ञान' },
        ]
      : [
          { id: 'all', label: 'All Subjects (4)', labelHi: 'सभी विषय (4)' },
          { id: 'Mathematics', label: 'Mathematics', labelHi: 'गणित' },
          { id: 'Physics', label: 'Physics', labelHi: 'भौतिक विज्ञान' },
          { id: 'Chemistry', label: 'Chemistry', labelHi: 'रसायन विज्ञान' },
          { id: 'Biology', label: 'Biology', labelHi: 'जीव विज्ञान' },
        ]

  const switchBoard = (nextBoard: 'CBSE' | 'ICSE') => {
    setBoard(nextBoard)
    if (nextBoard === 'CBSE' && ['Physics', 'Chemistry', 'Biology'].includes(subject)) {
      setSubject('all')
    } else if (nextBoard === 'ICSE' && subject === 'Science') {
      setSubject('all')
    }
  }

  const toggleChapter = (id: string) =>
    setExpandedChapters((prev) => ({ ...prev, [id]: !prev[id] }))

  const toggleHint = (id: string) =>
    setRevealedHints((prev) => ({ ...prev, [id]: !prev[id] }))

  const toggleSolution = (id: string) =>
    setRevealedSolutions((prev) => ({ ...prev, [id]: !prev[id] }))

  const qText = search.trim().toLowerCase()
  const filteredSections = sections.map((sec) => ({
    ...sec,
    chapters: sec.chapters.filter(
      (c) =>
        !qText ||
        c.title_en.toLowerCase().includes(qText) ||
        c.unit.toLowerCase().includes(qText) ||
        c.topics.some((t) => t.toLowerCase().includes(qText)) ||
        c.notes?.core_concept.toLowerCase().includes(qText)
    ),
    most_asked_questions: sec.most_asked_questions.filter(
      (mq) =>
        !qText ||
        mq.chapter.toLowerCase().includes(qText) ||
        mq.question_en.toLowerCase().includes(qText)
    ),
  }))

  const totalDisplayedChapters = filteredSections.reduce((acc, s) => acc + s.chapters.length, 0)
  const totalRevisedDisplayed = filteredSections.reduce(
    (acc, s) => acc + s.chapters.filter((ch) => revisedChapters[ch.id]).length,
    0,
  )
  const masterPdfUrl = `/api/syllabus/document/${board}/${grade}.pdf`
  const masterPdfFilename =
    board === 'CBSE'
      ? `CBSE_Class_${grade}_Maths_Science_Notes.pdf`
      : `ICSE_Class_${grade}_Maths_Physics_Chemistry_Biology_Notes.pdf`

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 p-6 sm:p-8 text-white shadow-xl border border-indigo-800/60">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/25 border border-indigo-400/40 px-3.5 py-1 text-xs font-semibold text-indigo-100 mb-3">
              <span aria-hidden="true">🎓</span>
              <span>
                {lang === 'hi'
                  ? 'संपूर्ण CBSE (NCERT) व CISCE ICSE पाठ्यक्रम • कक्षा 8, 9 और 10'
                  : 'Complete CBSE (NCERT) & CISCE (ICSE) Curriculum • Classes 8, 9 & 10'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {lang === 'hi'
                ? 'बोर्ड पाठ्यक्रम, PDF नोट्स, वीडियो लेक्चर व 5 महत्वपूर्ण प्रश्न/अध्याय'
                : 'Syllabus, Deep PDF Notes, YouTube Lectures & 5 Questions / Chapter'}
            </h1>
            <p className="text-sm text-indigo-100 mt-2 max-w-2xl">
              {board === 'CBSE'
                ? 'CBSE NCERT Class 8–10 covers Mathematics & Science chapter-by-chapter with deep concept notes, YouTube lectures, downloadable chapter PDFs, and 5 exam questions per chapter.'
                : 'CISCE ICSE Class 8–10 separates Mathematics, Physics, Chemistry & Biology one by one with deep notes, formulas/equations, YouTube lectures, chapter PDFs, and 5 questions per chapter.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <a
              href={masterPdfUrl}
              download={masterPdfFilename}
              data-testid="download-class-pdf-btn"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm px-4 py-3 shadow-lg transition"
            >
              <span aria-hidden="true">📄</span>
              <span>Download {board} Class {grade} Full PDF Book</span>
            </a>
            <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-2 text-xs text-indigo-100 text-center">
              Revised:{' '}
              <span className="font-semibold text-white">
                {totalRevisedDisplayed}/{totalDisplayedChapters} Ch
              </span>{' '}
              •{' '}
              <span className="font-semibold text-emerald-200">{totalDisplayedChapters * 5} Exam Qs</span>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Board Switch */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Board:</span>
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              {(['CBSE', 'ICSE'] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => switchBoard(b)}
                  aria-pressed={board === b}
                  data-testid={`board-btn-${b}`}
                  className={`px-4 py-1.5 rounded-lg text-sm font-bold transition ${
                    board === b
                      ? 'bg-indigo-700 text-white shadow'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {b === 'CBSE' ? 'CBSE (NCERT)' : 'CISCE (ICSE)'}
                </button>
              ))}
            </div>
          </div>

          {/* Class Switch */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Class:</span>
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              {(['8', '9', '10'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGrade(g)}
                  aria-pressed={grade === g}
                  data-testid={`grade-btn-${g}`}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-bold transition ${
                    grade === g
                      ? 'bg-slate-900 text-white shadow'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  Class {g}
                </button>
              ))}
            </div>
          </div>

          {/* Search */}
          <div className="flex-1 min-w-[210px] max-w-xs">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chapter, formula, topic..."
              aria-label="Search syllabus chapters or topics"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Subject Filters + Mode Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Subject filter">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 mr-1">
              {board === 'ICSE' ? 'ICSE Subjects (1 by 1):' : 'Subjects:'}
            </span>
            {subjectOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSubject(opt.id)}
                aria-pressed={subject === opt.id}
                data-testid={`subject-btn-${opt.id}`}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                  subject === opt.id
                    ? 'bg-indigo-700 text-white border-indigo-700 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                }`}
              >
                {lang === 'hi' ? opt.labelHi : opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewTab('syllabus')}
              aria-pressed={viewTab === 'syllabus'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border ${
                viewTab === 'syllabus'
                  ? 'bg-emerald-900 text-white border-emerald-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span aria-hidden="true">📖</span>
              <span>Syllabus, Notes & 5 Qs/Ch</span>
            </button>
            <button
              type="button"
              onClick={() => setViewTab('questions')}
              aria-pressed={viewTab === 'questions'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border ${
                viewTab === 'questions'
                  ? 'bg-amber-950 text-white border-amber-950'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span aria-hidden="true">🔥</span>
              <span>Top Exam Questions</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quick All-6 Class PDF Library Strip */}
      <section className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Complete Class-Wise Board PDF Compendiums (All Notes + YouTube Links + 5 Qs/Chapter)
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {(['CBSE', 'ICSE'] as const).flatMap((b) =>
            (['8', '9', '10'] as const).map((g) => (
              <a
                key={`${b}-${g}`}
                href={`/api/syllabus/document/${b}/${g}.pdf`}
                download
                className={`flex items-center justify-between gap-1.5 rounded-xl px-3 py-2 text-xs font-bold border transition ${
                  board === b && grade === g
                    ? 'bg-indigo-700 text-white border-indigo-700 shadow-sm'
                    : 'bg-white text-slate-800 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40'
                }`}
              >
                <span>{b} Class {g}</span>
                <span aria-hidden="true">⬇</span>
              </a>
            ))
          )}
        </div>
      </section>

      {/* Main Curriculum Sections */}
      {loading ? (
        <div className="rounded-2xl bg-white p-10 text-center text-slate-600 border border-slate-200">
          Loading {board} Class {grade} syllabus & study notes...
        </div>
      ) : filteredSections.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center text-slate-600 border border-slate-200">
          No chapters matched that filter.
        </div>
      ) : (
        <div className="space-y-8">
          {filteredSections.map((sec) => {
            const badgeStyle =
              SUBJECT_BADGE[sec.subject] ?? 'bg-slate-100 text-slate-800 border-slate-200'
            return (
              <section
                key={`${sec.board}-${sec.grade}-${sec.subject}`}
                data-testid={`section-${sec.board}-${sec.grade}-${sec.subject}`}
                className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden"
              >
                {/* Section Header */}
                <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-900 text-white text-xs font-bold px-2.5 py-0.5">
                        {sec.board} Class {sec.grade}
                      </span>
                      <span className={`rounded-md border text-xs font-bold px-2.5 py-0.5 ${badgeStyle}`}>
                        {sec.subject}
                      </span>
                      <span className="text-xs font-semibold text-slate-600">
                        {sec.chapters.length} Chapters • {sec.chapters.length * 5} Important Questions
                      </span>
                    </div>
                    <h2 className="text-lg font-extrabold text-slate-900 mt-1">
                      {lang === 'hi' ? sec.subtitle_hi : sec.subtitle_en}
                    </h2>
                  </div>

                  <a
                    href={sec.playlist_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3.5 py-2 shadow-sm shrink-0"
                  >
                    <span aria-hidden="true">▶</span>
                    <span>{sec.subject} Video Series ↗</span>
                  </a>
                </div>

                {/* Syllabus View */}
                {viewTab === 'syllabus' ? (
                  <div className="divide-y divide-slate-100">
                    {sec.chapters.map((ch) => {
                      const isExpanded = !!expandedChapters[ch.id]
                      return (
                        <article key={ch.id} className="p-5 sm:px-6 transition hover:bg-slate-50/50">
                          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                            <div className="space-y-2 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center justify-center rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-extrabold px-2.5 py-0.5">
                                  Ch {ch.no}
                                </span>
                                <span className="text-xs font-semibold text-slate-600">
                                  {ch.unit}
                                </span>
                                <span className="rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold px-2 py-0.5">
                                  PDF Notes + 5 Qs Ready
                                </span>
                                <button
                                  type="button"
                                  onClick={() => toggleRevised(ch.id)}
                                  aria-pressed={!!revisedChapters[ch.id]}
                                  className={`rounded-full border text-[11px] font-bold px-2.5 py-0.5 ${
                                    revisedChapters[ch.id]
                                      ? 'bg-emerald-800 text-white border-emerald-800'
                                      : 'bg-white text-slate-700 border-slate-300 hover:border-emerald-500'
                                  }`}
                                >
                                  {revisedChapters[ch.id] ? '✓ Revised' : 'Mark Revised'}
                                </button>
                              </div>
                              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                                {ch.title_en}
                                <span className="block sm:inline sm:ml-2 text-xs font-normal text-slate-600">
                                  ({ch.title_hi})
                                </span>
                              </h3>
                              <div className="flex flex-wrap gap-1.5">
                                {ch.topics.map((topic) => (
                                  <span
                                    key={topic}
                                    className="rounded-lg bg-slate-100 text-slate-700 text-xs px-2.5 py-1"
                                  >
                                    {topic}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleChapter(ch.id)}
                                aria-expanded={isExpanded}
                                data-testid={`toggle-notes-${ch.id}`}
                                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold border transition ${
                                  isExpanded
                                    ? 'bg-indigo-700 text-white border-indigo-700'
                                    : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                                }`}
                              >
                                <span aria-hidden="true">📘</span>
                                <span>{isExpanded ? 'Hide Notes & 5 Qs ▲' : 'Notes & 5 Important Qs ▼'}</span>
                              </button>

                              <a
                                href={`/api/syllabus/chapter/${ch.id}/notes.pdf`}
                                download
                                data-testid={`chapter-pdf-${ch.id}`}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white px-3.5 py-2 text-xs font-bold shadow-sm"
                              >
                                <span aria-hidden="true">⬇</span>
                                <span>Chapter PDF</span>
                              </a>

                              <a
                                href={ch.youtube_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 px-3 py-2 text-xs font-bold transition"
                              >
                                <span aria-hidden="true">▶</span>
                                <span>Watch Video ↗</span>
                              </a>

                              {ch.practice_bug && (
                                <button
                                  type="button"
                                  onClick={() => onOpenBugLesson(ch.practice_bug!)}
                                  className="inline-flex items-center gap-1 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 px-3 py-2 text-xs font-bold transition"
                                >
                                  <span aria-hidden="true">✨</span>
                                  <span>Fix Misconception</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Expandable Deep Chapter Notes + 5 Important Questions */}
                          {isExpanded && ch.notes && (
                            <div
                              data-testid={`chapter-drawer-${ch.id}`}
                              className="mt-4 rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-5"
                            >
                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-2">
                                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-800">
                                    1. Deep Concept Summary
                                  </h4>
                                  <p className="text-sm text-slate-800 leading-relaxed">
                                    {ch.notes.core_concept}
                                  </p>
                                </div>

                                <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-2">
                                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-800">
                                    2. Key Formulas, Laws & Equations
                                  </h4>
                                  <ul className="space-y-1.5 text-sm text-slate-800 list-disc pl-4">
                                    {ch.notes.formulas_laws.map((f) => (
                                      <li key={f}>{f}</li>
                                    ))}
                                  </ul>
                                </div>

                                <div className="rounded-xl bg-indigo-50/70 p-4 border border-indigo-200 space-y-1.5">
                                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-900">
                                    3. Worked Exam Example
                                  </h4>
                                  <p className="text-sm text-slate-900 leading-relaxed font-medium">
                                    {ch.notes.worked_example}
                                  </p>
                                </div>

                                <div className="rounded-xl bg-amber-50/80 p-4 border border-amber-200 space-y-1.5">
                                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
                                    4. Common Student Mistakes to Avoid
                                  </h4>
                                  <ul className="space-y-1 text-sm text-amber-950 list-disc pl-4">
                                    {ch.notes.common_mistakes.map((m) => (
                                      <li key={m}>{m}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>

                              {/* 5 Important Questions */}
                              <div className="space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                  <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                                    <span aria-hidden="true">✅</span>
                                    <span>5 Important Questions to Solve — Ch {ch.no}: {ch.title_en}</span>
                                  </h4>
                                  <a
                                    href={`/api/syllabus/chapter/${ch.id}/notes.pdf`}
                                    download
                                    className="text-xs font-bold text-indigo-700 hover:underline"
                                  >
                                    Save all 5 + notes as PDF ↗
                                  </a>
                                </div>

                                <div className="grid grid-cols-1 gap-3">
                                  {ch.important_questions.map((iq, idx) => {
                                    const showHint = !!revealedHints[iq.id]
                                    const showSol = !!revealedSolutions[iq.id]
                                    return (
                                      <div
                                        key={iq.id}
                                        className="rounded-xl bg-white border border-slate-200 p-4 space-y-2"
                                      >
                                        <div className="flex flex-wrap items-start justify-between gap-2">
                                          <p className="text-sm font-bold text-slate-900">
                                            <span className="inline-block rounded bg-indigo-100 text-indigo-800 text-xs font-extrabold px-2 py-0.5 mr-2">
                                              Q{idx + 1} • {iq.marks}
                                            </span>
                                            {iq.question}
                                          </p>
                                          <div className="flex items-center gap-2 shrink-0">
                                            <button
                                              type="button"
                                              onClick={() => toggleHint(iq.id)}
                                              className="inline-flex items-center gap-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 px-2.5 py-1 text-xs font-bold"
                                            >
                                              <span aria-hidden="true">💡</span>
                                              <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => toggleSolution(iq.id)}
                                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 px-2.5 py-1 text-xs font-bold"
                                            >
                                              <span aria-hidden="true">📝</span>
                                              <span>{showSol ? 'Hide Solution' : 'Solution'}</span>
                                            </button>
                                          </div>
                                        </div>

                                        {showHint && (
                                          <p className="text-xs bg-amber-50 text-amber-950 border border-amber-200 rounded-lg px-3 py-2">
                                            <strong>Hint:</strong> {iq.hint}
                                          </p>
                                        )}
                                        {showSol && (
                                          <p className="text-xs bg-emerald-50 text-emerald-950 border border-emerald-200 rounded-lg px-3 py-2 font-medium">
                                            <strong>Step Solution:</strong> {iq.solution}
                                          </p>
                                        )}
                                      </div>
                                    )
                                  })}
                                </div>
                              </div>
                            </div>
                          )}
                        </article>
                      )
                    })}
                  </div>
                ) : (
                  /* Top Exam Questions View */
                  <div className="divide-y divide-slate-100">
                    {sec.most_asked_questions.map((mq, idx) => {
                      const showHint = !!revealedHints[`mq-${mq.id}`]
                      const showSol = !!revealedSolutions[`mq-${mq.id}`]
                      return (
                        <div key={mq.id} className="p-5 sm:px-6 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded bg-amber-100 text-amber-900 text-xs font-extrabold px-2 py-0.5">
                              #{idx + 1} • {mq.marks}
                            </span>
                            <span className="text-xs font-bold text-indigo-800">{mq.chapter}</span>
                            <span className="rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold px-2.5 py-0.5">
                              {mq.frequency}
                            </span>
                          </div>
                          <p className="text-sm sm:text-base font-bold text-slate-900">
                            {mq.question_en}
                          </p>
                          <div className="flex flex-wrap gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => toggleHint(`mq-${mq.id}`)}
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 px-3 py-1.5 text-xs font-bold"
                            >
                              <span aria-hidden="true">💡</span>
                              <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleSolution(`mq-${mq.id}`)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 px-3 py-1.5 text-xs font-bold"
                            >
                              <span aria-hidden="true">✅</span>
                              <span>{showSol ? 'Hide Solution' : 'Show Solution'}</span>
                            </button>
                          </div>
                          {showHint && (
                            <p className="text-xs bg-amber-50 text-amber-950 border border-amber-200 rounded-lg px-3 py-2">
                              <strong>Hint:</strong> {mq.hint_en}
                            </p>
                          )}
                          {showSol && (
                            <p className="text-xs bg-emerald-50 text-emerald-950 border border-emerald-200 rounded-lg px-3 py-2 font-medium">
                              <strong>Solution:</strong> {mq.solution}
                            </p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
