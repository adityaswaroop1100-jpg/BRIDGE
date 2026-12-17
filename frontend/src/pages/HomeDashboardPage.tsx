import { useEffect, useState } from 'react'
import { api, type Language, type Topic } from '../api/client'
import type { PageId } from '../components/Navbar'
import { BridgeButton, GlassCard, ProgressRing } from '../components/ui/Primitives'
import { IconCheckCircle, IconClock, IconLayers, IconSearchAlert, IconTrendUp } from '../components/ui/Icons'

interface Props {
  studentId: string
  studentName: string
  lang: Language
  onNavigate: (page: PageId, topic?: Topic, bugId?: string) => void
  onStartDailyPlan: () => void
}

type StudentSummary = Awaited<ReturnType<typeof api.getStudentSummary>>
type DailySession = Awaited<ReturnType<typeof api.getDailySession>>

export function HomeDashboardPage({
  studentId,
  studentName,
  lang,
  onNavigate,
  onStartDailyPlan,
}: Props) {
  const [summary, setSummary] = useState<StudentSummary | null>(null)
  const [daily, setDaily] = useState<DailySession | null>(null)

  useEffect(() => {
    if (!studentId) return
    let active = true
    Promise.all([
      api.getStudentSummary(studentId).catch(() => null),
      api.getDailySession(studentId).catch(() => null),
    ]).then(([s, d]) => {
      if (!active) return
      if (s) setSummary(s)
      if (d) setDaily(d)
    })
    return () => {
      active = false
    }
  }, [studentId])

  const totalAttempts = summary?.total_attempts ?? 0
  const correctAttempts = summary?.correct_attempts ?? 0
  const masteredPct = Math.round(summary?.accuracy_pct ?? 0)
  const latestAttempt = summary?.recent_attempts?.[0]

  return (
    <div className="space-y-6 min-w-0">
      {/* Greeting */}
      <header className="bridge-glass flex flex-wrap items-center justify-between gap-4 rounded-[24px] px-6 py-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {lang === 'hi' ? 'वापस स्वागत है, ' : 'Welcome back, '}
            <span className="bg-gradient-to-r from-[#1B4332] to-[#2D6A4F] dark:from-[#A7E86B] dark:to-[#4ADE80] bg-clip-text text-transparent">
              {studentName.split(' ')[0]}
            </span>
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {lang === 'hi'
              ? 'आइए अपनी गलतियों को मजबूत अवधारणाओं में बदलें।'
              : "Let's turn your mistakes into stronger concepts."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <span className="px-3.5 py-1.5 rounded-full border border-[var(--border-glass)] bg-[var(--surface-pill)] backdrop-blur-md text-[var(--text-primary)] shadow-sm">
            {lang === 'hi' ? 'बीजगणित • 49 कौशल' : 'Algebra • 49 Skills'}
          </span>
          <span className="px-3.5 py-1.5 rounded-full border border-[var(--border-accent)] bg-[var(--surface-accent)] backdrop-blur-md text-[var(--accent-violet-text)] shadow-sm">
            {lang === 'hi' ? 'विज्ञान लैब • 34 दृश्य' : 'Science Lab • 34 Visuals'}
          </span>
        </div>
      </header>

      {/* Main Hero + Right Progress Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Hero Card: Analyze Your Solution */}
        <section
          aria-label={lang === 'hi' ? 'अपना हल जाँचें' : 'Analyze Your Solution'}
          className="relative overflow-hidden lg:col-span-8 rounded-[28px] bg-gradient-to-br from-[#11261B]/90 via-[#193627]/86 to-[#214634]/90 backdrop-blur-2xl backdrop-saturate-150 text-white p-6 sm:p-8 shadow-[0_26px_60px_rgba(8,22,15,0.42),inset_0_1px_0_rgba(255,255,255,0.24)] border border-white/20 grid grid-cols-1 md:grid-cols-12 gap-5 items-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#A7E86B]/15 blur-3xl"
          />
          <div className="md:col-span-5 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              {lang === 'hi' ? 'अपना ' : 'Analyze Your '}
              <span className="text-[#A7E86B]">{lang === 'hi' ? 'हल जाँचें' : 'Solution'}</span>
            </h2>
            <p className="text-sm text-[#D4E4D8] leading-relaxed">
              {lang === 'hi'
                ? 'अपना हस्तलिखित हल अपलोड करें या टाइप करें और BRIDGE को ठीक वह चरण खोजने दें जहाँ गलती हुई।'
                : 'Upload or type your handwritten steps and let BRIDGE find, explain, and fix the exact mistake in your working.'}
            </p>
            <BridgeButton
              type="button"
              onClick={() => onNavigate('diagnostic')}
              className="w-full sm:w-auto"
            >
              {lang === 'hi' ? 'अपलोड करें व जाँचें →' : 'Upload & Analyze →'}
            </BridgeButton>
          </div>

          {/* Center Notebook Illustration */}
          <div className="md:col-span-4 flex justify-center" aria-hidden="true">
            <svg viewBox="0 0 220 210" className="w-48 sm:w-52 h-auto drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)]">
              <defs>
                <linearGradient id="paperGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFFDF7" />
                  <stop offset="100%" stopColor="#F3EDE0" />
                </linearGradient>
                <linearGradient id="pencilGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FBBF24" />
                  <stop offset="100%" stopColor="#D97706" />
                </linearGradient>
              </defs>
              {/* Soft page stack shadow */}
              <rect x="25" y="18" width="174" height="180" rx="14" fill="rgba(0,0,0,0.22)" />
              <rect x="20" y="14" width="176" height="182" rx="14" fill="url(#paperGrad)" stroke="#E5DEC9" strokeWidth="2" />
              {/* Margin line */}
              <line x1="44" y1="16" x2="44" y2="194" stroke="#FCA5A5" strokeWidth="1.2" opacity="0.6" />
              {/* Spiral rings */}
              {[36, 62, 88, 114, 140, 166].map((y) => (
                <circle key={y} cx="20" cy={y} r="5.5" fill="#152B20" stroke="#CBD5E1" strokeWidth="1.8" />
              ))}
              {/* Notebook ruled lines */}
              {[58, 96, 134, 170].map((y) => (
                <line key={y} x1="36" y1={y} x2="184" y2={y} stroke="#E2E8F0" strokeWidth="1.4" />
              ))}
              <text x="112" y="48" textAnchor="middle" fill="#1E293B" fontSize="20" fontWeight="800">(x + 3)²</text>
              <rect x="52" y="70" width="108" height="34" rx="7" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2" />
              <text x="106" y="94" textAnchor="middle" fill="#991B1B" fontSize="18" fontWeight="800">= x² + 3²</text>
              <circle cx="168" cy="87" r="11" fill="#EF4444" />
              <text x="168" y="92" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">✕</text>
              <text x="112" y="130" textAnchor="middle" fill="#334155" fontSize="18" fontWeight="700">= x² + 9</text>
              {/* Pencil + soft cast shadow */}
              <polygon points="158,190 188,120 200,126 170,196" fill="rgba(0,0,0,0.18)" />
              <polygon points="154,186 184,116 196,122 166,192" fill="url(#pencilGrad)" stroke="#78350F" strokeWidth="1.5" />
              <polygon points="154,186 166,192 152,198" fill="#1E293B" />
            </svg>
          </div>

          {/* Right 4 Step Pills */}
          <ul className="md:col-span-3 space-y-2.5 text-xs font-bold text-[#ECFDF5]">
            {[
              { icon: <IconSearchAlert size={15} />, text: lang === 'hi' ? 'चरण पढ़ें' : 'Read your steps' },
              { icon: <IconCheckCircle size={15} />, text: lang === 'hi' ? 'सटीक गलती खोजें' : 'Find exact mistake' },
              { icon: <IconClock size={15} />, text: lang === 'hi' ? 'कारण समझें' : 'Explain the reason' },
              { icon: <IconTrendUp size={15} />, text: lang === 'hi' ? 'सुधारें और सीखें' : 'Fix and learn' },
            ].map((item) => (
              <li
                key={item.text}
                className="flex items-center gap-2.5 rounded-xl bg-white/12 backdrop-blur-md border border-white/15 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
              >
                <span className="text-[#A7E86B] shrink-0">{item.icon}</span>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Right Rail: Today's Plan + Progress Ring */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <GlassCard className="p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-base font-extrabold text-[var(--text-primary)]">
                {lang === 'hi' ? 'आज की 10-मिनट योजना' : "Today's 10-Minute Plan"}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {daily?.items?.length
                  ? (lang === 'hi' ? `${daily.items.length} लक्षित अभ्यास तैयार` : `${daily.items.length} targeted items ready`)
                  : (lang === 'hi' ? 'नियमित अभ्यास से दक्षता बनती है' : 'Calm, spaced practice builds mastery')}
              </p>
            </div>
            <BridgeButton type="button" onClick={onStartDailyPlan} className="shrink-0">
              {lang === 'hi' ? 'शुरू करें →' : 'Start →'}
            </BridgeButton>
          </GlassCard>

          <GlassCard className="p-5 flex-1 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[var(--text-primary)]">
                {lang === 'hi' ? 'आपकी प्रगति' : 'Your Progress'}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('dna')}
                className="text-xs font-bold text-[#1B5E20] dark:text-[#A7E86B] hover:underline"
              >
                {lang === 'hi' ? 'विवरण देखें →' : 'Details →'}
              </button>
            </div>

            <div className="flex items-center gap-5">
              <ProgressRing
                value={masteredPct}
                label={lang === 'hi' ? 'दक्षता' : 'Mastered'}
              />
              <dl className="space-y-2 text-xs sm:text-sm flex-1">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[var(--text-muted)] font-semibold">
                    {lang === 'hi' ? 'सही उत्तर' : 'Correct Answers'}
                  </dt>
                  <dd className="font-extrabold text-[var(--text-primary)]">{correctAttempts}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[var(--text-muted)] font-semibold">
                    {lang === 'hi' ? 'आज के अभ्यास' : 'Due Today'}
                  </dt>
                  <dd className="font-extrabold text-[var(--text-primary)]">{daily?.items?.length ?? 0}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[var(--text-muted)] font-semibold">
                    {lang === 'hi' ? 'कुल जाँच' : 'Checks Done'}
                  </dt>
                  <dd className="font-extrabold text-[var(--text-primary)]">{totalAttempts}</dd>
                </div>
              </dl>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Quick Actions */}
      <section aria-label={lang === 'hi' ? 'त्वरित कार्य' : 'Quick Actions'} className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
            {lang === 'hi' ? 'त्वरित कार्य' : 'Quick Actions'}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: lang === 'hi' ? 'अभ्यास' : 'Practice',
              desc: lang === 'hi' ? 'कमजोर बिंदुओं के लिए लक्षित प्रश्न' : 'Targeted questions for your gaps',
              icon: <IconSearchAlert size={20} />,
              tint: 'bg-[#FCE7F3] text-[#9D174D]',
              onClick: onStartDailyPlan,
            },
            {
              title: lang === 'hi' ? 'सीखना जारी रखें' : 'Continue Learning',
              desc: lang === 'hi' ? '49-कौशल बीजगणित पाठ्यक्रम' : '49-skill Algebra pathway',
              icon: <IconClock size={20} />,
              tint: 'bg-[#E8F3DE] text-[#1B4332]',
              onClick: () => onNavigate('course'),
            },
            {
              title: lang === 'hi' ? 'विज्ञान लैब' : 'Science Lab',
              desc: lang === 'hi' ? 'कक्षा 10 के 34 इंटरैक्टिव दृश्य' : '34 interactive Class 10 visuals',
              icon: <IconLayers size={20} />,
              tint: 'bg-[#E0F2FE] text-[#075985]',
              onClick: () => onNavigate('science'),
            },
            {
              title: lang === 'hi' ? 'गलती प्रोफ़ाइल' : 'Mistake Profile',
              desc: lang === 'hi' ? 'अपने सीखने के पैटर्न देखें' : 'See your learning patterns',
              icon: <IconTrendUp size={20} />,
              tint: 'bg-[#FEF3C7] text-[#92400E]',
              onClick: () => onNavigate('dna'),
            },
          ].map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={card.onClick}
              className="group bridge-glass bridge-glass-interactive p-4 rounded-[22px] text-left flex items-center gap-3.5 cursor-pointer"
            >
              <span className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ring-1 ring-black/5 dark:ring-white/15 shadow-sm transition-transform group-hover:scale-105 ${card.tint}`}>
                {card.icon}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-extrabold text-[var(--text-primary)] truncate">{card.title}</div>
                <div className="text-xs text-[var(--text-muted)] line-clamp-1">{card.desc}</div>
              </div>
              <span aria-hidden="true" className="text-[var(--text-muted)] font-bold transition-transform group-hover:translate-x-1">›</span>
            </button>
          ))}
        </div>
      </section>

      {/* Bottom 2 Columns: Learning Path + Recent Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <GlassCard className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
              {lang === 'hi' ? 'आपका सीखने का मार्ग' : 'Your Learning Path'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('course')}
              className="text-xs font-bold text-[#1B5E20] dark:text-[#A7E86B] hover:underline"
            >
              {lang === 'hi' ? 'सभी देखें →' : 'Open Course →'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-8 space-y-2.5">
              {[
                {
                  title: lang === 'hi' ? 'बीजगणितीय सर्वसमिकाएँ सुधारें' : 'Fix Algebraic Identities',
                  sub: 'Micro-lesson • 5 min • Practice',
                  topic: 'brackets_and_signs' as Topic,
                  done: true,
                },
                {
                  title: lang === 'hi' ? 'रैखिक समीकरण और पक्षांतरण' : 'Linear Equations & Transposition',
                  sub: 'Concept + Examples • 7 min',
                  topic: 'transposition' as Topic,
                  done: false,
                },
                {
                  title: lang === 'hi' ? 'भिन्न और परिमेय संख्याएँ' : 'Fractions & Rational Numbers',
                  sub: 'Concept • 6 min',
                  topic: 'fractions_and_decimals' as Topic,
                  done: false,
                },
              ].map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onNavigate('diagnostic', item.topic)}
                  className={`w-full text-left px-4 py-3 rounded-2xl border flex items-center gap-3 transition cursor-pointer ${
                    item.done
                      ? 'bg-[var(--surface-accent)] border-[var(--border-accent)]'
                      : 'bg-[var(--surface-input)] border-[var(--border-subtle)] hover:border-[var(--border-glass)]'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                      item.done ? 'bg-[#2D6A4F] text-white' : 'border-2 border-[var(--border-glass)]'
                    }`}
                  >
                    {item.done ? '✓' : ''}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-[var(--text-primary)] truncate">{item.title}</div>
                    <div className="text-xs text-[var(--text-muted)]">{item.sub}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Stacked Books Spot Illustration */}
            <div className="sm:col-span-4 flex justify-center" aria-hidden="true">
              <svg viewBox="0 0 180 140" className="w-40 h-auto drop-shadow-[0_14px_22px_rgba(0,0,0,0.28)]">
                <defs>
                  <linearGradient id="book1" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#1B4332" />
                    <stop offset="50%" stopColor="#2D6A4F" />
                    <stop offset="100%" stopColor="#1B4332" />
                  </linearGradient>
                  <linearGradient id="book2" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#B45309" />
                    <stop offset="50%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#B45309" />
                  </linearGradient>
                  <linearGradient id="book3" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#452714" />
                    <stop offset="50%" stopColor="#6D4126" />
                    <stop offset="100%" stopColor="#452714" />
                  </linearGradient>
                </defs>
                <ellipse cx="90" cy="126" rx="68" ry="7" fill="rgba(0,0,0,0.22)" />
                <rect x="20" y="92" width="140" height="28" rx="6" fill="url(#book3)" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
                <text x="90" y="111" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="800">Science Lab</text>
                <rect x="28" y="62" width="128" height="28" rx="6" fill="url(#book2)" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                <text x="92" y="81" textAnchor="middle" fill="#0D2016" fontSize="12" fontWeight="800">Geometry</text>
                <rect x="24" y="32" width="132" height="28" rx="6" fill="url(#book1)" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
                <text x="90" y="51" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800">Algebra</text>
              </svg>
            </div>
          </div>
        </GlassCard>

        {/* Recent Analysis */}
        <GlassCard className="lg:col-span-5 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
              {lang === 'hi' ? 'हालिया विश्लेषण' : 'Recent Analysis'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('dna')}
              className="text-xs font-bold text-[#1B5E20] dark:text-[#A7E86B] hover:underline"
            >
              {lang === 'hi' ? 'सभी देखें →' : 'View All →'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate(latestAttempt ? 'dna' : 'diagnostic')}
            className="w-full text-left rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-4 flex items-center gap-4 hover:border-[var(--border-accent)] transition cursor-pointer"
          >
            <svg viewBox="0 0 110 100" className="w-24 h-auto shrink-0" aria-hidden="true">
              <rect x="4" y="4" width="102" height="92" rx="10" fill="#FCF9F0" stroke="#D6D0C0" strokeWidth="2" />
              <text x="55" y="34" textAnchor="middle" fill="#1E293B" fontSize="13" fontWeight="800">(a + b)²</text>
              <text x="55" y="56" textAnchor="middle" fill="#DC2626" fontSize="12" fontWeight="800">= a² + b²</text>
              <text x="55" y="78" textAnchor="middle" fill="#15803D" fontSize="11" fontWeight="800">+ 2ab missing</text>
            </svg>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="text-sm font-extrabold text-[var(--text-primary)] truncate">
                {latestAttempt ? latestAttempt.question_text : (lang === 'hi' ? 'बीजगणितीय सर्वसमिका' : 'Algebraic Identity')}
              </div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--status-active-bg)] text-[var(--status-active-text)] border border-[var(--status-active-border)]">
                {latestAttempt?.is_correct
                  ? (lang === 'hi' ? 'सही ✓' : 'Solved ✓')
                  : (lang === 'hi' ? 'गलती मिली' : 'Misconception Found')}
              </span>
              <p className="text-xs text-[var(--text-muted)] line-clamp-2">
                {latestAttempt?.final_answer
                  ? `Answer: ${latestAttempt.final_answer}`
                  : 'Example: (a + b)² = a² + 2ab + b²'}
              </p>
            </div>
          </button>
        </GlassCard>
      </div>
    </div>
  )
}
