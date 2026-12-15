import { v4 as uuidv4 } from 'uuid'
import fetch from 'node-fetch'
import { JOB_ID, APP_PUBLIC_KEY, WHATSAPP_PRIVATE_KEY, WHATSAPP_PUBLIC_KEY, WEBHOOK_URL } from './config.js'
import nacl from 'tweetnacl';
nacl.util = require('tweetnacl-util');

export { uuidv4 }

export const sendWebhook = async (data) => {
  data = { ...data, job_id: JOB_ID };
  data = encryptMessage(data)

  fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data })
  })
    .then((res) => res.text())
    .then((text) => console.log('Message sent to webhook', text))
    .catch((err) => console.error('Error sending message to webhook:', err))
}

export const sendContactsWebhook = async (data) => {
  const payload = {
    bulk_contacts: true,
    data: data
  };

  data = encryptMessage(payload)

  fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data })
  })
    .then((res) => res.text())
    .then((text) => console.log('Contacts sent to webhook:', text))
    .catch((err) => console.error('Error sending contact to webhook:', err))
}

export const encryptMessage = (message) =>  {
  message = JSON.stringify(message)
  const nonce = nacl.randomBytes(nacl.box.nonceLength);
  const messageUint8 = nacl.util.decodeUTF8(message);
  const appPublicKey = nacl.util.decodeBase64(APP_PUBLIC_KEY);
  const whatsappPrivateKey = nacl.util.decodeBase64(WHATSAPP_PRIVATE_KEY);
  const encrypted = nacl.box(messageUint8, nonce, appPublicKey, whatsappPrivateKey);
  return {
    nonce: nacl.util.encodeBase64(nonce),
    ciphertext: nacl.util.encodeBase64(encrypted),
    whatsappPublicKey: WHATSAPP_PUBLIC_KEY
  };
}

// Only the configured app key may send commands; the key named in the message is ignored.
// Returns null when the message was not encrypted by the app.
export const decryptMessage = (message) =>  {
  try {
    const ciphertext = nacl.util.decodeBase64(message["ciphertext"]);
    const nonce = nacl.util.decodeBase64(message["nonce"]);
    const appPublicKey = nacl.util.decodeBase64(APP_PUBLIC_KEY);
    const receiverPrivateKey = nacl.util.decodeBase64(WHATSAPP_PRIVATE_KEY);

    const decrypted = nacl.box.open(ciphertext, nonce, appPublicKey, receiverPrivateKey);
    if (!decrypted) return null;

    return JSON.parse(nacl.util.encodeUTF8(decrypted))
  } catch {
    return null
  }
}

// The app still sends these without encryption; every other command must be encrypted.
export const PLAINTEXT_COMMANDS = new Set(['disconnect', 'verification_message_received', 'wrong_account_scanned'])

// Returns the command to run, or null when it did not come from the app.
export const readCommand = (msg) => {
  if (msg && msg.nonce) return decryptMessage(msg)
  let data = msg
  if (typeof msg === 'string') {
    try { data = JSON.parse(msg) } catch { return null }
  }
  return data && PLAINTEXT_COMMANDS.has(data.type) ? data : null
}
