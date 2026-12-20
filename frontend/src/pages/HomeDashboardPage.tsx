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
      <header className="flex flex-wrap items-end justify-between gap-4 px-1">
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-amber-text)]">
            {lang === 'hi' ? 'आपका अध्ययन डैशबोर्ड' : 'Your Study Workspace'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {lang === 'hi' ? 'वापस स्वागत है, ' : 'Welcome back, '}
            <span className="bridge-title-gradient">
              {studentName.split(' ')[0]}
            </span>
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {lang === 'hi'
              ? 'आइए अपनी गलतियों को मजबूत अवधारणाओं में बदलें।'
              : "Let's turn every mistake into a lasting concept."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <button
            type="button"
            onClick={() => onNavigate('course')}
            className="px-3 py-1.5 rounded-full border border-[var(--border-glass)] bg-[var(--surface-glass)] backdrop-blur-md text-[var(--text-secondary)] hover:border-[var(--border-accent)] hover:text-[var(--text-primary)] transition cursor-pointer"
          >
            {lang === 'hi' ? 'बीजगणित • 49 कौशल' : 'Algebra • 49 Skills'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('science')}
            className="px-3 py-1.5 rounded-full border border-[var(--border-glass)] bg-[var(--surface-glass)] backdrop-blur-md text-[var(--text-secondary)] hover:border-[var(--border-accent)] hover:text-[var(--text-primary)] transition cursor-pointer"
          >
            {lang === 'hi' ? 'विज्ञान लैब • 34 दृश्य' : 'Science Lab • 34 Visuals'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pyq')}
            className="px-3 py-1.5 rounded-full border border-[var(--border-accent)] bg-[var(--surface-accent)] text-[var(--accent-violet-text)] hover:brightness-105 transition cursor-pointer"
          >
            {lang === 'hi' ? 'CBSE PYQ • 40 प्रश्न' : 'CBSE PYQs • 40 Board Qs'}
          </button>
        </div>
      </header>

      {/* Main Hero + Right Progress Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Hero Card: Analyze Your Solution */}
        <section
          aria-label={lang === 'hi' ? 'अपना हल जाँचें' : 'Analyze Your Solution'}
          className="bridge-3d-stage bridge-3d-card relative overflow-hidden lg:col-span-8 rounded-[24px] bg-gradient-to-br from-[#0F2419] via-[#153123] to-[#1D402E] text-white p-6 sm:p-7 border border-[#A7E86B]/25 shadow-[0_24px_56px_-14px_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,255,255,0.18)] grid grid-cols-1 md:grid-cols-12 gap-5 items-center"
          style={{
            backgroundImage:
              'radial-gradient(circle at 88% 12%, rgba(167, 232, 107, 0.22) 0%, transparent 48%), radial-gradient(circle at 12% 90%, rgba(52, 211, 153, 0.14) 0%, transparent 48%), radial-gradient(rgba(167, 232, 107, 0.08) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 100% 100%, 22px 22px',
          }}
        >
          <div className="md:col-span-5 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider bg-[#A7E86B]/16 border border-[#A7E86B]/40 text-[#C6F695]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A7E86B] shadow-[0_0_8px_#A7E86B]" />
              {lang === 'hi' ? 'Gemini Vision + SymPy' : 'Gemini Vision + SymPy'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight">
              {lang === 'hi' ? 'अपना ' : 'Analyze Your '}
              <span className="bg-gradient-to-r from-[#B8F27C] to-[#7DC946] bg-clip-text text-transparent">
                {lang === 'hi' ? 'हल जाँचें' : 'Solution'}
              </span>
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

          {/* Center Notebook + Glowing Microscope Lens Illustration */}
          <div className="md:col-span-4 flex justify-center bridge-3d-float" aria-hidden="true">
            <svg viewBox="0 0 240 210" className="w-52 sm:w-56 h-auto drop-shadow-[0_20px_30px_rgba(0,0,0,0.48)]">
              <defs>
                <linearGradient id="paperGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFFDF7" />
                  <stop offset="100%" stopColor="#F3EDE0" />
                </linearGradient>
                <radialGradient id="microGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#A7E86B" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#091E14" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect x="20" y="18" width="166" height="176" rx="14" fill="rgba(0,0,0,0.26)" />
              <rect x="16" y="14" width="166" height="176" rx="14" fill="url(#paperGrad)" stroke="#E5DEC9" strokeWidth="2" />
              <line x1="40" y1="16" x2="40" y2="188" stroke="#FCA5A5" strokeWidth="1.2" opacity="0.65" />
              {[36, 62, 88, 114, 140, 166].map((y) => (
                <circle key={y} cx="16" cy={y} r="5" fill="#152B20" stroke="#CBD5E1" strokeWidth="1.6" />
              ))}
              {[58, 96, 134, 168].map((y) => (
                <line key={y} x1="34" y1={y} x2="170" y2={y} stroke="#E2E8F0" strokeWidth="1.3" />
              ))}
              <text x="104" y="48" textAnchor="middle" fill="#0F172A" fontSize="18" fontWeight="800">(x + 3)²</text>
              <rect x="46" y="68" width="104" height="32" rx="7" fill="#FEE2E2" stroke="#EF4444" strokeWidth="1.8" />
              <text x="98" y="90" textAnchor="middle" fill="#991B1B" fontSize="16" fontWeight="800">= x² + 9</text>
              <text x="104" y="126" textAnchor="middle" fill="#64748B" fontSize="14" fontWeight="700">Missing 2ab?</text>
              {/* Glowing Microscope Lens */}
              <circle cx="166" cy="116" r="64" fill="url(#microGlow)" />
              <circle cx="166" cy="116" r="46" fill="#081C12" stroke="#A7E86B" strokeWidth="4" />
              <circle cx="166" cy="116" r="40" fill="none" stroke="rgba(167,232,107,0.35)" strokeDasharray="3 3" />
              <line x1="199" y1="149" x2="226" y2="176" stroke="#A7E86B" strokeWidth="9" strokeLinecap="round" />
              <text x="166" y="103" textAnchor="middle" fill="#FB7185" fontSize="9.5" fontWeight="900">BUG FOUND</text>
              <text x="166" y="120" textAnchor="middle" fill="#A7E86B" fontSize="11.5" fontWeight="800">x²+6x+9</text>
              <text x="166" y="135" textAnchor="middle" fill="#7DD3FC" fontSize="9" fontWeight="800">SymPy ✓</text>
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
                className="text-xs font-bold text-[var(--accent-amber-text)] hover:underline cursor-pointer"
              >
                {lang === 'hi' ? 'विवरण देखें →' : 'Details →'}
              </button>
            </div>

            <div className="flex items-center gap-4">
              <ProgressRing
                value={masteredPct}
                label={lang === 'hi' ? 'दक्षता' : 'Mastered'}
              />
              <dl className="space-y-2.5 text-xs flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[var(--border-subtle)]">
                  <dt className="text-[var(--text-muted)] font-semibold whitespace-nowrap">
                    {lang === 'hi' ? 'सही उत्तर' : 'Correct'}
                  </dt>
                  <dd className="font-extrabold text-sm tabular-nums text-[var(--text-primary)]">{correctAttempts}</dd>
                </div>
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[var(--border-subtle)]">
                  <dt className="text-[var(--text-muted)] font-semibold whitespace-nowrap">
                    {lang === 'hi' ? 'आज के अभ्यास' : 'Due Today'}
                  </dt>
                  <dd className="font-extrabold text-sm tabular-nums text-[var(--accent-amber-text)]">{daily?.items?.length ?? 0}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[var(--text-muted)] font-semibold whitespace-nowrap">
                    {lang === 'hi' ? 'कुल जाँच' : 'Checks Done'}
                  </dt>
                  <dd className="font-extrabold text-sm tabular-nums text-[var(--text-primary)]">{totalAttempts}</dd>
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
              title: lang === 'hi' ? 'हल जाँचें' : 'Step Checker',
              desc: lang === 'hi' ? 'फोटो या टाइप से सटीक गलती पकड़ें' : 'Snap or type algebra steps',
              icon: <IconSearchAlert size={19} />,
              tint: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/25',
              onClick: () => onNavigate('diagnostic'),
            },
            {
              title: lang === 'hi' ? 'सीखना जारी रखें' : 'Algebra Course',
              desc: lang === 'hi' ? '49-कौशल बीजगणित पाठ्यक्रम' : '49-skill structured pathway',
              icon: <IconClock size={19} />,
              tint: 'bg-emerald-500/15 text-emerald-800 dark:text-[#A7E86B] border border-emerald-500/25',
              onClick: () => onNavigate('course'),
            },
            {
              title: lang === 'hi' ? 'विज्ञान लैब' : 'Science Lab',
              desc: lang === 'hi' ? 'कक्षा 10 के 34 इंटरैक्टिव दृश्य' : '34 interactive Class 10 visuals',
              icon: <IconLayers size={19} />,
              tint: 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border border-sky-500/25',
              onClick: () => onNavigate('science'),
            },
            {
              title: lang === 'hi' ? 'CBSE PYQs' : 'CBSE Board PYQs',
              desc: lang === 'hi' ? '40 महत्वपूर्ण प्रश्न व 14 PDF' : '40 solved Qs & 14 official PDFs',
              icon: <IconCheckCircle size={19} />,
              tint: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25',
              onClick: () => onNavigate('pyq'),
            },
          ].map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={card.onClick}
              className="group bridge-glass bridge-3d-card p-4 rounded-[20px] text-left flex items-center gap-3.5 cursor-pointer"
            >
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${card.tint}`}>
                {card.icon}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-[var(--text-primary)] truncate">{card.title}</div>
                <div className="text-xs text-[var(--text-muted)] line-clamp-1">{card.desc}</div>
              </div>
              <span aria-hidden="true" className="text-[var(--text-muted)] font-bold transition-transform group-hover:translate-x-1">›</span>
            </button>
          ))}
        </div>
      </section>

      {/* Spotlight Banner: Dedicated Explain It Back (Feynman Teach-Back Studio) */}
      <GlassCard variant="hero" className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider bg-[#A7E86B]/18 border border-[#A7E86B]/45 text-[#C6F695]">
            {lang === 'hi' ? 'नया • फ़ाइनमैन टीच-बैक स्टूडियो' : 'New • Feynman Teach-Back Studio'}
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
            {lang === 'hi'
              ? 'खुद समझाएँ — सबसे पक्का याद करें (Voice + Text)'
              : 'Explain It Back — Teach the AI by Voice or Text'}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl">
            {lang === 'hi'
              ? '24 प्रमुख CBSE कक्षा 10 बोर्ड प्रश्न (या अपना कोई भी विषय) अपने शब्दों में समझाएँ — Gemini 2.5 Flash तुरंत 0–100% स्पष्टता स्कोर देगा।'
              : 'Pick from 24 very important CBSE Class 10 board questions (or any custom topic), explain in English, Hindi, or Hinglish, and get an instant 0–100% Clarity Score.'}
          </p>
        </div>
        <BridgeButton
          type="button"
          onClick={() => onNavigate('teachback')}
          className="shrink-0"
        >
          {lang === 'hi' ? 'खुद समझाएँ खोलें →' : 'Open Explain It Back →'}
        </BridgeButton>
      </GlassCard>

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
              className="text-xs font-bold text-[var(--accent-amber-text)] hover:underline cursor-pointer"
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
            <div className="sm:col-span-4 flex justify-center bridge-3d-float" aria-hidden="true">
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
        <GlassCard className="lg:col-span-5 p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
              {lang === 'hi' ? 'हालिया विश्लेषण' : 'Recent Analysis'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('dna')}
              className="text-xs font-bold text-[var(--accent-amber-text)] hover:underline cursor-pointer"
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

          <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] text-xs">
            <span className="text-[var(--text-muted)]">
              {lang === 'hi' ? 'SymPy द्वारा चरणबद्ध सत्यापन' : 'Line-by-line SymPy verification'}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('diagnostic')}
              className="font-bold text-[var(--accent-amber-text)] hover:underline cursor-pointer"
            >
              {lang === 'hi' ? 'नया हल जाँचें →' : 'Check new steps →'}
            </button>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
