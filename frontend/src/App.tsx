import type { User } from 'firebase/auth'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { api, setAuthToken, type Language, type Mode, type Student, type Topic } from './api/client'
import { type PageId } from './components/Navbar'
import {
  BridgeFooter,
  GuardianShell,
  SidebarWorkspaceShell,
  StudentShell,
  type LegalDocKind,
  type ShellRole,
} from './components/AppShells'
import { BridgeNavbar } from './components/ui/Primitives'
import { t } from './i18n/translations'

const HAS_FIREBASE_ENV = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_PROJECT_ID &&
    import.meta.env.VITE_FIREBASE_APP_ID,
)

const HomeDashboardPage = lazy(() =>
  import('./pages/HomeDashboardPage').then((m) => ({ default: m.HomeDashboardPage })),
)
const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage })),
)

const DiagnosticPage = lazy(() =>
  import('./pages/DiagnosticPage').then((m) => ({ default: m.DiagnosticPage })),
)
const DiagnosisResultPage = lazy(() =>
  import('./pages/DiagnosisResultPage').then((m) => ({ default: m.DiagnosisResultPage })),
)
const LessonCatchPage = lazy(() =>
  import('./pages/LessonCatchPage').then((m) => ({ default: m.LessonCatchPage })),
)
const KnowledgeDnaPage = lazy(() =>
  import('./pages/KnowledgeDnaPage').then((m) => ({ default: m.KnowledgeDnaPage })),
)
const VoiceFirstPage = lazy(() =>
  import('./pages/VoiceFirstPage').then((m) => ({ default: m.VoiceFirstPage })),
)
const TeacherHeatmapPage = lazy(() =>
  import('./pages/TeacherHeatmapPage').then((m) => ({ default: m.TeacherHeatmapPage })),
)
const DatabasePage = lazy(() =>
  import('./pages/DatabasePage').then((m) => ({ default: m.DatabasePage })),
)
const PrivacySupportPage = lazy(() =>
  import('./pages/PrivacySupportPage').then((m) => ({ default: m.PrivacySupportPage })),
)
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const AdminLoginPage = lazy(() =>
  import('./pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
)
const DesignSystemPage = lazy(() =>
  import('./pages/DesignSystemPage').then((m) => ({ default: m.DesignSystemPage })),
)
const LegalPages = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.LegalPages })),
)

function resolveReturnPage(fallback: PageId): { page: PageId; openDaily: boolean } {
  try {
    const raw = new URLSearchParams(window.location.search).get('return_to') || ''
    if (!raw.startsWith('/') || raw.startsWith('//')) {
      return { page: fallback, openDaily: fallback === 'home' }
    }
    const clean = raw.split('?')[0].replace(/\/+$/, '') || '/'
    const map: Record<string, PageId> = {
      '/': 'home',
      '/session': 'home',
      '/course': 'course',
      '/science': 'science',
      '/study': 'study',
      '/syllabus': 'syllabus',
      '/diagnostic': 'diagnostic',
      '/diagnosis': 'diagnosis',
      '/lesson': 'lesson',
      '/dna': 'dna',
      '/voice': 'voice',
      '/heatmap': 'heatmap',
      '/privacy': 'privacy',
    }
    return { page: map[clean] ?? fallback, openDaily: clean === '/session' || (clean === '/' && fallback === 'home') }
  } catch {
    return { page: fallback, openDaily: fallback === 'home' }
  }
}

function getInitialTheme(): 'dark' | 'light' {
  try {
    const saved = localStorage.getItem('bridge_theme')
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // ignore
  }
  return 'dark'
}
const StudyHubPage = lazy(() =>
  import('./pages/StudyHubPage').then((m) => ({ default: m.StudyHubPage })),
)
const SyllabusHubPage = lazy(() =>
  import('./pages/SyllabusHubPage').then((m) => ({ default: m.SyllabusHubPage })),
)
const CoursePathwayPage = lazy(() =>
  import('./pages/CoursePathwayPage').then((m) => ({ default: m.CoursePathwayPage })),
)
const ScienceLabPage = lazy(() =>
  import('./pages/ScienceLabPage').then((m) => ({ default: m.ScienceLabPage })),
)
const PreviousPapersPage = lazy(() =>
  import('./pages/PreviousPapersPage').then((m) => ({ default: m.PreviousPapersPage })),
)
const TeachBackPage = lazy(() =>
  import('./pages/TeachBackPage').then((m) => ({ default: m.TeachBackPage })),
)

export default function App() {
  const [students, setStudents] = useState<Student[]>([])
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(
    () =>
      sessionStorage.getItem('bridge_logged_in') === 'true' ||
      localStorage.getItem('bridge_logged_in') === 'true',
  )
  const [lang, setLang] = useState<Language>('en')
  const [mode, setMode] = useState<Mode>('universal')
  const [topic, setTopic] = useState<Topic>('brackets_and_signs')
  const [page, setPageState] = useState<PageId>(() => {
    const saved = sessionStorage.getItem('bridge_active_page') as PageId | null
    return saved || 'home'
  })
  const setPage = (next: PageId) => {
    try {
      sessionStorage.setItem('bridge_active_page', next)
    } catch {
      // ignore storage errors
    }
    setPageState(next)
  }
  const [activeBugId, setActiveBugId] = useState('square_of_sum')
  const [selectedCourseUnitId, setSelectedCourseUnitId] = useState<number | null>(null)
  const [liveMessage, setLiveMessage] = useState('')
  useEffect(() => {
    if (!liveMessage) return
    const timer = window.setTimeout(() => setLiveMessage(''), 4000)
    return () => window.clearTimeout(timer)
  }, [liveMessage])
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [teacherSessionToken, setTeacherSessionToken] = useState('')
  const [dyslexiaMode, setDyslexiaMode] = useState(false)
  const [highContrast, setHighContrast] = useState(false)
  const [lineSpacing, setLineSpacing] = useState<'normal' | 'relaxed' | 'wide'>('normal')
  const [lineLength, setLineLength] = useState<'standard' | 'narrow'>('standard')
  const [theme, setTheme] = useState<'dark' | 'light'>(getInitialTheme)
  const [isAdminRoute, setIsAdminRoute] = useState(() => window.location.pathname === '/admin/login')
  const [isDesignSystemRoute] = useState(
    () => import.meta.env.DEV && window.location.pathname === '/dev/design-system',
  )
  const [openDailyOnLogin, setOpenDailyOnLogin] = useState(false)
  const [shellRole, setShellRole] = useState<ShellRole>(() => {
    const saved = localStorage.getItem('bridge_role')
    if (saved === 'teacher' || saved === 'admin' || saved === 'guardian') return saved
    return 'student'
  })
  const [sidebarSection, setSidebarSection] = useState('classes')
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocKind | null>(null)

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem('bridge_theme', next)
      } catch {
        // ignore
      }
      return next
    })
  }

  const mainRef = useRef<HTMLElement | null>(null)

  const loadStudents = async (preferredId?: string) => {
    try {
      const res = await api.getStudents(true)
      const savedId = localStorage.getItem('bridge_workspace_id')
      const targetId = preferredId || savedId || selectedStudentId
      let active = res.students.find((st) => st.id === targetId)
      if (!active) {
        const cleanExisting = res.students.find((st) => !st.is_demo)
        if (cleanExisting) {
          active = cleanExisting
        } else {
          try {
            const created = await api.createStudent({ name: 'My Notebook', language: 'en', mode: 'universal' })
            active = created
            res.students.push(created)
          } catch {
            active = res.students[0]
          }
        }
      }
      setStudents(res.students)
      if (active) {
        setSelectedStudentId(active.id)
        localStorage.setItem('bridge_workspace_id', active.id)
      }
    } catch {
      // keep fallback state
    }
  }

  useEffect(() => {
    void loadStudents()
  }, [])

  const syncStudentPreferences = async (sid: string) => {
    if (!sid) return
    try {
      const p = await api.getStudentPreferences(sid)
      setDyslexiaMode(p.dyslexia_font)
      setHighContrast(p.high_contrast)
      setLineSpacing(p.line_spacing)
      setLineLength(p.line_length)
    } catch {
      // Guest / unauthenticated default
    }
  }

  useEffect(() => {
    if (selectedStudentId) {
      void syncStudentPreferences(selectedStudentId)
    }
  }, [selectedStudentId])

  // WCAG 2.2 AA: keep <html lang> synced with chosen UI language
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  // WCAG 2.2 AA: update page title and move keyboard focus to <main> on route changes
  useEffect(() => {
    const pageTitleMap: Record<PageId, string> = {
      home: 'Home',
      course: 'Algebra Course Pathway',
      teachback: 'Explain It Back (Feynman Studio)',
      science: 'Visual Science Lab',
      pyq: 'CBSE Class 10 Previous Year Papers',
      study: 'Class 8–10 Study & Videos',
      syllabus: 'CBSE & ICSE Syllabus',
      diagnostic: 'Diagnostic',
      diagnosis: 'Proof',
      lesson: 'Lesson & Catch',
      dna: 'Knowledge DNA',
      voice: 'Voice-First',
      heatmap: 'Teacher Heatmap',
      database: 'Database',
      privacy: 'Privacy & Help',
      login: 'Sign In & Students',
    }
    document.title = `BRIDGE — ${pageTitleMap[page]}`
    mainRef.current?.focus()
  }, [page])

  useEffect(() => {
    if (!HAS_FIREBASE_ENV) return
    let unsub: (() => void) | undefined
    let cancelled = false
    void import('./firebase/config').then(({ subscribeFirebaseAuth }) => {
      if (cancelled) return
      unsub = subscribeFirebaseAuth(async (user) => {
        setFirebaseUser(user)
        if (user) {
          try {
            const synced = await api.syncFirebaseStudent({
              uid: user.uid,
              email: user.email,
              display_name: user.displayName,
              language: lang,
              mode,
            })
            await loadStudents()
            setSelectedStudentId(synced.id)
            localStorage.setItem('bridge_workspace_id', synced.id)
            localStorage.setItem('bridge_logged_in', 'true')
            setIsAuthenticated(true)
            const { syncUserProfileToFirestore } = await import('./firebase/sync')
            await syncUserProfileToFirestore(user, lang, mode)
            setLiveMessage(`Signed in with Google (${user.email}) — Cloud Firestore synced.`)
          } catch {
            // keep local mode functional if sync fails
          }
        }
      })
    })
    return () => {
      cancelled = true
      unsub?.()
    }
  }, [])

  const handleSignInGoogle = async () => {
    try {
      const { signInWithGoogle } = await import('./firebase/config')
      await signInWithGoogle()
    } catch (err) {
      setLiveMessage(`Google Sign-In error: ${String(err)}`)
    }
  }

  const handleSignOutGoogle = async () => {
    if (HAS_FIREBASE_ENV) {
      const { signOutFirebase } = await import('./firebase/config')
      await signOutFirebase()
    }
    setSelectedStudentId('')
    sessionStorage.removeItem('bridge_logged_in')
    sessionStorage.removeItem('bridge_active_page')
    localStorage.removeItem('bridge_logged_in')
    setIsAuthenticated(false)
    setLiveMessage('Signed out.')
  }

  const handleSignOutAll = async () => {
    try {
      await api.logoutAuth()
    } catch {
      // ignore offline logout
    }
    if (firebaseUser) {
      await import('./firebase/config')
        .then(({ signOutFirebase }) => signOutFirebase())
        .catch(() => {})
    }
    setAuthToken('')
    setTeacherSessionToken('')
    sessionStorage.removeItem('bridge_logged_in')
    sessionStorage.removeItem('bridge_active_page')
    localStorage.removeItem('bridge_logged_in')
    setIsAuthenticated(false)
    setPage('home')
    setLiveMessage(lang === 'hi' ? 'साइन आउट हो गया।' : 'Signed out cleanly.')
  }

  const currentStudent = students.find((st) => st.id === selectedStudentId)
  const s = t(lang)

  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id)
    localStorage.setItem('bridge_workspace_id', id)
    const st = students.find((x) => x.id === id)
    if (st) {
      setLang(st.language)
      setMode(st.mode)
    }
  }

  const handleToggleLang = () => {
    const next: Language = lang === 'hi' ? 'en' : 'hi'
    setLang(next)
    if (selectedStudentId) {
      void api.updateStudent(selectedStudentId, { language: next }).catch(() => {})
    }
  }

  const handleToggleMode = () => {
    const next: Mode = mode === 'universal' ? 'voice' : 'universal'
    setMode(next)
    if (selectedStudentId) {
      void api.updateStudent(selectedStudentId, { mode: next }).catch(() => {})
    }
    if (next === 'voice') setPage('voice')
    else if (page === 'voice') setPage('home')
  }

  const handleResetDemo = async () => {
    await api.resetDemo()
    await loadStudents()
    setPage('home')
    setLiveMessage(s.resetDone)
  }

  if (isDesignSystemRoute) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#0B1033] text-white flex items-center justify-center font-semibold">Loading…</div>}>
        <DesignSystemPage
          lang={lang}
          theme={theme}
          onToggleLang={handleToggleLang}
          onToggleTheme={handleToggleTheme}
        />
      </Suspense>
    )
  }

  if (!isAuthenticated) {
    if (activeLegalDoc) {
      return (
        <div data-theme={theme} className="bridge-canvas min-h-screen flex flex-col relative overflow-x-hidden">
          <BridgeNavbar
            links={[
              { label: s.loginUi.navHome, href: '/', active: false },
              { label: s.shells.footerPrivacy, href: '#privacy', active: activeLegalDoc === 'privacy' },
              { label: s.shells.footerTerms, href: '#terms', active: activeLegalDoc === 'terms' },
              { label: s.shells.footerA11y, href: '#a11y', active: activeLegalDoc === 'accessibility' },
            ]}
            langLabel={s.langToggle}
            onToggleLang={handleToggleLang}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            rightSlot={
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                className="min-h-[40px] px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FFC83D] to-[#F5A623] text-[#0B1033] text-xs font-extrabold"
              >
                {s.loginUi.signInBtn}
              </button>
            }
          />
          <main id="main-content" className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 py-8">
            <Suspense fallback={<p className="p-6 text-sm font-semibold">Loading…</p>}>
              <LegalPages
                doc={activeLegalDoc}
                lang={lang}
                onSelectDoc={setActiveLegalDoc}
                onBack={() => setActiveLegalDoc(null)}
              />
            </Suspense>
          </main>
          <BridgeFooter lang={lang} onOpenLegal={setActiveLegalDoc} />
        </div>
      )
    }

    if (isAdminRoute) {
      return (
        <Suspense fallback={<div className="min-h-screen bg-[#0B1033] text-white flex items-center justify-center font-semibold">Loading…</div>}>
          <AdminLoginPage
            lang={lang}
            theme={theme}
            onToggleLang={handleToggleLang}
            onToggleTheme={handleToggleTheme}
            onAuthenticatedAdmin={(token) => {
              setTeacherSessionToken(token)
              setShellRole('admin')
              sessionStorage.setItem('bridge_logged_in', 'true')
              localStorage.setItem('bridge_role', 'admin')
              setIsAdminRoute(false)
              try {
                window.history.replaceState({}, '', '/')
              } catch {
                // ignore
              }
              setIsAuthenticated(true)
              setPage(resolveReturnPage('heatmap').page)
            }}
            onBackToPublic={() => {
              setIsAdminRoute(false)
              try {
                window.history.replaceState({}, '', '/')
              } catch {
                // ignore
              }
            }}
          />
        </Suspense>
      )
    }

    return (
      <Suspense fallback={<div className="min-h-screen bg-[#0B1033] text-white flex items-center justify-center font-semibold">Loading…</div>}>
        <LoginPage
          lang={lang}
          theme={theme}
          onToggleLang={handleToggleLang}
          onToggleTheme={handleToggleTheme}
          onAuthenticatedStudent={async (student, _token, remember) => {
            localStorage.setItem('bridge_workspace_id', student.id)
            localStorage.setItem('bridge_role', 'student')
            setShellRole('student')
            sessionStorage.setItem('bridge_logged_in', 'true')
            if (remember) localStorage.setItem('bridge_logged_in', 'true')
            setSelectedStudentId(student.id)
            setLang(student.language)
            setMode(student.mode)
            const dest = resolveReturnPage('home')
            setOpenDailyOnLogin(dest.openDaily)
            setIsAuthenticated(true)
            setPage(dest.page)
            void loadStudents(student.id).catch(() => {})
          }}
          onAuthenticatedTeacher={(token, _email, remember) => {
            setTeacherSessionToken(token)
            localStorage.setItem('bridge_role', 'teacher')
            setShellRole('teacher')
            sessionStorage.setItem('bridge_logged_in', 'true')
            if (remember) localStorage.setItem('bridge_logged_in', 'true')
            setIsAuthenticated(true)
            setPage(resolveReturnPage('heatmap').page)
          }}
          onAnnounce={setLiveMessage}
          firebaseUser={firebaseUser}
          onSignInGoogle={handleSignInGoogle}
          onOpenLegal={setActiveLegalDoc}
        />
      </Suspense>
    )
  }

  const pageBody = (
    <>
      <div aria-live="polite" className="sr-only">
        {liveMessage}
      </div>

      {liveMessage && (
        <div className="fixed bottom-20 md:bottom-5 right-4 sm:right-6 z-40 max-w-sm">
          <div className="px-4 py-2.5 rounded-2xl border border-[var(--border-accent)] bg-[var(--surface-glass-strong)] backdrop-blur-2xl text-[var(--text-primary)] text-xs font-semibold flex items-center justify-between gap-3 shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
            <span className="inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#A7E86B] shrink-0" />
              <span>{liveMessage}</span>
            </span>
            <button
              type="button"
              onClick={() => setLiveMessage('')}
              aria-label="Dismiss status message"
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] font-bold px-1.5 py-0.5 rounded cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className="bridge-app-main relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 focus:outline-none text-[var(--text-primary)]"
      >
        <Suspense fallback={<p className="p-6 rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-glass)] text-[var(--text-primary)] font-semibold">Loading…</p>}>
          {activeLegalDoc ? (
            <LegalPages
              doc={activeLegalDoc}
              lang={lang}
              onSelectDoc={setActiveLegalDoc}
              onBack={() => setActiveLegalDoc(null)}
            />
          ) : (
            <>
              {page === 'home' && (
                <div className="space-y-8">
                  <HomeDashboardPage
                    studentId={selectedStudentId}
                    studentName={currentStudent?.name || 'Student'}
                    lang={lang}
                    onNavigate={(targetPage, nextTopic, nextBugId) => {
                      if (nextTopic) setTopic(nextTopic)
                      if (nextBugId) setActiveBugId(nextBugId)
                      setPage(targetPage)
                    }}
                    onStartDailyPlan={() => {
                      setOpenDailyOnLogin(true)
                      const el = document.getElementById('daily-plan-section')
                      el?.scrollIntoView({ behavior: 'smooth' })
                    }}
                  />
                  <div id="daily-plan-section">
                    <HomePage
                      studentId={selectedStudentId}
                      students={students}
                      selectedStudentId={selectedStudentId}
                      onSelectStudent={handleSelectStudent}
                      lang={lang}
                      onChangeLang={setLang}
                      mode={mode}
                      onChangeMode={setMode}
                      topic={topic}
                      onChangeTopic={setTopic}
                      onStartDiagnostic={() => setPage('diagnostic')}
                      onOpenStudy={() => setPage('study')}
                      onOpenSyllabus={() => setPage('syllabus')}
                      onRunSeededDiagnosis={() => setPage('diagnosis')}
                      onOpenVoice={() => setPage('voice')}
                      onAnnounce={setLiveMessage}
                      firebaseUser={firebaseUser}
                      onSignInGoogle={handleSignInGoogle}
                      autoOpenSession={openDailyOnLogin}
                    />
                  </div>
                </div>
              )}

          {page === 'diagnostic' && (
            <DiagnosticPage
              studentId={selectedStudentId}
              topic={topic}
              onChangeTopic={setTopic}
              lang={lang}
              onDiagnoseDone={() => setPage('diagnosis')}
              onAnnounce={setLiveMessage}
              firebaseUser={firebaseUser}
            />
          )}

          {page === 'diagnosis' && (
            <DiagnosisResultPage
              studentId={selectedStudentId}
              lang={lang}
              onSelectLessonBug={(bugId) => {
                setActiveBugId(bugId)
                setPage('lesson')
              }}
              onAnnounce={setLiveMessage}
              firebaseUser={firebaseUser}
            />
          )}

          {page === 'lesson' && (
            <LessonCatchPage
              studentId={selectedStudentId}
              bugId={activeBugId}
              onChangeBugId={setActiveBugId}
              lang={lang}
              onGoToDna={() => setPage('dna')}
              onAnnounce={setLiveMessage}
              firebaseUser={firebaseUser}
            />
          )}

          {page === 'dna' && (
            <KnowledgeDnaPage
              studentId={selectedStudentId}
              lang={lang}
              onOpenLesson={(bugId) => {
                setActiveBugId(bugId)
                setPage('lesson')
              }}
              onOpenLearningUnit={(unitId) => {
                setSelectedCourseUnitId(unitId ?? null)
                setPage('course')
              }}
              onOpenAnalyze={() => setPage('diagnostic')}
              onAnnounce={setLiveMessage}
              firebaseUser={firebaseUser}
              onPreferencesSaved={(prefs) => {
                setDyslexiaMode(prefs.dyslexia_font)
                setHighContrast(prefs.high_contrast)
                setLineSpacing(prefs.line_spacing)
                setLineLength(prefs.line_length)
              }}
            />
          )}

          {page === 'course' && (
            <CoursePathwayPage
              studentId={selectedStudentId}
              lang={lang}
              onAnnounce={setLiveMessage}
              initialUnitId={selectedCourseUnitId}
            />
          )}

          {page === 'teachback' && (
            <TeachBackPage
              studentId={selectedStudentId}
              lang={lang}
              onAnnounce={setLiveMessage}
            />
          )}

          {page === 'science' && (
            <ScienceLabPage
              lang={lang}
              onAnnounce={setLiveMessage}
            />
          )}

          {page === 'pyq' && (
            <PreviousPapersPage
              lang={lang}
              onAnnounce={setLiveMessage}
            />
          )}

          {page === 'study' && (
            <StudyHubPage
              studentId={selectedStudentId}
              lang={lang}
              onOpenBugLesson={(bugId) => {
                setActiveBugId(bugId)
                setPage('lesson')
              }}
              onAnnounce={setLiveMessage}
            />
          )}

          {page === 'syllabus' && (
            <SyllabusHubPage
              studentId={selectedStudentId}
              lang={lang}
              onOpenBugLesson={(bugId) => {
                setActiveBugId(bugId)
                setPage('lesson')
              }}
              onAnnounce={setLiveMessage}
            />
          )}

          {page === 'voice' && (
            <VoiceFirstPage
              studentId={selectedStudentId}
              lang={lang}
              onAnnounce={setLiveMessage}
            />
          )}

          {page === 'heatmap' && (
            <TeacherHeatmapPage lang={lang} initialToken={teacherSessionToken} />
          )}

          {page === 'database' && (
            <DatabasePage
              lang={lang}
              onStudentCreated={loadStudents}
              onAnnounce={setLiveMessage}
              firebaseUser={firebaseUser}
              onSignInGoogle={handleSignInGoogle}
            />
          )}

          {page === 'privacy' && (
            <PrivacySupportPage
              studentId={selectedStudentId}
              lang={lang}
              onAnnounce={setLiveMessage}
              onJoinedStudent={loadStudents}
            />
          )}

          {page === 'login' && (
            <LoginPage
              lang={lang}
              theme={theme}
              onToggleLang={handleToggleLang}
              onToggleTheme={handleToggleTheme}
              onAuthenticatedStudent={async (student) => {
                localStorage.setItem('bridge_workspace_id', student.id)
                await loadStudents()
                setSelectedStudentId(student.id)
                setLang(student.language)
                setMode(student.mode)
                setPage('home')
              }}
              onAuthenticatedTeacher={(token) => {
                setTeacherSessionToken(token)
                setPage('heatmap')
              }}
              onAnnounce={setLiveMessage}
              firebaseUser={firebaseUser}
              onSignInGoogle={handleSignInGoogle}
            />
          )}
            </>
          )}
        </Suspense>
      </main>
    </>
  )

  return (
    <div
      data-theme={theme}
      className={`bridge-canvas min-h-screen flex flex-col relative overflow-x-hidden ${
        dyslexiaMode ? 'dyslexia-friendly' : ''
      } ${highContrast ? 'high-contrast' : ''} line-spacing-${lineSpacing} ${
        lineLength === 'narrow' ? 'line-length-narrow' : ''
      }`}
    >
      {shellRole === 'teacher' || shellRole === 'admin' ? (
        <SidebarWorkspaceShell
          role={shellRole}
          lang={lang}
          theme={theme}
          activeSection={sidebarSection}
          onSelectSection={(sec) => {
            setActiveLegalDoc(null)
            setSidebarSection(sec)
            setPage(sec === 'help' || sec === 'support' ? 'privacy' : 'heatmap')
          }}
          onSwitchToHome={() => {
            setActiveLegalDoc(null)
            setPage('heatmap')
          }}
          onToggleLang={handleToggleLang}
          onToggleTheme={handleToggleTheme}
          onSignOut={handleSignOutAll}
          onOpenLegal={setActiveLegalDoc}
          onOpenDatabase={() => {
            setActiveLegalDoc(null)
            setPage('database')
          }}
        >
          {pageBody}
        </SidebarWorkspaceShell>
      ) : shellRole === 'guardian' ? (
        <GuardianShell
          lang={lang}
          theme={theme}
          onToggleLang={handleToggleLang}
          onToggleTheme={handleToggleTheme}
          onSignOut={handleSignOutAll}
          onOpenLegal={setActiveLegalDoc}
        >
          {pageBody}
        </GuardianShell>
      ) : (
        <StudentShell
          lang={lang}
          theme={theme}
          mode={mode}
          page={page}
          studentName={currentStudent?.name ?? 'My Notebook'}
          onNavigate={(p) => {
            setActiveLegalDoc(null)
            setPage(p)
          }}
          onToggleLang={handleToggleLang}
          onToggleTheme={handleToggleTheme}
          onToggleMode={handleToggleMode}
          onSignOut={handleSignOutAll}
          onOpenLegal={setActiveLegalDoc}
          onOpenDatabase={() => {
            setActiveLegalDoc(null)
            setPage('database')
          }}
        >
          {pageBody}
        </StudentShell>
      )}
    </div>
  )
}
