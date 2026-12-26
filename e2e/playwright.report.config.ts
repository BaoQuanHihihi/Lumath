/** Chụp ảnh nền sáng, độ nét gấp đôi cho báo cáo học phần. Thư mục ra: biến REPORT_SHOTS_DIR. Không phải test. */
import { defineConfig } from '@playwright/test'
import base from './playwright.config'

export default defineConfig({
  ...base,
  testDir: './report-shots',
  testMatch: '*.shots.ts',
  reporter: 'list',
  use: { ...base.use, colorScheme: 'light', deviceScaleFactor: 2 },
})
