import type { DnaCard, Language } from '../api/client'
import { t } from '../i18n/translations'

interface Props {
  status: DnaCard['status']
  lang: Language
}

const STYLE_MAP: Record<DnaCard['status'], { icon: string; cls: string }> = {
  active: {
    icon: '●',
    cls: 'bg-rose-100 text-rose-900 border-rose-400',
  },
  repaired: {
    icon: '✓',
    cls: 'bg-emerald-100 text-emerald-900 border-emerald-500',
  },
  relapsed: {
    icon: '↻',
    cls: 'bg-amber-100 text-amber-950 border-amber-500',
  },
  unverified: {
    icon: '?',
    cls: 'bg-slate-200 text-slate-900 border-slate-500',
  },
  repaired_pending_retest: {
    icon: '⏳',
    cls: 'bg-sky-100 text-sky-950 border-sky-500',
  },
  retest_due: {
    icon: '!',
    cls: 'bg-purple-100 text-purple-950 border-purple-500',
  },
}

export function StatusBadge({ status, lang }: Props) {
  const s = t(lang)
  const meta = STYLE_MAP[status] ?? STYLE_MAP.active
  const label = s.statusLabels[status] ?? status

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 text-xs font-bold tracking-wide ${meta.cls}`}
    >
      <span aria-hidden="true">{meta.icon}</span>
      <span>{label}</span>
    </span>
  )
}
