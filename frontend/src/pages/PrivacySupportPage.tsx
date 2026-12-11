import { useEffect, useState } from 'react'
import { api, type Language } from '../api/client'
import { t } from '../i18n/translations'

interface Props {
  studentId?: string
  lang: Language
  onAnnounce: (msg: string) => void
  onJoinedStudent: () => Promise<void> | void
}

export function PrivacySupportPage({ studentId, lang, onAnnounce, onJoinedStudent }: Props) {
  const s = t(lang)
  const [notices, setNotices] = useState<Awaited<ReturnType<typeof api.getPrivacyNotices>> | null>(null)
  const [classCode, setClassCode] = useState('')
  const [nickname, setNickname] = useState('')
  const [pin, setPin] = useState('')
  const [guardianName, setGuardianName] = useState('')
  const [givenBy, setGivenBy] = useState<'guardian' | 'school' | 'self'>('guardian')
  const [joinStatus, setJoinStatus] = useState('')
  const [sessionToken, setSessionToken] = useState('')
  const [sessionUserId, setSessionUserId] = useState('')
  const [dataActionNotice, setDataActionNotice] = useState('')
  const [contentSummary, setContentSummary] = useState<{ total: number; pending: number } | null>(null)

  // Support ticket
  const [contactName, setContactName] = useState('')
  const [category, setCategory] = useState<'access_problem' | 'wrong_diagnosis' | 'bad_translation' | 'bug' | 'other'>('access_problem')
  const [message, setMessage] = useState('')
  const [ticketStatus, setTicketStatus] = useState('')

  // M7: Guardian weekly summary & opt-in gentle reminders
  const [guardianSummary, setGuardianSummary] = useState<Awaited<ReturnType<typeof api.getGuardianSummary>> | null>(null)
  const [remChannel, setRemChannel] = useState<'email' | 'webpush'>('email')
  const [remMaxWeek, setRemMaxWeek] = useState(2)
  const [guardianStatus, setGuardianStatus] = useState('')

  const handleLoadGuardianSummary = async () => {
    if (!studentId) return
    setGuardianStatus('')
    try {
      const res = await api.getGuardianSummary(studentId)
      setGuardianSummary(res)
    } catch (err) {
      setGuardianStatus((err as Error).message)
    }
  }

  const handleSubscribeReminders = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!studentId) return
    setGuardianStatus('')
    try {
      const res = await api.subscribeReminders({
        student_id: studentId,
        channel: remChannel,
        quiet_start_hour: 21,
        quiet_end_hour: 7,
        max_per_week: remMaxWeek,
      })
      const msg = `✓ Subscribed to gentle reminders (max ${remMaxWeek}/week, quiet 21:00–07:00). Opt-out link saved.`
      setGuardianStatus(`${msg} (${res.opt_out_url})`)
      onAnnounce(msg)
    } catch (err) {
      setGuardianStatus((err as Error).message)
    }
  }

  useEffect(() => {
    api.getPrivacyNotices(lang).then(setNotices).catch(() => {})
    api.getContentSources()
      .then((res) => setContentSummary({ total: res.sources.length, pending: res.pending_count }))
      .catch(() => {})
  }, [lang])

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nickname.trim() || !pin.trim() || !classCode.trim()) return
    try {
      const res = await api.joinClassWithPin({
        class_code: classCode.trim(),
        nickname: nickname.trim(),
        pin: pin.trim(),
        language: lang,
        mode: 'universal',
        given_by: givenBy,
        guardian_name: guardianName.trim() || 'Parent/Guardian',
      })
      await onJoinedStudent()
      setSessionToken(res.access_token)
      setSessionUserId(res.user.id)
      const msg = `Joined class ${classCode.trim()} as ${res.user.name} (consent recorded).`
      setJoinStatus(msg)
      onAnnounce(msg)
      setNickname('')
      setPin('')
    } catch (err) {
      setJoinStatus(String(err))
    }
  }

  const handlePinSignIn = async () => {
    if (!nickname.trim() || !pin.trim() || !classCode.trim()) return
    try {
      const res = await api.loginPin(classCode.trim(), nickname.trim(), pin.trim())
      setSessionToken(res.access_token)
      setSessionUserId(res.user.id)
      const msg = `Signed in as ${res.user.name}.`
      setJoinStatus(msg)
      onAnnounce(msg)
    } catch (err) {
      setJoinStatus(String(err))
    }
  }

  const handleExportMyData = async () => {
    if (!sessionToken || !sessionUserId) return
    try {
      const exported = await api.exportUserData(sessionUserId, sessionToken)
      const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `bridge-data-${sessionUserId}.json`
      a.click()
      URL.revokeObjectURL(url)
      setDataActionNotice('Exported your data as JSON.')
    } catch (err) {
      setDataActionNotice(String(err))
    }
  }

  const handleDeleteMyAccount = async () => {
    if (!sessionToken || !sessionUserId) return
    try {
      await api.deleteUserData(sessionUserId, sessionToken)
      setSessionToken('')
      setSessionUserId('')
      await onJoinedStudent()
      setDataActionNotice('Account deleted & anonymised.')
    } catch (err) {
      setDataActionNotice(String(err))
    }
  }

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactName.trim() || !message.trim()) return
    const res = await api.createSupportTicket({
      contact_name: contactName.trim(),
      category,
      message: message.trim(),
    })
    const msg = `Support ticket ${res.id} created (priority: ${res.priority}).`
    setTicketStatus(msg)
    onAnnounce(msg)
    setMessage('')
  }

  return (
    <div className="space-y-6">
      {notices && (
        <section aria-labelledby="privacy-heading" className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-300 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 id="privacy-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950">
              {s.navPrivacy}
            </h1>
            <span className="px-3 py-1 rounded-full bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold">
              {notices.notice_version}
            </span>
          </div>

          <div className="space-y-3 text-sm text-slate-900 leading-relaxed">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-300">
              <h2 className="font-extrabold text-base mb-1">{notices.privacy_title}</h2>
              <p>{notices.privacy_body}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-300">
              <h2 className="font-extrabold text-base mb-1">{notices.terms_title}</h2>
              <p>{notices.terms_body}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-300">
              <h2 className="font-extrabold text-base mb-1">{notices.rights_title}</h2>
              <p>{notices.rights_body}</p>
              <p className="mt-1 font-mono text-xs font-bold">Grievance: {notices.grievance_email}</p>
            </div>
          </div>
        </section>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        <form onSubmit={handleJoinClass} className="bg-white p-5 rounded-2xl border-2 border-indigo-400 space-y-3">
          <h2 className="text-lg font-extrabold text-slate-950">
            🎓 Join Class with PIN &amp; Guardian Consent (No Email Needed)
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="join-code" className="block text-xs font-bold mb-1">Class Code</label>
              <input id="join-code" type="text" required placeholder="e.g. BRDG9A" value={classCode} onChange={(e) => setClassCode(e.target.value)} className="w-full min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 font-mono text-sm" />
            </div>
            <div>
              <label htmlFor="join-pin" className="block text-xs font-bold mb-1">4-Digit PIN</label>
              <input id="join-pin" type="password" required minLength={4} value={pin} onChange={(e) => setPin(e.target.value)} className="w-full min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 font-mono text-sm" />
            </div>
          </div>
          <div>
            <label htmlFor="join-nick" className="block text-xs font-bold mb-1">Nickname (No real full name needed)</label>
            <input id="join-nick" type="text" required value={nickname} onChange={(e) => setNickname(e.target.value)} className="w-full min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="consent-by" className="block text-xs font-bold mb-1">Consent Given By</label>
              <select id="consent-by" value={givenBy} onChange={(e) => setGivenBy(e.target.value as 'guardian' | 'school' | 'self')} className="w-full min-h-[44px] px-2 py-2 rounded-lg border-2 border-slate-400 bg-white text-sm">
                <option value="guardian">Parent / Guardian</option>
                <option value="school">School / Teacher</option>
                <option value="self">18+ Self</option>
              </select>
            </div>
            <div>
              <label htmlFor="guardian-name" className="block text-xs font-bold mb-1">Guardian / School Name</label>
              <input id="guardian-name" type="text" required value={guardianName} onChange={(e) => setGuardianName(e.target.value)} placeholder="e.g. Sunita Devi" className="w-full min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 text-sm" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="min-h-[44px] px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm">
              Join Class &amp; Record Consent
            </button>
            <button type="button" onClick={handlePinSignIn} className="min-h-[44px] px-4 py-2 rounded-lg bg-white border-2 border-slate-400 text-slate-950 font-bold text-sm">
              Sign in with Existing PIN
            </button>
          </div>
          {sessionUserId && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-300 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportMyData}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-emerald-800 text-white text-xs font-bold"
              >
                Download My JSON Data
              </button>
              <button
                type="button"
                onClick={handleDeleteMyAccount}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-rose-800 text-white text-xs font-bold"
              >
                Delete My Account
              </button>
              {dataActionNotice && <span className="text-xs font-bold text-slate-900">{dataActionNotice}</span>}
            </div>
          )}
          {joinStatus && <p role="status" className="text-xs font-bold text-emerald-900">{joinStatus}</p>}
        </form>

        <form onSubmit={handleSupportSubmit} className="bg-white p-5 rounded-2xl border-2 border-slate-300 space-y-3">
          <h2 className="text-lg font-extrabold text-slate-950">🛟 Help &amp; Accessibility Support</h2>
          <div>
            <label htmlFor="sup-name" className="block text-xs font-bold mb-1">Your Name / Nickname</label>
            <input id="sup-name" type="text" required value={contactName} onChange={(e) => setContactName(e.target.value)} className="w-full min-h-[44px] px-3 py-2 rounded-lg border-2 border-slate-400 text-sm" />
          </div>
          <div>
            <label htmlFor="sup-cat" className="block text-xs font-bold mb-1">Category</label>
            <select id="sup-cat" value={category} onChange={(e) => setCategory(e.target.value as typeof category)} className="w-full min-h-[44px] px-2 py-2 rounded-lg border-2 border-slate-400 bg-white text-sm">
              <option value="access_problem">Accessibility Problem (Priority Queue)</option>
              <option value="wrong_diagnosis">Wrong Diagnosis</option>
              <option value="bad_translation">Bad Hindi/English Translation</option>
              <option value="bug">Software Bug</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label htmlFor="sup-msg" className="block text-xs font-bold mb-1">Details</label>
            <textarea id="sup-msg" rows={3} required value={message} onChange={(e) => setMessage(e.target.value)} className="w-full p-3 rounded-lg border-2 border-slate-400 text-sm" />
          </div>
          <button type="submit" className="min-h-[44px] px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm">
            Submit Support Ticket
          </button>
          {ticketStatus && <p role="status" className="text-xs font-bold text-emerald-900">{ticketStatus}</p>}
        </form>
      </div>

      {studentId && (
        <section className="bg-white p-5 rounded-2xl border-2 border-slate-300 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-slate-950">
                👨‍👩‍👧 Parent / Guardian Weekly Summary &amp; Opt-In Reminders
              </h2>
              <p className="text-xs text-slate-700">
                Calm weekly counts only — never sends rankings or guilt messages. Requires active consent and respects quiet hours (21:00–07:00).
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleLoadGuardianSummary()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-indigo-900 text-white text-xs font-bold"
            >
              Preview Guardian Weekly Summary
            </button>
          </div>
          {guardianSummary && (
            <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-300 text-xs space-y-1">
              <p className="font-bold text-slate-950">{lang === 'hi' ? guardianSummary.summary_hi : guardianSummary.summary_en}</p>
              <p className="text-slate-700 font-mono">One-click Unsubscribe endpoint: {guardianSummary.unsubscribe_url}</p>
            </div>
          )}
          <form onSubmit={handleSubscribeReminders} className="flex flex-wrap items-end gap-3 pt-2 border-t border-slate-200 text-xs">
            <div>
              <label htmlFor="rem-chan" className="block font-bold mb-1">Channel</label>
              <select
                id="rem-chan"
                value={remChannel}
                onChange={(e) => setRemChannel(e.target.value as 'email' | 'webpush')}
                className="min-h-[40px] px-2.5 rounded-lg border border-slate-400 bg-white font-semibold"
              >
                <option value="email">Email (Abstract Adapter)</option>
                <option value="webpush">Web Push Notification</option>
              </select>
            </div>
            <div>
              <label htmlFor="rem-cap" className="block font-bold mb-1">Max Reminders / Week</label>
              <select
                id="rem-cap"
                value={String(remMaxWeek)}
                onChange={(e) => setRemMaxWeek(Number(e.target.value))}
                className="min-h-[40px] px-2.5 rounded-lg border border-slate-400 bg-white font-semibold"
              >
                <option value="1">1 per week</option>
                <option value="2">2 per week</option>
                <option value="3">3 per week</option>
              </select>
            </div>
            <button
              type="submit"
              className="min-h-[40px] px-4 py-2 rounded-lg bg-emerald-800 text-white font-bold"
            >
              Opt-In to Gentle Reminders
            </button>
          </form>
          {guardianStatus && <p role="status" className="text-xs font-bold text-emerald-900">{guardianStatus}</p>}
        </section>
      )}

      {contentSummary && (
        <p className="text-xs text-slate-700 text-center">
          Curriculum sources tracked: {contentSummary.total} ({contentSummary.pending} pending external attribution check).
        </p>
      )}
    </div>
  )
}
