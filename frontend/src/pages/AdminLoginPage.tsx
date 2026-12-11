import { useRef, useState } from 'react'
import { api, setAuthToken, type Language } from '../api/client'
import { t } from '../i18n/translations'

interface Props {
  lang: Language
  theme: 'dark' | 'light'
  onToggleLang: () => void
  onToggleTheme: () => void
  onAuthenticatedAdmin: (token: string, email: string) => void
  onBackToPublic: () => void
}

function cleanError(err: unknown): string {
  const raw = String((err as Error)?.message || err || 'Request failed')
  try {
    const parsed = JSON.parse(raw)
    if (parsed?.detail) return String(parsed.detail)
  } catch {
    // not JSON
  }
  return raw.replace(/^Error:\s*/, '')
}

export function AdminLoginPage({
  lang,
  theme,
  onToggleLang,
  onToggleTheme,
  onAuthenticatedAdmin,
  onBackToPublic,
}: Props) {
  const s = t(lang)
  const ui = s.loginUi
  const isDark = theme === 'dark'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [challengeId, setChallengeId] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [devCodeHint, setDevCodeHint] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [busy, setBusy] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const emailRef = useRef<HTMLInputElement | null>(null)
  const otpRef = useRef<HTMLInputElement | null>(null)

  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setErrorMsg(ui.errTeacherCreds)
      emailRef.current?.focus()
      return
    }
    setBusy(true)
    setErrorMsg('')
    try {
      const res = await api.adminLoginStep1(email.trim(), password)
      setChallengeId(res.challenge_id)
      setDevCodeHint(res.dev_code || '')
      setTimeout(() => otpRef.current?.focus(), 20)
    } catch (err) {
      const msg = cleanError(err)
      if (msg.toLowerCase().includes('locked')) setErrorMsg(ui.errLocked)
      else if (msg.toLowerCase().includes('rate limit')) setErrorMsg(ui.errRateLimit)
      else setErrorMsg(msg)
    } finally {
      setBusy(false)
    }
  }

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setErrorMsg(ui.adminCodePlaceholder)
      otpRef.current?.focus()
      return
    }
    setBusy(true)
    setErrorMsg('')
    try {
      const res = await api.adminLoginStep2(challengeId, otpCode.trim())
      if (rememberMe) {
        setAuthToken(res.access_token)
      }
      onAuthenticatedAdmin(res.access_token, res.user.email || email.trim())
    } catch (err) {
      setErrorMsg(cleanError(err))
      otpRef.current?.focus()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className={`min-h-screen flex flex-col relative overflow-x-hidden ${
        isDark
          ? 'bg-gradient-to-br from-[#070B28] via-[#0B1033] to-[#1A1F6B] text-white'
          : 'bg-gradient-to-br from-[#F4F2FF] via-[#EEF2FF] to-white text-[#0B1033]'
      }`}
    >
      <header
        className={`relative z-10 border-b ${
          isDark ? 'border-indigo-200/15' : 'border-indigo-900/15'
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <a href="/" onClick={(e) => { e.preventDefault(); onBackToPublic() }} className="flex items-center gap-2.5 font-extrabold text-xl tracking-tight">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M2 5.5C2 4.67 2.67 4 3.5 4H9.5C10.88 4 12 5.12 12 6.5V19.5C12 18.67 11.33 18 10.5 18H3.5C2.67 18 2 17.33 2 16.5V5.5Z" fill="#FFC83D" />
              <path d="M22 5.5C22 4.67 21.33 4 20.5 4H14.5C13.12 4 12 5.12 12 6.5V19.5C12 18.67 12.67 18 13.5 18H20.5C21.33 18 22 17.33 22 16.5V5.5Z" fill="#F5A623" />
            </svg>
            <span>BRIDGE</span>
          </a>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleLang}
              className={`min-h-[40px] px-3 py-1.5 rounded-full text-xs font-bold border ${
                isDark
                  ? 'border-indigo-300/30 bg-[#141A54]/80 text-white hover:bg-[#1E2670]'
                  : 'border-indigo-900/20 bg-white text-[#0B1033] hover:bg-indigo-50'
              }`}
            >
              {s.langToggle}
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? ui.themeToLight : ui.themeToDark}
              className={`min-h-[40px] px-3 py-1.5 rounded-full text-xs font-bold border ${
                isDark
                  ? 'border-indigo-300/30 bg-[#141A54]/80 text-amber-300'
                  : 'border-indigo-900/20 bg-white text-[#0B1033]'
              }`}
            >
              {isDark ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <div
          className={`w-full max-w-[520px] rounded-[28px] p-6 sm:p-10 border backdrop-blur-xl space-y-6 ${
            isDark
              ? 'bg-[#141A4E]/75 border-[#93A8FF]/30 shadow-[0_24px_80px_rgba(6,8,35,0.65)]'
              : 'bg-white/90 border-indigo-900/20 shadow-xl'
          }`}
        >
          <div className="text-center space-y-1.5">
            <h1 className="text-3xl font-extrabold">{ui.adminTitle}</h1>
            <p className={`text-sm ${isDark ? 'text-[#C8D0FA]' : 'text-slate-700'}`}>{ui.adminSubtitle}</p>
          </div>

          <div aria-live="assertive" role="alert" className={errorMsg ? 'p-3 rounded-xl bg-rose-900/90 border border-rose-400 text-white text-xs font-bold' : 'sr-only'}>
            {errorMsg}
          </div>

          {!challengeId ? (
            <form onSubmit={handleStep1} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-bold mb-1.5">
                  {ui.teacherEmailLabel}
                </label>
                <input
                  id="admin-email"
                  ref={emailRef}
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@school.edu"
                  className={`w-full min-h-[48px] px-4 rounded-xl border text-sm ${
                    isDark
                      ? 'bg-[#0C113A]/80 border-indigo-300/30 text-white placeholder:text-[#B8C4F0]'
                      : 'bg-slate-50 border-slate-300 text-slate-950 placeholder:text-slate-500'
                  }`}
                />
              </div>

              <div>
                <label htmlFor="admin-pass" className="block text-xs font-bold mb-1.5">
                  {ui.teacherPasswordLabel}
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full min-h-[48px] px-4 rounded-xl border text-sm ${
                    isDark
                      ? 'bg-[#0C113A]/80 border-indigo-300/30 text-white placeholder:text-[#B8C4F0]'
                      : 'bg-slate-50 border-slate-300 text-slate-950 placeholder:text-slate-500'
                  }`}
                />
              </div>

              <label className="flex items-start gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-[#FFC83D]"
                />
                <span>
                  <span className="font-bold">{ui.rememberMe}</span>{' '}
                  <span className={isDark ? 'text-[#C8D0FA]' : 'text-slate-600'}>({ui.rememberHelper})</span>
                </span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="w-full h-[54px] rounded-full bg-gradient-to-r from-[#FFC83D] to-[#F5A623] text-[#0B1033] font-extrabold text-base shadow-lg disabled:opacity-60"
              >
                {busy ? ui.signingInBtn : `${ui.signInBtn} →`}
              </button>
            </form>
          ) : (
            <form onSubmit={handleStep2} className="space-y-4">
              {devCodeHint && (
                <p className="p-3 rounded-xl bg-amber-500/20 border border-amber-400 text-xs font-bold">
                  Dev mode 6-digit verification code: <span className="font-mono">{devCodeHint}</span>
                </p>
              )}
              <div>
                <label htmlFor="admin-otp" className="block text-xs font-bold mb-1.5">
                  {ui.adminCodeLabel}
                </label>
                <input
                  id="admin-otp"
                  ref={otpRef}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="one-time-code"
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder={ui.adminCodePlaceholder}
                  className={`w-full min-h-[48px] px-4 rounded-xl border font-mono text-lg tracking-widest text-center ${
                    isDark
                      ? 'bg-[#0C113A]/80 border-indigo-300/30 text-white placeholder:text-[#B8C4F0]'
                      : 'bg-slate-50 border-slate-300 text-slate-950 placeholder:text-slate-500'
                  }`}
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full h-[54px] rounded-full bg-gradient-to-r from-[#FFC83D] to-[#F5A623] text-[#0B1033] font-extrabold text-base shadow-lg disabled:opacity-60"
              >
                {busy ? ui.signingInBtn : `${ui.adminVerifyBtn} →`}
              </button>
            </form>
          )}

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={onBackToPublic}
              className={`text-xs font-bold underline ${isDark ? 'text-[#C8D0FA] hover:text-white' : 'text-indigo-900'}`}
            >
              {ui.adminBackPublic}
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
