import { useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import {
  BridgeLogo,
  IconAlertTriangle,
  IconCheckCircle,
  IconClock,
  IconEye,
  IconInfo,
  IconMoon,
  IconSun,
} from './Icons'

export type BugStatusKind =
  | 'active'
  | 'repaired_pending_retest'
  | 'repaired'
  | 'relapsed'
  | 'unverified'

export function GlassCard({
  id,
  children,
  className = '',
  as: Tag = 'section',
  variant = 'default',
}: {
  id?: string
  children: ReactNode
  className?: string
  as?: 'section' | 'div' | 'article'
  variant?: 'default' | 'hero'
}) {
  const surface = variant === 'hero' ? 'bridge-glass-hero' : 'bridge-glass'
  return (
    <Tag id={id} className={`${surface} p-6 sm:p-8 ${className}`}>
      {children}
    </Tag>
  )
}

export function BridgeButton({
  variant = 'primary',
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
}) {
  const base =
    'min-h-[44px] px-5 py-2 rounded-full font-semibold text-sm inline-flex items-center justify-center gap-2 transition duration-150 disabled:opacity-55 cursor-pointer hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.985]'
  const styles: Record<typeof variant, string> = {
    primary:
      'bg-gradient-to-b from-[#B9F67B] via-[#A4E668] to-[#82CC4E] text-[#091A11] font-extrabold border border-[#D4FAAB]/70 shadow-[0_8px_22px_-4px_rgba(130,204,78,0.48),inset_0_1px_0_rgba(255,255,255,0.75)] hover:brightness-[1.05] hover:shadow-[0_12px_28px_-4px_rgba(167,232,107,0.58),inset_0_1px_0_rgba(255,255,255,0.85)]',
    secondary:
      'border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] shadow-[0_4px_12px_rgba(0,0,0,0.10),inset_0_1px_0_rgba(255,255,255,0.16)] hover:border-[var(--border-accent)] hover:bg-[var(--surface-accent)]',
    ghost:
      'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]',
    danger:
      'bg-gradient-to-b from-rose-500 to-rose-700 hover:brightness-110 text-white border border-rose-300/50 shadow-[0_8px_18px_-4px_rgba(190,18,60,0.45)]',
  }
  return (
    <button className={`${base} ${styles[variant]} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export function BridgeNavbar({
  links,
  langLabel,
  onToggleLang,
  theme,
  onToggleTheme,
  rightSlot,
}: {
  links: { label: string; href: string; active?: boolean }[]
  langLabel: string
  onToggleLang: () => void
  theme: 'dark' | 'light'
  onToggleTheme: () => void
  rightSlot?: ReactNode
}) {
  const isDark = theme === 'dark'
  return (
    <header className="relative z-20 border-b border-[var(--border-subtle)]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-[72px] flex items-center justify-between gap-3">
        <a href="#top" className="flex items-center gap-2.5 font-extrabold text-xl tracking-tight text-[var(--text-primary)]">
          <BridgeLogo size={26} />
          <span>BRIDGE</span>
        </a>

        <nav aria-label="Gallery navigation" className="hidden md:flex items-center gap-6 text-sm font-semibold">
          {links.map((lk) => (
            <a
              key={lk.label}
              href={lk.href}
              className={`py-2 hover:underline ${
                lk.active ? 'text-[var(--accent-amber-text)] font-bold' : 'text-[var(--text-secondary)]'
              }`}
            >
              {lk.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            data-testid="ds-lang-toggle"
            onClick={onToggleLang}
            className="min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)]"
          >
            {langLabel}
          </button>
          <button
            type="button"
            data-testid="ds-theme-toggle"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-pressed={!isDark}
            className="h-[40px] px-1.5 rounded-full border border-[var(--border-glass)] bg-[var(--surface-pill)] flex items-center gap-1"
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
          {rightSlot}
        </div>
      </div>
    </header>
  )
}

export function IconInput({
  id,
  label,
  icon,
  revealToggle,
  revealed,
  onToggleReveal,
  revealLabel,
  className = '',
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & {
  id: string
  label: string
  icon?: ReactNode
  revealToggle?: boolean
  revealed?: boolean
  onToggleReveal?: () => void
  revealLabel?: string
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-bold text-[var(--text-primary)] mb-1.5">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
            {icon}
          </span>
        )}
        <input
          id={id}
          className={`w-full min-h-[48px] ${icon ? 'pl-11' : 'pl-4'} ${revealToggle ? 'pr-12' : 'pr-4'} rounded-[14px] border border-[var(--border-input)] bg-[var(--surface-input)] text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] text-sm`}
          {...rest}
        />
        {revealToggle && onToggleReveal && (
          <button
            type="button"
            onClick={onToggleReveal}
            aria-label={revealLabel || 'Toggle visibility'}
            aria-pressed={revealed}
            className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[var(--text-secondary)]"
          >
            <IconEye crossed={revealed} />
          </button>
        )}
      </div>
    </div>
  )
}

export function SegmentedTabs({
  tabs,
  activeId,
  onChange,
  ariaLabel,
}: {
  tabs: { id: string; label: string; icon?: ReactNode }[]
  activeId: string
  onChange: (id: string) => void
  ariaLabel: string
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let next = -1
    if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length
    else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = tabs.length - 1
    if (next >= 0) {
      e.preventDefault()
      onChange(tabs[next].id)
      refs.current[next]?.focus()
    }
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-input)]"
    >
      {tabs.map((tab, idx) => {
        const active = tab.id === activeId
        return (
          <button
            key={tab.id}
            ref={(el) => { refs.current[idx] = el }}
            role="tab"
            type="button"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => onKeyDown(e, idx)}
            className={`flex-1 min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer ${
              active
                ? 'bg-gradient-to-b from-[#A7E86B] to-[#87D14E] text-[#0D2016] shadow-[0_4px_14px_rgba(130,204,78,0.28)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export function CheckboxField({
  id,
  label,
  helper,
  checked,
  onChange,
}: {
  id: string
  label: string
  helper?: string
  checked: boolean
  onChange: (val: boolean) => void
}) {
  return (
    <label htmlFor={id} className="min-h-[48px] flex items-start gap-2.5 text-sm cursor-pointer py-1">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 w-4 h-4 rounded accent-[#FFC83D]"
      />
      <span>
        <span className="font-bold text-[var(--text-primary)] block">{label}</span>
        {helper && <span className="text-xs text-[var(--text-muted)] block">{helper}</span>}
      </span>
    </label>
  )
}

export function RadioGroupField({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string
  name: string
  options: { value: string; label: string }[]
  value: string
  onChange: (v: string) => void
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-bold text-[var(--text-primary)]">{legend}</legend>
      <div className="flex flex-wrap gap-3">
        {options.map((opt) => (
          <label
            key={opt.value}
            className="min-h-[48px] px-3.5 py-2 rounded-[14px] border border-[var(--border-input)] bg-[var(--surface-input)] inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className="w-4 h-4 accent-[#FFC83D]"
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function SelectField({
  id,
  label,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & { id: string; label: string }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold text-[var(--text-primary)] mb-1.5">
        {label}
      </label>
      <select
        id={id}
        className="w-full min-h-[48px] px-3.5 rounded-[14px] border border-[var(--border-input)] bg-[var(--surface-input)] text-[var(--text-primary)] text-sm font-semibold"
        {...rest}
      >
        {children}
      </select>
    </div>
  )
}

export function ToggleSwitch({
  id,
  label,
  checked,
  onChange,
}: {
  id: string
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="min-h-[48px] flex items-center justify-between gap-3">
      <label htmlFor={id} className="text-sm font-bold text-[var(--text-primary)] cursor-pointer">
        {label}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`w-12 h-7 rounded-full p-1 transition flex items-center cursor-pointer ${
          checked ? 'bg-gradient-to-r from-[#2D6A4F] to-[#82CC4E] justify-end' : 'bg-slate-600/80 justify-start'
        }`}
      >
        <span className="w-5 h-5 rounded-full bg-white shadow" />
      </button>
    </div>
  )
}

export function BugStatusBadge({
  status,
  label,
}: {
  status: BugStatusKind
  label: string
}) {
  const map: Record<BugStatusKind, { icon: ReactNode; style: string }> = {
    active: {
      icon: <IconAlertTriangle size={14} />,
      style: 'bg-[var(--status-active-bg)] border-[var(--status-active-border)] text-[var(--status-active-text)]',
    },
    repaired_pending_retest: {
      icon: <IconClock size={14} />,
      style: 'bg-[var(--status-pending-bg)] border-[var(--status-pending-border)] text-[var(--status-pending-text)]',
    },
    repaired: {
      icon: <IconCheckCircle size={14} />,
      style: 'bg-[var(--status-repaired-bg)] border-[var(--status-repaired-border)] text-[var(--status-repaired-text)]',
    },
    relapsed: {
      icon: <IconAlertTriangle size={14} />,
      style: 'bg-[var(--status-relapsed-bg)] border-[var(--status-relapsed-border)] text-[var(--status-relapsed-text)]',
    },
    unverified: {
      icon: <IconInfo size={14} />,
      style: 'bg-[var(--status-unverified-bg)] border-[var(--status-unverified-border)] text-[var(--status-unverified-text)]',
    },
  }
  const cfg = map[status]
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${cfg.style}`}>
      {cfg.icon}
      <span>{label}</span>
    </span>
  )
}

export function StatTile({
  label,
  value,
  hint,
  icon,
}: {
  label: string
  value: string | number
  hint?: string
  icon?: ReactNode
}) {
  return (
    <div className="bridge-3d-card p-4 sm:p-5 rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-subtle)] space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
        <span>{label}</span>
        {icon && <span className="text-[var(--accent-amber-text)] opacity-85">{icon}</span>}
      </div>
      <p className="text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-[var(--text-primary)]">{value}</p>
      {hint && <p className="text-xs text-[var(--text-secondary)] leading-snug">{hint}</p>}
    </div>
  )
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs font-bold text-[var(--text-secondary)]">
        <span>{label}</span>
        <span>{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="w-full h-3 rounded-full bg-[var(--surface-input)] border border-[var(--border-glass)] overflow-hidden shadow-inner"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#2D6A4F] via-[#82CC4E] to-[#A7E86B] shadow-[0_0_12px_rgba(167,232,107,0.45)] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export function ProgressRing({ value, label }: { value: number; label: string }) {
  const pct = Math.max(0, Math.min(100, value))
  const r = 36
  const c = 2 * Math.PI * r
  const offset = c - (pct / 100) * c
  return (
    <div className="inline-flex flex-col items-center gap-1.5 shrink-0">
      <svg width="88" height="88" viewBox="0 0 88 88" role="img" aria-label={`${label}: ${pct}%`}>
        <defs>
          <linearGradient id="bridgeRingGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A7E86B" />
            <stop offset="100%" stopColor="#2D6A4F" />
          </linearGradient>
        </defs>
        <circle cx="44" cy="44" r={r} fill="none" stroke="var(--border-glass)" strokeWidth="7" />
        <circle
          cx="44"
          cy="44"
          r={r}
          fill="none"
          stroke="url(#bridgeRingGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform="rotate(-90 44 44)"
          className="transition-all duration-500"
        />
        <text x="44" y="42" textAnchor="middle" fill="var(--text-primary)" fontSize="16" fontWeight="800" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {pct}%
        </text>
        <text x="44" y="57" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontWeight="700">
          {label}
        </text>
      </svg>
    </div>
  )
}
