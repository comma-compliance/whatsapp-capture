// __tests__/message-create.test.js
//
// sc-51417: the message_create handler must forward media sent without a caption
// to the webhook, including when the media download fails.

import { jest } from '@jest/globals'

const sendWebhook = jest.fn()

class FakeClient {
  constructor () {
    this.handlers = {}
    this.getContactById = jest.fn().mockResolvedValue({ name: 'Alice', number: '5551234567' })
    this.getChatById = jest.fn().mockResolvedValue({ participants: [] })
  }

  on (event, handler) {
    this.handlers[event] = handler
  }
}

jest.unstable_mockModule('whatsapp-web.js', () => ({ Client: FakeClient }))
jest.unstable_mockModule('qrcode-terminal', () => ({ default: {} }))
jest.unstable_mockModule('../src/authStrategy.js', () => ({ getAuthStrategy: () => ({}) }))
jest.unstable_mockModule('../src/anycable.js', () => ({ channel: { speak: jest.fn() } }))
jest.unstable_mockModule('../src/index.js', () => ({ runWhatsappClient: jest.fn(), state: {} }))
jest.unstable_mockModule('../src/helpers.js', () => ({
  sendWebhook,
  sendContactsWebhook: jest.fn(),
  encryptMessage: jest.fn((payload) => payload),
  uuidv4: () => 'test-job-id'
}))

const { initializeWhatsAppClient } = await import('../src/whatsappClient.js')

function captionless (type, download) {
  return {
    id: { remote: '5551234567@c.us' },
    from: '5551234567@c.us',
    to: '5559876543@c.us',
    type,
    hasMedia: true,
    body: '',
    isStatus: false,
    downloadMedia: download
  }
}

describe('message_create', () => {
  let onMessage

  beforeEach(() => {
    sendWebhook.mockClear()
    onMessage = initializeWhatsAppClient().handlers.message_create
  })

  it.each(['video', 'audio', 'ptt', 'ptv', 'document', 'sticker'])(
    'forwards a %s sent without a caption, with its media',
    async (type) => {
      await onMessage(captionless(type, jest.fn().mockResolvedValue({ mimetype: 'video/mp4', data: 'AAAA' })))

      expect(sendWebhook).toHaveBeenCalledTimes(1)
      const message = sendWebhook.mock.calls[0][0].data.message
      expect(message.type).toBe(type)
      expect(message.mediaData).toBe('data:video/mp4;base64,AAAA')
    }
  )

  it('still forwards the message when the media download fails', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {})
    await onMessage(captionless('video', jest.fn().mockRejectedValue(new Error('expired'))))
    spy.mockRestore()

    expect(sendWebhook).toHaveBeenCalledTimes(1)
    expect(sendWebhook.mock.calls[0][0].data.message.mediaData).toBeNull()
  })

  it('drops a message with no media and no text', async () => {
    await onMessage({ ...captionless('chat'), hasMedia: false })

    expect(sendWebhook).not.toHaveBeenCalled()
  })
})
