import type { Language } from '../api/client'
import { t } from '../i18n/translations'
import type { LegalDocKind } from '../components/AppShells'
import { BridgeButton, GlassCard } from '../components/ui/Primitives'
import { IconAlertTriangle } from '../components/ui/Icons'

interface Props {
  doc: LegalDocKind
  lang: Language
  onSelectDoc: (d: LegalDocKind) => void
  onBack: () => void
}

export function LegalPages({ doc, lang, onSelectDoc, onBack }: Props) {
  const s = t(lang)
  const lg = s.legal
  const sh = s.shells

  const title =
    doc === 'privacy'
      ? lg.privacyTitle
      : doc === 'terms'
        ? lg.termsTitle
        : doc === 'accessibility'
          ? lg.a11yTitle
          : lg.contactTitle

  const body =
    doc === 'privacy'
      ? lg.privacyBody
      : doc === 'terms'
        ? lg.termsBody
        : doc === 'accessibility'
          ? lg.a11yBody
          : lg.contactBody

  return (
    <div className="max-w-3xl w-full mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BridgeButton variant="secondary" onClick={onBack}>
          {sh.backToApp}
        </BridgeButton>
        <div className="flex flex-wrap gap-2">
          {(['privacy', 'terms', 'accessibility', 'contact'] as LegalDocKind[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => onSelectDoc(k)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-bold border ${
                doc === k
                  ? 'bg-gradient-to-r from-[#6C63FF] to-[#4F46E5] text-white border-transparent'
                  : 'border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-secondary)]'
              }`}
            >
              {k === 'privacy'
                ? sh.footerPrivacy
                : k === 'terms'
                  ? sh.footerTerms
                  : k === 'accessibility'
                    ? sh.footerA11y
                    : sh.footerContact}
            </button>
          ))}
        </div>
      </div>

      <GlassCard className="space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--status-relapsed-border)] bg-[var(--status-relapsed-bg)] text-[var(--status-relapsed-text)] text-xs font-extrabold">
          <IconAlertTriangle size={14} />
          <span>{lg.needsReviewBadge}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">{title}</h1>
        <p className="text-base leading-relaxed text-[var(--text-secondary)]">{body}</p>

        {doc === 'accessibility' && (
          <div className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-input)] space-y-2">
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">{lg.a11yKnownHeading}</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-[var(--text-secondary)]">
              <li>{lg.a11yKnown1}</li>
              <li>{lg.a11yKnown2}</li>
            </ul>
          </div>
        )}
      </GlassCard>
    </div>
  )
}
