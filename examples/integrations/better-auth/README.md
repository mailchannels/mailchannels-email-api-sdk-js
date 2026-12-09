# Examples: Better Auth + MailChannels

This Node.js example uses `@mailchannels/sdk` to send Better Auth verification, password-reset,
magic-link, and one-time-code emails. Callbacks in [`src/auth.ts`](./src/auth.ts) use
[`sendEmail`](./src/email.ts) without waiting for the send to finish. The helper logs failures.
Accounts and sessions are stored in memory and cleared when the app restarts.

## Getting Started

Run these steps from this directory with Node.js 22.18 or later.

### 1. Create .env File

Copy `.env.example` to `.env` and generate a Better Auth secret.

```sh
cp .env.example .env
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Copy the generated value to `BETTER_AUTH_SECRET` in `.env` and fill in `MAILCHANNELS_API_KEY`. If
you change `BETTER_AUTH_URL`, include an explicit non-default port such as `3000`.

Use the [setup guide](https://docs.mailchannels.com/email-api/javascript/quickstart#prerequisites)
to configure Domain Lockdown and SPF for your sending domain.

Until you add a payment method, send sample emails only to an address belonging to a verified user
on your MailChannels account. Use the
[quickstart](https://docs.mailchannels.com/email-api/javascript/quickstart#send-your-first-email) to
send your first email.

In [`src/auth.ts`](./src/auth.ts), replace the sample `from` address in all four callbacks with an
address on your authorized domain.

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

Start the example.

```sh
# npm
npm run start

# yarn
yarn start

# pnpm
pnpm start
```

Visit `http://localhost:3000/api/auth/ok` to check that the server is running.

## Routes

Send requests to `http://localhost:3000`. For POST requests, send a JSON body with
`Content-Type: application/json` and set the `Origin` header to `http://localhost:3000`.

| Flow                     | Request                                          | JSON body fields                           |
| ------------------------ | ------------------------------------------------ | ------------------------------------------ |
| Check the server         | `GET /api/auth/ok`                               |                                            |
| Sign up                  | `POST /api/auth/sign-up/email`                   | `name`, `email`, `password`, `callbackURL` |
| Request a password reset | `POST /api/auth/request-password-reset`          | `email`, `redirectTo`                      |
| Set a new password       | `POST /api/auth/reset-password`                  | `token`, `newPassword`                     |
| Sign in with a password  | `POST /api/auth/sign-in/email`                   | `email`, `password`                        |
| Request a magic link     | `POST /api/auth/sign-in/magic-link`              | `email`, `callbackURL`                     |
| Request a one-time code  | `POST /api/auth/email-otp/send-verification-otp` | `email`, `type` set to `"sign-in"`         |
| Sign in with the code    | `POST /api/auth/sign-in/email-otp`               | `email`, `otp` as a string                 |
| Check the session        | `GET /api/auth/get-session`                      |                                            |

- **Verification and magic links.** Set `callbackURL` to `/api/auth/ok`, then send a `GET` request
  to the full link from the email. Verification enables password sign-in. A magic link signs you in
  and sets a session cookie.
- **Password reset.** Set `redirectTo` to `http://localhost:3000/api/auth/ok`. Send a `GET` request
  to the emailed link and copy the `token` query parameter from the redirect URL into the reset
  request body. You can read the redirect URL from the `Location` header before following it.
- **One-time code.** Use the code from your email. Keep it as a string to preserve any leading
  zeroes.
- **Session.** After signing in, include the session cookie in `GET /api/auth/get-session`.
