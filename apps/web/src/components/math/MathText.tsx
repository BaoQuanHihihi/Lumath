import 'katex/dist/katex.min.css'
import { cn } from 'cn'
import katex from 'katex'
import { Fragment } from 'react'
import { type MathSegment, splitMath } from './splitMath'
import { splitTables } from './splitTables'

/** Chặn macro tự gọi lại và kích thước quá lớn trong công thức do AI hoặc người dùng viết. */
const MAX_EXPAND = 200
const MAX_SIZE_EM = 20

function Formula({ tex, display }: { tex: string; display: boolean }) {
  const html = katex.renderToString(tex, {
    displayMode: display,
    // Công thức sai cú pháp hiện nguyên văn màu đỏ thay vì làm hỏng cả trang.
    throwOnError: false,
    errorColor: 'var(--pen-red)',
    // Không cho \href, \includegraphics, \htmlClass…
    trust: false,
    strict: 'ignore',
    maxExpand: MAX_EXPAND,
    maxSize: MAX_SIZE_EM,
  })
  return (
    <span
      className={display ? 'block max-w-full overflow-x-auto overflow-y-hidden py-1' : undefined}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML do KaTeX sinh với trust: false, mọi chữ đầu vào đã được thoát
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

function renderSegment(segment: MathSegment, key: number) {
  if (segment.type === 'math') {
    return <Formula key={key} tex={segment.value} display={segment.display} />
  }
  if (segment.type === 'bold') return <strong key={key}>{segment.value}</strong>
  return <span key={key}>{segment.value}</span>
}

const renderInline = (source: string) => splitMath(source).map(renderSegment)

function cellRole(rowIndex: number, columnIndex: number) {
  if (rowIndex === 0) return 'columnheader'
  return columnIndex === 0 ? 'rowheader' : 'cell'
}

/**
 * Bảng số liệu kẻ bằng nét mực. Đề bài nằm trong `<p>`, nơi `<table>` không hợp lệ,
 * nên dựng bằng `<span>` có vai trò bảng.
 */
function DataTable({ rows }: { rows: string[][] }) {
  return (
    <span className="my-2 block max-w-full overflow-x-auto">
      {/* biome-ignore lint/a11y/useSemanticElements: <table> không được nằm trong <p> */}
      <span role="table" className="table border-collapse leading-normal">
        {rows.map((row, rowIndex) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: bảng tĩnh, hàng không đổi chỗ
          // biome-ignore lint/a11y/useSemanticElements: <tr> không được nằm trong <p>
          // biome-ignore lint/a11y/useFocusableInteractive: hàng chỉ để đọc, không bấm được
          <span key={rowIndex} role="row" className="table-row">
            {row.map((cell, columnIndex) => {
              const role = cellRole(rowIndex, columnIndex)
              return (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: bảng tĩnh, ô không đổi chỗ
                  key={columnIndex}
                  role={role}
                  className={cn(
                    'table-cell min-w-10 border border-rule-strong px-3 py-1 text-center align-middle print:border-black',
                    role !== 'cell' && 'font-semibold',
                    columnIndex === 0 && 'text-left',
                  )}
                >
                  {renderInline(cell)}
                </span>
              )
            })}
          </span>
        ))}
      </span>
    </span>
  )
}

/**
 * Hiển thị nội dung có công thức `$…$`, `$$…$$`, chữ đậm `**…**` và bảng Markdown;
 * giữ nguyên chỗ xuống dòng.
 */
export function MathText({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cn('whitespace-pre-line', className)}>
      {splitTables(children).map((block, index) =>
        block.type === 'table' ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: các khối theo đúng thứ tự trong đề
          <DataTable key={index} rows={block.rows} />
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: các khối theo đúng thứ tự trong đề
          <Fragment key={index}>{renderInline(block.value)}</Fragment>
        ),
      )}
    </span>
  )
}
