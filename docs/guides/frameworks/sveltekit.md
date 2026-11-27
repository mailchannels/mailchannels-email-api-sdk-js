# SvelteKit

Send emails using [SvelteKit](https://svelte.dev/docs/kit) and the MailChannels Node.js SDK.

## Prerequisites

- [Create a MailChannels account](https://www.mailchannels.com/pricing/#for_devs)
- [Create an API key](https://dash.mailchannels.com/account/api-keys)

## 1. Install

Add the `@mailchannels/sdk` package dependency to your SvelteKit project.

```sh
# npm
npm i @mailchannels/sdk

# yarn
yarn add @mailchannels/sdk

# pnpm
pnpm add @mailchannels/sdk
```

## 2. Configure your API key

Add your MailChannels API key to your `.env` file.

**.env**

```sh
MAILCHANNELS_API_KEY=your-api-key
```

## 3. Send email using HTML

Create a [server API route](https://svelte.dev/docs/kit/routing#server) under
`src/routes/api/emails/send/+server.ts`.

Use the `html` property to send an email with HTML content.

**src/routes/api/emails/send/+server.ts**

```ts
import { json } from '@sveltejs/kit'
import { MailChannels } from '@mailchannels/sdk'
import { MAILCHANNELS_API_KEY } from '$env/static/private'
import type { RequestHandler } from './$types'

const mailchannels = new MailChannels(MAILCHANNELS_API_KEY)

export const POST: RequestHandler = async () => {
  const { data, error } = await mailchannels.emails.send({
    from: 'Name <from@example.com>',
    to: 'to@example.com',
    subject: 'Test email',
    html: '<p>Hello World</p>'
  })

  if (error) {
    return json(error, {
      status: error.statusCode || 500
    })
  }

  return json(data)
}
```

## 4. Call the API route

Create a form in your SvelteKit app to call the `send` API route.

**src/routes/emails/send/+page.svelte**

```svelte
<script lang="ts">
import type { EmailsSendResponse } from '@mailchannels/sdk'

let loading = $state(false)
let result = $state<EmailsSendResponse['data']>()

async function sendEmail (e: SubmitEvent) {
  e.preventDefault()
  loading = true

  const response = await fetch('/api/emails/send', {
    method: "POST"
  })

  result = await response.json()
  loading = false
}
</script>

<h1>Send a predefined email</h1>

<form class="form" onsubmit={sendEmail}>
  <button type="submit" disabled={loading}>
    {loading ? 'Sending...' : 'Send Email'}
  </button>
</form>

{#if result}
  <pre>{JSON.stringify(result, null, 2)}</pre>
{/if}
```

## Examples

- [Send](../../../examples/frameworks/sveltekit/src/routes/api/emails/send/+server.ts) — Send a
  predefined email
- [Queue email](../../../examples/frameworks/sveltekit/src/routes/api/emails/queue/+server.ts) —
  Queue a predefined email
- [Send with form](../../../examples/frameworks/sveltekit/src/routes/api/emails/send-form/+server.ts)
  — Send an email using a form
- [Send with attachment](../../../examples/frameworks/sveltekit/src/routes/api/emails/send-attachment/+server.ts)
  — Send an email with an attachment using a form
- [Send with template](../../../examples/frameworks/sveltekit/src/routes/api/emails/send-template/+server.ts)
  — Send an email using a template engine with a form
- [Check domain](../../../examples/frameworks/sveltekit/src/routes/api/domains/check/+server.ts) —
  Perform a DKIM, SPF & Domain Lockdown Check
- [Create webhook](../../../examples/frameworks/sveltekit/src/routes/api/webhooks/+server.ts) —
  Create a webhook
- [Webhooks events](../../../examples/frameworks/sveltekit/src/routes/api/webhooks/mailchannels/+server.ts)
  — Handle webhook events
