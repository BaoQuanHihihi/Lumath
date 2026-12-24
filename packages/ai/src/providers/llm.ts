/**
 * Giao diện tối thiểu của một nhà cung cấp mô hình ngôn ngữ (Claude, Gemini): một lượt gọi
 * structured output, stream văn bản để báo tiến độ, trả về văn bản JSON và số token.
 * Phần nghiệp vụ (câu lệnh, kiểm tra, thử lại) nằm ở `remote.ts` và `retry.ts`, dùng chung cho cả hai.
 */
import type { ImageMediaType, JsonSchema } from '@dvs/shared'

export type LlmFile =
  | { kind: 'image'; mediaType: ImageMediaType; dataBase64: string }
  | { kind: 'pdf'; dataBase64: string }

/** Mức suy nghĩ của mô hình; cao hơn thì kỹ hơn nhưng chậm và tốn token hơn. */
export type ThinkingEffort = 'low' | 'medium' | 'high'

/** Token dự trữ cho suy nghĩ, ngoài phần trả lời. Chỉ là trần: không dùng thì không mất tiền. */
const THINKING_RESERVE: Readonly<Record<ThinkingEffort, number>> = {
  low: 4_000,
  medium: 12_000,
  high: 32_000,
}

export interface LlmRequest {
  model: string
  system: string
  user: string
  /** Ảnh, PDF gửi kèm (văn bản trích từ Word đã nằm trong `user`). */
  files: readonly LlmFile[]
  /** JSON Schema của kết quả (structured output). */
  schema: JsonSchema
  /** Token cho riêng phần trả lời; phần suy nghĩ được cộng thêm ở `outputCeiling`. */
  maxOutputTokens: number
  effort: ThinkingEffort
  signal?: AbortSignal | undefined
  /** Nhận từng mảnh văn bản của kết quả khi đang stream. */
  onText?: ((delta: string) => void) | undefined
}

/**
 * Trần token gửi cho nhà cung cấp. Claude và Gemini đời mới luôn suy nghĩ và tính token suy nghĩ vào
 * trần đầu ra, nên thiếu phần dự trữ thì JSON bị cắt giữa chừng.
 */
export function outputCeiling({ maxOutputTokens, effort }: LlmRequest): number {
  return maxOutputTokens + THINKING_RESERVE[effort]
}

export interface LlmResponse {
  /** Văn bản JSON của kết quả (chưa kiểm tra). */
  text: string
  inputTokens: number
  outputTokens: number
}

export interface LlmClient {
  readonly mode: 'claude' | 'gemini'
  /** Lỗi luôn được đổi thành `AiError`. */
  complete(request: LlmRequest): Promise<LlmResponse>
}
