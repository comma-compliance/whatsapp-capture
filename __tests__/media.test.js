// __tests__/media.test.js
//
// sc-51417: media sent without a caption has an empty body. Only images used to
// be captured, so every other caption-less media message was dropped.

import { jest } from '@jest/globals'
import { ALLOWED_MEDIA, isCapturableMedia, captureMedia } from '../src/media.js'

const captionless = (type) => ({ type, hasMedia: true, body: '' })

describe('isCapturableMedia', () => {
  it.each(['image', 'video', 'audio', 'ptt', 'ptv', 'document', 'sticker'])(
    'captures a %s sent without a caption',
    (type) => {
      expect(isCapturableMedia(captionless(type))).toBe(true)
    }
  )

  it('lists every captured type', () => {
    expect(ALLOWED_MEDIA).toEqual(expect.arrayContaining(['image', 'video', 'audio', 'ptt', 'ptv', 'document', 'sticker']))
  })

  it('does not treat a text message as media', () => {
    expect(isCapturableMedia({ type: 'chat', hasMedia: false, body: 'hi' })).toBe(false)
  })

  it('does not capture an unknown media type', () => {
    expect(isCapturableMedia(captionless('unknown'))).toBe(false)
  })
})

describe('captureMedia', () => {
  it('returns the media as a data URL', async () => {
    const message = { type: 'ptv', downloadMedia: jest.fn().mockResolvedValue({ mimetype: 'video/mp4', data: 'AAAA' }) }
    await expect(captureMedia(message)).resolves.toBe('data:video/mp4;base64,AAAA')
  })

  it('returns null instead of throwing when the download fails', async () => {
    const message = { type: 'video', downloadMedia: jest.fn().mockRejectedValue(new Error('expired')) }
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {})
    await expect(captureMedia(message)).resolves.toBeNull()
    spy.mockRestore()
  })

  it('returns null when the download yields no data', async () => {
    const message = { type: 'audio', downloadMedia: jest.fn().mockResolvedValue(undefined) }
    await expect(captureMedia(message)).resolves.toBeNull()
  })
})
