import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import axe from 'axe-core'
import App from './App'
import { enqueueOfflineRetest, getOfflineRetestQueue, flushOfflineRetestQueue } from './utils/offlineQueue'

function mockApiFetch() {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    if (url.includes('/api/health')) {
      return new Response(JSON.stringify({ status: 'ok', demo_mode: true }), { status: 200 })
    }
    if (url.includes('/api/auth/classes/')) {
      return new Response(
        JSON.stringify({
          id: 'cls-demo-9a',
          name: 'Class 9-A Demo',
          grade: 'Class 9',
          class_code: 'BRDG9A',
          student_count: 1,
          students: [{ id: 'stu-notebook', name: 'My Notebook', language: 'en', mode: 'universal' }],
        }),
        { status: 200 },
      )
    }
    if (url.includes('/api/students') && init?.method === 'POST') {
      return new Response(
        JSON.stringify({ id: 'stu-notebook', name: 'My Notebook', language: 'en', mode: 'universal', is_demo: false }),
        { status: 200 },
      )
    }
    if (url.includes('/api/students')) {
      return new Response(
        JSON.stringify({
          students: [
            { id: 'stu-notebook', name: 'My Notebook', language: 'en', mode: 'universal', is_demo: false },
          ],
        }),
        { status: 200 },
      )
    }
    if (url.includes('/api/privacy/notices')) {
      return new Response(
        JSON.stringify({
          title: 'BRIDGE Child Privacy Notice',
          summary: 'Minimal child data stored with parent/teacher consent.',
          data_collected: ['Nickname', 'Algebra steps'],
          retention: '365 days',
          rights: ['Export', 'Delete'],
        }),
        { status: 200 },
      )
    }
    if (url.includes('/api/retest/')) {
      return new Response(JSON.stringify({ status: 'repaired', passed: true }), { status: 200 })
    }
    return new Response(JSON.stringify({}), { status: 200 })
  })
}

describe('BRIDGE Accessibility, Localization & Offline Queue', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.lang = 'en'
    document.documentElement.classList.remove('dyslexia-friendly', 'high-contrast')
    vi.stubGlobal('fetch', mockApiFetch())
  })

  it('renders login gate first with landmarks, skip link, <html lang>, a11y toggles, and passes axe-core', async () => {
    const { container } = render(<App />)

    await waitFor(() => {
      expect(screen.getByRole('banner')).toBeTruthy()
      expect(screen.getByRole('main')).toBeTruthy()
      expect(screen.getByRole('heading', { name: /Student Login/i })).toBeTruthy()
    })

    // Only Student and Teacher tabs are shown publicly (no Admin tab)
    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((t) => t.textContent)).toEqual(['Student', 'Teacher'])
    expect(screen.queryByRole('button', { name: /Sign in with Google/i })).toBeNull()

    const skip = document.querySelector('a[href="#login-form"]')
    expect(skip).toBeTruthy()

    // Initial language is English -> html lang should sync to "en"
    expect(document.documentElement.lang).toBe('en')

    // Toggle to Hindi
    const hiBtn = screen.getByRole('button', { name: 'हिन्दी' })
    fireEvent.click(hiBtn)
    await waitFor(() => {
      expect(document.documentElement.lang).toBe('hi')
    })

    // Toggle light/dark theme pill
    const themeBtn = screen.getByTestId('login-theme-toggle')
    const initialPressed = themeBtn.getAttribute('aria-pressed')
    fireEvent.click(themeBtn)
    expect(themeBtn.getAttribute('aria-pressed')).toBe(initialPressed === 'true' ? 'false' : 'true')

    // Run axe-core WCAG check on mounted login gate (color-contrast disabled in jsdom lacking layout computation)
    const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } })
    const critical = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
    expect(critical).toEqual([])
  })

  it('queues offline retest answers once per client_event_id and flushes when online', async () => {
    const queued = enqueueOfflineRetest({ bug_record_id: 'br-1', question_id: '1', answer: 'x = 4' })
    expect(queued.client_event_id).toContain('retest-')
    expect(getOfflineRetestQueue().length).toBe(1)

    const result = await flushOfflineRetestQueue()
    expect(result.synced).toBe(1)
    expect(result.remaining).toBe(0)
    expect(getOfflineRetestQueue().length).toBe(0)
  })
})
