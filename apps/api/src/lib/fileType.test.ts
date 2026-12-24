import { describe, expect, test } from 'vitest'
import { detectFileType } from './fileType'

const bytes = (text: string) => new TextEncoder().encode(text)

describe('detectFileType', () => {
  test('WebP phải có cả "RIFF" ở đầu và "WEBP" ở byte 8', () => {
    expect(detectFileType(bytes('RIFF\0\0\0\0WEBPVP8 '))).toBe('image/webp')
    expect(detectFileType(bytes('<script>WEBP</script>'))).toBeUndefined()
    expect(detectFileType(bytes('RIFF\0\0\0\0WAVEfmt '))).toBeUndefined()
  })

  test('PDF và ZIP nhận theo byte đầu, file lạ hoặc rỗng thì không nhận', () => {
    expect(detectFileType(bytes('%PDF-1.7'))).toBe('application/pdf')
    expect(detectFileType(bytes('PK\x03\x04'))).toBe('application/zip')
    expect(detectFileType(bytes('MZ\x90'))).toBeUndefined()
    expect(detectFileType(new Uint8Array())).toBeUndefined()
  })
})
