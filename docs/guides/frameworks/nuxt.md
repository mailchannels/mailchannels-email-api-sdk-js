# Nuxt

Send emails using [Nuxt](https://nuxt.com/) and the MailChannels Node.js SDK.

## Prerequisites

- [Create a MailChannels account](https://www.mailchannels.com/pricing/#for_devs)
- [Create an API key](https://dash.mailchannels.com/account/api-keys)

## 1. Install

Add the `@mailchannels/sdk` package dependency to your Nuxt project.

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
NUXT_MAILCHANNELS_API_KEY=your-api-key
```

Then, add the `mailchannels` object and `apiKey` property to the `runtimeConfig` in your
`nuxt.config.ts`. The value of `apiKey` should be an empty string, which will be automatically set
at runtime using the value of `process.env.NUXT_MAILCHANNELS_API_KEY`.

**Nuxt.config.ts**

```ts
export default defineNuxtConfig({
  runtimeConfig: {
    mailchannels: {
      apiKey: '' // This should be an empty string here
    }
  }
})
```

## 3. Send email using HTML

Register a [Server handler](https://nuxt.com/docs/guide/directory-structure/server) under
`server/api/emails/send.post.ts`.

Use the `html` property to send an email with HTML content.

**server/api/emails/send.post.ts**

```ts
import { MailChannels } from '@mailchannels/sdk'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)

  const mailchannels = new MailChannels(config.mailchannels.apiKey)

  const { data, error } = await mailchannels.emails.send({
    from: 'Name <from@example.com>',
    to: 'to@example.com',
    subject: 'Test email',
    html: '<p>Hello World</p>'
  })

  if (error) {
    throw createError({
      status: error.statusCode || 500,
      message: error.message
    })
  }

  return data
})
```

## 4. Call the API route

Create a form in your Nuxt app to call the `send` API route.

**app/pages/emails/send.Vue**

```vue
<script setup lang="ts">
import type { EmailsSendResponse } from '@mailchannels/sdk'

const loading = ref(false)
const result = ref<EmailsSendResponse['data']>()

const sendEmail = async () => {
  loading.value = true
  $fetch('/api/emails/send', {
    method: 'POST'
  })
    .then((response) => {
      result.value = response
    })
    .finally(() => {
      loading.value = false
    })
}
</script>

<template>
  <h1>Send a predefined email</h1>

  <form class="form" @submit.prevent="sendEmail">
    <button type="submit" :disabled="loading">
      {{ loading ? 'Sending...' : 'Send Email' }}
    </button>
  </form>

  <pre v-if="result">{{ JSON.stringify(result, null, 2) }}</pre>
</template>
```

## Examples

- [Send](../../../examples/frameworks/nuxt/server/api/emails/send.post.ts) — Send a predefined email
- [Queue email](../../../examples/frameworks/nuxt/server/api/emails/queue.post.ts) — Queue a
  predefined email
- [Send with form](../../../examples/frameworks/nuxt/server/api/emails/send-form.post.ts) — Send an
  email using a form
- [Send with attachment](../../../examples/frameworks/nuxt/server/api/emails/send-attachment.post.ts)
  — Send an email with an attachment using a form
- [Send with template](../../../examples/frameworks/nuxt/server/api/emails/send-template.post.ts) —
  Send an email using a template engine with a form
- [Check domain](../../../examples/frameworks/nuxt/server/api/domains/check.post.ts) — Perform a
  DKIM, SPF & Domain Lockdown Check
- [Create webhook](../../../examples/frameworks/nuxt/server/api/webhooks/index.post.ts) — Create a
  webhook
- [Webhooks events](../../../examples/frameworks/nuxt/server/api/webhooks/mailchannels.post.ts) —
  Handle webhook events
