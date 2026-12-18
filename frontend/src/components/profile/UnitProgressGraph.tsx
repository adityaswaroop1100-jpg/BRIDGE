import { useMemo, useState } from 'react'
import type { CoursePathwayResponse, Language } from '../../api/client'
import { IconCheckCircle, IconGraduation } from '../ui/Icons'
import type { LearningProgressState } from '../../utils/learningProgress'

interface UnitProgressGraphProps {
  pathway: CoursePathwayResponse | null
  progress: LearningProgressState
  lang: Language
  onOpenUnit?: (unitId: number) => void
  onToggleUnitComplete?: (unitId: number, skillCodes: string[], currentlyAllDone: boolean) => void
}

interface UnitStat {
  id: number
  shortLabel: string
  title: string
  summary: string
  total: number
  completed: number
  pct: number
  allDone: boolean
  skillCodes: string[]
  skills: { code: string; title: string; done: boolean }[]
}

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  }
}

function describeRingSector(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number,
): string {
  const outerStart = polarToCartesian(cx, cy, outerR, startAngle)
  const outerEnd = polarToCartesian(cx, cy, outerR, endAngle)
  const innerEnd = polarToCartesian(cx, cy, innerR, endAngle)
  const innerStart = polarToCartesian(cx, cy, innerR, startAngle)
  const largeArc = endAngle - startAngle > 180 ? 1 : 0
  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerR.toFixed(2)} ${outerR.toFixed(2)} 0 ${largeArc} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${innerR.toFixed(2)} ${innerR.toFixed(2)} 0 ${largeArc} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    'Z',
  ].join(' ')
}

export function UnitProgressGraph({
  pathway,
  progress,
  lang,
  onOpenUnit,
  onToggleUnitComplete,
}: UnitProgressGraphProps) {
  const [viewMode, setViewMode] = useState<'orbit' | 'bars'>('orbit')
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const unitStats: UnitStat[] = useMemo(() => {
    if (!pathway?.units?.length) return []
    return pathway.units.map((u) => {
      const skills = u.skills.map((sk) => ({
        code: sk.code,
        title: sk.title,
        done: sk.status === 'mastered' || Boolean(progress.completedSkills[sk.code]),
      }))
      const total = skills.length
      const completed = skills.filter((s) => s.done).length
      const pct = total > 0 ? Math.round((completed / total) * 100) : 0
      const shortTitle = u.title.replace(/^Unit\s+\d+:\s*/i, '')
      return {
        id: u.id,
        shortLabel: `U${u.id}`,
        title: shortTitle,
        summary: u.summary,
        total,
        completed,
        pct,
        allDone: total > 0 && completed === total,
        skillCodes: u.skills.map((s) => s.code),
        skills,
      }
    })
  }, [pathway, progress])

  const totalLessons = unitStats.reduce((a, u) => a + u.total, 0)
  const completedLessons = unitStats.reduce((a, u) => a + u.completed, 0)
  const completedUnits = unitStats.filter((u) => u.allDone).length
  const overallPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

  const activeUnit =
    unitStats.find((u) => u.id === selectedId) ??
    unitStats.find((u) => !u.allDone && u.completed > 0) ??
    unitStats[0] ??
    null

  if (!pathway || unitStats.length === 0) {
    return (
      <div className="bridge-glass rounded-[24px] p-6 text-sm text-[var(--text-secondary)]">
        {lang === 'hi'
          ? 'मेरा अध्ययन इकाई प्रगति ग्राफ़ लोड हो रहा है…'
          : 'Loading your My Learning unit progress graph…'}
      </div>
    )
  }

  const cx = 210
  const cy = 210
  const innerR = 64
  const maxOuterR = 166
  const sliceAngle = 360 / unitStats.length
  const gapDeg = 3.2

  return (
    <section
      aria-labelledby="unit-progress-graph-title"
      className="bridge-glass rounded-[26px] p-5 sm:p-6 space-y-5"
    >
      {/* Header + View Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#A7E86B]">
            <IconGraduation size={14} />
            <span>{lang === 'hi' ? 'मेरा अध्ययन • लाइव प्रगति ग्राफ़' : 'My Learning • Live Mastery Constellation'}</span>
          </p>
          <h2 id="unit-progress-graph-title" className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
            {lang === 'hi'
              ? 'पूर्ण इकाइयों की प्रगति (Unit Completion Progress)'
              : 'Units Completed Progress Graph'}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            {lang === 'hi'
              ? 'मेरा अध्ययन में किसी भी पाठ या इकाई को पूर्ण चिह्नित करते ही यह ग्राफ़ तुरंत अपडेट होता है।'
              : 'Every lesson or unit you mark completed in My Learning lights up its sector in real time.'}
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-full border border-[var(--border-glass)] bg-[var(--surface-input)]">
          <button
            type="button"
            onClick={() => setViewMode('orbit')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
              viewMode === 'orbit'
                ? 'bg-[#A7E86B] text-[#0A1F14] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {lang === 'hi' ? 'रेडियल ऑर्बिट' : 'Radial Orbit'}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('bars')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
              viewMode === 'bars'
                ? 'bg-[#A7E86B] text-[#0A1F14] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {lang === 'hi' ? 'इकाई बार चार्ट' : 'Unit Bars'}
          </button>
        </div>
      </div>

      {/* Main Split: Visualization + Selected Unit Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left: Unique Graph */}
        <div className="lg:col-span-7">
          {viewMode === 'orbit' ? (
            <div className="relative rounded-2xl border border-[var(--border-glass)] bg-[rgba(7,20,14,0.58)] p-3 sm:p-4 flex flex-col items-center">
              <svg
                viewBox="0 0 420 420"
                className="w-full max-w-[390px] h-auto select-none overflow-visible"
                role="img"
                aria-label={`Radial unit progress chart showing ${completedUnits} of ${unitStats.length} units completed and ${overallPct}% overall lessons completed`}
              >
                <defs>
                  <radialGradient id="bridgeOrbitCoreGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#A7E86B" stopOpacity="0.28" />
                    <stop offset="70%" stopColor="#1B4332" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#07140E" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="bridgePetalDone" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#A7E86B" />
                    <stop offset="100%" stopColor="#34D399" />
                  </linearGradient>
                  <linearGradient id="bridgePetalPartial" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#A7E86B" />
                  </linearGradient>
                  <filter id="bridgeGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Ambient core glow */}
                <circle cx={cx} cy={cy} r={176} fill="url(#bridgeOrbitCoreGlow)" />

                {/* Concentric calibrated percentage rings (25%, 50%, 75%, 100%) */}
                {[0.25, 0.5, 0.75, 1].map((frac) => {
                  const r = innerR + (maxOuterR - innerR) * frac
                  return (
                    <g key={frac}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={r}
                        fill="none"
                        stroke="rgba(167,232,107,0.16)"
                        strokeWidth={frac === 1 ? 1.4 : 1}
                        strokeDasharray={frac === 1 ? undefined : '3 5'}
                      />
                      <text
                        x={cx + 4}
                        y={cy - r + 11}
                        fill="rgba(216,243,220,0.45)"
                        fontSize="9"
                        fontWeight="700"
                      >
                        {Math.round(frac * 100)}%
                      </text>
                    </g>
                  )
                })}

                {/* Unit Petals */}
                {unitStats.map((u, idx) => {
                  const startA = idx * sliceAngle + gapDeg / 2
                  const endA = (idx + 1) * sliceAngle - gapDeg / 2
                  const midA = (startA + endA) / 2
                  const isSelected = activeUnit?.id === u.id

                  // Track background wedge (full capacity)
                  const trackPath = describeRingSector(cx, cy, innerR, maxOuterR, startA, endA)
                  // Filled wedge proportional to unit pct (minimum subtle sliver if >0)
                  const fillR =
                    u.pct > 0
                      ? innerR + (maxOuterR - innerR) * Math.max(0.14, u.pct / 100)
                      : innerR
                  const fillPath =
                    u.pct > 0
                      ? describeRingSector(cx, cy, innerR, fillR, startA, endA)
                      : ''

                  const labelPt = polarToCartesian(cx, cy, maxOuterR + 22, midA)
                  const badgePt = polarToCartesian(cx, cy, Math.max(innerR + 20, fillR - 14), midA)

                  return (
                    <g
                      key={u.id}
                      className="cursor-pointer transition-opacity"
                      onClick={() => setSelectedId(u.id)}
                      onMouseEnter={() => setSelectedId(u.id)}
                    >
                      {/* Empty track */}
                      <path
                        d={trackPath}
                        fill={isSelected ? 'rgba(167,232,107,0.14)' : 'rgba(255,255,255,0.04)'}
                        stroke={isSelected ? 'rgba(167,232,107,0.7)' : 'rgba(255,255,255,0.10)'}
                        strokeWidth={isSelected ? 1.8 : 1}
                      />

                      {/* Progress petal */}
                      {fillPath && (
                        <path
                          d={fillPath}
                          fill={u.allDone ? 'url(#bridgePetalDone)' : 'url(#bridgePetalPartial)'}
                          fillOpacity={isSelected ? 0.96 : 0.82}
                          filter={u.allDone ? 'url(#bridgeGlow)' : undefined}
                        />
                      )}

                      {/* Completion node dot on outer rim if 100% done */}
                      {u.allDone && (
                        <circle
                          cx={badgePt.x}
                          cy={badgePt.y}
                          r={5}
                          fill="#0A1F14"
                          stroke="#E9FBD4"
                          strokeWidth="1.5"
                        />
                      )}

                      {/* Outer Unit Label */}
                      <text
                        x={labelPt.x}
                        y={labelPt.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={u.allDone ? '#A7E86B' : isSelected ? '#FFFFFF' : '#B7D4C2'}
                        fontSize={isSelected ? '12' : '11'}
                        fontWeight="800"
                      >
                        {u.shortLabel}
                      </text>
                    </g>
                  )
                })}

                {/* Center Mastery Core */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={innerR - 4}
                  fill="#0A1F14"
                  stroke="rgba(167,232,107,0.55)"
                  strokeWidth="2"
                />
                <text
                  x={cx}
                  y={cy - 10}
                  textAnchor="middle"
                  fill="#A7E86B"
                  fontSize="28"
                  fontWeight="900"
                >
                  {overallPct}%
                </text>
                <text
                  x={cx}
                  y={cy + 12}
                  textAnchor="middle"
                  fill="#E8F5EC"
                  fontSize="10.5"
                  fontWeight="700"
                >
                  {completedUnits}/{unitStats.length} {lang === 'hi' ? 'इकाइयाँ' : 'Units Done'}
                </text>
                <text
                  x={cx}
                  y={cy + 27}
                  textAnchor="middle"
                  fill="#9BC4AA"
                  fontSize="9.5"
                  fontWeight="600"
                >
                  {completedLessons}/{totalLessons} {lang === 'hi' ? 'पाठ' : 'lessons'}
                </text>
              </svg>

              {/* Compact Legend */}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-[11px] font-semibold text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#A7E86B]" />
                  {lang === 'hi' ? 'पूर्ण इकाई (100%)' : 'Unit Completed (100%)'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" />
                  {lang === 'hi' ? 'जारी है' : 'In Progress'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15 border border-white/25" />
                  {lang === 'hi' ? 'शुरू नहीं' : 'Not Started'}
                </span>
              </div>
            </div>
          ) : (
            /* Alternative View: Sleek Unit-by-Unit Milestone Bar Graph */
            <div className="rounded-2xl border border-[var(--border-glass)] bg-[rgba(7,20,14,0.58)] p-4 space-y-2.5">
              {unitStats.map((u) => {
                const isSelected = activeUnit?.id === u.id
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelectedId(u.id)}
                    className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer space-y-1.5 ${
                      isSelected
                        ? 'border-[#A7E86B]/70 bg-[#1B4332]/55'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-extrabold text-[var(--text-primary)] truncate">
                        <span className="text-[#A7E86B] mr-1.5">{u.shortLabel}</span>
                        {u.title}
                      </span>
                      <span className="font-mono font-extrabold text-[11px] shrink-0 text-[var(--text-secondary)] tabular-nums">
                        {u.completed}/{u.total} ({u.pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${u.pct}%`,
                          background: u.allDone
                            ? 'linear-gradient(90deg, #A7E86B, #34D399)'
                            : 'linear-gradient(90deg, #38BDF8, #A7E86B)',
                        }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Right: Active Unit Inspector Card */}
        {activeUnit && (
          <div className="lg:col-span-5 rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-4 sm:p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#A7E86B]">
                  {activeUnit.shortLabel} • {activeUnit.pct}% {lang === 'hi' ? 'पूर्ण' : 'Complete'}
                </span>
                <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)] mt-0.5">
                  {activeUnit.title}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1">{activeUnit.summary}</p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border shrink-0 ${
                  activeUnit.allDone
                    ? 'bg-[#1B4332] text-[#A7E86B] border-[#A7E86B]/60'
                    : activeUnit.completed > 0
                      ? 'bg-sky-500/15 text-sky-300 border-sky-400/40'
                      : 'bg-white/5 text-[var(--text-secondary)] border-white/15'
                }`}
              >
                {activeUnit.allDone
                  ? lang === 'hi'
                    ? 'पूर्ण ✓'
                    : 'Completed ✓'
                  : activeUnit.completed > 0
                    ? lang === 'hi'
                      ? 'जारी है'
                      : 'In Progress'
                    : lang === 'hi'
                      ? 'शुरू नहीं'
                      : 'Not Started'}
              </span>
            </div>

            {/* Mini Lesson Status Pills */}
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {activeUnit.skills.map((sk) => (
                <div
                  key={sk.code}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs ${
                    sk.done
                      ? 'border-[#A7E86B]/40 bg-[#1B4332]/45 text-[var(--text-primary)]'
                      : 'border-white/10 bg-white/[0.03] text-[var(--text-secondary)]'
                  }`}
                >
                  <span className="truncate font-semibold">
                    <strong className="font-mono text-[#A7E86B] mr-1.5">{sk.code}</strong>
                    {sk.title}
                  </span>
                  <span className="shrink-0 font-extrabold text-[11px]">
                    {sk.done ? '✓' : '○'}
                  </span>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {onOpenUnit && (
                <button
                  type="button"
                  onClick={() => onOpenUnit(activeUnit.id)}
                  className="flex-1 min-h-[40px] px-4 py-2 rounded-xl bg-[#A7E86B] hover:bg-[#95dc58] text-[#0A1F14] font-extrabold text-xs transition cursor-pointer"
                >
                  {lang === 'hi' ? 'मेरा अध्ययन में खोलें →' : 'Open in My Learning →'}
                </button>
              )}
              {onToggleUnitComplete && (
                <button
                  type="button"
                  onClick={() =>
                    onToggleUnitComplete(activeUnit.id, activeUnit.skillCodes, activeUnit.allDone)
                  }
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--border-glass)] bg-[var(--surface-pill)] hover:border-[#A7E86B]/60 text-[var(--text-primary)] font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <IconCheckCircle size={14} />
                  <span>
                    {activeUnit.allDone
                      ? lang === 'hi'
                        ? 'अपूर्ण करें'
                        : 'Unmark Unit'
                      : lang === 'hi'
                        ? 'इकाई पूर्ण चिह्नित करें'
                        : 'Mark Unit Done'}
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
