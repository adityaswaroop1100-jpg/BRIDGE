import { useEffect, useState } from 'react'
import { api, getAuthToken, setAuthToken, type Language, type TeacherHeatmapResponse } from '../api/client'
import { t } from '../i18n/translations'

interface Props {
  lang: Language
  initialToken?: string
}

export function TeacherHeatmapPage({ lang, initialToken }: Props) {
  const s = t(lang)
  const [data, setData] = useState<TeacherHeatmapResponse | null>(null)
  const [guide, setGuide] = useState<{ title: string; checklist: string[]; parent_explanation: string } | null>(null)
  const [teacherToken, setTeacherToken] = useState(initialToken || '')
  const [teacherEmail, setTeacherEmail] = useState('')
  const [teacherPass, setTeacherPass] = useState('')
  const [classes, setClasses] = useState<{ id: string; name: string; class_code: string; grade: string; student_count: number }[]>([])
  const [newClassName, setNewClassName] = useState('')
  const [newClassGrade, setNewClassGrade] = useState('Class 9')
  const [selectedRoster, setSelectedRoster] = useState<{
    className: string
    classId: string
    students: { id: string; name: string; language: Language; mode: string }[]
  } | null>(null)
  const [liveClassHeatmap, setLiveClassHeatmap] = useState<Awaited<ReturnType<typeof api.getClassHeatmap>> | null>(null)
  const [classNotice, setClassNotice] = useState('')
  const [attentionPlan, setAttentionPlan] = useState<Awaited<ReturnType<typeof api.getClassAttention>> | null>(null)
  const [wsLargePrint, setWsLargePrint] = useState(false)
  const [cmsItems, setCmsItems] = useState<Awaited<ReturnType<typeof api.listCmsItems>> | null>(null)
  const [cmsReviewer, setCmsReviewer] = useState('')
  const [cmsMsg, setCmsMsg] = useState('')
  const [warmupDeck, setWarmupDeck] = useState<{
    bugId: string
    titleEn: string
    titleHi: string
    wrongExample: string
    ruleEn: string
    ruleHi: string
    variants: string[]
  } | null>(null)

  useEffect(() => {
    api.getHeatmap().then(setData).catch(() => {})
    api.getTeacherGuide(lang).then(setGuide).catch(() => {})
    const activeToken = initialToken || getAuthToken()
    if (activeToken) {
      api.listClasses(activeToken)
        .then((res) => {
          setTeacherToken(activeToken)
          setClasses(res.classes)
          if (res.classes.length > 0) {
            void api.getClassHeatmap(res.classes[0].id, activeToken).then(setLiveClassHeatmap).catch(() => {})
          }
        })
        .catch(() => {})
    }
  }, [lang, initialToken])

  const handleTeacherLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setClassNotice('')
    try {
      const res = await api.loginTeacher(teacherEmail, teacherPass)
      setAuthToken(res.access_token)
      setTeacherToken(res.access_token)
      const list = await api.listClasses(res.access_token)
      setClasses(list.classes)
      if (list.classes.length > 0) {
        const hm = await api.getClassHeatmap(list.classes[0].id, res.access_token)
        setLiveClassHeatmap(hm)
      }
    } catch (err) {
      setClassNotice((err as Error).message)
    }
  }

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!teacherToken || !newClassName.trim()) return
    try {
      const created = await api.createClass(newClassName.trim(), newClassGrade, teacherToken)
      setNewClassName('')
      setClassNotice(`Class created! Share code with students: ${created.class_code}`)
      const list = await api.listClasses(teacherToken)
      setClasses(list.classes)
      const hm = await api.getClassHeatmap(created.id, teacherToken)
      setLiveClassHeatmap(hm)
    } catch (err) {
      setClassNotice((err as Error).message)
    }
  }

  const handleOpenRoster = async (cls: { id: string; name: string }) => {
    if (!teacherToken) return
    try {
      const [roster, hm] = await Promise.all([
        api.getClassRoster(cls.id, teacherToken),
        api.getClassHeatmap(cls.id, teacherToken),
      ])
      setSelectedRoster({ classId: cls.id, className: cls.name, students: roster.students })
      setLiveClassHeatmap(hm)
    } catch (err) {
      setClassNotice((err as Error).message)
    }
  }

  const handleResetPin = async (studentId: string) => {
    if (!teacherToken || !selectedRoster) return
    const nextPin = '432100'
    try {
      await api.resetStudentPin(selectedRoster.classId, studentId, nextPin, teacherToken)
      setClassNotice(`Temporary PIN reset to ${nextPin} for ${studentId}.`)
    } catch (err) {
      setClassNotice((err as Error).message)
    }
  }

  const handleDownloadCsv = async (classId: string, classCode: string) => {
    if (!teacherToken) return
    try {
      const res = await fetch(`/api/classes/${encodeURIComponent(classId)}/export.csv`, {
        headers: { Authorization: `Bearer ${teacherToken}` },
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `bridge-class-${classCode}.csv`
      a.click()
      URL.revokeObjectURL(url)
      setClassNotice(`Downloaded bridge-class-${classCode}.csv`)
    } catch (err) {
      setClassNotice((err as Error).message)
    }
  }

  const handleAssignDefaultSet = async (classId: string) => {
    try {
      const topBugs = liveClassHeatmap?.bugs.slice(0, 2).map((b) => b.bug_id) || [
        'square_of_sum',
        'sign_not_flipped_on_transposition',
      ]
      const res = await api.assignClassPractice(classId, topBugs, 'Classroom Algebra Repair Set')
      setClassNotice(`✓ Assigned "${res.title}" to ${res.assigned_students} student(s).`)
    } catch (err) {
      setClassNotice((err as Error).message)
    }
  }

  const handleLoadAttention = async (classId: string) => {
    try {
      const att = await api.getClassAttention(classId)
      setAttentionPlan(att)
    } catch (err) {
      setClassNotice((err as Error).message)
    }
  }

  const handleGenerateWorksheetPdf = async (classId: string) => {
    try {
      const bugs = liveClassHeatmap?.bugs.slice(0, 2).map((b) => b.bug_id) || ['square_of_sum']
      const ws = await api.createWorksheet(classId, {
        title: `BRIDGE Revision Worksheet (${lang === 'hi' ? 'Hindi' : 'English'})`,
        bug_ids: bugs,
        language: lang,
        large_print: wsLargePrint,
      })
      const pdfRes = await fetch(ws.pdf_url, {
        headers: teacherToken ? { Authorization: `Bearer ${teacherToken}` } : {},
      })
      if (!pdfRes.ok) throw new Error(`HTTP ${pdfRes.status}`)
      const blob = await pdfRes.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${ws.id}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      setClassNotice(`✓ Generated & downloaded PDF worksheet (${ws.item_count} problems + SymPy answer key).`)
    } catch (err) {
      setClassNotice((err as Error).message)
    }
  }

  const handleLoadCms = async () => {
    setCmsMsg('')
    try {
      const res = await api.listCmsItems()
      setCmsItems(res)
    } catch (err) {
      setCmsMsg((err as Error).message)
    }
  }

  const handleCmsPublish = async (itemType: 'bug' | 'lesson', itemId: string, targetStatus: 'reviewed' | 'live') => {
    setCmsMsg('')
    try {
      const res = await api.publishCmsItem({
        item_type: itemType,
        item_id: itemId,
        target_status: targetStatus,
        reviewer_name: cmsReviewer.trim(),
      })
      setCmsMsg(`✓ Updated ${res.item_id} to ${res.status} (reviewed by ${res.reviewed_by}).`)
      await handleLoadCms()
    } catch (err) {
      setCmsMsg((err as Error).message)
    }
  }

  const handleDownloadAnonymisedResearch = async () => {
    try {
      const res = await fetch('/api/research/export.csv', {
        headers: teacherToken ? { Authorization: `Bearer ${teacherToken}` } : {},
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'bridge_research_anonymised.csv'
      a.click()
      URL.revokeObjectURL(url)
      setClassNotice('✓ Downloaded anonymised consented research CSV (zero PII).')
    } catch (err) {
      setClassNotice((err as Error).message)
    }
  }

  return (
    <div className="space-y-6">
      <section aria-labelledby="class-manager-heading" className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 space-y-4">
        <div>
          <h1 id="class-manager-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950">
            🏫 {s.heatmapHeading}
          </h1>
          <p className="text-sm text-slate-700 mt-1">
            {lang === 'hi'
              ? 'कक्षा कोड बनाएँ, छात्रों के वास्तविक हल और त्रुटियाँ लाइव देखें और CSV रिपोर्ट डाउनलोड करें।'
              : 'Create classes, share 6-character join codes with students, inspect live class misconception analytics, and export CSV reports.'}
          </p>
        </div>

        {!teacherToken ? (
          <form onSubmit={handleTeacherLogin} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <label htmlFor="teacher-email" className="block text-xs font-bold text-slate-900 mb-1">
                Teacher Email
              </label>
              <input
                id="teacher-email"
                type="email"
                placeholder="teacher@school.edu"
                value={teacherEmail}
                onChange={(e) => setTeacherEmail(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 text-sm bg-white"
              />
            </div>
            <div>
              <label htmlFor="teacher-pass" className="block text-xs font-bold text-slate-900 mb-1">
                Password
              </label>
              <input
                id="teacher-pass"
                type="password"
                value={teacherPass}
                onChange={(e) => setTeacherPass(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 text-sm bg-white"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-900 text-white text-sm font-bold"
            >
              Sign in as Teacher
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <form onSubmit={handleCreateClass} className="flex flex-wrap gap-2 items-end">
              <div>
                <label htmlFor="new-class-name" className="block text-xs font-bold text-slate-900 mb-1">
                  Class Name
                </label>
                <input
                  id="new-class-name"
                  type="text"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Class 9B Maths"
                  className="min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 text-sm bg-white"
                />
              </div>
              <div>
                <label htmlFor="new-class-grade" className="block text-xs font-bold text-slate-900 mb-1">
                  Grade
                </label>
                <select
                  id="new-class-grade"
                  value={newClassGrade}
                  onChange={(e) => setNewClassGrade(e.target.value)}
                  className="min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 text-sm bg-white"
                >
                  <option value="Class 8">Class 8</option>
                  <option value="Class 9">Class 9</option>
                  <option value="Class 10">Class 10</option>
                </select>
              </div>
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 text-white text-sm font-bold"
              >
                + Create Class
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {classes.map((cls) => (
                <div key={cls.id} className="p-3 rounded-xl border-2 border-slate-300 bg-slate-50 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-950">{cls.name} ({cls.grade})</p>
                    <p className="text-xs font-mono text-indigo-950">
                      Code: <strong>{cls.class_code}</strong> · {cls.student_count} students
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleOpenRoster(cls)}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg bg-white border border-slate-400 text-xs font-bold text-slate-950"
                    >
                      Live Analytics
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleAssignDefaultSet(cls.id)}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg bg-emerald-800 text-white text-xs font-bold"
                    >
                      Assign Practice Set
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleLoadAttention(cls.id)}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg bg-amber-100 border border-amber-500 text-amber-950 text-xs font-bold"
                    >
                      Attention &amp; 5m Plan
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleGenerateWorksheetPdf(cls.id)}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-bold"
                    >
                      PDF Worksheet
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDownloadCsv(cls.id, cls.class_code)}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg bg-indigo-900 text-white text-xs font-bold"
                    >
                      CSV
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-2 font-bold text-slate-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={wsLargePrint}
                  onChange={(e) => setWsLargePrint(e.target.checked)}
                />
                Large-Print Worksheet Font (16pt)
              </label>
              <button
                type="button"
                onClick={() => void handleDownloadAnonymisedResearch()}
                className="min-h-[38px] px-3 py-1.5 rounded-lg border border-indigo-400 text-indigo-900 font-bold hover:bg-indigo-50"
              >
                Export Anonymised Research CSV
              </button>
              <button
                type="button"
                onClick={async () => {
                  const topBug =
                    liveClassHeatmap?.bugs.find((b) => b.active + b.relapsed > 0) ||
                    data?.bugs[0]
                  const bugId = topBug?.bug_id || 'square_of_sum'
                  try {
                    const [lessonEn, lessonHi, twins] = await Promise.all([
                      api.getLesson(bugId, 'en'),
                      api.getLesson(bugId, 'hi'),
                      api.generateRuleDrill({ bug_a_id: bugId, count: 3, lang }),
                    ])
                    setWarmupDeck({
                      bugId,
                      titleEn: lessonEn.title,
                      titleHi: lessonHi.title,
                      wrongExample: lessonEn.example || '(x + 4)^2 -> x^2 + 16',
                      ruleEn: lessonEn.body,
                      ruleHi: lessonHi.body,
                      variants: twins.questions.slice(0, 3).map((q) => q.expr),
                    })
                  } catch (err) {
                    setClassNotice((err as Error).message)
                  }
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold"
              >
                ⚡ 1-Click 5-Min Bilingual Warm-Up
              </button>
            </div>

            {warmupDeck && (
              <div
                data-testid="five-min-warmup-card"
                className="p-5 rounded-2xl border-2 border-indigo-500 bg-white space-y-3 print:border-black"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                      5-Minute Board Warm-Up (English &amp; हिन्दी)
                    </p>
                    <h3 className="text-lg font-extrabold text-slate-950">
                      {warmupDeck.titleEn} / {warmupDeck.titleHi}
                    </h3>
                  </div>
                  <div className="flex gap-2 print:hidden">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="min-h-[36px] px-3 py-1 rounded-lg bg-slate-900 text-white text-xs font-bold"
                    >
                      🖨️ Project / Print
                    </button>
                    <button
                      type="button"
                      onClick={() => setWarmupDeck(null)}
                      className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-300 text-slate-800 text-xs font-bold"
                    >
                      Close
                    </button>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-300">
                    <p className="font-extrabold text-rose-900">1. Spot the Common Class Mistake</p>
                    <p className="font-mono text-sm mt-1 text-slate-950">{warmupDeck.wrongExample}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 space-y-1">
                    <p className="font-extrabold text-emerald-900">2. Counter-Example &amp; Fix Rule</p>
                    <p className="text-slate-900">{warmupDeck.ruleEn}</p>
                    <p className="text-slate-700">{warmupDeck.ruleHi}</p>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-300">
                  <p className="text-xs font-extrabold text-slate-900 mb-1.5">
                    3. Three Fresh SymPy-Verified Board Variants
                  </p>
                  <ol className="grid sm:grid-cols-3 gap-2 font-mono text-sm text-slate-950">
                    {warmupDeck.variants.map((v, i) => (
                      <li key={i} className="p-2 rounded-lg bg-white border border-slate-200">
                        {i + 1}) {v}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}

            {attentionPlan && (
              <div className="p-4 rounded-xl border-2 border-amber-400 bg-amber-50 space-y-3 text-xs">
                <h2 className="text-sm font-extrabold text-slate-950">
                  Students Needing Attention &amp; 5-Minute Class Reteach Plans
                </h2>
                {attentionPlan.students_needing_attention.length === 0 ? (
                  <p className="text-slate-800">No students currently blocked on active or relapsed bugs.</p>
                ) : (
                  <ul className="space-y-1">
                    {attentionPlan.students_needing_attention.map((st) => (
                      <li key={st.student_id} className="font-semibold text-slate-900">
                        • {st.name}: {st.active_or_relapsed_bugs} rule(s) needing practice (Top focus: {st.top_bug_id})
                      </li>
                    ))}
                  </ul>
                )}
                {attentionPlan.reteach_plan.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t border-amber-300">
                    {attentionPlan.reteach_plan.map((rp) => (
                      <p key={rp.bug_id} className="bg-white p-2.5 rounded-lg border border-amber-200 text-slate-900">
                        <strong>{rp.title_en}</strong> ({rp.students_affected} affected): {rp.five_min_plan}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Live Class Analytics & Student Roster */}
            {liveClassHeatmap && (
              <div className="p-4 rounded-2xl border-2 border-indigo-400 bg-indigo-50/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-slate-950">
                    Live Misconception Report: {liveClassHeatmap.class.name} ({liveClassHeatmap.class.class_code})
                  </h2>
                  <div className="flex gap-3 text-xs font-bold text-slate-800">
                    <span>Students: {liveClassHeatmap.class.total_students}</span>
                    <span>Checks Run: {liveClassHeatmap.class.total_attempts ?? 0}</span>
                    <span>Accuracy: {liveClassHeatmap.class.accuracy_pct ?? 0}%</span>
                  </div>
                </div>

                <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-300 bg-slate-100 text-slate-900">
                        <th className="p-2.5 font-extrabold">Rule</th>
                        <th className="p-2.5 font-extrabold">Needs Practice</th>
                        <th className="p-2.5 font-extrabold">Slipped</th>
                        <th className="p-2.5 font-extrabold">Mastered</th>
                        <th className="p-2.5 font-extrabold">Affected Students</th>
                      </tr>
                    </thead>
                    <tbody>
                      {liveClassHeatmap.bugs
                        .filter((b) => b.active + b.relapsed + b.repaired > 0)
                        .map((b) => (
                          <tr key={b.bug_id} className="border-b border-slate-100">
                            <td className="p-2.5 font-bold text-slate-950">{lang === 'hi' ? b.name_hi : b.name_en}</td>
                            <td className="p-2.5 font-semibold text-rose-800">{b.active}</td>
                            <td className="p-2.5 font-semibold text-amber-800">{b.relapsed}</td>
                            <td className="p-2.5 font-semibold text-emerald-800">{b.repaired}</td>
                            <td className="p-2.5 text-slate-700">
                              {b.students_affected.length > 0
                                ? b.students_affected.map((st) => st.name).join(', ')
                                : 'None currently stuck'}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {selectedRoster && (
              <div className="p-4 rounded-xl border-2 border-indigo-300 bg-indigo-50 space-y-2">
                <h2 className="text-sm font-extrabold text-slate-950">Enrolled Students: {selectedRoster.className}</h2>
                {selectedRoster.students.length === 0 ? (
                  <p className="text-xs text-slate-700">No students enrolled yet — share your Class Code above.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {selectedRoster.students.map((st) => (
                      <li key={st.id} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-200 text-xs">
                        <span className="font-bold text-slate-950">{st.name} ({st.language})</span>
                        <button
                          type="button"
                          onClick={() => void handleResetPin(st.id)}
                          className="px-2.5 py-1 rounded bg-amber-100 border border-amber-400 font-bold text-amber-950"
                        >
                          Reset PIN to 432100
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
        {classNotice && (
          <p role="status" className="text-xs font-bold text-indigo-950">
            {classNotice}
          </p>
        )}
      </section>

      {guide && (
        <section aria-labelledby="guide-heading" className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 space-y-3">
          <h2 id="guide-heading" className="text-lg font-extrabold text-slate-950">
            📘 {guide.title}
          </h2>
          <ul className="space-y-1.5 text-sm text-slate-900">
            {guide.checklist.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ul>
          <p className="p-3 rounded-xl bg-amber-50 border border-amber-400 text-xs sm:text-sm font-semibold text-slate-900">
            {guide.parent_explanation}
          </p>
        </section>
      )}

      {teacherToken && (
        <details className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 space-y-4">
          <summary
            onClick={() => {
              if (!cmsItems) void handleLoadCms()
            }}
            className="cursor-pointer font-extrabold text-slate-950 text-sm"
          >
            🛡️ Content Review CMS &amp; Publishing Gate (Draft → Reviewed → Live)
          </summary>
          <div className="space-y-3 pt-2 text-xs">
            <div className="flex flex-wrap items-end gap-2">
              <div>
                <label htmlFor="cms-reviewer-name" className="block font-bold mb-1">Reviewer Sign-Off Name</label>
                <input
                  id="cms-reviewer-name"
                  type="text"
                  value={cmsReviewer}
                  onChange={(e) => setCmsReviewer(e.target.value)}
                  placeholder="e.g. Dr. Meera Nair"
                  className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-400 bg-white"
                />
              </div>
              <button
                type="button"
                onClick={() => void handleLoadCms()}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-800 text-white font-bold"
              >
                Refresh CMS Queue
              </button>
            </div>
            {cmsMsg && <p role="status" className="font-bold text-indigo-950">{cmsMsg}</p>}
            {cmsItems && (
              <div className="grid sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                {cmsItems.lessons.slice(0, 12).map((lsn) => (
                  <div key={lsn.id} className="p-3 rounded-xl border border-slate-300 bg-slate-50 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-950 truncate">{lsn.title}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-100 border border-amber-400 font-bold text-[10px]">
                        {lsn.review_badge} · {lsn.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700">
                      Licence: <strong>{lsn.licence_status}</strong> {lsn.reviewed_by ? `· By ${lsn.reviewed_by}` : ''}
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCmsPublish('lesson', lsn.id, 'reviewed')}
                        className="px-2.5 py-1 rounded bg-slate-700 text-white font-bold text-[11px]"
                      >
                        Mark Reviewed
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCmsPublish('lesson', lsn.id, 'live')}
                        className="px-2.5 py-1 rounded bg-emerald-800 text-white font-bold text-[11px]"
                      >
                        Publish Live (Gate)
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </details>
      )}

      {data && (
        <details className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-300 space-y-4">
          <summary className="cursor-pointer font-extrabold text-slate-900 text-sm">
            📊 Board Exam Mark Weight & Aggregate Rule Reference (All 15 Rules)
          </summary>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b-2 border-slate-400 bg-slate-100 text-slate-950">
                  <th scope="col" className="p-3 font-extrabold">{s.colBug}</th>
                  <th scope="col" className="p-3 font-extrabold">{s.colActive}</th>
                  <th scope="col" className="p-3 font-extrabold">{s.colRelapsed}</th>
                  <th scope="col" className="p-3 font-extrabold">{s.colRepaired}</th>
                  <th scope="col" className="p-3 font-extrabold">{s.colAttention}</th>
                  <th scope="col" className="p-3 font-extrabold">{s.colMarks}</th>
                </tr>
              </thead>
              <tbody>
                {data.bugs.map((row) => (
                  <tr key={row.bug_id} className="border-b border-slate-200 hover:bg-slate-50">
                    <th scope="row" className="p-3 font-bold text-slate-950">
                      <span className="text-xs text-slate-600 mr-1.5">#{row.number}</span>
                      {lang === 'hi' ? row.name_hi : row.name_en}
                    </th>
                    <td className="p-3 font-semibold text-rose-900">{row.active}</td>
                    <td className="p-3 font-semibold text-amber-900">{row.relapsed}</td>
                    <td className="p-3 font-semibold text-emerald-900">{row.repaired}</td>
                    <td className="p-3">
                      <span className="font-bold text-slate-950">
                        {row.needs_attention_count} ({row.affected_pct}%)
                      </span>
                    </td>
                    <td className="p-3 font-bold text-indigo-950">{row.marks_at_stake}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  )
}
