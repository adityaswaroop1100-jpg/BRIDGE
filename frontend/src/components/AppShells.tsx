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
        className="min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)]"
      >
        {s.langToggle}
      </button>
      <button
        type="button"
        data-testid="shell-theme-toggle"
        onClick={onToggleTheme}
        aria-label={isDark ? s.loginUi.themeToLight : s.loginUi.themeToDark}
        aria-pressed={!isDark}
        className="h-[44px] px-1.5 rounded-full border border-[var(--border-glass)] bg-[var(--surface-pill)] flex items-center gap-1"
      >
        <span
          aria-hidden="true"
          className={`w-7 h-7 rounded-full flex items-center justify-center ${
            !isDark ? 'bg-[#FFC83D] text-[#0B1033]' : 'text-[#FFC83D]/80'
          }`}
        >
          <IconSun size={15} />
        </span>
        <span
          aria-hidden="true"
          className={`w-7 h-7 rounded-full flex items-center justify-center ${
            isDark ? 'bg-[#363E8A] text-white' : 'text-slate-600'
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

  const desktopLinks: { id: PageId; label: string }[] = [
    { id: 'home', label: sh.todaySession },
    { id: 'course', label: lang === 'hi' ? 'पाठ्यक्रम' : 'Course' },
    { id: 'dna', label: s.navDna },
    { id: 'diagnostic', label: s.navPractice },
    { id: 'study', label: s.navStudy },
    { id: 'syllabus', label: s.navSyllabus },
    { id: 'diagnosis', label: s.navDiagnosis },
    { id: 'heatmap', label: s.navHeatmap },
  ]

  const mobileTabs: { id: PageId; label: string; icon: ReactNode }[] = [
    { id: 'home', label: sh.bottomToday, icon: <IconClock size={18} /> },
    { id: 'dna', label: sh.bottomBugs, icon: <IconTrendUp size={18} /> },
    { id: 'diagnostic', label: sh.bottomPractice, icon: <IconSearchAlert size={18} /> },
    { id: 'privacy', label: sh.bottomSettings, icon: <IconUser size={18} /> },
  ]

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--surface-glass-strong)] backdrop-blur-xl shadow-sm">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#FFC83D] focus:text-[#0B1033] focus:font-extrabold"
        >
          {s.skipToMain}
        </a>

        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 font-extrabold text-xl tracking-tight text-[var(--text-primary)]"
            >
              <BridgeLogo size={26} />
              <span>BRIDGE</span>
            </button>
            <span className="hidden sm:inline-flex px-3 py-1 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-secondary)]">
              {studentName}
            </span>
            <span
              data-testid="network-mode-badge"
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                isOnline
                  ? 'border-[var(--status-repaired-border)] bg-[var(--status-repaired-bg)] text-[var(--status-repaired-text)]'
                  : 'border-[var(--status-retest-border)] bg-[var(--status-retest-bg)] text-[var(--status-retest-text)]'
              }`}
            >
              <span aria-hidden="true">{isOnline ? '●' : '○'}</span>
              <span>
                {isOnline
                  ? (lang === 'hi' ? 'ऑनलाइन • लोकल OCR' : 'Online • Local OCR')
                  : (lang === 'hi' ? 'ऑफलाइन • स्थानीय कतार' : 'Offline • Queued Locally')}
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hidden sm:inline-flex min-h-[44px] px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FFC83D] to-[#F5A623] text-[#0B1033] text-xs font-extrabold items-center gap-1.5"
            >
              {sh.todaySession}
            </button>
            <button
              type="button"
              aria-label={s.navVoice}
              aria-pressed={mode === 'voice'}
              onClick={onToggleMode}
              className={`min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 ${
                mode === 'voice'
                  ? 'bg-gradient-to-r from-[#6C63FF] to-[#4F46E5] text-white border-transparent'
                  : 'border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)]'
              }`}
            >
              <IconVolume size={15} />
              <span className="hidden sm:inline">{s.navVoice}</span>
            </button>
            <ThemeAndLangControls lang={lang} theme={theme} onToggleLang={onToggleLang} onToggleTheme={onToggleTheme} />
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="hidden md:inline-flex min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] items-center"
            >
              {sh.settings}
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-extrabold border border-[var(--status-active-border)] bg-[var(--status-active-bg)] text-[var(--status-active-text)]"
            >
              {s.signOut}
            </button>
          </div>
        </div>

        {/* Desktop uncluttered sub-nav */}
        <nav aria-label="Primary navigation" className="hidden md:block border-t border-[var(--border-subtle)]">
          <ul className="max-w-[1360px] mx-auto px-4 sm:px-8 py-2 flex flex-wrap gap-1.5">
            {desktopLinks.map((item) => {
              const active = page === item.id
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => onNavigate(item.id)}
                    className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-bold transition ${
                      active
                        ? 'bg-gradient-to-r from-[#6C63FF] to-[#4F46E5] text-white shadow'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </header>

      <div className="flex-1 flex flex-col">
        {children}
      </div>

      {/* Mobile Bottom Tab Bar (md:hidden) */}
      <nav
        aria-label="Mobile student tabs"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-glass)] bg-[var(--surface-glass-strong)] backdrop-blur-xl px-2 py-1.5"
      >
        <ul className="grid grid-cols-4 gap-1">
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
                      ? 'bg-gradient-to-r from-[#6C63FF] to-[#4F46E5] text-white'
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

      <BridgeFooter lang={lang} onOpenLegal={onOpenLegal} onOpenDatabase={onOpenDatabase} />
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
