import { useEffect, useState, type ReactNode } from 'react'
import type { Language, Mode } from '../api/client'
import { t } from '../i18n/translations'
import type { PageId } from './Navbar'
import { DialogOverlay } from './ui/FeedbackAndData'
import {
  BridgeLogo,
  IconAlertTriangle,
  IconCheckCircle,
  IconClock,
  IconGraduation,
  IconInfo,
  IconLayers,
  IconMoon,
  IconSearchAlert,
  IconSun,
  IconTrendUp,
  IconUser,
  IconVolume,
} from './ui/Icons'

export type LegalDocKind = 'privacy' | 'terms' | 'accessibility' | 'contact'
export type ShellRole = 'student' | 'teacher' | 'admin' | 'guardian'

function ThemeAndLangControls({
  lang,
  theme,
  onToggleLang,
  onToggleTheme,
}: {
  lang: Language
  theme: 'dark' | 'light'
  onToggleLang: () => void
  onToggleTheme: () => void
}) {
  const s = t(lang)
  const isDark = theme === 'dark'
  return (
    <div className="flex items-center gap-2 shrink-0">
      <button
        type="button"
        data-testid="shell-lang-toggle"
        onClick={onToggleLang}
        className="min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] backdrop-blur-md text-[var(--text-primary)] shadow-[0_2px_8px_rgba(16,36,25,0.06),inset_0_1px_0_rgba(255,255,255,0.65)] hover:-translate-y-0.5 hover:border-[var(--border-accent)] transition cursor-pointer"
      >
        {s.langToggle}
      </button>
      <button
        type="button"
        data-testid="shell-theme-toggle"
        onClick={onToggleTheme}
        aria-label={isDark ? s.loginUi.themeToLight : s.loginUi.themeToDark}
        aria-pressed={!isDark}
        className="h-[40px] px-1.5 rounded-full border border-[var(--border-glass)] bg-[var(--surface-pill)] backdrop-blur-md shadow-[0_2px_8px_rgba(16,36,25,0.06),inset_0_1px_0_rgba(255,255,255,0.65)] flex items-center gap-1 hover:border-[var(--border-accent)] transition cursor-pointer"
      >
        <span
          aria-hidden="true"
          className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
            !isDark ? 'bg-gradient-to-br from-[#FCD34D] to-[#F59E0B] text-[#0D2016] shadow-sm' : 'text-[#FCD34D]/80'
          }`}
        >
          <IconSun size={15} />
        </span>
        <span
          aria-hidden="true"
          className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
            isDark ? 'bg-gradient-to-br from-[#2D6A4F] to-[#1B4332] text-[#A7E86B] shadow-sm' : 'text-slate-600'
          }`}
        >
          <IconMoon size={14} />
        </span>
      </button>
    </div>
  )
}

export function BridgeFooter({
  lang,
  onOpenLegal,
  onOpenDatabase,
}: {
  lang: Language
  onOpenLegal: (doc: LegalDocKind) => void
  onOpenDatabase?: () => void
}) {
  const s = t(lang)
  const sh = s.shells
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true))

  useEffect(() => {
    const onUp = () => setIsOnline(true)
    const onDown = () => setIsOnline(false)
    window.addEventListener('online', onUp)
    window.addEventListener('offline', onDown)
    return () => {
      window.removeEventListener('online', onUp)
      window.removeEventListener('offline', onDown)
    }
  }, [])
  return (
    <footer className="relative z-10 border-t border-[var(--border-subtle)] bg-[var(--surface-glass-strong)] mt-auto pb-20 md:pb-0">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--text-secondary)]">
          <BridgeLogo size={20} />
          <span>{sh.footerTagline}</span>
        </div>
        <nav aria-label="Footer links" className="flex flex-wrap items-center gap-4 font-semibold">
          <button type="button" onClick={() => onOpenLegal('privacy')} className="hover:underline text-[var(--text-secondary)] min-h-[36px]">
            {sh.footerPrivacy}
          </button>
          <button type="button" onClick={() => onOpenLegal('terms')} className="hover:underline text-[var(--text-secondary)] min-h-[36px]">
            {sh.footerTerms}
          </button>
          <button type="button" onClick={() => onOpenLegal('accessibility')} className="hover:underline text-[var(--text-secondary)] min-h-[36px]">
            {sh.footerA11y}
          </button>
          <button type="button" onClick={() => onOpenLegal('contact')} className="hover:underline text-[var(--text-secondary)] min-h-[36px]">
            {sh.footerContact}
          </button>
          {import.meta.env.DEV && onOpenDatabase && (
            <button type="button" onClick={onOpenDatabase} className="hover:underline text-[var(--text-muted)] min-h-[36px]">
              {s.navDatabase}
            </button>
          )}
          {import.meta.env.DEV && (
            <a href="/dev/design-system" className="hover:underline text-[var(--accent-amber-text)] min-h-[36px] inline-flex items-center">
              Design System
            </a>
          )}
        </nav>
      </div>
    </footer>
  )
}

export function StudentShell({
  lang,
  theme,
  mode,
  page,
  studentName,
  onNavigate,
  onToggleLang,
  onToggleTheme,
  onToggleMode,
  onSignOut,
  onOpenLegal,
  onOpenDatabase,
  children,
}: {
  lang: Language
  theme: 'dark' | 'light'
  mode: Mode
  page: PageId
  studentName: string
  onNavigate: (p: PageId) => void
  onToggleLang: () => void
  onToggleTheme: () => void
  onToggleMode: () => void
  onSignOut: () => void
  onOpenLegal: (doc: LegalDocKind) => void
  onOpenDatabase?: () => void
  children: ReactNode
}) {
  const s = t(lang)
  const sh = s.shells
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true))

  useEffect(() => {
    const onUp = () => setIsOnline(true)
    const onDown = () => setIsOnline(false)
    window.addEventListener('online', onUp)
    window.addEventListener('offline', onDown)
    return () => {
      window.removeEventListener('online', onUp)
      window.removeEventListener('offline', onDown)
    }
  }, [])

  const desktopLinks: { id: PageId; label: string; icon: ReactNode }[] = [
    { id: 'home', label: lang === 'hi' ? 'होम' : 'Home', icon: <IconGraduation size={18} /> },
    { id: 'diagnostic', label: lang === 'hi' ? 'हल जाँचें' : 'Analyze Solution', icon: <IconSearchAlert size={18} /> },
    { id: 'course', label: lang === 'hi' ? 'मेरा पाठ्यक्रम' : 'My Learning', icon: <IconClock size={18} /> },
    { id: 'science', label: lang === 'hi' ? 'विज्ञान लैब' : 'Science Lab', icon: <IconLayers size={18} /> },
    { id: 'pyq', label: lang === 'hi' ? 'पिछले प्रश्न-पत्र' : 'CBSE PYQs', icon: <IconCheckCircle size={18} /> },
    { id: 'dna', label: lang === 'hi' ? 'गलती प्रोफ़ाइल' : 'Mistake Profile', icon: <IconTrendUp size={18} /> },
    { id: 'privacy', label: sh.settings, icon: <IconUser size={18} /> },
  ]

  const mobileTabs: { id: PageId; label: string; icon: ReactNode }[] = [
    { id: 'home', label: sh.bottomToday, icon: <IconGraduation size={18} /> },
    { id: 'diagnostic', label: sh.bottomPractice, icon: <IconSearchAlert size={18} /> },
    { id: 'science', label: lang === 'hi' ? 'लैब' : 'Lab', icon: <IconLayers size={18} /> },
    { id: 'dna', label: sh.bottomBugs, icon: <IconTrendUp size={18} /> },
    { id: 'privacy', label: sh.bottomSettings, icon: <IconUser size={18} /> },
  ]

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#A7E86B] focus:text-[#0D2016] focus:font-extrabold"
      >
        {s.skipToMain}
      </a>

      <div className="flex-1 flex min-h-0">
        {/* Desktop Floating 3D Frosted-Glass Sidebar */}
        <aside
          aria-label="Student sidebar navigation"
          className="hidden md:flex md:w-64 lg:w-72 shrink-0 flex-col justify-between md:my-3 md:ml-3 md:rounded-[24px] bg-[#0A1A12]/28 bg-gradient-to-b from-white/[0.10] via-white/[0.03] to-black/[0.16] backdrop-blur-2xl backdrop-saturate-180 text-white border border-white/25 shadow-[0_24px_54px_-12px_rgba(0,0,0,0.45),inset_0_1.5px_0_rgba(255,255,255,0.28),inset_0_-1px_0_rgba(255,255,255,0.08)] p-4 lg:p-5"
        >
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full flex items-center gap-3 text-left group pb-4 border-b border-white/15 cursor-pointer"
            >
              <span className="rounded-2xl shadow-[0_8px_18px_rgba(0,0,0,0.3)] transition-transform group-hover:scale-105">
                <BridgeLogo size={36} />
              </span>
              <div>
                <div className="font-extrabold text-xl tracking-tight text-white">BRIDGE</div>
                <div className="text-[11px] font-semibold text-[#A7E86B]">
                  {lang === 'hi' ? 'गलती सूक्ष्मदर्शी' : 'The Mistake Microscope'}
                </div>
              </div>
            </button>

            <nav aria-label="Primary navigation">
              <ul className="space-y-1.5">
                {desktopLinks.map((item) => {
                  const active = page === item.id
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-current={active ? 'page' : undefined}
                        onClick={() => onNavigate(item.id)}
                        className={`relative w-full min-h-[46px] px-3 py-2 rounded-2xl text-sm font-semibold flex items-center gap-3 transition duration-150 cursor-pointer ${
                          active
                            ? 'bg-white/[0.15] backdrop-blur-md text-white font-bold border border-[#A7E86B]/55 shadow-[0_10px_24px_rgba(0,0,0,0.24),inset_0_1px_0_rgba(255,255,255,0.32)]'
                            : 'text-[#ECFDF5]/90 hover:bg-white/[0.08] hover:text-white hover:translate-x-0.5'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition ${
                            active
                              ? 'bg-gradient-to-br from-[#A7E86B] to-[#7DC946] text-[#0D2016] shadow-[0_4px_12px_rgba(167,232,107,0.38),inset_0_1px_0_rgba(255,255,255,0.6)]'
                              : 'bg-white/[0.08] border border-white/10 text-[#C6DACD]'
                          }`}
                        >
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </nav>
          </div>

          {/* Honest Bottom Status & Voice Card */}
          <div className="rounded-2xl border border-white/20 bg-black/22 backdrop-blur-lg shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#A7E86B]">
                {isOnline
                  ? (lang === 'hi' ? '● ऑनलाइन • लोकल OCR' : '● Online • Local OCR')
                  : (lang === 'hi' ? '○ ऑफलाइन • स्थानीय कतार' : '○ Offline • Queued')}
              </span>
            </div>
            <p className="text-xs text-[#D4E4D8] leading-relaxed">
              {lang === 'hi'
                ? 'आपका सारा अभ्यास और गलती विश्लेषण सुरक्षित रूप से सहेजा जाता है।'
                : 'Your step checks, spaced retests & Science Lab work offline too.'}
            </p>
            <button
              type="button"
              aria-label={s.navVoice}
              aria-pressed={mode === 'voice'}
              onClick={onToggleMode}
              className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition ${
                mode === 'voice'
                  ? 'bg-[#A7E86B] text-[#0D2016]'
                  : 'bg-white/10 text-white hover:bg-white/15 border border-white/15'
              }`}
            >
              <IconVolume size={15} />
              <span>{s.navVoice}</span>
            </button>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header className="sticky top-0 z-20 px-4 sm:px-8 pt-3 pb-1">
            <div className="max-w-[1280px] mx-auto rounded-2xl border border-[var(--border-glass)] bg-white/35 dark:bg-[#0D1E15]/50 backdrop-blur-2xl backdrop-saturate-180 shadow-[0_10px_30px_rgba(16,36,25,0.10),inset_0_1px_0_rgba(255,255,255,0.65)] px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="md:hidden flex items-center gap-2 font-extrabold text-lg text-[var(--text-primary)]"
                >
                  <BridgeLogo size={24} />
                  <span>BRIDGE</span>
                </button>
                <span className="inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] backdrop-blur-md text-[var(--text-primary)] shadow-[0_2px_8px_rgba(16,36,25,0.06),inset_0_1px_0_rgba(255,255,255,0.65)]">
                  <span className="relative w-6 h-6 rounded-full bg-gradient-to-br from-[#2D6A4F] to-[#1B4332] text-white text-[11px] font-black inline-flex items-center justify-center shadow-sm">
                    {studentName.slice(0, 1).toUpperCase()}
                    <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#4ADE80] ring-2 ring-white dark:ring-[#12261C]" />
                  </span>
                  <span>{studentName}</span>
                </span>
                <span className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[var(--surface-accent)] border border-[var(--border-accent)] text-[var(--accent-violet-text)] backdrop-blur-md">
                  {lang === 'hi' ? 'कक्षा 8–10 • CBSE & ICSE' : 'Class 8–10 • CBSE & ICSE'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <ThemeAndLangControls lang={lang} theme={theme} onToggleLang={onToggleLang} onToggleTheme={onToggleTheme} />
                <button
                  type="button"
                  onClick={onSignOut}
                  className="min-h-[40px] px-4 py-1.5 rounded-full text-xs font-extrabold border border-rose-400/45 bg-rose-500/12 hover:bg-rose-500/20 text-rose-800 dark:text-rose-200 backdrop-blur-md shadow-[0_2px_8px_rgba(190,18,60,0.08)] hover:-translate-y-0.5 transition cursor-pointer"
                >
                  {s.signOut}
                </button>
              </div>
            </div>
          </header>

          <div className="flex-1 flex flex-col pb-20 md:pb-0">
            {children}
          </div>
          <BridgeFooter lang={lang} onOpenLegal={onOpenLegal} onOpenDatabase={onOpenDatabase} />
        </div>
      </div>

      {/* Mobile Bottom Tab Bar (md:hidden) */}
      <nav
        aria-label="Mobile student tabs"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-glass)] bg-[var(--surface-glass-strong)] backdrop-blur-xl px-2 py-1.5"
      >
        <ul className="grid grid-cols-5 gap-1">
          {mobileTabs.map((tab) => {
            const active = page === tab.id
            return (
              <li key={tab.id}>
                <button
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onNavigate(tab.id)}
                  className={`w-full min-h-[48px] px-1 py-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
                    active
                      ? 'bg-[#1B4332] text-[#A7E86B]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {tab.icon}
                  <span className="truncate max-w-full">{tab.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}

export function SidebarWorkspaceShell({
  role,
  lang,
  theme,
  activeSection,
  onSelectSection,
  onSwitchToHome,
  onToggleLang,
  onToggleTheme,
  onSignOut,
  onOpenLegal,
  onOpenDatabase,
  children,
}: {
  role: 'teacher' | 'admin'
  lang: Language
  theme: 'dark' | 'light'
  activeSection: string
  onSelectSection: (id: string) => void
  onSwitchToHome?: () => void
  onToggleLang: () => void
  onToggleTheme: () => void
  onSignOut: () => void
  onOpenLegal: (doc: LegalDocKind) => void
  onOpenDatabase?: () => void
  children: ReactNode
}) {
  const s = t(lang)
  const sh = s.shells
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true))

  useEffect(() => {
    const onUp = () => setIsOnline(true)
    const onDown = () => setIsOnline(false)
    window.addEventListener('online', onUp)
    window.addEventListener('offline', onDown)
    return () => {
      window.removeEventListener('online', onUp)
      window.removeEventListener('offline', onDown)
    }
  }, [])
  const [drawerOpen, setDrawerOpen] = useState(false)

  const items =
    role === 'teacher'
      ? [
          { id: 'classes', label: sh.teacherClasses, icon: <IconLayers size={16} /> },
          { id: 'heatmap', label: sh.teacherHeatmap, icon: <IconTrendUp size={16} /> },
          { id: 'assignments', label: sh.teacherAssignments, icon: <IconGraduation size={16} /> },
          { id: 'worksheets', label: sh.teacherWorksheets, icon: <IconCheckCircle size={16} /> },
          { id: 'review', label: sh.teacherReview, icon: <IconAlertTriangle size={16} /> },
          { id: 'help', label: sh.teacherHelp, icon: <IconInfo size={16} /> },
        ]
      : [
          { id: 'bugs', label: sh.adminBugs, icon: <IconAlertTriangle size={16} /> },
          { id: 'templates', label: sh.adminTemplates, icon: <IconLayers size={16} /> },
          { id: 'lessons', label: sh.adminLessons, icon: <IconGraduation size={16} /> },
          { id: 'concepts', label: sh.adminConceptGraph, icon: <IconTrendUp size={16} /> },
          { id: 'sources', label: sh.adminSources, icon: <IconCheckCircle size={16} /> },
          { id: 'review', label: sh.adminReview, icon: <IconClock size={16} /> },
          { id: 'support', label: sh.adminSupport, icon: <IconInfo size={16} /> },
        ]

  const sidebarTitle = role === 'teacher' ? sh.teacherSidebarTitle : sh.adminSidebarTitle

  const navList = (
    <ul className="space-y-1.5">
      {items.map((it) => {
        const active = activeSection === it.id
        return (
          <li key={it.id}>
            <button
              type="button"
              onClick={() => {
                onSelectSection(it.id)
                setDrawerOpen(false)
              }}
              className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-2.5 text-left transition ${
                active
                  ? 'bg-gradient-to-r from-[#6C63FF] to-[#4F46E5] text-white shadow'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)]'
              }`}
            >
              {it.icon}
              <span>{it.label}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--surface-glass-strong)] backdrop-blur-xl shadow-sm">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#FFC83D] focus:text-[#0B1033] focus:font-extrabold"
        >
          {s.skipToMain}
        </a>
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-[72px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={sh.menuOpen}
              className="lg:hidden min-w-[44px] min-h-[44px] rounded-xl border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] font-bold"
            >
              ☰
            </button>
            <button
              type="button"
              onClick={onSwitchToHome}
              className="flex items-center gap-2 font-extrabold text-xl tracking-tight text-[var(--text-primary)]"
            >
              <BridgeLogo size={26} />
              <span>BRIDGE</span>
            </button>
            <span className="hidden sm:inline-flex px-3 py-1 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-secondary)]">
              {sidebarTitle}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ThemeAndLangControls lang={lang} theme={theme} onToggleLang={onToggleLang} onToggleTheme={onToggleTheme} />
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-extrabold border border-[var(--status-active-border)] bg-[var(--status-active-bg)] text-[var(--status-active-text)]"
            >
              {s.signOut}
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-8 py-6 flex gap-6">
        <aside aria-label={sidebarTitle} className="hidden lg:block w-64 shrink-0">
          <div className="bridge-glass p-4 sticky top-6 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)] px-2">
              {sidebarTitle}
            </p>
            <nav aria-label={sidebarTitle}>{navList}</nav>
          </div>
        </aside>

        <div className="flex-1 min-w-0">{children}</div>
      </div>

      <DialogOverlay open={drawerOpen} title={sidebarTitle} onClose={() => setDrawerOpen(false)} mode="drawer">
        <nav aria-label={sidebarTitle}>{navList}</nav>
      </DialogOverlay>

      <BridgeFooter lang={lang} onOpenLegal={onOpenLegal} onOpenDatabase={onOpenDatabase} />
    </>
  )
}

export function GuardianShell({
  lang,
  theme,
  onToggleLang,
  onToggleTheme,
  onSignOut,
  onOpenLegal,
  children,
}: {
  lang: Language
  theme: 'dark' | 'light'
  onToggleLang: () => void
  onToggleTheme: () => void
  onSignOut: () => void
  onOpenLegal: (doc: LegalDocKind) => void
  children: ReactNode
}) {
  const s = t(lang)
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--surface-glass-strong)] backdrop-blur-xl shadow-sm">
        <div className="max-w-3xl mx-auto px-4 h-[72px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 font-extrabold text-xl text-[var(--text-primary)]">
            <BridgeLogo size={26} />
            <span>BRIDGE</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-secondary)]">
              {s.shells.guardianLabel}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeAndLangControls lang={lang} theme={theme} onToggleLang={onToggleLang} onToggleTheme={onToggleTheme} />
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-extrabold border border-[var(--status-active-border)] bg-[var(--status-active-bg)] text-[var(--status-active-text)]"
            >
              {s.signOut}
            </button>
          </div>
        </div>
      </header>
      <div className="flex-1 max-w-3xl w-full mx-auto px-4 py-6">{children}</div>
      <BridgeFooter lang={lang} onOpenLegal={onOpenLegal} />
    </>
  )
}
