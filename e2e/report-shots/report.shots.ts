import { mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Page } from '@playwright/test'
import { expect, signInFreshDemo, test } from '../tests/support'

const OUT_DIR = process.env.REPORT_SHOTS_DIR ?? join(tmpdir(), 'dvs-report-shots')
const DESKTOP = { width: 1280, height: 800 }
const PHONE = { width: 390, height: 844 }
/** Phần màn hình điện thoại phía trên thanh "Lưu kết quả". */
const ABOVE_SAVE_BAR = { x: 0, y: 0, width: 390, height: 700 }

/** Vùng cắt theo px CSS, tính trên cả trang (hoặc trên màn hình khi `full: false`). */
interface Clip {
  x: number
  y: number
  width: number
  height: number
}

test.use({ contextOptions: { reducedMotion: 'reduce' } })

/** Chờ phông, khung xương và thông báo nổi rồi chụp cả trang, hoặc chỉ một vùng. */
async function shoot(page: Page, name: string, options: { clip?: Clip; full?: boolean } = {}) {
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('[data-slot="skeleton"]')).toHaveCount(0)
  await expect(page.locator('[data-sonner-toast]')).toHaveCount(0, { timeout: 15_000 })
  await page.mouse.move(0, 0)
  await page.screenshot({
    path: join(OUT_DIR, `demo-${name}.png`),
    animations: 'disabled',
    fullPage: options.full ?? options.clip !== undefined,
    clip: options.clip,
  })
}

test('ảnh cho báo cáo', async ({ page, context }) => {
  mkdirSync(OUT_DIR, { recursive: true })
  await signInFreshDemo(context.request)

  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Cần chú ý' })).toBeVisible()
  await shoot(page, 'tong-quan', { clip: { x: 0, y: 0, width: 1280, height: 688 } })

  await page.goto('/hoc-sinh/demo-minh-an/ban-do')
  await expect(page.getByRole('button', { name: /Đang hổng/ }).first()).toBeVisible()
  await shoot(page, 'ban-do-lo-hong', { clip: { x: 278, y: 296, width: 972, height: 784 } })

  await page.getByRole('link', { name: 'Soạn đề lấp lỗ hổng' }).click()
  await expect(page.getByRole('heading', { name: 'Vì sao đề này?' })).toBeVisible()
  await shoot(page, 'soan-de', { clip: { x: 278, y: 296, width: 972, height: 740 } })

  await page.goto('/de/demo-quoc-bao-2')
  await expect(page.locator('.katex').first()).toBeVisible()
  await shoot(page, 'de-a4', { clip: { x: 357, y: 322, width: 814, height: 478 } })
  await shoot(page, 'de-a4-canh-bao', { clip: { x: 357, y: 1572, width: 814, height: 224 } })

  await page.goto('/de/demo-minh-an-2/ket-qua')
  await expect(page.getByRole('region', { name: 'Điểm và nhận xét' })).toBeVisible()
  await shoot(page, 'ket-qua-phan-tich', { clip: { x: 278, y: 254, width: 972, height: 586 } })

  await page.goto('/hoc-sinh/demo-gia-han/bao-cao')
  await expect(page.getByRole('textbox', { name: 'Nội dung tin nhắn' })).toHaveValue(/Gia Hân/)
  await shoot(page, 'bao-cao-phu-huynh', { clip: { x: 278, y: 441, width: 569, height: 546 } })

  await page.goto('/ngan-hang')
  const bank = page.getByRole('region', { name: 'Danh sách câu hỏi' })
  for (let index = 0; index < 3; index++) {
    await bank.getByRole('button', { name: 'Thêm', exact: true }).first().click()
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await shoot(page, 'ngan-hang')

  await page.setViewportSize(PHONE)
  await page.goto('/de/demo-quoc-bao-2/cham')
  await expect(page.getByRole('heading', { name: 'Chấm bài của Quốc Bảo' })).toBeVisible()
  const question = (number: number) =>
    page.getByRole('listitem', { name: `Câu ${number}`, exact: true })
  /** Đưa thẻ của câu lên đầu màn hình. */
  const scrollToCard = async (number: number): Promise<void> => {
    await question(number).evaluate((card) => {
      window.scrollTo(0, card.getBoundingClientRect().top + window.scrollY - 12)
    })
  }
  await question(1).getByRole('button', { name: 'B', exact: true }).click()
  await question(2).getByRole('button', { name: 'B', exact: true }).click()
  await scrollToCard(2)
  await shoot(page, 'cham-bai-dien-thoai', { clip: ABOVE_SAVE_BAR, full: false })

  // Chế độ mẫu không đọc ảnh thật: gửi ảnh bất kỳ để thấy bước gia sư duyệt đề xuất.
  const photo = { name: 'bai-lam.png', mimeType: 'image/png', buffer: await page.screenshot() }
  await page.reload()
  await page.getByRole('button', { name: 'Chấm từ ảnh' }).click()
  await page.getByLabel('Ảnh bài làm').setInputFiles(photo)
  await page.getByRole('button', { name: 'Đọc bài làm' }).click()
  await expect(page.getByText(/AI đề xuất/).first()).toBeVisible({ timeout: 15_000 })
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await scrollToCard(8)
  await shoot(page, 'cham-tu-anh', { clip: ABOVE_SAVE_BAR, full: false })

  await page.goto('/bao-cao/demo-gia-han')
  await expect(page.getByRole('heading', { name: 'Phiếu liên lạc' })).toBeVisible()
  await shoot(page, 'phieu-phu-huynh', { clip: { x: 0, y: 0, width: 390, height: 780 } })
  await page.setViewportSize(DESKTOP)
})
