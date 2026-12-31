import { expect, test, type Page } from '@playwright/test'
import { join } from 'node:path'

const answers = [3, 2, 4, 1, 3]

function scene(page: Page) {
  return page.locator('main[data-scene]')
}

async function expectScene(page: Page, name: string) {
  await expect(scene(page)).toHaveAttribute('data-scene', name, { timeout: 12_000 })
  await expect(page.locator('.scene-veil')).toHaveCount(0)
}

async function screenshot(page: Page, name: string) {
  if (!process.env.BYTE_SCREENSHOTS) return
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: join(process.env.BYTE_SCREENSHOTS, `${name}.png`), animations: 'disabled' })
}

async function skipIntro(page: Page) {
  await page.goto('./')
  await page.getByRole('button', { name: 'Bỏ qua' }).click()
  await expectScene(page, 'quiz')
}

async function expectCompleted(page: Page, count: number) {
  await expect(page.getByRole('progressbar', { name: 'Số chặng đã vượt' })).toHaveAttribute('aria-valuenow', String(count))
}

async function startIntroPlayback(page: Page) {
  const start = page.getByRole('button', { name: 'Chạm để bắt đầu' })
  await expect(start.or(page.getByRole('button', { name: 'Tắt âm thanh' })).first()).toBeVisible()
  await page.waitForFunction(() => document.querySelector('video')!.currentTime > .05
    || document.querySelector('.intro .video-message .light-button'))
  if (await start.isVisible()) await start.click()
  await page.waitForFunction(() => document.querySelector('video')!.currentTime > 1.8)
}

test('Desktop trải nghiệm trọn vẹn và phát video đúng một lần', async ({ page, context }) => {
  const errors: string[] = []
  const media = new Set<string>()
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`) })
  page.on('request', (request) => {
    if (request.resourceType() === 'media') media.add(new URL(request.url()).pathname)
  })
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }))
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./')
  await expect(page.locator('video')).toHaveJSProperty('muted', false)
  await startIntroPlayback(page)
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Tạm dừng đoạn phim' })).toHaveCount(0)
  await screenshot(page, '01-intro-desktop')
  await expectScene(page, 'quiz')
  await screenshot(page, '02-quiz-desktop')
  expect([...media].map((url) => url.match(/BYTE-[^-]+-\w+/)?.[0])).toEqual(['BYTE-V4-wide'])

  const character = page.getByTestId('byte-anchor')
  const startingPosition = await character.evaluate((node) => (node as HTMLElement).style.left)
  await expect(character.locator('.byte-stride')).toHaveCSS('background-position', '0% 0%')
  await page.getByRole('button', { name: '2 bit', exact: true }).click()
  await page.getByRole('button', { name: '4 bit', exact: true }).click()
  await expect(page.locator('.burst-wrong')).toHaveCount(1)
  await expect(page.getByRole('status')).toContainText('Hai mũ ba')
  await expectCompleted(page, 0)

  // Issue multiple events before React can disable the buttons.
  await page.getByRole('button', { name: '8 bit', exact: true }).evaluate((node) => {
    for (let i = 0; i < 3; i++) (node as HTMLButtonElement).click()
  })
  await expect(page.getByRole('button', { name: '8 bit', exact: true })).toBeDisabled()
  await expect(page.locator('.burst-correct')).toHaveCount(1)
  await expect(character.locator('.byte-stride')).not.toHaveCSS('background-position', '0% 0%')
  await expect(character.locator('.byte-stride')).toHaveCSS('opacity', '1')
  const [scaleX, scaleY] = await character.locator(':scope > div').evaluate((node) => {
    const transform = new DOMMatrixReadOnly(getComputedStyle(node).transform)
    return [Math.hypot(transform.a, transform.b), Math.hypot(transform.c, transform.d)]
  })
  expect(scaleX).toBeCloseTo(1, 4)
  expect(scaleY).toBeCloseTo(1, 4)
  await expectCompleted(page, 1)
  await expect(character.locator('.byte-stride')).toHaveCSS('background-position', '0% 0%')
  expect(await character.evaluate((node) => (node as HTMLElement).style.left)).not.toBe(startingPosition)

  for (let i = 1; i < answers.length; i++) {
    await page.keyboard.press(String(answers[i]))
    await expectCompleted(page, i + 1)
  }

  await expectScene(page, 'twist')
  await expect(page.locator('video')).toHaveCount(1)
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await page.waitForFunction(() => document.querySelector('video')!.currentTime > 3.5)
  await screenshot(page, '03-twist-desktop')
  await expectScene(page, 'memories')
  expect([...media].map((url) => url.match(/BYTE-[^-]+-\w+/)?.[0])).toEqual(['BYTE-V4-wide', 'BYTE-02-wide'])

  await expect(page.getByRole('heading', { name: 'Gặp gỡ.' })).toBeVisible()
  await expect(page.locator('.memory-photo')).toHaveCount(3)
  await screenshot(page, '04-gap-go-desktop')
  const photo = page.getByRole('button', { name: 'Xem ảnh: Nữ sinh tạo dáng với khung check-in' })
  await photo.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(photo).toBeFocused()
  await page.getByRole('button', { name: 'Ký ức tiếp theo' }).click()
  await expect(page.getByRole('heading', { name: 'Gắn kết.' })).toBeVisible()
  await page.getByRole('button', { name: 'Ký ức tiếp theo' }).click()
  await expect(page.getByRole('heading', { name: 'Bùng cháy.' })).toBeVisible()
  await page.getByRole('button', { name: 'Xem lời mời' }).click()
  await expectScene(page, 'reveal')
  await expect(page.getByText('Thông tin đăng ký sẽ được cập nhật.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Đăng ký tham gia' })).toHaveCount(0)
  await screenshot(page, '05-reveal-desktop')

  await page.getByRole('button', { name: 'Chia sẻ' }).click()
  await expect(page.getByRole('status')).toHaveText('Đã sao chép liên kết.')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url())
  await page.getByRole('button', { name: 'Chơi lại' }).click()
  await expectScene(page, 'intro')
  await page.getByRole('button', { name: 'Bỏ qua' }).click()
  await expectScene(page, 'quiz')
  await expectCompleted(page, 0)
  expect(errors).toEqual([])
})

test('Mobile vuốt ảnh, xoay video và gameplay, giữ trạng thái âm thanh', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
  const page = await context.newPage()
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', {
    value: async (data: ShareData) => { document.documentElement.dataset.sharedUrl = data.url },
    configurable: true,
  }))
  await page.goto('./')
  const video = page.locator('video')
  await expect(video).toHaveJSProperty('muted', false)
  await startIntroPlayback(page)
  await expect(page.getByRole('button', { name: 'Tạm dừng đoạn phim' })).toHaveCount(0)
  await screenshot(page, '01-intro-mobile')
  const playedUntil = await video.evaluate((media) => media.currentTime)
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(video).toHaveJSProperty('videoWidth', 1920)
  await expect.poll(() => video.evaluate((media) => media.currentTime)).toBeGreaterThan(playedUntil - .22)
  await expect(video).toHaveJSProperty('paused', false)
  await page.getByRole('button', { name: 'Tắt âm thanh' }).tap()
  await expect(video).toHaveJSProperty('muted', true)
  await page.getByRole('button', { name: 'Bật âm thanh' }).tap()
  await expect(video).toHaveJSProperty('muted', false)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(video).toHaveJSProperty('videoWidth', 1080)
  await page.getByRole('button', { name: 'Bỏ qua' }).tap()
  await expectScene(page, 'quiz')
  await expect(page.getByRole('button', { name: 'Tắt âm thanh' })).toBeVisible()
  await screenshot(page, '02-quiz-mobile')
  await page.getByRole('button', { name: '8 bit', exact: true }).tap()
  await page.setViewportSize({ width: 844, height: 390 })
  await expectCompleted(page, 1)
  await page.setViewportSize({ width: 390, height: 844 })
  for (let i = 1; i < answers.length; i++) {
    const frame = page.getByTestId('journey-frame')
    await expect.poll(() => frame.evaluate((node) => node.clientWidth)).toBe(390)
    const stageHeight = await frame.evaluate((node) => node.clientHeight)
    const panelHeight = await page.locator('.quiz-body').evaluate((node) => node.clientHeight)
    const liftSamples = i === 2 ? await page.evaluateHandle(() => {
      const samples: number[] = []
      const character = document.querySelector<HTMLElement>('.byte-anchor')!
      const shadow = document.querySelector<HTMLElement>('.byte-shadow')!
      const progress = document.querySelector('.leg-progress')!
      function sample() {
        samples.push(parseFloat(shadow.style.top) - parseFloat(character.style.top))
        if (progress.getAttribute('aria-valuenow') === '2') requestAnimationFrame(sample)
      }
      requestAnimationFrame(sample)
      return samples
    }) : null
    await page.locator('.choice').nth(answers[i] - 1).tap()
    await expectCompleted(page, i + 1)
    if (liftSamples) {
      const samples = await liftSamples.jsonValue()
      await liftSamples.dispose()
      expect(Math.max(...samples)).toBeGreaterThan(5)
      expect(samples.filter((lift, frame) => lift > 1 && (samples[frame - 1] ?? 0) <= 1)).toHaveLength(1)
    }
    expect(await frame.evaluate((node) => node.clientHeight)).toBe(stageHeight)
    if (i === answers.length - 1) {
      expect(await page.locator('.quiz-body').evaluate((node) => node.clientHeight)).toBe(panelHeight)
    }
  }
  const camera = await page.locator('.journey-world').evaluate((node) => {
    const world = node.getBoundingClientRect()
    return Math.abs(world.right - node.parentElement!.getBoundingClientRect().right)
  })
  expect(camera).toBeLessThan(2)
  await page.getByRole('button', { name: 'Nhặt điện thoại', exact: true }).tap()
  await expectScene(page, 'twist')
  await expect(video).toHaveJSProperty('muted', false)
  await page.waitForFunction(() => document.querySelector('video')!.currentTime > 4.65)
  await screenshot(page, '03-twist-mobile')
  await page.getByRole('button', { name: 'Bỏ qua' }).tap()
  await expectScene(page, 'memories')
  await screenshot(page, '04-gap-go-mobile')

  const cdp = await context.newCDPSession(page)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 310, y: 500 }] })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 197, y: 502 }] })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 80, y: 498 }] })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await cdp.detach()
  await expect(page.getByRole('heading', { name: 'Gắn kết.' })).toBeVisible()
  await page.locator('.memory-photo').evaluateAll((photos) => Promise.all(
    photos.flatMap((photo) => photo.getAnimations().map((animation) => animation.finished)),
  ))
  await screenshot(page, '06-gan-ket-mobile')
  await page.getByRole('button', { name: 'Ký ức tiếp theo' }).tap()
  await expect(page.getByRole('heading', { name: 'Bùng cháy.' })).toBeVisible()
  await screenshot(page, '07-bung-chay-mobile')
  await page.getByRole('button', { name: 'Đến lời mời' }).tap()
  await expectScene(page, 'reveal')
  await screenshot(page, '05-reveal-mobile')
  await page.getByRole('button', { name: 'Chia sẻ' }).tap()
  await expect(page.locator('html')).toHaveAttribute('data-shared-url', page.url())
  await context.close()
})

test('Các kích thước yêu cầu giữ vùng chạm và đáp án trong màn hình', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await skipIntro(page)
  await page.getByRole('button', { name: '8 bit', exact: true }).click()
  await expectCompleted(page, 1)
  for (const [width, height] of [[360, 800], [375, 812], [390, 844], [430, 932], [768, 1024], [844, 390], [1024, 768], [1366, 768], [1440, 900], [1920, 1080], [2560, 1080]]) {
    await page.setViewportSize({ width, height })
    await page.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [width, height])
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    const choices = await page.locator('.choice').evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().toJSON()))
    expect(choices, `${width}×${height}`).toHaveLength(4)
    for (const choice of choices) {
      expect(choice.width, `${width}×${height} touch width`).toBeGreaterThanOrEqual(44)
      expect(choice.height, `${width}×${height} touch height`).toBeGreaterThanOrEqual(44)
      expect(choice.right, `${width}×${height} right edge`).toBeLessThanOrEqual(width)
      expect(choice.bottom, `${width}×${height} bottom edge`).toBeLessThanOrEqual(height)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await expectCompleted(page, 1)
  }
})

test('Autoplay bị chặn vẫn có thể phát và bỏ qua sát giây cuối', async ({ page }) => {
  await page.addInitScript(() => {
    const nativePlay = HTMLMediaElement.prototype.play
    let blocked = true
    HTMLMediaElement.prototype.play = function () {
      if (blocked) {
        blocked = false
        return Promise.reject(new DOMException('blocked autoplay', 'NotAllowedError'))
      }
      return nativePlay.call(this)
    }
  })
  await page.goto('./')
  await page.getByRole('button', { name: 'Chạm để bắt đầu' }).click()
  await page.waitForFunction(() => document.querySelector('video')!.currentTime > 0)
  await page.locator('video').evaluate((media) => { media.currentTime = media.duration - .12 })
  await page.getByRole('button', { name: 'Bỏ qua' }).evaluate((button) => (button as HTMLButtonElement).click())
  await expectScene(page, 'quiz')
  await expectCompleted(page, 0)
})

test('Video lỗi có ảnh dự phòng và tiếp tục được', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/*.mp4', (route) => route.abort())
  await page.goto('./')
  await expect(page.getByText('Đoạn phim chưa tải được.')).toBeVisible()
  await page.getByRole('button', { name: 'Thử lại' }).click()
  await expect(page.getByText('Đoạn phim chưa tải được.')).toBeVisible()
  await page.getByRole('button', { name: 'Tiếp tục' }).click()
  await expectScene(page, 'quiz')
  for (let i = 0; i < answers.length; i++) {
    await page.keyboard.press(String(answers[i]))
    await expectCompleted(page, i + 1)
  }
  await expectScene(page, 'twist')
  await expect(page.getByAltText('BYTE vui mừng ôm điện thoại')).toBeVisible()
  await page.getByRole('button', { name: 'Tiếp tục' }).click()
  await expect(page.getByText('404 — iPhone Not Found.')).toBeVisible()
  await page.getByRole('button', { name: 'Tiếp tục' }).click()
  await expectScene(page, 'memories')
})
