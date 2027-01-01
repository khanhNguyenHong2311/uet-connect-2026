import { expect, test, type Page } from '@playwright/test'
import { join } from 'node:path'
import { questionBank } from '../src/data/questions'

const stageCount = 5

async function currentQuestion(page: Page) {
  const prompt = await page.locator('#quiz-question').textContent()
  const question = questionBank.find((item) => item.prompt === prompt)
  if (!question) throw new Error(`Câu hỏi ngoài ngân hàng: ${prompt}`)
  return question
}

async function correctChoice(page: Page) {
  return page.locator('.choice').nth((await currentQuestion(page)).correctIndex)
}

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
  test.setTimeout(55_000)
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
  expect([...media].map((url) => url.match(/BYTE-[^-]+-\w+/)?.[0])).toEqual(['BYTE-GiftIntro-wide'])

  const character = page.getByTestId('byte-anchor')
  const startingPosition = await character.evaluate((node) => (node as HTMLElement).style.left)
  const firstQuestion = await currentQuestion(page)
  const seen = new Set([firstQuestion.id])
  await expect(character.locator('.byte-stride')).toHaveCSS('background-position', '0% 0%')
  await expect(page.locator('.choice svg')).toHaveCount(0)
  await expect(page.locator('.choices')).not.toContainText('✅')
  await page.locator('.choice').nth((firstQuestion.correctIndex + 1) % 4).click()
  await page.locator('.choice').nth((firstQuestion.correctIndex + 2) % 4).click()
  await expect(page.locator('.burst-wrong')).toHaveCount(1)
  await expect(page.getByRole('status')).toContainText('Thử lại nhé!')
  await expectCompleted(page, 0)

  // Issue multiple events before React can disable the buttons.
  const firstCorrect = await correctChoice(page)
  await firstCorrect.evaluate((node) => {
    for (let i = 0; i < 3; i++) (node as HTMLButtonElement).click()
  })
  await expect(firstCorrect).toBeDisabled()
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

  for (let i = 1; i < stageCount; i++) {
    const question = await currentQuestion(page)
    expect(seen.has(question.id)).toBe(false)
    seen.add(question.id)
    await page.keyboard.press(String(question.correctIndex + 1))
    await expectCompleted(page, i + 1)
  }

  const pickup = page.getByRole('button', { name: 'Mở hộp quà', exact: true })
  await pickup.hover()
  // The former arrival timer fired after 1850 ms, even without a click.
  await page.waitForTimeout(2100)
  await expectScene(page, 'quiz')
  await expect(page.locator('video')).toHaveCount(0)
  await pickup.click()
  await expectScene(page, 'twist')
  await expect(page.locator('video')).toHaveCount(1)
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await page.waitForFunction(() => document.querySelector('video')!.currentTime > 3.5)
  await screenshot(page, '03-twist-desktop')
  await expectScene(page, 'memories')
  expect([...media].map((url) => url.match(/BYTE-[^-]+-\w+/)?.[0])).toEqual(['BYTE-GiftIntro-wide', 'BYTE-Gift-wide'])

  await expect(page.getByRole('heading', { name: 'Gặp gỡ.' })).toBeVisible()
  await expect(page.locator('.memory-photo')).toHaveCount(3)
  await expect(page.locator('.memory-copy .eyebrow')).toHaveText('Ký ức 1 / 8')
  await screenshot(page, '04-gap-go-desktop')
  const photo = page.getByRole('button', { name: /^Xem ảnh:/ }).first()
  await photo.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  const shown = page.getByRole('dialog').getByRole('img')
  const firstCaption = await shown.getAttribute('alt')
  await page.getByRole('button', { name: 'Ảnh tiếp theo' }).click()
  await expect(shown).not.toHaveAttribute('alt', firstCaption!)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(photo).toBeFocused()
  for (const [title, count] of [['Sắc màu gian trại', 3], ['Thử sức', 3], ['Tranh tài gian trại', 3], ['Gắn kết', 3], ['Vinh danh', 3], ['Bùng cháy', 3], ['Chung một khung hình', 3]] as const) {
    await expect(page.getByRole('button', { name: 'Xem lời mời', exact: true })).toHaveCount(0)
    await page.getByRole('button', { name: 'Ký ức tiếp theo' }).click()
    await expect(page.getByRole('heading', { name: `${title}.` })).toBeVisible()
    await expect.poll(() => page.locator('.memory-photo img').evaluateAll(
      (images: HTMLImageElement[]) => images.filter((image) => image.complete && image.naturalWidth > 0).length,
    )).toBe(count)
  }
  await page.getByRole('button', { name: 'Xem lời mời' }).click()
  await expectScene(page, 'reveal')
  await expect(page.getByText('Thông tin đăng ký sẽ được cập nhật.')).toHaveCount(0)
  await expect(page.locator('.event-details')).toContainText('17.01.2027')
  await expect(page.locator('.event-details')).toContainText('144 Xuân Thủy')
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
  await (await correctChoice(page)).tap()
  await page.setViewportSize({ width: 844, height: 390 })
  await expectCompleted(page, 1)
  await page.setViewportSize({ width: 390, height: 844 })
  for (let i = 1; i < stageCount; i++) {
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
    await (await correctChoice(page)).tap()
    await expectCompleted(page, i + 1)
    if (liftSamples) {
      const samples = await liftSamples.jsonValue()
      await liftSamples.dispose()
      expect(Math.max(...samples)).toBeGreaterThan(5)
      expect(samples.filter((lift, frame) => lift > 1 && (samples[frame - 1] ?? 0) <= 1)).toHaveLength(1)
    }
    expect(await frame.evaluate((node) => node.clientHeight)).toBe(stageHeight)
    if (i === stageCount - 1) {
      expect(await page.locator('.quiz-body').evaluate((node) => node.clientHeight)).toBe(panelHeight)
    }
  }
  const camera = await page.locator('.journey-world').evaluate((node) => {
    const world = node.getBoundingClientRect()
    return Math.abs(world.right - node.parentElement!.getBoundingClientRect().right)
  })
  expect(camera).toBeLessThan(2)
  await page.getByRole('button', { name: 'Mở hộp quà', exact: true }).tap()
  await expectScene(page, 'twist')
  await expect(video).toHaveJSProperty('muted', false)
  await expect(video).toHaveJSProperty('videoWidth', 1080)
  await expect(video).toHaveJSProperty('videoHeight', 1920)
  await page.waitForFunction(() => document.querySelector('video')!.currentTime > 4.65)
  await screenshot(page, '03-twist-mobile')
  await page.getByRole('button', { name: 'Bỏ qua' }).tap()
  await expectScene(page, 'memories')
  await expect(page.locator('.photo-fan .memory-photo')).toHaveCount(3)
  await screenshot(page, '04-gap-go-mobile')

  const cdp = await context.newCDPSession(page)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 310, y: 500 }] })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 197, y: 502 }] })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 80, y: 498 }] })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await cdp.detach()
  await expect(page.getByRole('heading', { name: 'Sắc màu gian trại.' })).toBeVisible()
  await page.locator('.memory-photo').evaluateAll((photos) => Promise.all(
    photos.flatMap((photo) => photo.getAnimations().map((animation) => animation.finished)),
  ))
  await screenshot(page, '06-qua-gian-trai-mobile')
  await page.getByRole('button', { name: 'Bùng cháy', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Bùng cháy.' })).toBeVisible()
  await screenshot(page, '07-bung-chay-mobile')
  await page.getByRole('button', { name: 'Ký ức tiếp theo' }).click()
  await expect(page.getByRole('heading', { name: 'Chung một khung hình.' })).toBeVisible()
  await page.getByRole('button', { name: 'Xem lời mời' }).click()
  await expectScene(page, 'reveal')
  await screenshot(page, '05-reveal-mobile')
  await page.getByRole('button', { name: 'Chia sẻ' }).tap()
  await expect(page.locator('html')).toHaveAttribute('data-shared-url', page.url())
  await context.close()
})

test('Mọi câu hỏi đều hiển thị đủ đáp án trên điện thoại nhỏ', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 360, height: 800 })
  await page.addInitScript(() => {
    Math.random = () => Number(location.hash.slice(1))
  })
  for (const [i, question] of questionBank.entries()) {
    await page.goto('about:blank')
    await page.goto('./#' + (i + 0.5) / questionBank.length)
    await page.getByRole('button', { name: 'Bỏ qua' }).click()
    await expectScene(page, 'quiz')
    await expect(page.locator('#quiz-question')).toHaveText(question.prompt)
    await page.evaluate(() => document.fonts.ready)
    for (const choice of await page.locator('.choice').all()) {
      await expect(choice).toBeInViewport({ ratio: 1 })
    }
  }
})

test('Các kích thước yêu cầu giữ vùng chạm và đáp án trong màn hình', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await skipIntro(page)
  await (await correctChoice(page)).click()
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
  for (let i = 0; i < stageCount; i++) {
    const question = await currentQuestion(page)
    await page.keyboard.press(String(question.correctIndex + 1))
    await expectCompleted(page, i + 1)
  }
  await page.getByRole('button', { name: 'Mở hộp quà', exact: true }).click()
  await expectScene(page, 'twist')
  await expect(page.getByAltText('BYTE nhìn hai bàn tay trống rỗng')).toBeVisible()
  await expect(page.getByText('Trong hộp quà có gì?')).toBeVisible()
  await page.getByRole('button', { name: 'Tiếp tục' }).click()
  await expectScene(page, 'memories')
})

test('Cú twist chọn đúng ba phiên bản video BYTE-Gift và giữ thời điểm phát', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1919, height: 946 })
  await skipIntro(page)
  for (let i = 0; i < stageCount; i++) {
    await (await correctChoice(page)).click()
    await expectCompleted(page, i + 1)
  }
  await page.getByRole('button', { name: 'Mở hộp quà', exact: true }).click()
  await expectScene(page, 'twist')
  const video = page.locator('video')
  await expect(video).toHaveJSProperty('poster', '')
  await expect(video).toHaveJSProperty('videoWidth', 1910)
  await expect(video).toHaveJSProperty('videoHeight', 1006)
  await expect(video).toHaveCSS('object-fit', 'cover')
  await expect(video).toHaveJSProperty('paused', true)
  await video.evaluate((media) => { media.currentTime = 2 })
  await page.setViewportSize({ width: 1920, height: 1080 })
  await expect(video).toHaveJSProperty('videoWidth', 1920)
  await expect(video).toHaveJSProperty('videoHeight', 1080)
  await expect.poll(() => video.evaluate((media) => media.currentTime)).toBeCloseTo(2, 1)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(video).toHaveJSProperty('videoWidth', 1080)
  await expect(video).toHaveJSProperty('videoHeight', 1920)
  await expect(video).toHaveCSS('object-fit', 'cover')
  await expect.poll(() => video.evaluate((media) => media.currentTime)).toBeCloseTo(2, 1)
  await expect(video).toHaveJSProperty('paused', true)
  await page.getByRole('button', { name: 'Bỏ qua' }).click()
  await expectScene(page, 'memories')
})
