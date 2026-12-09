# Better Auth

Use the MailChannels SDK to send verification emails, password resets, magic links, and one-time
codes from your [Better Auth](https://better-auth.com/docs/concepts/email) app. Better Auth
generates the links and codes. MailChannels delivers the messages.

## Prerequisites

- [Create a MailChannels account](https://www.mailchannels.com/pricing/#for_devs)
- [Create an API key](https://dash.mailchannels.com/account/api-keys)

Use the [setup guide](https://docs.mailchannels.com/email-api/javascript/quickstart#prerequisites)
to configure Domain Lockdown and SPF for your sending domain.

Until you add a payment method, send sample emails only to an address belonging to a verified user
on your MailChannels account. Use the
[quickstart](https://docs.mailchannels.com/email-api/javascript/quickstart#send-your-first-email) to
send your first email.

## 1. Install

Add `@mailchannels/sdk` and `better-auth` to your project.

```sh
# npm
npm i @mailchannels/sdk better-auth

# yarn
yarn add @mailchannels/sdk better-auth

# pnpm
pnpm add @mailchannels/sdk better-auth
```

## 2. Set environment variables

Set `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` in your server environment, as described in the
[Better Auth configuration guide](https://better-auth.com/docs/installation). Use a high-entropy
secret of at least 32 characters, and set the URL to your app's base URL.

Set `MAILCHANNELS_API_KEY` in your server environment to your MailChannels API key.

**.env**

```sh
# Better Auth
BETTER_AUTH_SECRET=your-better-auth-secret
BETTER_AUTH_URL=http://localhost:3000

# MailChannels
MAILCHANNELS_API_KEY=your-api-key
```

## 3. Create a shared email helper

Create `email.ts` next to your Better Auth configuration and export `sendEmail`. Its promise settles
after the send finishes and the helper checks the result.

**email.ts**

```ts
import { type EmailsSendOptions, MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels(process.env.MAILCHANNELS_API_KEY!)

export const sendEmail = async (options: EmailsSendOptions, dryRun = false) => {
  return mailchannels.emails
    .send(options, dryRun)
    .then(({ data, error }) => {
      if (error) {
        console.error('Failed to send email', { type: error.type, statusCode: error.statusCode })
      } else if (data.results?.some((result) => result.status === 'failed')) {
        console.error('Failed to send email', { requestId: data.requestId })
      }
    })
    .catch(() => {
      console.error('Unexpected failure while sending email')
    })
}
```

## 4. Send verification and password reset emails

In `auth.ts`, import `sendEmail` and add the callbacks to your existing `betterAuth()`
configuration. With `requireEmailVerification` enabled, Better Auth sends a verification link at
signup and requires a verified address for password sign-in.

Replace the sample `from` address in each callback with an address on your authorized sender domain.

```ts
import { betterAuth } from 'better-auth'
import { sendEmail } from './email'

export const auth = betterAuth({
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      void sendEmail({
        from: 'Acme Corporation <acme@example.com>',
        to: user.email,
        subject: 'Verify your email address',
        text: `Click the link to verify your email: ${url}`
      })
    }
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      void sendEmail({
        from: 'Acme Corporation <acme@example.com>',
        to: user.email,
        subject: 'Reset your password',
        text: `Click the link to reset your password: ${url}`
      })
    }
  }
})
```

The callbacks use `void sendEmail(...)` as
[Better Auth recommends](https://better-auth.com/docs/concepts/email).

## Send magic links

Add `magicLink` to your Better Auth `plugins` array.
[Better Auth magic link plugin](https://better-auth.com/docs/plugins/magic-link).

```ts
import { betterAuth } from 'better-auth'
import { magicLink } from 'better-auth/plugins'
import { sendEmail } from './email'

export const auth = betterAuth({
  plugins: [
    magicLink({
      sendMagicLink: async ({ email, url }) => {
        void sendEmail({
          from: 'Acme Corporation <acme@example.com>',
          to: email,
          subject: 'Sign in to Acme Corporation',
          text: `Click the link to sign in: ${url}`
        })
      }
    })
  ]
})
```

## Send one-time codes

Add `emailOTP` to the same `plugins` array. The hook receives the code and the flow that requested
it, so you can use a different subject for each flow.
[Better Auth email OTP plugin](https://better-auth.com/docs/plugins/email-otp).

```ts
import { betterAuth } from 'better-auth'
import { emailOTP } from 'better-auth/plugins'
import { sendEmail } from './email'

const subjects = {
  'sign-in': 'Your sign-in code',
  'email-verification': 'Your email verification code',
  'forget-password': 'Your password reset code',
  'change-email': 'Your email change code'
}

export const auth = betterAuth({
  plugins: [
    emailOTP({
      sendVerificationOTP: async ({ email, otp, type }) => {
        void sendEmail({
          from: 'Acme Corporation <acme@example.com>',
          to: email,
          subject: subjects[type],
          text: `Your code is ${otp}.`
        })
      }
    })
  ]
})
```

## Use `waitUntil` on serverless platforms

Inside the Better Auth callback, pass the promise returned by `sendEmail` to your runtime's
`waitUntil` function. The callback returns immediately while the runtime keeps the invocation alive
until the send and its error handling finish.

```ts
waitUntil(
  sendEmail({
    from: 'Acme Corporation <acme@example.com>',
    to: user.email,
    subject: 'Verify your email address',
    text: `Click the link to verify your email: ${url}`
  })
)
```

## Handling errors

For request failures, the `sendEmail` helper logs the error type and HTTP status. The status is
`null` if there was no HTTP response. For an accepted request with a failed message, it logs
`data.requestId` so you can correlate the request with webhook events. Unexpected exceptions get a
fixed message. Keep email addresses, links, and codes out of logs.
[MailChannels webhooks](../../modules/webhooks/index.md)

## Examples

- [Sample app](../../../examples/integrations/better-auth) — Better Auth email flows: verification,
  password reset, magic links, and one-time codes via MailChannels.
