/** Hàng đầu của `rows` là hàng tiêu đề; mọi hàng có số ô bằng nhau. */
export type ContentBlock = { type: 'text'; value: string } | { type: 'table'; rows: string[][] }

const SEPARATOR = /^\|(?:\s*:?-+:?\s*\|)+$/

function isRow(line: string | undefined): boolean {
  const trimmed = line?.trim() ?? ''
  return trimmed.length > 2 && trimmed.startsWith('|') && trimmed.endsWith('|')
}

/** Cùng cách nhận công thức với `splitMath`: `$` lẻ không có cặp chỉ là chữ. */
const MATH = /\$\$(?:\\[\s\S]|[^\\$])+\$\$|\$(?:\\[\s\S]|[^\\$])+\$/g

// Ký tự riêng che tạm `\$` và `|` trong công thức trong lúc chia ô.
const DOLLAR_MASK = '\uE000'
const BAR_MASK = '\uE001'

/** Cắt một hàng thành các ô; `|` nằm trong công thức hoặc viết `\|` không phải vạch chia ô. */
function splitCells(line: string): string[] {
  return line
    .trim()
    .slice(1, -1)
    .replaceAll('\\$', DOLLAR_MASK)
    .replace(MATH, (formula) => formula.replaceAll('|', BAR_MASK))
    .split(/(?<!\\)\|/)
    .map((cell) =>
      cell.replaceAll('\\|', '|').replaceAll(BAR_MASK, '|').replaceAll(DOLLAR_MASK, '\\$').trim(),
    )
}

/** Các hàng số liệu từ dòng `start`; dừng ở dòng không phải hàng hoặc có nhiều ô hơn tiêu đề. */
function bodyRows(lines: string[], start: number, width: number): string[][] {
  const end = lines.findIndex(
    (line, index) => index >= start && (!isRow(line) || splitCells(line).length > width),
  )
  return lines.slice(start, end === -1 ? lines.length : end).map((line) => {
    const cells = splitCells(line)
    return [...cells, ...Array<string>(width - cells.length).fill('')]
  })
}

/**
 * Tách bảng Markdown (hàng tiêu đề, dòng `|---|`, các hàng số liệu) khỏi phần chữ của câu hỏi.
 * Dòng trống sát bảng bị bỏ vì bảng đã có khoảng cách riêng.
 */
export function splitTables(source: string): ContentBlock[] {
  const lines = source.split(/\r?\n/)
  const blocks: ContentBlock[] = []
  let textStart = 0
  const pushText = (end: number) => {
    const text = lines.slice(textStart, end).join('\n')
    const afterTable = blocks.length > 0 ? text.replace(/^\s*\n/, '') : text
    const value = end < lines.length ? afterTable.trimEnd() : afterTable
    if (value.trim() !== '') blocks.push({ type: 'text', value })
  }
  let index = 0
  while (index < lines.length) {
    const isTableStart = isRow(lines[index]) && SEPARATOR.test(lines[index + 1]?.trim() ?? '')
    if (!isTableStart) {
      index += 1
      continue
    }
    pushText(index)
    const header = splitCells(lines[index] ?? '')
    const body = bodyRows(lines, index + 2, header.length)
    const end = index + 2 + body.length
    blocks.push({ type: 'table', rows: [header, ...body] })
    textStart = end
    index = end
  }
  if (textStart < lines.length) pushText(lines.length)
  return blocks
}
