import { useEffect, useState } from 'react'
import type { Language } from '../../api/client'
import type { VisualSpec, VisualStep } from '../../types/visualSpec'
import { speakText, stopSpeaking } from '../../voice/speech'
import { GlassCard } from '../ui/Primitives'
import { getVisualRenderer } from './registry'

interface Props {
  spec: VisualSpec
  params: Record<string, number>
  selectedPartId: string | null
  highlightedPartIds: string[]
  lang: Language
  stepMode: boolean
  activeStep?: VisualStep
  stepIdx?: number
  totalSteps?: number
  stepPlaying?: boolean
  onToggleStepPlay?: () => void
  onChangeStepIdx?: (idx: number) => void
  onToggleStepMode?: () => void
  liveDemoActive?: boolean
  onToggleLiveDemo?: () => void
  onSelectPart: (partId: string) => void
  onParamChange?: (paramId: string, value: number) => void
}

export function Stage({
  spec,
  params,
  selectedPartId,
  highlightedPartIds,
  lang,
  stepMode,
  activeStep,
  stepIdx = 0,
  totalSteps = 0,
  stepPlaying = false,
  onToggleStepPlay,
  onChangeStepIdx,
  liveDemoActive = false,
  onToggleLiveDemo,
  onSelectPart,
  onParamChange,
}: Props) {
  const renderer = getVisualRenderer(spec.id)
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    if (!stepPlaying || stepMode || totalSteps <= 1 || !onChangeStepIdx) return
    const timer = window.setTimeout(() => {
      if (stepIdx < totalSteps - 1) {
        onChangeStepIdx(stepIdx + 1)
      } else {
        onToggleStepPlay?.()
      }
    }, 2400)
    return () => window.clearTimeout(timer)
  }, [stepPlaying, stepMode, stepIdx, totalSteps, onChangeStepIdx, onToggleStepPlay])

  useEffect(() => () => stopSpeaking(), [])

  const handleListen = () => {
    if (!activeStep) return
    if (speaking) {
      stopSpeaking()
      setSpeaking(false)
      return
    }
    const title = lang === 'hi' ? activeStep.title_hi : activeStep.title_en
    const body = lang === 'hi' ? activeStep.narration_hi : activeStep.narration_en
    setSpeaking(true)
    speakText(`${title}. ${body}`, lang, () => setSpeaking(false))
  }

  return (
    <GlassCard className="p-4 sm:p-5 space-y-3" aria-label={lang === 'hi' ? 'विज्ञान आरेख मंच' : 'Science diagram stage'}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="px-3 py-1 rounded-full font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-secondary)]">
          {spec.chapter_code} • {lang === 'hi' ? 'इंटरैक्टिव आरेख' : 'Interactive Visual'}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {onToggleLiveDemo && spec.parameters.length > 0 && (
            <button
              type="button"
              onClick={onToggleLiveDemo}
              disabled={stepMode}
              className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-extrabold border transition cursor-pointer disabled:opacity-45 ${
                liveDemoActive
                  ? 'bg-[#047857] text-white border-[#047857]'
                  : 'bg-[var(--surface-pill)] text-[var(--text-primary)] border-[var(--border-glass)] hover:border-[var(--border-accent)]'
              }`}
            >
              {liveDemoActive
                ? lang === 'hi' ? '⏸ ऑटो रोकें' : '⏸ Pause Auto'
                : lang === 'hi' ? '▶ ऑटो चलाएँ' : '▶ Auto Explore'}
            </button>
          )}
        </div>
      </div>

      <div
        className={`rounded-2xl border border-[#A7E86B]/30 bg-[#0A1912]/90 backdrop-blur-md p-3 sm:p-4 text-white overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ${
          stepMode ? 'science-lab-reduced-motion' : ''
        }`}
      >
        <style>{`
          @keyframes bridgeFlow {
            to { stroke-dashoffset: -32; }
          }
          @keyframes bridgeFloat {
            0%, 100% { transform: translateY(0px); opacity: 0.95; }
            50% { transform: translateY(-7px); opacity: 0.65; }
          }
          @keyframes bridgePulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.55; }
          }
          .bridge-flow {
            stroke-dasharray: 10 6;
            animation: bridgeFlow 0.9s linear infinite;
          }
          .bridge-flow-fast {
            stroke-dasharray: 10 6;
            animation: bridgeFlow 0.45s linear infinite;
          }
          .bridge-float {
            animation: bridgeFloat 2.2s ease-in-out infinite;
          }
          .bridge-pulse {
            animation: bridgePulse 1.6s ease-in-out infinite;
          }
          .science-lab-reduced-motion .bridge-flow,
          .science-lab-reduced-motion .bridge-flow-fast,
          .science-lab-reduced-motion .bridge-float,
          .science-lab-reduced-motion .bridge-pulse {
            animation: none !important;
          }
          @media (prefers-reduced-motion: reduce) {
            .bridge-flow, .bridge-flow-fast, .bridge-float, .bridge-pulse {
              animation: none !important;
            }
          }
        `}</style>
        {renderer ? (
          renderer({
            spec,
            params,
            selectedPartId,
            highlightedPartIds,
            lang,
            stepMode,
            onSelectPart,
            onParamChange,
          })
        ) : (
          <p className="text-sm text-[var(--text-muted)] py-8 text-center">
            {lang === 'hi' ? 'इस आरेख के लिए रेंडरर पंजीकृत नहीं है।' : `No SVG renderer registered for ${spec.id}.`}
          </p>
        )}
      </div>

      {activeStep && (
        <div className="rounded-xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-3.5 space-y-3">
          <div className="text-xs sm:text-sm" aria-live="polite">
            <span className="font-extrabold text-[var(--accent-amber-text)]">
              {lang === 'hi' ? `चरण ${stepIdx + 1}/${totalSteps}` : `Step ${stepIdx + 1} of ${totalSteps}`} •{' '}
              {lang === 'hi' ? activeStep.title_hi : activeStep.title_en}:{' '}
            </span>
            <span className="text-[var(--text-primary)]">
              {lang === 'hi' ? activeStep.narration_hi : activeStep.narration_en}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {onChangeStepIdx && (
              <button
                type="button"
                disabled={stepIdx <= 0}
                onClick={() => onChangeStepIdx(Math.max(0, stepIdx - 1))}
                className="min-h-[36px] px-3 py-1 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
              >
                ← {lang === 'hi' ? 'पिछला' : 'Prev'}
              </button>
            )}
            {onToggleStepPlay && totalSteps > 1 && !stepMode && (
              <button
                type="button"
                onClick={onToggleStepPlay}
                className="min-h-[36px] px-4 py-1 rounded-full text-xs font-extrabold bg-gradient-to-r from-[#A7E86B] to-[#82CC4E] text-[#0D2016] shadow-sm cursor-pointer"
              >
                {stepPlaying ? (lang === 'hi' ? '⏸ रोकें' : '⏸ Pause') : (lang === 'hi' ? '▶ चरण चलाएँ' : '▶ Play Steps')}
              </button>
            )}
            {onChangeStepIdx && (
              <button
                type="button"
                disabled={stepIdx >= totalSteps - 1}
                onClick={() => onChangeStepIdx(Math.min(totalSteps - 1, stepIdx + 1))}
                className="min-h-[36px] px-3 py-1 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
              >
                {lang === 'hi' ? 'अगला' : 'Next'} →
              </button>
            )}
            <button
              type="button"
              onClick={handleListen}
              className="min-h-[36px] px-3.5 py-1 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] hover:border-[var(--border-accent)] ml-auto cursor-pointer"
            >
              {speaking ? (lang === 'hi' ? '⏹ रोकें' : '⏹ Stop') : (lang === 'hi' ? '🔊 सुनें' : '🔊 Listen')}
            </button>
          </div>
        </div>
      )}
    </GlassCard>
  )
}
