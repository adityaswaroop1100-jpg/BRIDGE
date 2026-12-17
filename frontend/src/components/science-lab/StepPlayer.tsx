import { useEffect, useState } from 'react'
import type { Language } from '../../api/client'
import type { VisualStep } from '../../types/visualSpec'
import { speakText, stopSpeaking } from '../../voice/speech'
import { BridgeButton, GlassCard } from '../ui/Primitives'

interface Props {
  steps: VisualStep[]
  currentIdx: number
  stepMode: boolean
  lang: Language
  playing?: boolean
  onPlayingChange?: (playing: boolean) => void
  onChangeIdx: (idx: number) => void
  onToggleStepMode: () => void
}

export function StepPlayer({
  steps,
  currentIdx,
  stepMode,
  lang,
  playing: controlledPlaying,
  onPlayingChange,
  onChangeIdx,
  onToggleStepMode,
}: Props) {
  const [internalPlaying, setInternalPlaying] = useState(false)
  const playing = controlledPlaying ?? internalPlaying
  const setPlaying = (next: boolean | ((prev: boolean) => boolean)) => {
    const val = typeof next === 'function' ? next(playing) : next
    setInternalPlaying(val)
    onPlayingChange?.(val)
  }
  const [speaking, setSpeaking] = useState(false)
  const activeStep = steps[currentIdx] || steps[0]

  useEffect(() => {
    if (!playing || stepMode || steps.length <= 1) return
    const timer = window.setTimeout(() => {
      if (currentIdx < steps.length - 1) {
        onChangeIdx(currentIdx + 1)
      } else {
        setPlaying(false)
      }
    }, 2200)
    return () => window.clearTimeout(timer)
  }, [playing, stepMode, currentIdx, steps.length, onChangeIdx])

  useEffect(() => {
    return () => {
      stopSpeaking()
    }
  }, [])

  if (!activeStep) return null

  const title = lang === 'hi' ? activeStep.title_hi : activeStep.title_en
  const narration = lang === 'hi' ? activeStep.narration_hi : activeStep.narration_en

  const handleReadAloud = () => {
    if (speaking) {
      stopSpeaking()
      setSpeaking(false)
      return
    }
    setSpeaking(true)
    speakText(`${title}. ${narration}`, lang, () => setSpeaking(false))
  }

  return (
    <GlassCard className="p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-extrabold text-[var(--text-primary)]">
          {lang === 'hi' ? 'चरण-दर-चरण व्याख्या व प्रतिलेख' : 'Step-by-Step Narration & Transcript'}
        </h2>
        <button
          type="button"
          aria-pressed={stepMode}
          onClick={() => {
            if (!stepMode) setPlaying(false)
            onToggleStepMode()
          }}
          className="min-h-[36px] px-3 py-1 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)]"
        >
          {stepMode
            ? (lang === 'hi' ? '✓ स्टेप मोड चालू (कम गति)' : '✓ Step Mode On (Reduced Motion)')
            : (lang === 'hi' ? 'स्टेप मोड चालू करें' : 'Enable Step Mode')}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <BridgeButton
          variant="secondary"
          disabled={currentIdx <= 0}
          onClick={() => {
            setPlaying(false)
            onChangeIdx(Math.max(0, currentIdx - 1))
          }}
        >
          ← {lang === 'hi' ? 'पिछला' : 'Prev'}
        </BridgeButton>
        {!stepMode && (
          <BridgeButton
            variant="secondary"
            onClick={() => {
              if (!playing) {
                const startIdx = currentIdx >= steps.length - 1 ? 0 : currentIdx
                onChangeIdx(startIdx)
                setPlaying(true)
              } else {
                setPlaying(false)
              }
            }}
          >
            {playing ? (lang === 'hi' ? '⏸ रोकें' : '⏸ Pause') : (lang === 'hi' ? '▶ चलाएँ' : '▶ Play')}
          </BridgeButton>
        )}
        <BridgeButton
          variant="secondary"
          disabled={currentIdx >= steps.length - 1}
          onClick={() => {
            setPlaying(false)
            onChangeIdx(Math.min(steps.length - 1, currentIdx + 1))
          }}
        >
          {lang === 'hi' ? 'अगला' : 'Next'} →
        </BridgeButton>
        <BridgeButton onClick={handleReadAloud}>
          {speaking ? (lang === 'hi' ? '⏹ वाचन रोकें' : '⏹ Stop Audio') : (lang === 'hi' ? '🔊 सुनें' : '🔊 Read Step')}
        </BridgeButton>
        <span className="text-xs font-bold text-[var(--text-muted)] ml-auto">
          {lang === 'hi' ? `चरण ${currentIdx + 1} / ${steps.length}` : `Step ${currentIdx + 1} of ${steps.length}`}
        </span>
      </div>

      <div className="rounded-xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-3.5 space-y-1">
        <p className="text-sm font-extrabold text-[var(--accent-amber-text)]">{title}</p>
        <p className="text-sm text-[var(--text-primary)]">{narration}</p>
      </div>
    </GlassCard>
  )
}
