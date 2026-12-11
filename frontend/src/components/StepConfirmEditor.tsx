import { api, type Language, type ParsedLine } from '../api/client'
import { t } from '../i18n/translations'
import { speakText, stopSpeaking } from '../voice/speech'

interface Props {
  lines: ParsedLine[]
  onChangeLines: (next: ParsedLine[]) => void
  onConfirm: () => void
  lang: Language
  submitting: boolean
}

export function StepConfirmEditor({
  lines,
  onChangeLines,
  onConfirm,
  lang,
  submitting,
}: Props) {
  const s = t(lang)

  const handleEdit = (idx: number, val: string) => {
    const updated = lines.map((ln, i) => (i === idx ? { ...ln, latex: val, spoken: val } : ln))
    onChangeLines(updated)
  }

  const refreshSpoken = async (idx: number, val: string) => {
    if (!val.trim()) return
    try {
      const res = await api.toSpoken(val, lang)
      onChangeLines(lines.map((ln, i) => (i === idx ? { ...ln, spoken: res.spoken } : ln)))
    } catch {
      // Keep typed fallback silently offline
    }
  }

  const handleAdd = () => {
    onChangeLines([...lines, { latex: '', confidence: 1.0, spoken: '' }])
  }

  const handleRemove = (idx: number) => {
    if (lines.length <= 1) return
    onChangeLines(lines.filter((_, i) => i !== idx))
  }

  return (
    <section
      aria-labelledby="confirm-steps-heading"
      className="mt-5 p-4 sm:p-5 bg-amber-50 border-2 border-amber-400 rounded-xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <h3 id="confirm-steps-heading" className="text-lg font-bold text-slate-950">
          {s.confirmHeading}
        </h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => speakText(lines.map((l) => l.spoken || l.latex).join('. '), lang)}
            className="min-h-[44px] px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold"
          >
            🔊 {s.readAloud}
          </button>
          <button
            type="button"
            onClick={stopSpeaking}
            className="min-h-[44px] px-3 py-2 rounded-lg bg-white border-2 border-slate-400 text-slate-900 text-xs font-bold"
          >
            ⏹ {s.stopAudio}
          </button>
        </div>
      </div>

      <p className="text-sm text-slate-800 mb-4">{s.confirmSubtext}</p>

      <ol className="space-y-3">
        {lines.map((line, idx) => (
          <li key={idx} className="bg-white p-3 rounded-lg border-2 border-slate-300">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <label htmlFor={`step-edit-${idx}`} className="text-sm font-bold text-slate-900">
                {s.stepLabel} {idx + 1}
              </label>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-300">
                {s.confidenceLabel}: {Math.round((line.confidence ?? 0.9) * 100)}%
              </span>
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <input
                id={`step-edit-${idx}`}
                type="text"
                value={line.latex}
                onChange={(e) => handleEdit(idx, e.target.value)}
                onBlur={(e) => void refreshSpoken(idx, e.target.value)}
                className="flex-1 min-w-[200px] min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 font-mono text-base text-slate-950 bg-white"
              />
              <button
                type="button"
                onClick={() => speakText(line.spoken || line.latex, lang)}
                aria-label={`${s.readAloud} ${s.stepLabel} ${idx + 1}`}
                className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-400 text-sm font-semibold"
              >
                🔊
              </button>
              {lines.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  aria-label={`Remove ${s.stepLabel} ${idx + 1}`}
                  className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg bg-rose-100 hover:bg-rose-200 border border-rose-400 text-rose-900 text-sm font-bold"
                >
                  ✕
                </button>
              )}
            </div>
            {line.spoken && (
              <p className="mt-1.5 text-xs text-slate-700">
                <span className="font-semibold">Spoken:</span> {line.spoken}
              </p>
            )}
          </li>
        ))}
      </ol>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleAdd}
          className="min-h-[44px] px-4 py-2 rounded-lg bg-white hover:bg-slate-100 border-2 border-slate-500 text-slate-900 font-semibold text-sm"
        >
          {s.addStep}
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={onConfirm}
          className="min-h-[44px] px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold text-sm"
        >
          ✓ {s.confirmSubmit}
        </button>
      </div>
    </section>
  )
}
