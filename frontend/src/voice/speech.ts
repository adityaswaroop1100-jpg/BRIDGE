import type { Language } from '../api/client'

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false
  const w = window as unknown as Record<string, unknown>
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition)
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel()
  }
}

export function speakText(text: string, lang: Language, onEnd?: () => void): void {
  if (!isSpeechSynthesisSupported() || !text.trim()) {
    onEnd?.()
    return
  }
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
  utter.rate = 0.94
  utter.onend = () => onEnd?.()
  utter.onerror = () => onEnd?.()
  window.speechSynthesis.speak(utter)
}

export function startDictation(
  lang: Language,
  onResult: (transcript: string) => void,
  onError: (err: string) => void,
): () => void {
  if (!isSpeechRecognitionSupported()) {
    onError('Speech recognition is not supported in this browser; please use typed fallback.')
    return () => {}
  }
  const w = window as unknown as Record<string, new () => {
    lang: string
    interimResults: boolean
    maxAlternatives: number
    onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
    onerror: ((ev: { error: string }) => void) | null
    onend: (() => void) | null
    start: () => void
    stop: () => void
  }>
  const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition
  const rec = new SpeechRec()
  rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
  rec.interimResults = false
  rec.maxAlternatives = 1

  rec.onresult = (ev) => {
    const first = ev.results?.[0]?.[0]?.transcript ?? ''
    if (first) onResult(first)
  }
  rec.onerror = (ev) => {
    onError(ev.error || 'recognition_error')
  }
  try {
    rec.start()
  } catch (err) {
    onError(String(err))
  }
  return () => {
    try {
      rec.stop()
    } catch {
      // ignore stop errors
    }
  }
}
