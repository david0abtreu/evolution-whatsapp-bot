/**
 * Evolution WhatsApp Bot — Express Server
 *
 * Receives webhooks from Evolution API, routes incoming messages
 * to the handler, and exposes a health check endpoint.
 */

require('dotenv').config();

const express = require('express');
const { handleIncomingMessage } = require('./handlers/message');
const evolution = require('./evolution');

const app = express();
const PORT = process.env.PORT || 3000;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || '';

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

app.use(express.json());

/**
 * Optional webhook signature validation.
 * If WEBHOOK_SECRET is set, reject requests that don't include a matching
 * x-webhook-secret header. This prevents unauthorized payloads.
 */
function validateWebhook(req, res, next) {
  if (!WEBHOOK_SECRET) return next();

  const incoming = req.headers['x-webhook-secret'];
  if (incoming !== WEBHOOK_SECRET) {
    console.warn('[webhook] Rejected — invalid secret from', req.ip);
    return res.status(401).json({ error: 'Invalid webhook secret' });
  }

  next();
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

/**
 * GET /health
 * Simple health check for uptime monitors and load balancers.
 */
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

/**
 * POST /webhook
 * Receives message events from Evolution API.
 * Expected event type: messages.upsert
 */
app.post('/webhook', validateWebhook, async (req, res) => {
  try {
    const { event, data } = req.body;

    // Only process new incoming messages
    if (event !== 'messages.upsert') {
      return res.status(200).json({ ignored: true, reason: `Unhandled event: ${event}` });
    }

    // Ignore messages sent by the bot itself
    if (data?.key?.fromMe) {
      return res.status(200).json({ ignored: true, reason: 'Own message' });
    }

    console.log('[webhook] Message received from', data?.key?.remoteJid);

    // Process asynchronously so the webhook responds quickly
    handleIncomingMessage(data).catch((err) => {
      console.error('[webhook] Handler error:', err.message);
    });

    res.status(200).json({ received: true });
  } catch (err) {
    console.error('[webhook] Processing error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /chats
 * Lists active chats from the connected WhatsApp instance.
 */
app.get('/chats', async (_req, res) => {
  try {
    const chats = await evolution.getChats();
    res.json({ count: chats.length, chats });
  } catch (err) {
    console.error('[chats] Error:', err.message);
    res.status(500).json({ error: 'Failed to fetch chats' });
  }
});

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------

app.listen(PORT, () => {
  console.log(`[bot] WhatsApp bot server running on port ${PORT}`);
  console.log(`[bot] Webhook endpoint: POST http://localhost:${PORT}/webhook`);
  console.log(`[bot] Health check:     GET  http://localhost:${PORT}/health`);
});
