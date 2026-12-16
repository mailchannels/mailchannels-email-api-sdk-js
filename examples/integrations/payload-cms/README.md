# Examples: Payload CMS + MailChannels

This Next.js example uses `@mailchannels/payload-email` as Payload's email adapter. It exposes a
single authenticated server-to-server endpoint at `/api/test-email` through Payload's REST API. It
does not include a Payload admin UI or browser-based send form.

The adapter queues messages asynchronously by default. A successful response means the email was
queued, not delivered. The example uses in-memory SQLite, so data is not persisted across restarts.

## Getting Started

Run these steps from this directory with one of the Node.js versions supported by the example:
`^22.23.5`, `^24.22.3`, or `>=26.13.1`.

### 1. Create `.env` File

Copy `.env.example` to `.env` and generate two different secrets:

```sh
cp .env.example .env
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Run the command twice. Set one value as `PAYLOAD_SECRET`, the other as `EMAIL_ENDPOINT_TOKEN`, and
set `MAILCHANNELS_API_KEY` to your MailChannels Email API key.

Use the [setup guide](https://docs.mailchannels.com/email-api/javascript/quickstart#prerequisites)
to configure Domain Lockdown and SPF for your sender domain. Until you add a payment method, send
test emails only to an address belonging to a verified user on your MailChannels account.

In [`payload.config.ts`](./payload.config.ts), replace `acme@example.com` and `Acme Corporation`
with the sender address and name for your authorized domain.

### 2. Install Dependencies

```sh
# npm
npm install

# yarn
yarn install

# pnpm
pnpm install
```

### 3. Run the Example

```sh
# npm
npm run dev

# yarn
yarn dev

# pnpm
pnpm dev
```

Open `http://localhost:3000` for the landing page.

## Routes

Send requests to `http://localhost:3000`. POST requests must include an `Authorization` bearer token
and `Content-Type: application/json`.

| Purpose               | Request                | JSON body fields        |
| --------------------- | ---------------------- | ----------------------- |
| Open the landing page | `GET /`                |                         |
| Send a test email     | `POST /api/test-email` | `to`, `subject`, `text` |

```js
const response = await fetch('http://localhost:3000/api/test-email', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer <EMAIL_ENDPOINT_TOKEN>',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    to: 'recipient@example.net',
    subject: 'Hello',
    text: 'Test message'
  })
})

console.log(await response.json())
```

Keep `EMAIL_ENDPOINT_TOKEN` private and call this endpoint only from trusted server-side code. The
endpoint returns `401` for an invalid token, `503` if required authentication or MailChannels
configuration is missing, and `400` for malformed JSON or invalid fields.
