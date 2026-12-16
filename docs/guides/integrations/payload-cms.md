# Payload CMS

Use the [`@mailchannels/payload-email`](https://github.com/mailchannels/payload-email-mailchannels)
adapter to send emails through [Payload CMS](https://payloadcms.com/).

## Prerequisites

- [Create a Payload project](https://payloadcms.com/docs/getting-started/installation)
- [Create a MailChannels account](https://www.mailchannels.com/pricing/#for_devs)
- [Create an API key](https://dash.mailchannels.com/account/api-keys)

Use the [setup guide](https://docs.mailchannels.com/email-api/javascript/quickstart#prerequisites)
to configure Domain Lockdown and SPF for your sender domain.

Until you add a payment method, send test emails only to an address belonging to a verified user on
your MailChannels account.

## 1. Install

Add the adapter to your Payload project.

```sh
# npm
npm install @mailchannels/payload-email

# yarn
yarn add @mailchannels/payload-email

# pnpm
pnpm add @mailchannels/payload-email
```

## 2. Set your API key

Set `MAILCHANNELS_API_KEY` in your server environment. Keep it private and out of source control.

```sh [.env]
MAILCHANNELS_API_KEY=your-api-key
```

## 3. Configure the email adapter

In `payload.config.ts`, import `mailChannelsAdapter` and add an `email` property to the options
passed to `buildConfig()`. Keep your existing Payload secret, database, collections, and other
settings.

```ts [payload.config.ts]
import { buildConfig } from 'payload'
import { mailChannelsAdapter } from '@mailchannels/payload-email'

export default buildConfig({
  email: mailChannelsAdapter({
    apiKey: process.env.MAILCHANNELS_API_KEY!,
    defaultFromAddress: 'acme@example.com',
    defaultFromName: 'Acme Corporation'
  })
})
```

Replace the sample sender with an address on your authorized sending domain. Payload uses this
default sender when a message does not specify `from`.

## 4. Send email

Call `payload.sendEmail()` on your Payload instance from server-side code, such as a hook, job, or
authenticated custom endpoint.

```ts
await payload.sendEmail({
  to: 'recipient@example.net',
  subject: 'Welcome to Acme',
  text: 'Thanks for signing up.',
  html: '<p>Thanks for signing up.</p>'
})
```

Keep the API key server-side. If you expose a custom endpoint for sending messages, authenticate the
caller and validate the recipient and message fields.

## Adapter options

| Option               | Required | Description                                                                                  |
| -------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `apiKey`             | Yes      | MailChannels Email API key used to authenticate requests.                                    |
| `defaultFromAddress` | Yes      | Sender email address used when a message does not specify `from`.                            |
| `defaultFromName`    | Yes      | Sender display name used when a message does not specify `from`.                             |
| `sendMode`           | No       | Send immediately with `sync`, or queue in the background with `async` (default).             |
| `dryRun`             | No       | Render and validate without delivery; rejected unless `sendMode` is `sync`.                  |
| `baseUrl`            | No       | Override the API base URL (default: `https://api.mailchannels.net`).                         |
| `retry`              | No       | Number of retries for network errors and retryable HTTP responses (default: `false`).        |
| `retryOnTimeout`     | No       | Allow retries after a request timeout when retries remain (default: `false`).                |
| `timeout`            | No       | Timeout per request attempt in milliseconds (default: `120000`); `false` or `0` disables it. |
| `signal`             | No       | `AbortSignal` to cancel requests made by the client.                                         |
| `campaignId`         | No       | Add a campaign identifier to relevant webhook events.                                        |
| `tracking`           | No       | Configure click and open tracking, with optional custom tracking domains.                    |
| `transactional`      | No       | Defaults to `true`; set `false` for non-transactional mail.                                  |
| `unsubscribe`        | No       | Customize unsubscribe links, such as by setting a configured unsubscribe tracking domain.    |

## Delivery and errors

Unsupported message settings, such as a null envelope sender, envelope recipient overrides, multiple
or non-RSA DKIM keys, unsupported attachment content, or an unsupported iCalendar format, cause the
adapter to reject with a Payload `APIError`. MailChannels Email API errors are also surfaced as
`APIError` with a message formatted as `MailChannels error [<type>]: <message>` and the SDK error's
`statusCode`, or `500` if no status code is provided.

With the default `async` send mode, a successful response means the email was queued; it does not
confirm delivery.

Adapter and MailChannels API errors are surfaced as Payload `APIError` exceptions. Use
[MailChannels webhooks](../../modules/webhooks/index.md) to track delivery events.

## Examples

- [Sample app](../../../examples/integrations/payload-cms) — Payload CMS with the MailChannels
  adapter and an authenticated email endpoint.
