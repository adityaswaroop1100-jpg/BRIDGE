import { useState } from 'react'
import type { Language } from '../api/client'
import { t } from '../i18n/translations'
import {
  AudioTranscriptPlayer,
  DialogOverlay,
  HeatmapCell,
  MathBlock,
  SkeletonBlock,
  StatePanel,
  Stepper,
  StickyTable,
  ToastBanner,
  Tooltip,
} from '../components/ui/FeedbackAndData'
import { IconGraduation, IconLock, IconLayers, IconUser } from '../components/ui/Icons'
import { BooksSpotIllustration } from '../components/ui/Illustrations'
import {
  BridgeButton,
  BridgeNavbar,
  BugStatusBadge,
  CheckboxField,
  GlassCard,
  IconInput,
  ProgressBar,
  ProgressRing,
  RadioGroupField,
  SegmentedTabs,
  SelectField,
  StatTile,
  ToggleSwitch,
} from '../components/ui/Primitives'

interface Props {
  lang: Language
  theme: 'dark' | 'light'
  onToggleLang: () => void
  onToggleTheme: () => void
}

export function DesignSystemPage({ lang, theme, onToggleLang, onToggleTheme }: Props) {
  const s = t(lang)
  const ds = s.designSystem
  const [tab, setTab] = useState('student')
  const [pinVal, setPinVal] = useState('123456')
  const [showPin, setShowPin] = useState(false)
  const [checked, setChecked] = useState(false)
  const [radioVal, setRadioVal] = useState('en')
  const [toggleOn, setToggleOn] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  return (
    <div id="top" data-theme={theme} className="bridge-canvas min-h-screen flex flex-col relative overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-32 top-1/4 w-[380px] h-[380px] rounded-full blur-[110px]"
        style={{ backgroundColor: 'var(--bg-glow-violet)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-24 -bottom-24 w-[420px] h-[420px] rounded-full blur-[120px]"
        style={{ backgroundColor: 'var(--bg-glow-indigo)' }}
      />

      <a
        href="#ds-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#FFC83D] focus:text-[#0B1033] focus:font-extrabold"
      >
        {s.skipToMain}
      </a>

      <BridgeNavbar
        links={[
          { label: s.loginUi.navHome, href: '/', active: false },
          { label: 'Tokens', href: '#tokens', active: true },
          { label: 'Components', href: '#controls' },
          { label: 'Learning', href: '#learning' },
        ]}
        langLabel={s.langToggle}
        onToggleLang={onToggleLang}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      <main id="ds-main" className="relative z-10 flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-8 py-8 space-y-8">
        <header className="space-y-2">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-secondary)]">
            {ds.badge}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">{ds.title}</h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl">{ds.subtitle}</p>
        </header>

        {/* 1. Tokens & Type */}
        <GlassCard id="tokens" className="space-y-5">
          <h2 className="text-2xl font-extrabold">{ds.secTokens}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-bold">
            <div className="p-3 rounded-2xl border border-[var(--border-subtle)] bg-[#0B1033] text-white">Navy #0B1033</div>
            <div className="p-3 rounded-2xl border border-[var(--border-subtle)] bg-[#1A1F6B] text-white">Indigo #1A1F6B</div>
            <div className="p-3 rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-r from-[#FFC83D] to-[#F5A623] text-[#0B1033]">Amber CTA</div>
            <div className="p-3 rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-r from-[#6C63FF] to-[#4F46E5] text-white">Violet Accent</div>
          </div>
          <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
            <p className="text-4xl sm:text-[64px] font-extrabold leading-tight">Display 64px / शीर्षक</p>
            <p className="text-2xl sm:text-[40px] font-extrabold leading-tight">Heading 1 — 40px</p>
            <p className="text-xl sm:text-[28px] font-bold">Heading 2 — 28px</p>
            <p className="text-lg sm:text-[22px] font-bold">Heading 3 — 22px</p>
            <p className="text-base">Body 16px (line-height 1.5) — Find why you got it wrong, fix it, and check it stays fixed.</p>
            <p className="text-sm text-[var(--text-muted)]">Small 14px helper text and captions.</p>
          </div>
        </GlassCard>

        {/* 2. Controls */}
        <GlassCard id="controls" className="space-y-6">
          <h2 className="text-2xl font-extrabold">{ds.secControls}</h2>
          <div className="flex flex-wrap gap-3">
            <BridgeButton variant="primary">{ds.btnPrimary} →</BridgeButton>
            <BridgeButton variant="secondary">{ds.btnSecondary}</BridgeButton>
            <BridgeButton variant="ghost">{ds.btnGhost}</BridgeButton>
            <BridgeButton variant="danger">{ds.btnDanger}</BridgeButton>
          </div>

          <SegmentedTabs
            ariaLabel="Example role tabs"
            activeId={tab}
            onChange={setTab}
            tabs={[
              { id: 'student', label: s.loginUi.tabStudent, icon: <IconGraduation size={16} /> },
              { id: 'teacher', label: s.loginUi.tabTeacher, icon: <IconUser size={16} /> },
            ]}
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <IconInput
              id="ds-code"
              label={s.loginUi.classCodeLabel}
              icon={<IconLayers size={18} />}
              placeholder={s.loginUi.classCodePlaceholder}
              defaultValue="BRDG9A"
            />
            <IconInput
              id="ds-pin"
              label={s.loginUi.pinLabel}
              icon={<IconLock size={18} />}
              type={showPin ? 'text' : 'password'}
              value={pinVal}
              onChange={(e) => setPinVal(e.target.value)}
              revealToggle
              revealed={showPin}
              onToggleReveal={() => setShowPin((v) => !v)}
              revealLabel={showPin ? s.loginUi.hidePinAria : s.loginUi.showPinAria}
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4 items-start">
            <CheckboxField
              id="ds-check"
              label={s.loginUi.rememberMe}
              helper={s.loginUi.rememberHelper}
              checked={checked}
              onChange={setChecked}
            />
            <SelectField id="ds-select" label={s.chooseTopic} defaultValue="brackets">
              <option value="brackets">{s.topicBrackets}</option>
              <option value="quad">{s.topicQuadratics}</option>
            </SelectField>
            <ToggleSwitch id="ds-switch" label={s.dyslexiaToggle} checked={toggleOn} onChange={setToggleOn} />
          </div>

          <RadioGroupField
            legend="Preferred Language"
            name="ds-lang-radio"
            value={radioVal}
            onChange={setRadioVal}
            options={[
              { value: 'en', label: 'English' },
              { value: 'hi', label: 'हिन्दी' },
            ]}
          />
        </GlassCard>

        {/* 3. Statuses & Progress */}
        <GlassCard className="space-y-6">
          <h2 className="text-2xl font-extrabold">{ds.secStatus}</h2>
          <div className="flex flex-wrap gap-2.5">
            <BugStatusBadge status="active" label={s.statusLabels.active} />
            <BugStatusBadge status="repaired_pending_retest" label={s.statusLabels.repaired_pending_retest} />
            <BugStatusBadge status="repaired" label={s.statusLabels.repaired} />
            <BugStatusBadge status="relapsed" label={s.statusLabels.relapsed} />
            <BugStatusBadge status="unverified" label={s.statusLabels.unverified} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatTile label="Active Rules" value={2} hint="Ready for 60s repair" />
            <StatTile label="Mastered" value={11} hint="Passed spaced retests" />
            <StatTile label="Checks Done" value={42} hint="SymPy verified" />
          </div>

          <div className="grid sm:grid-cols-2 gap-6 items-center">
            <ProgressBar value={78} label="Weekly Repair Progress" />
            <ProgressRing value={78} label="Mastery Rate" />
          </div>
        </GlassCard>

        {/* 4. Data, Overlays & States */}
        <GlassCard className="space-y-6">
          <h2 className="text-2xl font-extrabold">{ds.secData}</h2>
          <StickyTable
            caption="Sample rule summary table"
            headers={['Algebra Rule', 'Needs Practice', 'Mastered']}
            rows={[
              ['(a + b)² becomes a² + b²', <HeatmapCell key="h1" count={7} label="Needs practice" level="high" />, <HeatmapCell key="m1" count={18} label="Mastered" level="low" />],
              ['Sign not flipped on transposition', <HeatmapCell key="h2" count={4} label="Needs practice" level="medium" />, <HeatmapCell key="m2" count={21} label="Mastered" level="low" />],
            ]}
          />

          <div className="flex flex-wrap items-center gap-3">
            <BridgeButton variant="secondary" onClick={() => setModalOpen(true)}>{ds.openModal}</BridgeButton>
            <BridgeButton variant="secondary" onClick={() => setDrawerOpen(true)}>{ds.openDrawer}</BridgeButton>
            <BridgeButton variant="secondary" onClick={() => setToastMsg(ds.toastSample)}>{ds.showToast}</BridgeButton>
            <Tooltip label="Info Tooltip" tip="SymPy verifies every step deterministically." />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <SkeletonBlock />
            <StatePanel kind="empty" title={ds.emptyTitle} message={ds.emptyMsg} />
            <StatePanel kind="error" title={ds.errorTitle} message={ds.errorMsg} />
            <StatePanel kind="offline" title={ds.offlineTitle} message={ds.offlineMsg} />
          </div>
        </GlassCard>

        {/* 5. Learning Components & Spot Illustration */}
        <GlassCard id="learning" className="space-y-6">
          <h2 className="text-2xl font-extrabold">{ds.secLearning}</h2>
          <Stepper steps={['Snap / Type', 'Find Broken Step', '60s Fix', 'Recall Check']} current={1} />
          <div className="grid sm:grid-cols-2 gap-4">
            <MathBlock expr="(x + 3)^2 = x^2 + 6*x + 9" spoken="Open bracket x plus 3 close bracket squared equals x squared plus 6x plus 9" />
            <AudioTranscriptPlayer
              playLabel={s.readAloud}
              stopLabel={s.stopAudio}
              speedLabel="1.0x"
              transcript="Remember the middle term 2ab when squaring a sum."
            />
          </div>
          <BooksSpotIllustration theme={theme} compact />
        </GlassCard>
      </main>

      <DialogOverlay open={modalOpen} title="Sample Modal" onClose={() => setModalOpen(false)} mode="modal">
        <p className="text-sm text-[var(--text-secondary)]">Accessible dialog with Escape key support.</p>
      </DialogOverlay>
      <DialogOverlay open={drawerOpen} title="Sample Drawer" onClose={() => setDrawerOpen(false)} mode="drawer">
        <p className="text-sm text-[var(--text-secondary)]">Side drawer for teacher/admin review queues.</p>
      </DialogOverlay>
      <ToastBanner message={toastMsg} onDismiss={() => setToastMsg('')} />
    </div>
  )
}
