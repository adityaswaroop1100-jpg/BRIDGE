import { useEffect, useState, type ReactNode } from 'react'
import { IconAlertTriangle, IconInfo, IconVolume, IconWifiOff } from './Icons'
import { BridgeButton } from './Primitives'

export function StickyTable({
  headers,
  rows,
  caption,
}: {
  headers: string[]
  rows: (string | ReactNode)[][]
  caption: string
}) {
  return (
    <div className="overflow-x-auto max-h-64 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-input)]">
      <table className="w-full text-left border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-[var(--surface-glass-strong)] border-b border-[var(--border-subtle)]">
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col" className="p-3 font-extrabold text-[var(--text-primary)]">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, idx) => (
            <tr key={idx} className="border-b border-[var(--border-subtle)]">
              {cells.map((cell, ci) => (
                <td key={ci} className="p-3 text-[var(--text-secondary)]">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function HeatmapCell({
  count,
  label,
  level,
}: {
  count: number
  label: string
  level: 'low' | 'medium' | 'high'
}) {
  const styles: Record<typeof level, string> = {
    low: 'bg-[var(--status-repaired-bg)] border-[var(--status-repaired-border)] text-[var(--status-repaired-text)]',
    medium: 'bg-[var(--status-relapsed-bg)] border-[var(--status-relapsed-border)] text-[var(--status-relapsed-text)]',
    high: 'bg-[var(--status-active-bg)] border-[var(--status-active-border)] text-[var(--status-active-text)]',
  }
  const symbol = level === 'low' ? '✓' : level === 'medium' ? '!' : '▲'
  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-extrabold ${styles[level]}`}
      aria-label={`${label}: ${count}`}
    >
      <span aria-hidden="true">{symbol}</span>
      <span>{count}</span>
    </div>
  )
}

export function DialogOverlay({
  open,
  title,
  onClose,
  mode = 'modal',
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  mode?: 'modal' | 'drawer'
  children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`bridge-glass p-6 space-y-4 ${
          mode === 'drawer'
            ? 'fixed right-0 top-0 bottom-0 w-full max-w-md rounded-none rounded-l-[28px] overflow-y-auto'
            : 'w-full max-w-md'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold text-[var(--text-primary)]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-w-[44px] min-h-[44px] rounded-full border border-[var(--border-glass)] font-bold text-[var(--text-primary)]"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Tooltip({ label, tip }: { label: string; tip: string }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="relative inline-block">
      <button
        type="button"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-describedby={open ? 'bridge-tip' : undefined}
        className="min-h-[40px] px-3 py-1.5 rounded-full border border-[var(--border-glass)] text-xs font-bold text-[var(--text-secondary)]"
      >
        {label}
      </button>
      {open && (
        <span
          id="bridge-tip"
          role="tooltip"
          className="absolute left-0 top-full mt-1.5 z-30 w-56 p-2.5 rounded-xl bg-[var(--surface-glass-strong)] border border-[var(--border-glass)] text-xs text-[var(--text-primary)] shadow-lg"
        >
          {tip}
        </span>
      )}
    </span>
  )
}

export function SkeletonBlock() {
  return (
    <div aria-hidden="true" className="space-y-2.5 p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]">
      <div className="h-4 w-1/3 rounded bg-[var(--border-glass)]" />
      <div className="h-3 w-full rounded bg-[var(--border-subtle)]" />
      <div className="h-3 w-4/5 rounded bg-[var(--border-subtle)]" />
    </div>
  )
}

export function StatePanel({
  kind,
  title,
  message,
  actionLabel,
  onAction,
}: {
  kind: 'empty' | 'error' | 'offline'
  title: string
  message: string
  actionLabel?: string
  onAction?: () => void
}) {
  const icon =
    kind === 'offline' ? <IconWifiOff size={20} /> : kind === 'error' ? <IconAlertTriangle size={20} /> : <IconInfo size={20} />
  const border =
    kind === 'error'
      ? 'border-[var(--status-active-border)] bg-[var(--status-active-bg)]'
      : kind === 'offline'
        ? 'border-[var(--status-relapsed-border)] bg-[var(--status-relapsed-bg)]'
        : 'border-[var(--border-glass)] bg-[var(--surface-subtle)]'
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`p-5 rounded-2xl border space-y-2.5 ${border}`}>
      <div className="flex items-center gap-2 font-extrabold text-sm text-[var(--text-primary)]">
        {icon}
        <span>{title}</span>
      </div>
      <p className="text-sm text-[var(--text-secondary)]">{message}</p>
      {actionLabel && onAction && (
        <BridgeButton variant="secondary" onClick={onAction}>
          {actionLabel}
        </BridgeButton>
      )}
    </div>
  )
}

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol aria-label="Progress steps" className="flex flex-wrap items-center gap-2">
      {steps.map((st, idx) => {
        const done = idx < current
        const active = idx === current
        return (
          <li key={st} className="inline-flex items-center gap-2">
            <span
              className={`w-7 h-7 rounded-full text-xs font-extrabold inline-flex items-center justify-center border ${
                active
                  ? 'bg-gradient-to-r from-[#FFC83D] to-[#F5A623] text-[#0B1033] border-transparent'
                  : done
                    ? 'bg-[var(--status-repaired-bg)] text-[var(--status-repaired-text)] border-[var(--status-repaired-border)]'
                    : 'bg-[var(--surface-input)] text-[var(--text-muted)] border-[var(--border-subtle)]'
              }`}
            >
              {done ? '✓' : idx + 1}
            </span>
            <span className={`text-xs font-bold ${active ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>
              {st}
            </span>
            {idx < steps.length - 1 && <span aria-hidden="true" className="text-[var(--text-muted)]">→</span>}
          </li>
        )
      })}
    </ol>
  )
}

export function AudioTranscriptPlayer({
  transcript,
  playLabel,
  stopLabel,
  speedLabel,
}: {
  transcript: string
  playLabel: string
  stopLabel: string
  speedLabel: string
}) {
  const [playing, setPlaying] = useState(false)
  return (
    <div className="p-4 rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BridgeButton variant={playing ? 'secondary' : 'primary'} onClick={() => setPlaying((p) => !p)}>
            <IconVolume size={16} />
            <span>{playing ? stopLabel : playLabel}</span>
          </BridgeButton>
          <span className="px-3 py-1 rounded-full border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-muted)]">
            {speedLabel}
          </span>
        </div>
      </div>
      <p className="text-sm text-[var(--text-secondary)]">{transcript}</p>
    </div>
  )
}

export function MathBlock({ expr, spoken }: { expr: string; spoken: string }) {
  return (
    <div
      className="p-4 rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] space-y-1"
      aria-label={spoken}
    >
      <p className="font-mono text-lg font-bold text-[var(--text-primary)]">{expr}</p>
      <p className="text-xs text-[var(--text-muted)]">{spoken}</p>
    </div>
  )
}

export function ToastBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  if (!message) return null
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-40 max-w-sm p-3.5 rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-glass-strong)] text-[var(--text-primary)] shadow-xl flex items-center justify-between gap-3 text-sm font-bold"
    >
      <span>{message}</span>
      <button type="button" onClick={onDismiss} aria-label="Dismiss notification" className="min-w-[36px] min-h-[36px] rounded-lg">
        ✕
      </button>
    </div>
  )
}
