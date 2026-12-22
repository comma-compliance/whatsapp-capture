// media.js

// Media types captured even when the message has no caption (empty body).
// 'ptt' is a voice note and 'ptv' a round video note.
export const ALLOWED_MEDIA = ['image', 'video', 'audio', 'ptt', 'ptv', 'document', 'sticker', 'interactive']

export function isCapturableMedia (message) {
  return Boolean(message?.hasMedia) && ALLOWED_MEDIA.includes(message?.type)
}

// Returns the media as a data URL, or null when it cannot be downloaded.
// A failed download must not drop the message: the caller still forwards it.
export async function captureMedia (message) {
  try {
    const media = await message.downloadMedia()
    if (!media?.data) return null
    return `data:${media.mimetype};base64,${media.data}`
  } catch (error) {
    console.error('Media download failed, forwarding without media:', message?.type)
    return null
  }
}
