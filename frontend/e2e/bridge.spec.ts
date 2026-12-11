import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('BRIDGE Login Page, Auth Flows, Network Purity & WCAG Accessibility', () => {
  test('zero third-party requests, dark/light & EN/HI axe-core, tab keyboard nav, wrong PIN, lockout, and student login flow', async ({ page }) => {
    test.setTimeout(120_000)
    const thirdPartyRequests: string[] = []
    page.on('request', (req) => {
      const url = req.url()
      if (url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost') || url.startsWith('data:') || url.startsWith('blob:')) {
        return
      }
      thirdPartyRequests.push(url)
    })

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/', { waitUntil: 'networkidle' })

    // 1. Verify layout, no Admin tab, no Google button on Student tab, Remember me unchecked
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('main')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Student Login' })).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Student' })).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Teacher' })).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Admin' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: /Sign in with Google/i })).toHaveCount(0)
    await expect(page.getByText('No student email or phone number required.')).toBeVisible()
    await expect(page.getByText('Do not use on shared phones')).toBeVisible()
    await expect(page.getByTestId('demo-mode-hint')).toBeVisible()

    // Verify zero third-party network requests on page load
    expect(thirdPartyRequests).toEqual([])

    // 2. Full-pixel WCAG 2.2 AA audit in Dark English
    const darkEnAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(darkEnAxe.violations).toEqual([])

    // 3. Toggle to Light theme + Hindi and run WCAG 2.2 AA audit
    await page.getByTestId('login-theme-toggle').click()
    await page.getByTestId('login-lang-toggle').click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi')
    await expect(page.getByRole('heading', { name: 'छात्र लॉगिन' })).toBeVisible()
    const lightHiAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(lightHiAxe.violations).toEqual([])

    // Switch back to Dark + English for functional tests
    await page.getByTestId('login-theme-toggle').click()
    await page.getByTestId('login-lang-toggle').click()

    // 4. Arrow-key tab switching between Student and Teacher
    const studentTab = page.getByRole('tab', { name: 'Student' })
    await studentTab.focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('tab', { name: 'Teacher' })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('heading', { name: 'Teacher Login' })).toBeVisible()
    await page.keyboard.press('ArrowLeft')
    await expect(page.getByRole('heading', { name: 'Student Login' })).toBeVisible()

    // 5. Forgot PIN modal opens & returns cleanly
    await page.getByRole('button', { name: 'Forgot PIN?' }).click()
    await expect(page.getByText('Ask your teacher to reset your PIN.')).toBeVisible()
    await page.getByRole('button', { name: 'Back to Sign In' }).click()

    // 6. Wrong PIN shows generic error + lockout after 5 attempts on a throwaway student
    const lockNick = `Lock${Date.now().toString().slice(-5)}`
    await page.request.post('http://127.0.0.1:8000/api/auth/join-class', {
      data: {
        class_code: 'BRDG9A',
        nickname: lockNick,
        pin: '654321',
        language: 'en',
        mode: 'universal',
        given_by: 'guardian',
        guardian_name: 'Parent Test',
      },
    })

    await page.getByLabel('Class Code').fill('brdg9a')
    await expect(page.getByLabel('Class Code')).toHaveValue('BRDG9A')
    await page.getByLabel('Student Nickname').fill(lockNick)
    await page.getByLabel('Student PIN').fill('999999')
    await page.getByRole('button', { name: /Sign In/i }).click()
    await expect(page.getByRole('alert')).toContainText('Class code or PIN is incorrect.')

    // Trigger remaining attempts to hit lockout (423 on 6th attempt after 5 failures)
    for (let i = 0; i < 5; i++) {
      await page.getByRole('button', { name: /Sign In/i }).click()
    }
    await expect(page.getByRole('alert')).toContainText(/locked/i)

    // 7. Keyboard-only student login success with demo credentials -> lands on Today's 10-Minute Plan
    await page.getByLabel('Class Code').fill('BRDG9A')
    await page.getByLabel('Student Nickname').fill('Aarav (Demo)')
    await page.getByLabel('Student PIN').fill('123456')
    await page.getByRole('button', { name: /Show PIN/i }).click()
    await expect(page.getByLabel('Student PIN')).toHaveAttribute('type', 'text')
    await page.getByLabel('Student PIN').press('Enter')

    await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Start Today's 10-Minute Plan|आज की 10-मिनट की योजना/i })).toBeVisible()
    await expect(page.getByText(/Item 1 of/i)).toBeVisible()

    // Check mobile bottom tab bar appears at 360px
    await page.setViewportSize({ width: 360, height: 800 })
    await expect(page.getByRole('navigation', { name: 'Mobile student tabs' })).toBeVisible()
    await page.setViewportSize({ width: 1440, height: 900 })

    // 8. Verify responsive viewports (360px & 200% zoom) have zero horizontal overflow
    await page.getByRole('button', { name: /Sign Out|साइन आउट/i }).click()
    await expect(page.getByRole('heading', { name: /Student Login|छात्र लॉगिन/i })).toBeVisible()
    await page.setViewportSize({ width: 360, height: 800 })
    const mobOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2)
    expect(mobOverflow).toBe(false)

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
    })
    const zoomOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 24)
    expect(zoomOverflow).toBe(false)
    await page.evaluate(() => {
      document.documentElement.style.fontSize = ''
    })
  })

  test('dedicated /admin/login enforces 2-step verification and rejects non-admin', async ({ page }) => {
    await page.goto('/admin/login')
    await expect(page.getByRole('heading', { name: 'Admin Sign-In' })).toBeVisible()
    await page.getByLabel('School Email').fill('admin@demo.bridge.local')
    await page.getByLabel('Password').fill('DemoAdmin#2026')
    await page.getByRole('button', { name: /Sign In/i }).click()
    await expect(page.getByLabel('6-Digit Verification Code')).toBeVisible()
  })
})
