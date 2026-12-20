import type { User } from 'firebase/auth'
import { useEffect, useRef, useState } from 'react'
import {
  api,
  setAuthToken,
  type Language,
  type Mode,
  type Student,
} from '../api/client'
import { isFirebaseConfigured } from '../firebase/config'
import { t } from '../i18n/translations'
import { BridgeFooter, type LegalDocKind } from '../components/AppShells'
import { BridgeLogo } from '../components/ui/Icons'

interface Props {
  lang: Language
  theme: 'dark' | 'light'
  onToggleLang: () => void
  onToggleTheme: () => void
  onAuthenticatedStudent: (student: Student, token?: string, remember?: boolean) => Promise<void> | void
  onAuthenticatedTeacher: (token: string, email: string, remember?: boolean) => void
  onAnnounce: (msg: string) => void
  firebaseUser: User | null
  onSignInGoogle: () => void
  onOpenLegal?: (doc: LegalDocKind) => void
}

type RoleTab = 'student' | 'teacher'
type NewStudentMode = 'none' | 'join' | 'self'

function cleanError(err: unknown): string {
  const raw = String((err as Error)?.message || err || 'Request failed')
  try {
    const parsed = JSON.parse(raw)
    if (parsed?.detail) return String(parsed.detail)
  } catch {
    // not JSON
  }
  return raw.replace(/^Error:\s*/, '')
}

export function LoginPage({
  lang,
  theme,
  onToggleLang,
  onToggleTheme,
  onAuthenticatedStudent,
  onAuthenticatedTeacher,
  onAnnounce,
  onSignInGoogle,
  onOpenLegal,
}: Props) {
  const s = t(lang)
  const ui = s.loginUi
  const isDark = theme === 'dark'

  const [tab, setTab] = useState<RoleTab>('student')
  const [demoMode, setDemoMode] = useState(false)
  const [demoBusy, setDemoBusy] = useState(false)
  const [infoDrawer, setInfoDrawer] = useState<'none' | 'about' | 'help'>('none')
  const [forgotPinOpen, setForgotPinOpen] = useState(false)

  const handleInstantJudgeDemo = async () => {
    setDemoBusy(true)
    try {
      let studentObj: Student = {
        id: 'demo-aarav',
        name: 'Aarav (Demo)',
        language: lang,
        mode: 'universal',
        is_demo: true,
      }
      let token: string | undefined
      try {
        const res = await api.loginPin('BRDG9A', 'Aarav (Demo)', '123456')
        studentObj = res.user
        token = res.access_token
        setAuthToken(res.access_token)
      } catch {
        // Offline / non-demo-mode fallback: enter instantly as guest demo learner
      }
      // Pre-seed realistic progress if empty so Radial Orbit Graph & Teach-Back shine immediately
      const progKey = `bridge_learning_progress_v1:${studentObj.id}`
      if (!window.localStorage.getItem(progKey)) {
        const now = new Date().toISOString()
        window.localStorage.setItem(
          progKey,
          JSON.stringify({
            completedSkills: {
              'U1.1': now, 'U1.2': now, 'U1.3': now, 'U1.4': now, 'U1.5': now, 'U1.6': now,
              'U2.1': now, 'U2.2': now, 'U2.3': now, 'U2.4': now, 'U2.5': now, 'U2.6': now,
              'U3.1': now, 'U3.2': now, 'U3.3': now, 'U3.4': now, 'U3.5': now, 'U3.6': now,
              'U4.1': now, 'U4.2': now, 'U4.3': now,
            },
            completedUnits: { '1': now, '2': now, '3': now },
          }),
        )
      }
      const tbKey = `bridge_teachback_history_v1:${studentObj.id}`
      if (!window.localStorage.getItem(tbKey)) {
        const now = new Date().toISOString()
        window.localStorage.setItem(
          tbKey,
          JSON.stringify([
            { topicId: 'irrational_sqrt2', topicTitle: 'Why √2 Is Irrational (Proof by Contradiction)', score: 96, verdict: 'mastered', timestamp: now },
            { topicId: 'prism_vibgyor', topicTitle: 'Why Violet Bends More Than Red in a Prism', score: 92, verdict: 'mastered', timestamp: now },
            { topicId: 'pulmonary_exception', topicTitle: 'Double Circulation & Pulmonary Artery Exception', score: 88, verdict: 'mastered', timestamp: now },
          ]),
        )
      }
      await onAuthenticatedStudent(studentObj, token, true)
      onAnnounce('Entered Instant Demo workspace')
    } finally {
      setDemoBusy(false)
    }
  }
  const [newStudentMode, setNewStudentMode] = useState<NewStudentMode>('none')

  // Student login form state
  const [classCode, setClassCode] = useState('')
  const [nickname, setNickname] = useState('')
  const [pin, setPin] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)

  // New student join / self-study state (enforces 6-8 digit PIN for new accounts)
  const [joinCode, setJoinCode] = useState('BRDG9A')
  const [joinNick, setJoinNick] = useState('')
  const [joinPin, setJoinPin] = useState('')
  const [joinLang, setJoinLang] = useState<Language>(lang)
  const [joinMode, setJoinMode] = useState<Mode>('universal')
  const [givenBy, setGivenBy] = useState<'guardian' | 'school' | 'self'>('guardian')
  const [guardianName, setGuardianName] = useState('')

  // Teacher auth state
  const [teacherMode, setTeacherMode] = useState<'login' | 'register'>('login')
  const [teacherName, setTeacherName] = useState('')
  const [teacherEmail, setTeacherEmail] = useState('')
  const [teacherPassword, setTeacherPassword] = useState('')
  const [showTeacherPass, setShowTeacherPass] = useState(false)
  const [devMagicToken, setDevMagicToken] = useState('')

  const [busy, setBusy] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [statusMsg, setStatusMsg] = useState('')

  // Refs for keyboard tablist + focusing first invalid input
  const studentTabRef = useRef<HTMLButtonElement | null>(null)
  const teacherTabRef = useRef<HTMLButtonElement | null>(null)
  const classCodeRef = useRef<HTMLInputElement | null>(null)
  const nicknameRef = useRef<HTMLInputElement | null>(null)
  const pinRef = useRef<HTMLInputElement | null>(null)
  const teacherEmailRef = useRef<HTMLInputElement | null>(null)
  const teacherPassRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    api
      .health()
      .then((h) => {
        setDemoMode(Boolean(h.demo_mode))
      })
      .catch(() => {
        setDemoMode(false)
      })
  }, [])

  const switchRoleTab = (next: RoleTab) => {
    setTab(next)
    setErrorMsg('')
    setStatusMsg('')
    setForgotPinOpen(false)
    setNewStudentMode('none')
  }

  const handleTabKeyDown = (e: React.KeyboardEvent, current: RoleTab) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      const next: RoleTab =
        e.key === 'Home'
          ? 'student'
          : e.key === 'End'
            ? 'teacher'
            : current === 'student'
              ? 'teacher'
              : 'student'
      switchRoleTab(next)
      if (next === 'student') studentTabRef.current?.focus()
      else teacherTabRef.current?.focus()
    }
  }

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setStatusMsg('')

    const codeNorm = classCode.trim().toUpperCase()
    const nickNorm = nickname.trim()
    const pinNorm = pin.trim()

    if (!codeNorm) {
      setErrorMsg(ui.errClassCodeRequired)
      classCodeRef.current?.focus()
      return
    }
    if (!nickNorm) {
      setErrorMsg(ui.errNicknameRequired)
      nicknameRef.current?.focus()
      return
    }
    if (!/^\d{4,12}$/.test(pinNorm)) {
      setErrorMsg(ui.errPinInvalid)
      pinRef.current?.focus()
      return
    }

    setBusy(true)
    try {
      const res = await api.loginPin(codeNorm, nickNorm, pinNorm)
      if (rememberMe) {
        setAuthToken(res.access_token)
      }
      await onAuthenticatedStudent(res.user, res.access_token, rememberMe)
    } catch (err) {
      const msg = cleanError(err).toLowerCase()
      if (msg.includes('locked')) {
        setErrorMsg(ui.errLocked)
      } else if (msg.includes('rate limit')) {
        setErrorMsg(ui.errRateLimit)
      } else {
        setErrorMsg(ui.errGenericLogin)
      }
      pinRef.current?.focus()
    } finally {
      setBusy(false)
    }
  }

  const handleNewStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    const pinNorm = joinPin.trim()
    if (!/^\d{6,8}$/.test(pinNorm)) {
      setErrorMsg(ui.errPinInvalid)
      return
    }
    setBusy(true)
    try {
      if (newStudentMode === 'join') {
        const res = await api.joinClassWithPin({
          class_code: joinCode.trim().toUpperCase(),
          nickname: joinNick.trim(),
          pin: pinNorm,
          language: joinLang,
          mode: joinMode,
          given_by: givenBy,
          guardian_name: guardianName.trim() || 'Parent/Guardian',
        })
        if (rememberMe) setAuthToken(res.access_token)
        await onAuthenticatedStudent(res.user, res.access_token, rememberMe)
      } else {
        const res = await api.registerStudentSelf({
          nickname: joinNick.trim(),
          pin: pinNorm,
          language: joinLang,
          mode: joinMode,
          given_by: givenBy === 'school' ? 'guardian' : givenBy,
          guardian_name: guardianName.trim() || 'Parent/Guardian',
        })
        if (rememberMe) setAuthToken(res.access_token)
        await onAuthenticatedStudent(res.user, res.access_token, rememberMe)
      }
    } catch (err) {
      setErrorMsg(cleanError(err))
    } finally {
      setBusy(false)
    }
  }

  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setStatusMsg('')

    if (!teacherEmail.trim()) {
      setErrorMsg(ui.errTeacherCreds)
      teacherEmailRef.current?.focus()
      return
    }
    if (!teacherPassword) {
      setErrorMsg(ui.errTeacherCreds)
      teacherPassRef.current?.focus()
      return
    }

    setBusy(true)
    try {
      const res =
        teacherMode === 'register'
          ? await api.registerTeacher({
              name: teacherName.trim() || 'Teacher',
              email: teacherEmail.trim(),
              password: teacherPassword,
              language: lang,
            })
          : await api.loginTeacher(teacherEmail.trim(), teacherPassword)
      if (rememberMe) {
        setAuthToken(res.access_token)
      }
      onAuthenticatedTeacher(res.access_token, res.user.email || teacherEmail.trim(), rememberMe)
    } catch (err) {
      const msg = cleanError(err).toLowerCase()
      if (msg.includes('locked')) setErrorMsg(ui.errLocked)
      else if (msg.includes('rate limit')) setErrorMsg(ui.errRateLimit)
      else setErrorMsg(teacherMode === 'register' ? cleanError(err) : ui.errTeacherCreds)
      teacherPassRef.current?.focus()
    } finally {
      setBusy(false)
    }
  }

  const handleRequestMagicLink = async () => {
    setErrorMsg('')
    setStatusMsg('')
    if (!teacherEmail.trim()) {
      setErrorMsg(ui.errTeacherCreds)
      teacherEmailRef.current?.focus()
      return
    }
    setBusy(true)
    try {
      const res = await api.requestMagicLink(teacherEmail.trim())
      setStatusMsg(res.message)
      if (res.dev_magic_token) setDevMagicToken(res.dev_magic_token)
      onAnnounce(res.message)
    } catch (err) {
      setErrorMsg(cleanError(err))
    } finally {
      setBusy(false)
    }
  }

  const handleVerifyDevMagicToken = async () => {
    if (!devMagicToken) return
    setBusy(true)
    setErrorMsg('')
    try {
      const res = await api.verifyMagicLink(devMagicToken)
      if (rememberMe) setAuthToken(res.access_token)
      setDevMagicToken('')
      onAuthenticatedTeacher(res.access_token, res.user.email || teacherEmail.trim(), rememberMe)
    } catch (err) {
      setErrorMsg(cleanError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      id="top"
      data-theme={theme}
      className="bridge-canvas min-h-screen flex flex-col relative overflow-x-hidden text-[var(--text-primary)]"
    >
      {/* Soft blurred emerald & mint ambient glows */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed -left-32 top-1/4 w-[420px] h-[420px] rounded-full blur-[110px] ${
          isDark ? 'bg-[#A7E86B]/14' : 'bg-[#A7E86B]/22'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed -right-24 -bottom-24 w-[460px] h-[460px] rounded-full blur-[120px] ${
          isDark ? 'bg-[#2D6A4F]/28' : 'bg-[#2D6A4F]/16'
        }`}
      />

      {/* Skip link to the sign-in form */}
      <a
        href="#login-form"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#FFC83D] focus:text-[#0B1033] focus:font-extrabold"
      >
        {ui.skipToForm}
      </a>

      {/* Top Navbar */}
      <header className="relative z-20 border-b border-[var(--border-glass)] bg-[var(--surface-glass)] backdrop-blur-xl">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-[72px] flex items-center justify-between gap-3">
          {/* Logo */}
          <a href="#top" className="flex items-center gap-2.5 shrink-0 font-extrabold text-xl tracking-tight text-[var(--text-primary)]">
            <BridgeLogo size={30} />
            <span>BRIDGE</span>
          </a>

          {/* Centre Navigation Links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-semibold">
            <a
              href="#top"
              onClick={() => setInfoDrawer('none')}
              className="py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
            >
              {ui.navHome}
            </a>
            <a
              href="#features"
              onClick={() => setInfoDrawer('none')}
              className="py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
            >
              {ui.navFeatures}
            </a>
            <button
              type="button"
              onClick={() => setInfoDrawer((d) => (d === 'about' ? 'none' : 'about'))}
              aria-expanded={infoDrawer === 'about'}
              className="py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline cursor-pointer"
            >
              {ui.navAbout}
            </button>
            <button
              type="button"
              onClick={() => setInfoDrawer((d) => (d === 'help' ? 'none' : 'help'))}
              aria-expanded={infoDrawer === 'help'}
              className="py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline cursor-pointer"
            >
              {ui.navHelp}
            </button>
          </nav>

          {/* Right: Language Switch + Sun/Moon Pill Theme Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              data-testid="login-lang-toggle"
              onClick={onToggleLang}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                isDark
                  ? 'border-indigo-300/30 bg-[#141A54]/80 text-white hover:bg-[#1E2670]'
                  : 'border-indigo-900/20 bg-white text-[#0B1033] hover:bg-indigo-50'
              }`}
            >
              {s.langToggle}
            </button>

            <button
              type="button"
              data-testid="login-theme-toggle"
              onClick={onToggleTheme}
              aria-label={isDark ? ui.themeToLight : ui.themeToDark}
              aria-pressed={!isDark}
              className={`h-[40px] px-1.5 rounded-full border flex items-center gap-1 transition ${
                isDark
                  ? 'border-indigo-300/30 bg-[#12174A]/90'
                  : 'border-indigo-900/20 bg-white shadow-sm'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                  !isDark
                    ? 'bg-[#FFC83D] text-[#0B1033] shadow-sm'
                    : 'text-[#FFC83D]/80'
                }`}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
              </span>
              <span
                aria-hidden="true"
                className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                  isDark
                    ? 'bg-[#363E8A] text-white shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              </span>
            </button>
          </div>
        </div>

        {/* Optional About / Help Drawer */}
        {infoDrawer !== 'none' && (
          <div
            role="region"
            aria-label={infoDrawer === 'about' ? ui.aboutDrawerTitle : ui.helpDrawerTitle}
            className={`border-t px-4 sm:px-8 py-3 text-xs sm:text-sm ${
              isDark ? 'bg-[#121852]/95 border-indigo-200/15 text-[#E2E8FF]' : 'bg-white/95 border-indigo-900/15 text-slate-800'
            }`}
          >
            <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-2">
              <p>
                <strong className="mr-2">
                  {infoDrawer === 'about' ? ui.aboutDrawerTitle : ui.helpDrawerTitle}:
                </strong>
                {infoDrawer === 'about' ? ui.aboutDrawerBody : ui.helpDrawerBody}
              </p>
              <button
                type="button"
                onClick={() => setInfoDrawer('none')}
                className="font-bold underline px-2 py-1"
              >
                ✕
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Two-Column Content */}
      <main
        id="main-content"
        className="relative z-10 flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-8 py-6 lg:py-10 flex items-center"
      >
        <div className="w-full grid lg:grid-cols-[minmax(0,1fr)_minmax(0,620px)] gap-8 xl:gap-14 items-center">
          {/* LEFT COLUMN: Hero + Features + Bottom SVG Illustration */}
          <section className="bridge-glass p-6 sm:p-8 rounded-[28px] space-y-5 lg:space-y-6 min-w-0">
            {/* Pill Badge */}
            <div className="inline-flex items-center px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold border border-[var(--border-accent)] bg-[var(--surface-accent)] text-[var(--accent-violet-text)]">
              {ui.badge}
            </div>

            {/* Two-Line Headline */}
            <h1 className="text-[32px] sm:text-5xl xl:text-[56px] font-extrabold leading-[1.08] tracking-tight break-words text-[var(--text-primary)]">
              {ui.heroPre}
              <span className="text-[var(--accent-amber-text)]">{ui.heroAccent}</span>
              <br />
              {ui.heroPost}
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-xl leading-relaxed max-w-xl text-[var(--text-secondary)]">
              {ui.heroSubtitle}
            </p>

            {/* Three Feature Items with vertical dividers */}
            <div
              id="features"
              className="grid grid-cols-3 sm:flex sm:items-start gap-2.5 sm:gap-5 pt-1"
            >
              <div className="flex-1 min-w-0 space-y-2">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--accent-violet-text)] flex items-center justify-center shadow-xs">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M21 21l-4.35-4.35" />
                    <path d="M11 8v3M11 14h.01" />
                  </svg>
                </div>
                <p className="text-xs sm:text-sm font-bold leading-snug text-[var(--text-primary)]">{ui.feat1Title}</p>
                <p className="hidden sm:block text-xs leading-snug text-[var(--text-muted)]">
                  {ui.feat1Desc}
                </p>
              </div>

              <div aria-hidden="true" className={`hidden sm:block w-px self-stretch my-1 ${isDark ? 'bg-indigo-300/20' : 'bg-indigo-900/15'}`} />

              <div className="flex-1 min-w-0 space-y-2">
                <div
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border flex items-center justify-center ${
                    isDark
                      ? 'border-indigo-300/35 bg-[#151C5B]/80 text-[#E8ECFF]'
                      : 'border-indigo-900/20 bg-white text-indigo-900 shadow-xs'
                  }`}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                    <path d="M2 12l10 5 10-5" />
                  </svg>
                </div>
                <p className="text-xs sm:text-sm font-bold leading-snug">{ui.feat2Title}</p>
                <p className={`hidden sm:block text-xs leading-snug ${isDark ? 'text-[#C8D0FA]' : 'text-slate-700'}`}>
                  {ui.feat2Desc}
                </p>
              </div>

              <div aria-hidden="true" className={`hidden sm:block w-px self-stretch my-1 ${isDark ? 'bg-indigo-300/20' : 'bg-indigo-900/15'}`} />

              <div className="flex-1 min-w-0 space-y-2">
                <div
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border flex items-center justify-center ${
                    isDark
                      ? 'border-indigo-300/35 bg-[#151C5B]/80 text-[#E8ECFF]'
                      : 'border-indigo-900/20 bg-white text-indigo-900 shadow-xs'
                  }`}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M3 17l6-6 4 4 8-8" />
                    <path d="M17 7h4v4" />
                  </svg>
                </div>
                <p className="text-xs sm:text-sm font-bold leading-snug">{ui.feat3Title}</p>
                <p className={`hidden sm:block text-xs leading-snug ${isDark ? 'text-[#C8D0FA]' : 'text-slate-700'}`}>
                  {ui.feat3Desc}
                </p>
              </div>
            </div>

            {/* Bottom Lightweight Inline SVG Illustration (Books, Plant, Pencil Cup, Floating Math) */}
            <div className="hidden md:block pt-2" aria-hidden="true">
              <svg
                viewBox="0 0 560 190"
                className="w-full max-w-[520px] h-auto select-none"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Desk ground shadow */}
                <ellipse cx="200" cy="176" rx="185" ry="10" fill={isDark ? '#04071B' : '#CBD5E1'} fillOpacity="0.65" />

                {/* Potted plant */}
                <path d="M88 126 C72 104 60 95 62 78 C78 86 88 102 92 126 Z" fill="#22C55E" />
                <path d="M92 126 C88 94 94 74 108 62 C110 86 105 108 98 126 Z" fill="#4ADE80" />
                <path d="M98 126 C110 100 124 90 132 76 C120 94 112 110 104 126 Z" fill="#16A34A" />
                <rect x="78" y="124" width="38" height="44" rx="8" fill={isDark ? '#334194' : '#6366F1'} />

                {/* Pencil cup */}
                <path d="M62 124 L68 148 L74 148 L68 124 Z" fill="#FFC83D" />
                <path d="M76 118 L78 148 L84 148 L82 118 Z" fill="#818CF8" />
                <rect x="58" y="142" width="32" height="32" rx="6" fill={isDark ? '#6366F1' : '#4F46E5'} />

                {/* Stacked books: Arithmetic (amber bottom), Geometry (indigo middle), Algebra (indigo top) */}
                {/* Bottom: Arithmetic */}
                <rect x="108" y="140" width="210" height="34" rx="6" fill="#FFC83D" />
                <rect x="116" y="146" width="16" height="22" rx="2" fill="#F59E0B" />
                <text x="168" y="162" fill="#0B1033" fontSize="14" fontWeight="800" fontFamily="sans-serif">
                  Arithmetic
                </text>

                {/* Middle: Geometry */}
                <rect x="118" y="106" width="194" height="33" rx="6" fill="#4338CA" />
                <rect x="126" y="112" width="14" height="21" rx="2" fill="#6366F1" />
                <text x="172" y="127" fill="#FFFFFF" fontSize="14" fontWeight="700" fontFamily="sans-serif">
                  Geometry
                </text>

                {/* Top: Algebra */}
                <rect x="132" y="72" width="170" height="33" rx="6" fill="#4F5BD5" />
                <rect x="140" y="78" width="12" height="21" rx="2" fill="#818CF8" />
                <text x="180" y="93" fill="#FFFFFF" fontSize="14" fontWeight="700" fontFamily="sans-serif">
                  Algebra
                </text>

                {/* Floating Maths & Parabola on Right */}
                <g opacity={isDark ? '0.68' : '0.78'}>
                  <text
                    x="336"
                    y="48"
                    transform="rotate(-8 336 48)"
                    fill={isDark ? '#E0E7FF' : '#312E81'}
                    fontSize="16"
                    fontWeight="600"
                    fontFamily="monospace"
                  >
                    x² + 2x − 15 = 0
                  </text>

                  {/* Coordinate axes & parabola */}
                  <line x1="410" y1="100" x2="500" y2="100" stroke={isDark ? '#A5B4FC' : '#4F46E5'} strokeWidth="1.4" />
                  <line x1="455" y1="54" x2="455" y2="122" stroke={isDark ? '#A5B4FC' : '#4F46E5'} strokeWidth="1.4" />
                  <path
                    d="M422 58 Q455 128 488 58"
                    stroke={isDark ? '#FFC83D' : '#D97706'}
                    strokeWidth="2.2"
                    fill="none"
                  />

                  <text
                    x="342"
                    y="152"
                    transform="rotate(-5 342 152)"
                    fill={isDark ? '#E0E7FF' : '#312E81'}
                    fontSize="15"
                    fontWeight="600"
                    fontFamily="monospace"
                  >
                    (a+b)² = a² + 2ab + b²
                  </text>
                </g>
              </svg>
            </div>
          </section>

          {/* RIGHT COLUMN: Glass Card */}
          <section
            id="login-form"
            aria-labelledby="auth-card-title"
            className="bridge-glass w-full max-w-[640px] mx-auto rounded-[28px] p-6 sm:p-10 xl:p-12 relative"
          >
            {/* Card Header */}
            <div className="text-center space-y-1.5 mb-6">
              <h2 id="auth-card-title" className="text-3xl sm:text-[38px] font-extrabold tracking-tight text-[var(--text-primary)]">
                {tab === 'student' ? ui.cardStudentTitle : ui.cardTeacherTitle}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {tab === 'student' ? ui.cardStudentSubtitle : ui.cardTeacherSubtitle}
              </p>
            </div>

            {/* Segmented Role Tabs (Student & Teacher ONLY — Admin moved to /admin/login) */}
            <div
              role="tablist"
              aria-label="Sign-in role"
              className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] mb-6"
            >
              <button
                ref={studentTabRef}
                role="tab"
                type="button"
                id="tab-student"
                aria-selected={tab === 'student'}
                aria-controls="panel-student"
                tabIndex={tab === 'student' ? 0 : -1}
                onClick={() => switchRoleTab('student')}
                onKeyDown={(e) => handleTabKeyDown(e, 'student')}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                  tab === 'student'
                    ? 'bg-gradient-to-r from-[#1B4332] to-[#2D6A4F] text-[#A7E86B] border border-[#A7E86B]/40 shadow-md'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M22 10L12 5 2 10l10 5 10-5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
                <span>{ui.tabStudent}</span>
              </button>

              <button
                ref={teacherTabRef}
                role="tab"
                type="button"
                id="tab-teacher"
                aria-selected={tab === 'teacher'}
                aria-controls="panel-teacher"
                tabIndex={tab === 'teacher' ? 0 : -1}
                onClick={() => switchRoleTab('teacher')}
                onKeyDown={(e) => handleTabKeyDown(e, 'teacher')}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                  tab === 'teacher'
                    ? 'bg-gradient-to-r from-[#1B4332] to-[#2D6A4F] text-[#A7E86B] border border-[#A7E86B]/40 shadow-md'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
                </svg>
                <span>{ui.tabTeacher}</span>
              </button>
            </div>

            {/* Live Error / Status Region */}
            <div
              aria-live="assertive"
              role={errorMsg ? 'alert' : 'status'}
              className={
                errorMsg
                  ? 'mb-4 p-3 rounded-xl bg-rose-900/90 border border-rose-400 text-white text-xs font-bold'
                  : statusMsg
                    ? 'mb-4 p-3 rounded-xl bg-emerald-900/90 border border-emerald-400 text-white text-xs font-bold'
                    : 'sr-only'
              }
            >
              {errorMsg || statusMsg}
            </div>

            {/* STUDENT PANEL */}
            {tab === 'student' && (
              <div id="panel-student" role="tabpanel" aria-labelledby="tab-student">
                {forgotPinOpen ? (
                  <div className="space-y-4 py-4 text-center">
                    <h3 className="text-lg font-extrabold">{ui.forgotPinTitle}</h3>
                    <p className={`text-sm ${isDark ? 'text-[#D6DCFF]' : 'text-slate-700'}`}>
                      {ui.forgotPinBody}
                    </p>
                    <button
                      type="button"
                      onClick={() => setForgotPinOpen(false)}
                      className="min-h-[44px] px-6 py-2 rounded-full bg-gradient-to-r from-[#FFC83D] to-[#F5A623] text-[#0B1033] font-extrabold text-sm"
                    >
                      {ui.forgotPinBack}
                    </button>
                  </div>
                ) : newStudentMode !== 'none' ? (
                  <form onSubmit={handleNewStudentSubmit} className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold">{ui.joinClassTitle}</h3>
                      <button
                        type="button"
                        onClick={() => setNewStudentMode('none')}
                        className={`text-xs font-bold underline ${isDark ? 'text-[#C8D0FA]' : 'text-indigo-900'}`}
                      >
                        {ui.forgotPinBack}
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setNewStudentMode('join')}
                        className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-bold border ${
                          newStudentMode === 'join'
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : isDark
                              ? 'border-indigo-300/30 text-[#E0E7FF]'
                              : 'border-slate-300 text-slate-800'
                        }`}
                      >
                        {ui.joinClassBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewStudentMode('self')}
                        className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-bold border ${
                          newStudentMode === 'self'
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : isDark
                              ? 'border-indigo-300/30 text-[#E0E7FF]'
                              : 'border-slate-300 text-slate-800'
                        }`}
                      >
                        {ui.selfStudyBtn}
                      </button>
                    </div>
                    {newStudentMode === 'join' && (
                      <div>
                        <label htmlFor="join-code-input" className="block text-xs font-bold mb-1">
                          {ui.classCodeLabel}
                        </label>
                        <input
                          id="join-code-input"
                          type="text"
                          required
                          autoComplete="off"
                          value={joinCode}
                          onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                          className={`w-full min-h-[44px] px-3.5 rounded-xl border text-sm font-mono ${
                            isDark
                              ? 'bg-[#0C113A]/80 border-indigo-300/30 text-white'
                              : 'bg-slate-50 border-slate-300 text-slate-950'
                          }`}
                        />
                      </div>
                    )}
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="join-nick-input" className="block text-xs font-bold mb-1">
                          {ui.nicknameLabel}
                        </label>
                        <input
                          id="join-nick-input"
                          type="text"
                          required
                          autoComplete="off"
                          value={joinNick}
                          onChange={(e) => setJoinNick(e.target.value)}
                          className={`w-full min-h-[44px] px-3.5 rounded-xl border text-sm ${
                            isDark
                              ? 'bg-[#0C113A]/80 border-indigo-300/30 text-white'
                              : 'bg-slate-50 border-slate-300 text-slate-950'
                          }`}
                        />
                      </div>
                      <div>
                        <label htmlFor="join-pin-input" className="block text-xs font-bold mb-1">
                          {ui.pinLabel}
                        </label>
                        <input
                          id="join-pin-input"
                          type="password"
                          inputMode="numeric"
                          minLength={6}
                          maxLength={8}
                          required
                          autoComplete="off"
                          value={joinPin}
                          onChange={(e) => setJoinPin(e.target.value.replace(/\D/g, ''))}
                          placeholder={ui.pinPlaceholder}
                          className={`w-full min-h-[44px] px-3.5 rounded-xl border text-sm font-mono ${
                            isDark
                              ? 'bg-[#0C113A]/80 border-indigo-300/30 text-white placeholder:text-[#B8C4F0]'
                              : 'bg-slate-50 border-slate-300 text-slate-950 placeholder:text-slate-500'
                          }`}
                        />
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-3 gap-2">
                      <select
                        aria-label="Language"
                        value={joinLang}
                        onChange={(e) => setJoinLang(e.target.value as Language)}
                        className={`min-h-[42px] px-2.5 rounded-xl border text-xs font-semibold ${
                          isDark ? 'bg-[#0C113A] border-indigo-300/30 text-white' : 'bg-slate-50 border-slate-300 text-slate-950'
                        }`}
                      >
                        <option value="en">English</option>
                        <option value="hi">हिन्दी</option>
                      </select>
                      <select
                        aria-label="Mode"
                        value={joinMode}
                        onChange={(e) => setJoinMode(e.target.value as Mode)}
                        className={`min-h-[42px] px-2.5 rounded-xl border text-xs font-semibold ${
                          isDark ? 'bg-[#0C113A] border-indigo-300/30 text-white' : 'bg-slate-50 border-slate-300 text-slate-950'
                        }`}
                      >
                        <option value="universal">Visual Mode</option>
                        <option value="voice">Voice Tutor</option>
                      </select>
                      <select
                        aria-label="Consent"
                        value={givenBy}
                        onChange={(e) => setGivenBy(e.target.value as 'guardian' | 'school' | 'self')}
                        className={`min-h-[42px] px-2.5 rounded-xl border text-xs font-semibold ${
                          isDark ? 'bg-[#0C113A] border-indigo-300/30 text-white' : 'bg-slate-50 border-slate-300 text-slate-950'
                        }`}
                      >
                        <option value="guardian">Guardian Consent</option>
                        <option value="school">School Consent</option>
                        <option value="self">18+ Self-Consent</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="join-guardian-input" className="block text-xs font-bold mb-1">
                        Guardian / Teacher Name
                      </label>
                      <input
                        id="join-guardian-input"
                        type="text"
                        required
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        placeholder="e.g. Sunita Devi"
                        className={`w-full min-h-[44px] px-3.5 rounded-xl border text-sm ${
                          isDark
                            ? 'bg-[#0C113A]/80 border-indigo-300/30 text-white placeholder:text-[#B8C4F0]'
                            : 'bg-slate-50 border-slate-300 text-slate-950 placeholder:text-slate-500'
                        }`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full h-[52px] rounded-full bg-gradient-to-r from-[#FFC83D] to-[#F5A623] text-[#0B1033] font-extrabold text-sm shadow-lg disabled:opacity-60"
                    >
                      {busy ? ui.signingInBtn : newStudentMode === 'join' ? ui.joinClassBtn : ui.selfStudyBtn}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleStudentLogin} className="space-y-4" noValidate>
                    {/* Class Code */}
                    <div>
                      <label htmlFor="student-class-code" className="block text-sm font-bold mb-1.5">
                        {ui.classCodeLabel}
                      </label>
                      <div className="relative">
                        <span aria-hidden="true" className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-[#C8D0FA]' : 'text-slate-600'}`}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                            <path d="M12 2L2 7l10 5 10-5-10-5z" />
                            <path d="M2 17l10 5 10-5" />
                            <path d="M2 12l10 5 10-5" />
                          </svg>
                        </span>
                        <input
                          id="student-class-code"
                          ref={classCodeRef}
                          type="text"
                          required
                          autoComplete="off"
                          value={classCode}
                          onChange={(e) => setClassCode(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                          placeholder={ui.classCodePlaceholder}
                          className={`w-full min-h-[50px] pl-11 pr-4 rounded-xl border text-sm font-mono uppercase ${
                            isDark
                              ? 'bg-[#0C113A]/80 border-indigo-300/30 text-white placeholder:text-[#B8C4F0]'
                              : 'bg-slate-50 border-slate-300 text-slate-950 placeholder:text-slate-500'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Nickname */}
                    <div>
                      <label htmlFor="student-nickname" className="block text-sm font-bold mb-1.5">
                        {ui.nicknameLabel}
                      </label>
                      <div className="relative">
                        <span aria-hidden="true" className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-[#C8D0FA]' : 'text-slate-600'}`}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                            <circle cx="12" cy="8" r="4" />
                            <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
                          </svg>
                        </span>
                        <input
                          id="student-nickname"
                          ref={nicknameRef}
                          type="text"
                          required
                          autoComplete="off"
                          value={nickname}
                          onChange={(e) => setNickname(e.target.value)}
                          placeholder={ui.nicknamePlaceholder}
                          className={`w-full min-h-[50px] pl-11 pr-4 rounded-xl border text-sm ${
                            isDark
                              ? 'bg-[#0C113A]/80 border-indigo-300/30 text-white placeholder:text-[#B8C4F0]'
                              : 'bg-slate-50 border-slate-300 text-slate-950 placeholder:text-slate-500'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Student PIN */}
                    <div>
                      <label htmlFor="student-pin" className="block text-sm font-bold mb-1.5">
                        {ui.pinLabel}
                      </label>
                      <div className="relative">
                        <span aria-hidden="true" className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-[#C8D0FA]' : 'text-slate-600'}`}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                            <rect x="4" y="11" width="16" height="10" rx="2" />
                            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                          </svg>
                        </span>
                        <input
                          id="student-pin"
                          ref={pinRef}
                          type={showPin ? 'text' : 'password'}
                          inputMode="numeric"
                          required
                          autoComplete="off"
                          value={pin}
                          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                          placeholder={ui.pinPlaceholder}
                          className={`w-full min-h-[50px] pl-11 pr-12 rounded-xl border text-sm font-mono ${
                            isDark
                              ? 'bg-[#0C113A]/80 border-indigo-300/30 text-white placeholder:text-[#B8C4F0]'
                              : 'bg-slate-50 border-slate-300 text-slate-950 placeholder:text-slate-500'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPin((v) => !v)}
                          aria-label={showPin ? ui.hidePinAria : ui.showPinAria}
                          aria-pressed={showPin}
                          className={`absolute right-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg ${
                            isDark ? 'text-[#D6DCFF] hover:text-white' : 'text-slate-700 hover:text-slate-950'
                          }`}
                        >
                          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                            <circle cx="12" cy="12" r="3" />
                            {showPin && <path d="M3 3l18 18" />}
                          </svg>
                        </button>
                      </div>
                    </div>

                    {/* Remember me + Forgot PIN */}
                    <div className="flex flex-wrap items-start justify-between gap-2 pt-0.5">
                      <label className="flex items-start gap-2.5 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="mt-0.5 w-4 h-4 rounded accent-[#FFC83D]"
                        />
                        <span>
                          <span className="font-bold block">{ui.rememberMe}</span>
                          <span className={`block text-[11px] ${isDark ? 'text-[#C8D0FA]' : 'text-slate-600'}`}>
                            {ui.rememberHelper}
                          </span>
                        </span>
                      </label>

                      <button
                        type="button"
                        onClick={() => setForgotPinOpen(true)}
                        className={`text-xs font-bold hover:underline py-1 ${
                          isDark ? 'text-[#93A8FF] hover:text-white' : 'text-indigo-800'
                        }`}
                      >
                        {ui.forgotPin}
                      </button>
                    </div>

                    {/* Full-Width Mint-Lime Gradient Sign In Button (56px tall, rounded-full) */}
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full h-[56px] rounded-full bg-gradient-to-r from-[#B8F27C] via-[#A7E86B] to-[#7DC946] hover:brightness-105 text-[#0D2016] font-extrabold text-base flex items-center justify-center gap-2 shadow-[0_10px_26px_rgba(130,204,78,0.34),inset_0_1px_0_rgba(255,255,255,0.65)] transition disabled:opacity-60 cursor-pointer"
                    >
                      {busy ? (
                        <>
                          <span aria-hidden="true" className="w-4 h-4 border-2 border-[#0B1033] border-t-transparent rounded-full animate-spin" />
                          <span>{ui.signingInBtn}</span>
                        </>
                      ) : (
                        <>
                          <span>{ui.signInBtn}</span>
                          <span aria-hidden="true">→</span>
                        </>
                      )}
                    </button>

                    {/* 1-Click Instant Demo Button for Hackathon Judges & First-Time Visitors */}
                    <button
                      type="button"
                      disabled={busy || demoBusy}
                      onClick={() => void handleInstantJudgeDemo()}
                      className={`w-full min-h-[48px] px-4 py-2.5 rounded-full border text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60 ${
                        isDark
                          ? 'border-[#A7E86B]/55 bg-[#1B4332]/55 text-[#D5F8B2] hover:bg-[#1B4332]/85 hover:border-[#A7E86B]'
                          : 'border-[#2D6A4F]/40 bg-[#E8F5E1] text-[#1B4332] hover:bg-[#D8EFCF]'
                      }`}
                    >
                      <span>⚡</span>
                      <span>
                        {demoBusy
                          ? lang === 'hi'
                            ? 'डेमो खुल रहा है…'
                            : 'Opening Instant Demo…'
                          : lang === 'hi'
                            ? 'बिना साइन-अप के तुरंत डेमो देखें →'
                            : 'Try Instant Demo (No Sign-Up) →'}
                      </span>
                    </button>

                    {/* Footnote (NO Google button or "or continue with" on Student tab!) */}
                    <p className={`flex items-center justify-center gap-2 text-xs pt-2 ${isDark ? 'text-[#D6DCFF]' : 'text-slate-700'}`}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="shrink-0">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4M12 8h.01" />
                      </svg>
                      <span>{ui.studentFootnote}</span>
                    </p>

                    {/* DEMO_MODE-only quick hint */}
                    {demoMode && (
                      <div
                        data-testid="demo-mode-hint"
                        className={`p-2.5 rounded-xl border text-[11px] flex flex-wrap items-center justify-between gap-2 ${
                          isDark
                            ? 'bg-[#0C113A]/70 border-amber-400/35 text-amber-200'
                            : 'bg-amber-50 border-amber-400 text-amber-950'
                        }`}
                      >
                        <span>
                          <strong>{ui.demoHintPrefix}</strong> BRDG9A · Aarav (Demo) · PIN 123456
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setClassCode('BRDG9A')
                            setNickname('Aarav (Demo)')
                            setPin('123456')
                          }}
                          className="underline font-extrabold"
                        >
                          Fill demo
                        </button>
                      </div>
                    )}

                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={() => setNewStudentMode('join')}
                        className={`text-xs font-bold underline ${
                          isDark ? 'text-[#C8D0FA] hover:text-white' : 'text-indigo-900'
                        }`}
                      >
                        {ui.newStudentLink}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* TEACHER PANEL */}
            {tab === 'teacher' && (
              <div id="panel-teacher" role="tabpanel" aria-labelledby="tab-teacher">
                <form onSubmit={handleTeacherSubmit} className="space-y-4" noValidate>
                  {teacherMode === 'register' && (
                    <div>
                      <label htmlFor="teacher-name" className="block text-sm font-bold mb-1.5">
                        {ui.teacherNameLabel}
                      </label>
                      <input
                        id="teacher-name"
                        type="text"
                        required
                        value={teacherName}
                        onChange={(e) => setTeacherName(e.target.value)}
                        className={`w-full min-h-[50px] px-4 rounded-xl border text-sm ${
                          isDark
                            ? 'bg-[#0C113A]/80 border-indigo-300/30 text-white placeholder:text-[#B8C4F0]'
                            : 'bg-slate-50 border-slate-300 text-slate-950 placeholder:text-slate-500'
                        }`}
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="teacher-email" className="block text-sm font-bold mb-1.5">
                      {ui.teacherEmailLabel}
                    </label>
                    <input
                      id="teacher-email"
                      ref={teacherEmailRef}
                      type="email"
                      required
                      autoComplete="email"
                      value={teacherEmail}
                      onChange={(e) => setTeacherEmail(e.target.value)}
                      placeholder={ui.teacherEmailPlaceholder}
                      className={`w-full min-h-[50px] px-4 rounded-xl border text-sm ${
                        isDark
                          ? 'bg-[#0C113A]/80 border-indigo-300/30 text-white placeholder:text-[#B8C4F0]'
                          : 'bg-slate-50 border-slate-300 text-slate-950 placeholder:text-slate-500'
                      }`}
                    />
                  </div>

                  <div>
                    <label htmlFor="teacher-password" className="block text-sm font-bold mb-1.5">
                      {ui.teacherPasswordLabel}
                    </label>
                    <div className="relative">
                      <input
                        id="teacher-password"
                        ref={teacherPassRef}
                        type={showTeacherPass ? 'text' : 'password'}
                        required
                        autoComplete={teacherMode === 'register' ? 'new-password' : 'current-password'}
                        value={teacherPassword}
                        onChange={(e) => setTeacherPassword(e.target.value)}
                        className={`w-full min-h-[50px] pl-4 pr-12 rounded-xl border text-sm ${
                          isDark
                            ? 'bg-[#0C113A]/80 border-indigo-300/30 text-white placeholder:text-[#B8C4F0]'
                            : 'bg-slate-50 border-slate-300 text-slate-950 placeholder:text-slate-500'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowTeacherPass((v) => !v)}
                        aria-label={showTeacherPass ? 'Hide password' : 'Show password'}
                        aria-pressed={showTeacherPass}
                        className={`absolute right-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg ${
                          isDark ? 'text-[#D6DCFF] hover:text-white' : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                          <circle cx="12" cy="12" r="3" />
                          {showTeacherPass && <path d="M3 3l18 18" />}
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-start gap-2.5 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded accent-[#FFC83D]"
                      />
                      <span>
                        <span className="font-bold block">{ui.rememberMe}</span>
                        <span className={`block text-[11px] ${isDark ? 'text-[#C8D0FA]' : 'text-slate-600'}`}>
                          {ui.rememberHelper}
                        </span>
                      </span>
                    </label>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleRequestMagicLink}
                      className={`text-xs font-bold underline ${isDark ? 'text-[#93A8FF]' : 'text-indigo-800'}`}
                    >
                      {ui.teacherMagicBtn}
                    </button>
                  </div>

                  {devMagicToken && (
                    <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400 flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold">Magic link ready:</span>
                      <button
                        type="button"
                        onClick={handleVerifyDevMagicToken}
                        className="px-3 py-1 rounded-lg bg-[#FFC83D] text-[#0B1033] font-extrabold"
                      >
                        Verify Magic Link
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full h-[56px] rounded-full bg-gradient-to-r from-[#FFC83D] to-[#F5A623] hover:brightness-105 text-[#0B1033] font-extrabold text-base flex items-center justify-center gap-2 shadow-lg transition disabled:opacity-60"
                  >
                    <span>{busy ? ui.signingInBtn : ui.teacherSignInBtn}</span>
                    <span aria-hidden="true">→</span>
                  </button>

                  {/* Optional Google sign-in ONLY on Teacher tab AND ONLY when Firebase Google provider is configured */}
                  {isFirebaseConfigured && (
                    <div className="space-y-3 pt-1">
                      <div className="flex items-center gap-3 text-xs">
                        <div className={`flex-1 h-px ${isDark ? 'bg-indigo-300/20' : 'bg-slate-300'}`} />
                        <span className={isDark ? 'text-[#C8D0FA]' : 'text-slate-600'}>{ui.orContinueWith}</span>
                        <div className={`flex-1 h-px ${isDark ? 'bg-indigo-300/20' : 'bg-slate-300'}`} />
                      </div>
                      <button
                        type="button"
                        onClick={onSignInGoogle}
                        className="w-full h-[52px] rounded-full bg-white text-slate-900 border border-slate-300 font-bold text-sm flex items-center justify-center gap-2.5 shadow-sm hover:bg-slate-50"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                          <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                          <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                        </svg>
                        <span>{s.googleSignIn}</span>
                      </button>
                    </div>
                  )}

                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => setTeacherMode((m) => (m === 'login' ? 'register' : 'login'))}
                      className={`text-xs font-bold underline ${isDark ? 'text-[#C8D0FA] hover:text-white' : 'text-indigo-900'}`}
                    >
                      {teacherMode === 'login' ? ui.teacherRegisterToggle : ui.teacherLoginToggle}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </section>
        </div>
      </main>
      {onOpenLegal && <BridgeFooter lang={lang} onOpenLegal={onOpenLegal} />}
    </div>
  )
}
