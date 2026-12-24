/** Câu có bảng số liệu (Markdown): dựng thành bảng ở mọi nơi hiện đề, không đẩy rộng trang trên điện thoại. */
import { expect, horizontalOverflow, ORIGIN, ok, signInFreshDemo, test } from './support'

interface BankItem {
  id: string
  text: string
}

const EXAM_SIZE = 10
const isTable = (item: BankItem) => item.text.includes('|---')

test.use({ viewport: { width: 360, height: 780 }, hasTouch: true })

test('đề có bảng số liệu: xem, in, chấm, xem kết quả', async ({ page, context }) => {
  const { request } = context
  await signInFreshDemo(request)
  const search = async (query: string) =>
    (await ok<{ items: BankItem[] }>(await request.get(`/api/bank?grade=6&limit=50${query}`))).items
  const [data, chance, others] = await Promise.all(
    ['&topicId=g6.du-lieu', '&topicId=g6.xac-suat-thuc-nghiem', '&topicId=g6.luy-thua'].map(search),
  )
  const tables = [...(data ?? []), ...(chance ?? [])].filter(isTable)
  expect(tables.length).toBeGreaterThanOrEqual(4)
  const plain = (others ?? []).filter((item) => !isTable(item))
  const picked = [...tables, ...plain].slice(0, EXAM_SIZE)
  const { examId } = await ok<{ examId: string }>(
    await request.post('/api/exams/compose', {
      headers: ORIGIN,
      data: {
        studentId: 'demo-minh-an',
        title: 'Đề có bảng số liệu',
        questionIds: picked.map((item) => item.id),
      },
    }),
  )

  const expectTables = async (name: string) => {
    await expect(page.getByRole('table'), name).toHaveCount(tables.length)
    await expect(page.getByText('|---'), name).toHaveCount(0)
    expect(await horizontalOverflow(page), `${name} không cuộn ngang`).toBe(0)
  }

  await test.step('trang đề và bản in', async () => {
    await page.goto(`/de/${examId}`)
    await expect(page.getByRole('table').first()).toContainText('Số bạn')
    await expectTables('trang đề')
    const pdf = await page.pdf({ preferCSSPageSize: true })
    const pageCount = pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g)?.length ?? 0
    expect(pageCount, 'đề 10 câu in gọn trong 2 trang A4').toBeGreaterThan(0)
    expect(pageCount, 'đề 10 câu in gọn trong 2 trang A4').toBeLessThanOrEqual(2)
  })

  await test.step('chấm bài và kết quả', async () => {
    await page.goto(`/de/${examId}/cham`)
    await expect(page.getByRole('heading', { name: 'Chấm bài của Minh An' })).toBeVisible()
    await expectTables('màn hình chấm')
    const { exam } = await ok<{ exam: { questions: { id: string }[] } }>(
      await request.get(`/api/exams/${examId}`),
    )
    await ok(
      await request.put(`/api/exams/${examId}/grading`, {
        headers: ORIGIN,
        data: {
          fit: 'ok',
          durationSec: 60,
          results: exam.questions.map(({ id }) => ({ questionId: id, status: 'wrong' })),
        },
      }),
    )
    await page.goto(`/de/${examId}/ket-qua`)
    await expect(page.getByRole('region', { name: 'Điểm và nhận xét' })).toBeVisible()
    await expectTables('trang kết quả')
  })
})
