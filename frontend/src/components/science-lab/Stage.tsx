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
        className={`relative rounded-2xl border border-[#A7E86B]/35 bg-[#08150F] p-3 sm:p-4 text-white overflow-hidden shadow-[inset_0_2px_24px_rgba(0,0,0,0.5),0_14px_34px_rgba(8,22,15,0.28)] ${
          stepMode ? 'science-lab-reduced-motion' : ''
        }`}
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 50% 0%, rgba(167, 232, 107, 0.14) 0%, transparent 62%), radial-gradient(rgba(167, 232, 107, 0.12) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 22px 22px',
        }}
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
        <div className="rounded-2xl border border-[var(--border-glass)] bg-[var(--surface-input)] p-4 space-y-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
          {/* Interactive Step Progress Dots */}
          {totalSteps > 1 && onChangeStepIdx && (
            <div className="flex items-center gap-1.5" role="group" aria-label={lang === 'hi' ? 'चरण प्रगति' : 'Step progress'}>
              {Array.from({ length: totalSteps }).map((_, i) => {
                const isDone = i < stepIdx
                const isCur = i === stepIdx
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => onChangeStepIdx(i)}
                    aria-label={lang === 'hi' ? `चरण ${i + 1}` : `Go to step ${i + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      isCur
                        ? 'flex-[2] bg-gradient-to-r from-[#82CC4E] to-[#A7E86B] shadow-[0_0_8px_rgba(167,232,107,0.55)]'
                        : isDone
                          ? 'flex-1 bg-[#2D6A4F]'
                          : 'flex-1 bg-[var(--border-glass)] hover:bg-[var(--border-accent)]'
                    }`}
                  />
                )
              })}
            </div>
          )}

          <div className="text-xs sm:text-sm leading-relaxed" aria-live="polite">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--surface-accent)] text-[var(--accent-violet-text)] font-extrabold text-[11px] mr-2">
              {lang === 'hi' ? `चरण ${stepIdx + 1}/${totalSteps}` : `STEP ${stepIdx + 1} / ${totalSteps}`}
            </span>
            <span className="font-extrabold text-[var(--text-primary)]">
              {lang === 'hi' ? activeStep.title_hi : activeStep.title_en}:{' '}
            </span>
            <span className="text-[var(--text-secondary)]">
              {lang === 'hi' ? activeStep.narration_hi : activeStep.narration_en}
            </span>
          </div>

          {/* Highlighted Parts on Diagram */}
          {highlightedPartIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] font-bold text-[var(--text-muted)]">
                {lang === 'hi' ? 'आरेख पर देखें:' : 'Focus on diagram:'}
              </span>
              {spec.parts
                .filter((p) => highlightedPartIds.includes(p.id))
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectPart(p.id)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                      selectedPartId === p.id
                        ? 'bg-[#1B4332] text-[#A7E86B] border-[#A7E86B]'
                        : 'bg-[var(--surface-pill)] border-[var(--border-glass)] text-[var(--text-primary)] hover:border-[var(--border-accent)]'
                    }`}
                  >
                    ● {lang === 'hi' ? p.label_hi : p.label_en}
                  </button>
                ))}
            </div>
          )}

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
