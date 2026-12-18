import type { Language } from '../../api/client'
import type { VisualParameter } from '../../types/visualSpec'
import { BridgeButton, GlassCard } from '../ui/Primitives'

interface Props {
  parameters: VisualParameter[]
  values: Record<string, number>
  lang: Language
  onChange: (paramId: string, value: number) => void
  onReset: () => void
}

export function ControlPanel({ parameters, values, lang, onChange, onReset }: Props) {
  return (
    <GlassCard className="p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-extrabold text-[var(--text-primary)]">
          {lang === 'hi' ? 'नियंत्रण (Parameters)' : 'Parameters'}
        </h2>
        <BridgeButton variant="secondary" onClick={onReset} className="min-h-[38px] px-3 py-1 text-xs">
          {lang === 'hi' ? 'रीसेट' : 'Reset'}
        </BridgeButton>
      </div>

      {parameters.length === 0 ? (
        <p className="text-xs text-[var(--text-muted)]">
          {lang === 'hi' ? 'यह एक स्थिर क्यूरेटेड आरेख है।' : 'This curated visual has no numeric parameters.'}
        </p>
      ) : (
        <div className="space-y-3.5">
          {parameters.map((p) => {
            const val = values[p.id] ?? p.default_value
            const label = lang === 'hi' ? p.label_hi : p.label_en
            return (
              <div key={p.id} className="rounded-xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label htmlFor={`param-${p.id}`} className="font-bold text-[var(--text-primary)]">
                    {label}
                  </label>
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface-accent)] border border-[var(--border-accent)] font-mono font-extrabold text-[var(--accent-violet-text)]">
                    {val} {p.unit}
                  </span>
                </div>
                <input
                  id={`param-${p.id}`}
                  type="range"
                  min={p.min_value}
                  max={p.max_value}
                  step={p.step}
                  value={val}
                  onChange={(e) => onChange(p.id, Number(e.target.value))}
                  aria-valuetext={`${val} ${p.unit}`}
                  className="w-full h-2 rounded-lg cursor-pointer accent-[#82CC4E]"
                />
                <div className="flex justify-between text-[11px] text-[var(--text-muted)] font-mono">
                  <span>{p.min_value} {p.unit}</span>
                  <span>{p.max_value} {p.unit}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </GlassCard>
  )
}
