# Evolution WhatsApp Bot Starter

A production-ready starter kit for building WhatsApp bots using [Evolution API](https://github.com/EvolutionAPI/evolution-api) and Node.js. Handles incoming webhooks, auto-replies, media sending, and command routing out of the box.

## Features

- **Webhook Handling** — Receives and validates incoming messages from Evolution API
- **Auto-Reply** — Echo bot example with customizable reply logic
- **Command Routing** — Built-in command parser (`/help`, `/status`, `/ping`, etc.)
- **Media Support** — Send images, videos, documents, and audio with captions
- **Chat Management** — List and query active conversations
- **Health Check** — `/health` endpoint for uptime monitoring
- **Docker Ready** — Dockerfile and docker-compose included
- **Clean Architecture** — Separated concerns: server, API client, message handlers

## Quick Start

### Prerequisites

- Node.js 18+
- A running [Evolution API](https://github.com/EvolutionAPI/evolution-api) instance
- A connected WhatsApp number in your Evolution instance

### Installation

```bash
git clone https://github.com/your-username/evolution-whatsapp-bot.git
cd evolution-whatsapp-bot
npm install
```

### Configuration

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env` with your Evolution API credentials (see [Environment Variables](#environment-variables) below).

### Running

```bash
# Development (with auto-reload if you install nodemon)
npm run dev

# Production
npm start
```

### Using Docker

```bash
docker-compose up -d
```

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `EVOLUTION_API_URL` | Base URL of your Evolution API instance | `http://localhost:8080` |
| `EVOLUTION_API_KEY` | Global API key for Evolution API authentication | _(required)_ |
| `INSTANCE_NAME` | Name of your WhatsApp instance in Evolution API | `my_instance` |
| `PORT` | Port the bot server listens on | `3000` |
| `WEBHOOK_SECRET` | Secret token to validate incoming webhook requests | _(optional)_ |
| `LOG_LEVEL` | Logging verbosity: `debug`, `info`, `warn`, `error` | `info` |
| `BOT_PREFIX` | Command prefix character | `/` |

## API Endpoints

### `GET /health`

Health check endpoint. Returns server status and uptime.

```json
{
  "status": "ok",
  "uptime": 12345,
  "timestamp": "2025-01-15T10:30:00.000Z"
}
```

### `POST /webhook`

Receives incoming message events from Evolution API. Configure your Evolution instance to send webhooks to this endpoint.

**Evolution API webhook configuration:**

```
Webhook URL: https://your-server.com/webhook
Events: MESSAGES_UPSERT
```

### `GET /chats`

Lists active chats from the connected WhatsApp instance.

## Architecture

```
evolution-whatsapp-bot/
├── src/
│   ├── index.js              # Express server, routes, middleware
│   ├── evolution.js           # Evolution API client (send messages, get chats)
│   └── handlers/
│       └── message.js         # Incoming message parser and command router
├── .env.example               # Environment variable template
├── docker-compose.yml         # Docker services (bot + optional Evolution API)
├── Dockerfile                 # Multi-stage Node.js container build
├── package.json
└── README.md
```

### How It Works

1. **Evolution API** receives a WhatsApp message on the connected number.
2. Evolution fires a webhook `POST` to your bot's `/webhook` endpoint.
3. The **message handler** parses the payload, identifies the sender and content.
4. If the message matches a **command** (`/help`, `/ping`, etc.), the router executes it.
5. Otherwise, the **auto-reply** logic responds (echo bot by default).
6. Replies are sent back through the **Evolution API client** (`sendText`, `sendMedia`).

### Extending the Bot

Add new commands in `src/handlers/message.js`:

```javascript
// Inside the commands object
const commands = {
  '/help': handleHelp,
  '/status': handleStatus,
  '/ping': handlePing,
  '/mycommand': async (sender) => {
    await evolution.sendText(sender, 'My custom response');
  },
};
```

For more complex bots, consider adding:

- A database layer (SQLite, PostgreSQL) for conversation state
- Queue system (Bull, BeeQueue) for rate-limited sending
- NLP integration (Dialogflow, OpenAI) for natural language understanding
- Session management for multi-step flows

## Webhook Payload Reference

Evolution API sends message events in this structure:

```json
{
  "event": "messages.upsert",
  "instance": "my_instance",
  "data": {
    "key": {
      "remoteJid": "5511999999999@s.whatsapp.net",
      "fromMe": false,
      "id": "ABC123"
    },
    "message": {
      "conversation": "Hello bot!"
    },
    "messageTimestamp": 1705312200
  }
}
```

## License

MIT

## Author

**David Abreu** — [Triangulo Audiovisual](https://trianguloaudiovisual.com)
