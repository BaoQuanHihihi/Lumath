/** Nhận dạng file bằng các byte đầu, không tin phần mở rộng hay `Content-Type` client gửi. */
import type { ImageMediaType } from '@dvs/shared'

export type DetectedType = ImageMediaType | 'application/pdf' | 'application/zip'

/** Byte bất kỳ (phần ghi độ dài file). */
const ANY = null

const SIGNATURES: readonly (readonly [DetectedType, readonly (number | null)[]])[] = [
  ['image/png', [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
  ['image/jpeg', [0xff, 0xd8, 0xff]],
  // "RIFF", bốn byte độ dài, "WEBP": thiếu một trong hai thì là định dạng khác.
  ['image/webp', [0x52, 0x49, 0x46, 0x46, ANY, ANY, ANY, ANY, 0x57, 0x45, 0x42, 0x50]],
  ['application/pdf', [0x25, 0x50, 0x44, 0x46, 0x2d]],
  ['application/zip', [0x50, 0x4b, 0x03, 0x04]],
]

export function detectFileType(bytes: Uint8Array): DetectedType | undefined {
  return SIGNATURES.find(([, signature]) =>
    signature.every((byte, index) => byte === ANY || bytes[index] === byte),
  )?.[0]
}

export function isImageType(type: DetectedType | undefined): type is ImageMediaType {
  return type?.startsWith('image/') ?? false
}
