import { useEffect, useState } from 'react'
import { api, type Language } from '../../api/client'

interface Props {
  mode: 'science_visual' | 'algebra_step'
  lang: Language
  contextKey: string
  context: Record<string, unknown>
  suggestions: string[]
  titleEn: string
  titleHi: string
}

export function GroundedAiTutorBox({
  mode,
  lang,
  contextKey,
  context,
  suggestions,
  titleEn,
  titleHi,
}: Props) {
  const isHi = lang === 'hi'
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [reply, setReply] = useState<{
    answer: string
    engine: string
    grounded_in: string
    guardrail_note: string
  } | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    setReply(null)
    setErr(null)
    setQuestion('')
  }, [contextKey])

  const ask = async (qText: string) => {
    const trimmed = qText.trim()
    if (trimmed.length < 2 || loading) return
    setLoading(true)
    setErr(null)
    try {
      const res = await api.explainWithAi({
        mode,
        question: trimmed,
        lang,
        context,
      })
      setReply(res)
      setQuestion('')
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not reach AI tutor')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-xl border border-[#A7E86B]/30 bg-[#08150F]/85 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#A7E86B]">
          {isHi ? titleHi : titleEn}
        </p>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#1B4332] text-[#A7E86B] border border-[#A7E86B]/40">
          {mode === 'science_visual' ? 'Gemini + VisualSpec' : 'Gemini + SymPy Proof'}
        </span>
      </div>

      {/* 1-Click Starter Prompts */}
      <div className="flex flex-wrap gap-1.5">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            disabled={loading}
            onClick={() => void ask(s)}
            className="min-h-[30px] px-2.5 py-1 rounded-full text-[11px] font-semibold border border-white/15 bg-white/[0.06] text-[#E2EFE5] hover:border-[#A7E86B]/60 hover:text-white transition cursor-pointer disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Custom Question Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void ask(question)
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={isHi ? 'अपना सवाल लिखें...' : 'Ask a follow-up question...'}
          aria-label={isHi ? 'AI ट्यूटर से पूछें' : 'Ask AI Tutor'}
          className="flex-1 min-w-0 min-h-[38px] px-3 py-1.5 rounded-xl border border-white/15 bg-black/40 text-xs sm:text-sm text-white placeholder:text-white/45"
        />
        <button
          type="submit"
          disabled={loading || question.trim().length < 2}
          className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#A7E86B] to-[#82CC4E] text-[#0D2016] text-xs font-extrabold disabled:opacity-45 cursor-pointer shrink-0"
        >
          {loading ? (isHi ? '...' : '...') : (isHi ? 'पूछें' : 'Ask')}
        </button>
      </form>

      {err && (
        <p role="alert" className="text-xs text-rose-300 font-semibold">
          {err}
        </p>
      )}

      {reply && (
        <div
          aria-live="polite"
          className="rounded-xl border border-[#A7E86B]/35 bg-[#11261B] p-3 space-y-1.5"
        >
          <p className="text-xs sm:text-sm text-[#FAF8F2] leading-relaxed">{reply.answer}</p>
          <p className="text-[10px] text-[#9BB7A6] font-semibold">
            ✓ {reply.engine === 'gemini-2.5-flash' ? 'Gemini 2.5 Flash' : 'Grounded Offline Tutor'} • {reply.guardrail_note}
          </p>
        </div>
      )}
    </div>
  )
}
