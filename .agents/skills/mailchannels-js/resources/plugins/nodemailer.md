# Nodemailer Integration

The SDK ships a transport for Nodemailer so existing code that uses Nodemailer can be
easily adapted to send via MailChannels Email API. The transport method
`mailchannelsTransport` can be imported from `@mailchannels/sdk/nodemailer`. This
integration is optional — it requires the `nodemailer` package which the SDK does not
include as a dependency.

## Sending

```ts
import nodemailer from 'nodemailer'
import { mailchannelsTransport } from '@mailchannels/sdk/nodemailer'

const transport = nodemailer.createTransport(
  mailchannelsTransport({
    apiKey: 'YOUR-API-KEY',
    sendMode: 'async', // 'async' or 'sync'. Default is 'async'
    // SDK client options: `baseUrl`, `timeout`, `signal`, `retry`, `retryOnTimeout`
  })
)

transport.sendMail({
  from: 'sender@example.com',
  to: 'recipient@example.com',
  subject: 'Hello from Nodemailer',
  html: '<p>Hello World</p>',
  mailchannels: {
    // SDK send options: `campaignId`, `tracking`, `transactional`, `unsubscribe`, `dryRun`
  }
}, (error, info) => {
  if (error) {
    console.error('Error sending email:', error)
    return;
  }
  console.log('Sent message info:', info)
})
```

## Transport Options

The transport accepts `apiKey` and `sendMode` options, as well as any SDK client
options (`baseUrl`, `timeout`, `signal`, `retry`, `retryOnTimeout`).

Refer to the [clients-and-transport](../clients-and-transport.md) documentation for
details and full explanations of each client option.

## Field Mapping

The transport converts Nodemailer `Mail.Options` in the `sendMail`
call into the SDK's `EmailsSendOptions`. The HTTP request itself is
entirely delegated to the SDK `MailChannelsClient`.

| `Mail.Options` | `EmailsSendOptions` |
| --- | --- |
| `from` | `from` |
| `to`, `cc`, `bcc` | `to`, `cc`, `bcc` (parsed into SDK `EmailsSendRecipient` objects or strings) |
| `envelope.from` | `envelopeFrom` (custom envelope sender; only the email address is used) |
| `replyTo` | `replyTo` (if array, only the first address is used) |
| `subject` | `subject` |
| `text` | `text` |
| `html` | `html` |
| `headers` | `headers` (converted to a `Record<string,string>`) |
| `attachments` | `attachments` (buffers, strings, streams and file `path`s; Nodemailer reads the content before sending) |
| `icalEvent` | added as an attachment |
| `dkim` | `dkim` (see DKIM notes below) |
| `mailchannels` (augmented field on the send options) | merged into the SDK send params |

### MailChannels-specific Options

The SDK augments Nodemailer's `Mail.Options` type with a `mailchannels` property,
allowing MailChannels-specific send options to be passed directly through the
`sendMail` options object.

Supported options: `campaignId`, `tracking`, `transactional`, `unsubscribe`, `dryRun`

Refer back to the original SKILL.md for links to full explanations of each field.

### Dry Run

To preview a message without delivering it, use `sendMode: 'sync'` and pass
`mailchannels: { dryRun: true }` to `sendMail()`.

```ts
const previewTransport = nodemailer.createTransport(
  mailchannelsTransport({
    apiKey: 'YOUR-API-KEY',
    sendMode: 'sync'
  })
)

const info = await previewTransport.sendMail({
  from: 'sender@example.com',
  to: 'recipient@example.com',
  subject: 'Hello from Nodemailer',
  text: 'Hello World',
  mailchannels: {
    dryRun: true
  }
})

console.log(info.response?.data?.rendered?.[0])
```

`dryRun` defaults to `false`. With an async transport, `dryRun: true` makes `sendMail()` reject with
a plain `Error` before queuing the message.

### DKIM

- Multiple DKIM signatures with the Nodemailer's `dkim.keys` field are not
  supported; specify a single DKIM signature with `dkim.domainName`,
  `dkim.keySelector`, and `dkim.privateKey`.
- When providing `dkim.privateKey` as a `{ key, passphrase }` object the
  transport attempts to convert it into a PEM via Node's `createPrivateKey`.
- Only RSA private keys are supported

## Errors and Result Structure

The transport follows the Nodemailer `Transport` contract. The callback is
called with an `error` object (if any; including SDK errors) and an `info` object
with the following structure:

```ts
interface MailChannelsTransportInfo<T extends MailChannelsTransportSendMode> {
  messageId: string | null; // null for async sends and sync dry runs
  accepted: string[]; // empty array for async sends and sync dry runs
  rejected: string[]; // empty array for async sends and sync dry runs
  envelope: MimeNode.Envelope; // `to` includes all recipients (to, cc, bcc)
  response: (T extends "sync" ? EmailsSendResponse : EmailsQueueResponse) | null; // SDK response
}
```

API errors are passed as `MailChannelsTransportError` (exported from
`@mailchannels/sdk/nodemailer`), an `Error` with:

- `message`: the API error message
- `statusCode`: the HTTP status, or `null` without a response
- `responseCode`: the HTTP status, as on Nodemailer SMTP errors (unset without a response)
- `code`: the SDK `ErrorType`, e.g. `invalid_request_error`
- `response`: the API response body as JSON text (unset without a body)
- `apiResponse`: the parsed API response body, or `null`

Runtime failures (for example an invalid attachment) are passed through as plain `Error`s.

## Limitations

- Only a single `replyTo` address is supported.
- A custom `envelope.from` is passed to the API as `envelopeFrom`. A null sender
  (`envelope.from: false`) is rejected, and explicit envelope recipients (`envelope.to`,
  `envelope.cc`, `envelope.bcc`) are rejected because the API uses the message's `to`, `cc`, and
  `bcc` fields.
- Multiple DKIM signatures are not supported; the API only supports RSA private keys.
- For async sends (`sendMode: 'async'`) the transport returns a `messageId` of `null`
  and empty `accepted` / `rejected` arrays — this is an API limitation for queued sends.
- MailChannels-specific options must be passed using the `mailchannels` augmentation on
  the `sendMail` options object.
