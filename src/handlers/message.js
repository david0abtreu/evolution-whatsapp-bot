/**
 * Message Handler
 *
 * Parses incoming webhook payloads from Evolution API, extracts the
 * sender and message content, and routes to the appropriate command
 * or falls back to the default auto-reply.
 */

const evolution = require('../evolution');

const PREFIX = process.env.BOT_PREFIX || '/';

// ---------------------------------------------------------------------------
// Command definitions — add new commands here
// ---------------------------------------------------------------------------

const commands = {
  [`${PREFIX}help`]: async (sender) => {
    const menu = [
      `*Available commands:*`,
      `${PREFIX}help — Show this menu`,
      `${PREFIX}ping — Check if the bot is alive`,
      `${PREFIX}status — Bot status and uptime`,
    ].join('\n');
    await evolution.sendText(sender, menu);
  },

  [`${PREFIX}ping`]: async (sender) => {
    await evolution.sendText(sender, 'Pong!');
  },

  [`${PREFIX}status`]: async (sender) => {
    const uptime = Math.floor(process.uptime());
    const minutes = Math.floor(uptime / 60);
    const seconds = uptime % 60;
    await evolution.sendText(sender, `Bot is running. Uptime: ${minutes}m ${seconds}s`);
  },
};

// ---------------------------------------------------------------------------
// Main handler
// ---------------------------------------------------------------------------

/**
 * Process an incoming message from the webhook.
 * @param {object} data — The "data" field from the Evolution webhook payload
 */
async function handleIncomingMessage(data) {
  const sender = data?.key?.remoteJid;
  const text = extractText(data);

  if (!sender || !text) {
    console.log('[handler] Skipped — no sender or text content');
    return;
  }

  console.log(`[handler] From: ${sender} | Text: ${text}`);

  // Check if the message matches a registered command
  const commandKey = text.trim().toLowerCase().split(' ')[0];
  const commandFn = commands[commandKey];

  if (commandFn) {
    console.log(`[handler] Running command: ${commandKey}`);
    await commandFn(sender);
    return;
  }

  // Default auto-reply (echo bot) — replace this with your own logic
  await evolution.sendText(sender, `You said: ${text}`);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Extract the text content from different message types.
 * Handles plain conversations, extended text, and image/video captions.
 */
function extractText(data) {
  const msg = data?.message;
  if (!msg) return null;

  return (
    msg.conversation ||
    msg.extendedTextMessage?.text ||
    msg.imageMessage?.caption ||
    msg.videoMessage?.caption ||
    null
  );
}

module.exports = { handleIncomingMessage };
