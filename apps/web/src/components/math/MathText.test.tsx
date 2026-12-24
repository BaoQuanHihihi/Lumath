// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'
import { MathText } from './MathText'
import { splitMath } from './splitMath'
import { splitTables } from './splitTables'

afterEach(cleanup)

describe('splitMath', () => {
  test('tách chữ, công thức trong dòng, công thức riêng dòng và chữ đậm', () => {
    expect(splitMath('Tính $2^3$ rồi $$x=1$$ là **đúng**.')).toEqual([
      { type: 'text', value: 'Tính ' },
      { type: 'math', value: '2^3', display: false },
      { type: 'text', value: ' rồi ' },
      { type: 'math', value: 'x=1', display: true },
      { type: 'text', value: ' là ' },
      { type: 'bold', value: 'đúng' },
      { type: 'text', value: '.' },
    ])
  })

  test('\\$ là dấu đô la thường; $ lẻ giữ nguyên', () => {
    expect(splitMath('Giá 5\\$ và $x$')).toEqual([
      { type: 'text', value: 'Giá 5$ và ' },
      { type: 'math', value: 'x', display: false },
    ])
    expect(splitMath('đang gõ $x^2')).toEqual([{ type: 'text', value: 'đang gõ $x^2' }])
  })

  test('giữ lệnh LaTeX có dấu gạch chéo', () => {
    expect(splitMath('$\\frac{1}{2}\\,\\text{m}$')).toEqual([
      { type: 'math', value: '\\frac{1}{2}\\,\\text{m}', display: false },
    ])
  })
})

describe('splitTables', () => {
  test('tách bảng Markdown khỏi chữ trước và sau, bỏ dòng trống sát bảng', () => {
    const source =
      'Điểm của tổ:\n\n| Điểm | 6 | 7 |\n|---|:-:|--:|\n| Số bạn | 2 | 3 |\n\nMốt là:\n'
    expect(splitTables(source)).toEqual([
      { type: 'text', value: 'Điểm của tổ:' },
      {
        type: 'table',
        rows: [
          ['Điểm', '6', '7'],
          ['Số bạn', '2', '3'],
        ],
      },
      { type: 'text', value: 'Mốt là:\n' },
    ])
  })

  test('dấu | trong công thức không chia ô', () => {
    const source = '| $x$ | $|x|$ |\n|---|---|\n| $-2$ | a \\| b |'
    expect(splitTables(source)).toEqual([
      {
        type: 'table',
        rows: [
          ['$x$', '$|x|$'],
          ['$-2$', 'a | b'],
        ],
      },
    ])
  })

  test('công thức riêng dòng trong ô và dấu $ lẻ không làm hỏng cách chia ô', () => {
    expect(splitTables('| $$|x|$$ | 2 |\n|---|---|')).toEqual([
      { type: 'table', rows: [['$$|x|$$', '2']] },
    ])
    expect(splitTables('| Giá (US$) | Số lượng |\n|---|---|\n| 5\\$ | 3 |')).toEqual([
      {
        type: 'table',
        rows: [
          ['Giá (US$)', 'Số lượng'],
          ['5\\$', '3'],
        ],
      },
    ])
  })

  test('hàng thiếu ô được bù ô trống', () => {
    expect(splitTables('| a | b |\n|---|---|\n| 1 |')).toEqual([
      {
        type: 'table',
        rows: [
          ['a', 'b'],
          ['1', ''],
        ],
      },
    ])
  })

  test('dòng nhiều ô hơn tiêu đề không thuộc bảng: giữ nguyên chữ, không mất dấu |', () => {
    expect(splitTables('| a | b |\n|---|---|\n| 1 | 2 |\n|x - 1| = |2x|')).toEqual([
      {
        type: 'table',
        rows: [
          ['a', 'b'],
          ['1', '2'],
        ],
      },
      { type: 'text', value: '|x - 1| = |2x|' },
    ])
  })

  test('không có dòng gạch ngăn thì giữ nguyên như chữ', () => {
    const plain = 'Tính $|x|$ khi\n|x| = 3|\nrồi kết luận.'
    expect(splitTables(plain)).toEqual([{ type: 'text', value: plain }])
    expect(splitTables('| a | b |')).toEqual([{ type: 'text', value: '| a | b |' }])
  })
})

describe('MathText', () => {
  test('dựng bảng số liệu có công thức trong ô, không còn dấu gạch của Markdown', () => {
    const { container } = render(
      <p>
        <MathText>{'Điền ô thiếu:\n\n| $x$ | 3 |\n|---|---|\n| $y$ | ? |'}</MathText>
      </p>,
    )
    const rows = within(screen.getByRole('table')).getAllByRole('row')
    expect(rows).toHaveLength(2)
    expect(within(rows[0] as HTMLElement).getAllByRole('columnheader')).toHaveLength(2)
    expect(
      within(rows[1] as HTMLElement)
        .getByRole('rowheader')
        .querySelector('.katex'),
    ).not.toBe(null)
    expect(within(rows[1] as HTMLElement).getByRole('cell').textContent).toBe('?')
    expect(container.textContent).not.toMatch(/---|\|/)
    // Đề bài nằm trong <p>: bảng phải dựng bằng thẻ được phép đứng trong đoạn văn.
    expect(container.querySelector('p table, p div')).toBeNull()
  })

  test('dựng KaTeX kèm MathML cho trình đọc màn hình', () => {
    const { container } = render(<MathText>{'Tính $\\frac{1}{2}$'}</MathText>)
    expect(container.querySelector('.katex math mfrac')).not.toBeNull()
  })

  test('công thức sai cú pháp không làm hỏng trang', () => {
    const { container } = render(<MathText>{'Sai $\\frac{1$ hết'}</MathText>)
    expect(container.textContent).toContain('hết')
  })

  test('không chèn được HTML, liên kết hay script', () => {
    const { container } = render(
      <MathText>
        {'<img src=x onerror=alert(1)> $\\href{javascript:alert(1)}{a}$ $\\text{<script>}$'}
      </MathText>,
    )
    expect(container.querySelector('img, a, script')).toBeNull()
  })
})
