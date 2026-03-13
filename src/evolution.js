/**
 * Evolution API Client
 *
 * Wraps the most common Evolution API endpoints for sending messages,
 * media, and querying chats. All methods return the API response data.
 */

const axios = require('axios');

const BASE_URL = process.env.EVOLUTION_API_URL || 'http://localhost:8080';
const API_KEY = process.env.EVOLUTION_API_KEY || '';
const INSTANCE = process.env.INSTANCE_NAME || 'my_instance';

// Axios instance pre-configured with auth and base URL
const api = axios.create({
  baseURL: `${BASE_URL}`,
  headers: {
    'Content-Type': 'application/json',
    apikey: API_KEY,
  },
  timeout: 15000,
});

// ---------------------------------------------------------------------------
// Message Sending
// ---------------------------------------------------------------------------

/**
 * Send a text message to a WhatsApp number.
 * @param {string} number — Recipient in format "5511999999999" (no @s.whatsapp.net)
 * @param {string} text   — Message body
 * @returns {Promise<object>} API response
 */
async function sendText(number, text) {
  const jid = normalizeJid(number);
  const { data } = await api.post(`/message/sendText/${INSTANCE}`, {
    number: jid,
    text,
  });
  console.log(`[evolution] Text sent to ${jid}`);
  return data;
}

/**
 * Send a media file (image, video, document, audio) with optional caption.
 * @param {string} number   — Recipient number
 * @param {string} mediaUrl — Public URL of the media file
 * @param {string} caption  — Caption text (optional)
 * @param {string} mediatype — One of: image, video, document, audio (default: image)
 * @returns {Promise<object>} API response
 */
async function sendMedia(number, mediaUrl, caption = '', mediatype = 'image') {
  const jid = normalizeJid(number);
  const { data } = await api.post(`/message/sendMedia/${INSTANCE}`, {
    number: jid,
    mediatype,
    media: mediaUrl,
    caption,
  });
  console.log(`[evolution] Media (${mediatype}) sent to ${jid}`);
  return data;
}

// ---------------------------------------------------------------------------
// Chat Queries
// ---------------------------------------------------------------------------

/**
 * Fetch all chats from the connected instance.
 * @returns {Promise<Array>} List of chat objects
 */
async function getChats() {
  const { data } = await api.get(`/chat/findChats/${INSTANCE}`);
  return data;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Normalize a JID to plain number format (remove @s.whatsapp.net if present).
 * Evolution API expects just the number for most endpoints.
 */
function normalizeJid(jid) {
  return jid.replace(/@s\.whatsapp\.net$/, '');
}

module.exports = {
  sendText,
  sendMedia,
  getChats,
};
