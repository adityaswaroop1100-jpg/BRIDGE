import type { User } from 'firebase/auth'
import type { Language, Mode } from '../api/client'
import { t } from '../i18n/translations'

export type PageId =
  | 'home'
  | 'course'
  | 'teachback'
  | 'science'
  | 'pyq'
  | 'study'
  | 'syllabus'
  | 'diagnostic'
  | 'diagnosis'
  | 'lesson'
  | 'dna'
  | 'voice'
  | 'heatmap'
  | 'database'
  | 'privacy'
  | 'login'

interface Props {
  page: PageId
  onNavigate: (p: PageId) => void
  lang: Language
  onToggleLang: () => void
  mode: Mode
  onToggleMode: () => void
  onResetDemo: () => void
  studentName: string
  firebaseUser: User | null
  onSignInGoogle: () => void
  onSignOutGoogle: () => void
  onSignOutApp: () => void
  dyslexiaMode: boolean
  onToggleDyslexia: () => void
  highContrast: boolean
  onToggleHighContrast: () => void
}

export function Navbar({
  page,
  onNavigate,
  lang,
  onToggleLang,
  studentName,
  onSignOutApp,
  dyslexiaMode,
  onToggleDyslexia,
  highContrast,
  onToggleHighContrast,
}: Props) {
  const s = t(lang)

  const navItems: { id: PageId; label: string }[] = [
    { id: 'home', label: s.navHome },
    { id: 'study', label: s.navStudy },
    { id: 'syllabus', label: s.navSyllabus },
    { id: 'diagnostic', label: s.navPractice },
    { id: 'diagnosis', label: lang === 'hi' ? 'अभ्यास ड्रिल' : 'Proof & Drills' },
    { id: 'dna', label: s.navDna },
    { id: 'voice', label: s.navVoice },
    { id: 'heatmap', label: s.navHeatmap },
    { id: 'privacy', label: s.navPrivacy },
  ]

  return (
    <header className="bg-slate-900 text-white border-b-4 border-amber-400">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:inline-block focus:bg-amber-300 focus:text-slate-950 focus:font-bold focus:px-4 focus:py-2 focus:m-2 focus:rounded"
      >
        {s.skipToMain}
      </a>

      <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-xl font-extrabold tracking-tight text-amber-300 hover:text-amber-200 focus:outline-none"
          >
            {s.appName}
          </button>
          <span className="text-xs sm:text-sm text-slate-300">{studentName}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            className="min-h-[44px] px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-500 text-sm font-semibold"
          >
            {s.langToggle}
          </button>
          <button
            type="button"
            aria-pressed={dyslexiaMode}
            onClick={onToggleDyslexia}
            className="min-h-[44px] px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-500 text-xs font-semibold"
          >
            Aa {s.dyslexiaToggle}
          </button>
          <button
            type="button"
            aria-pressed={highContrast}
            onClick={onToggleHighContrast}
            className="min-h-[44px] px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-500 text-xs font-semibold"
          >
            ◐ {s.contrastToggle}
          </button>
          <button
            type="button"
            onClick={onSignOutApp}
            className="min-h-[44px] px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-extrabold"
          >
            {lang === 'hi' ? 'साइन आउट / बदलें' : 'Sign Out'}
          </button>
        </div>
      </div>

      <nav aria-label="Primary navigation" className="max-w-5xl mx-auto px-4 pb-3">
        <ul className="flex flex-wrap gap-1.5">
          {navItems.map((item) => {
            const active =
              page === item.id ||
              (item.id === 'diagnostic' && (page === 'diagnosis' || page === 'lesson'))
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[44px] px-3.5 py-2 rounded-lg text-sm font-bold transition ${
                    active
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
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
  )
}
