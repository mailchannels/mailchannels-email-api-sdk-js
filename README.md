![MailChannels Node.js SDK](https://bitbucket.org/mailchannels/mailchannels-email-api-sdk-js/raw/HEAD/docs/public/images/presentation.png)

# MailChannels Node.js SDK

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![Build Status][build-status-src]][build-status-href]
[![License][license-src]][license-href]
[![TypeScript][typescript-src]][typescript-href]
[![Node.js][node-src]][node-href]

> Built and tested against Email API `1.10.0`

Node.js SDK to integrate [MailChannels Email API](https://docs.mailchannels.com/email-api) into your
JavaScript or TypeScript server-side applications.

This library provides a simple way to interact with the
[MailChannels Email API](https://docs.mailchannels.com/email-api). It is written in TypeScript and
can be used in both JavaScript and TypeScript projects and in different runtimes.

- [✨ Release Notes](https://bitbucket.org/mailchannels/mailchannels-email-api-sdk-js/src/HEAD/CHANGELOG.md)
- [📖 Official quickstart](https://docs.mailchannels.com/email-api/javascript/quickstart)
- [📦 npm package](https://www.npmjs.com/package/@mailchannels/sdk)
- [📚 SDK reference](https://mailchannels.yizack.com)

## Contents

- 🚀 [Features](#features)
- 📏 [Prerequisites](#prerequisites)
- 📦 [Installation](#installation)
- 📚 [Usage](#usage)
- 📐 [Naming Conventions](#naming-conventions)
- 🧪 [Local simulator](#local-simulator)
- 📬 [Using with Nodemailer](#using-with-nodemailer)
- 🤖 [Using with an AI agent](#using-with-an-ai-agent)
- ⚖️ [License](#license)
- 💻 [Development](#development)

## <a id="features">🚀 Features</a>

This SDK fully supports all features and operations available in the
[MailChannels Email API](https://docs.mailchannels.com/email-api). It is actively maintained to
ensure compatibility and to quickly add support for new API features as they are released.

Some of the things you can do with the SDK:

- Send transactional emails
- Check DKIM, SPF & Domain Lockdown
- Configure DKIM keys
- Webhook notifications
- Manage sub-accounts
- Retrieve metrics
- Inspect webhook delivery batches
- Handle suppressions
- Run a local simulator for development testing

## <a id="prerequisites">📏 Prerequisites</a>

- [Create a MailChannels account](https://www.mailchannels.com/pricing/#for_devs)
- [Create an API key](https://dash.mailchannels.com/account/api-keys)

## <a id="installation">📦 Installation</a>

Add `@mailchannels/sdk` dependency to your project

```sh
# npm
npm i @mailchannels/sdk

# yarn
yarn add @mailchannels/sdk

# pnpm
pnpm add @mailchannels/sdk
```

## <a id="usage">📚 Usage</a>

To authenticate, you'll need an API key. You can create and manage API keys in **Dashboard** >
**Account Settings** > **API Keys**.

Pass your API key while initializing a new MailChannels client.

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('your-api-key')
```

Send an email:

```ts
const { data, error } = await mailchannels.emails.send({
  from: 'Name <from@example.com>',
  to: 'to@example.com',
  subject: 'Test email',
  html: '<p>Hello World</p>'
})
```

## <a id="naming-conventions">📐 Naming Conventions</a>

Most properties in the MailChannels API use `snake_case`. To follow JavaScript conventions, the SDK
adopts `camelCase` for all properties. This means:

- Most options and responses match the API docs, but field names are `camelCase` rather than
  `snake_case`.
- Some fields are grouped into nested objects or renamed for simplicity and better developer
  experience.
- While most fields match the API docs (just with `camelCase`), a few may be simplified or
  reorganized to feel more natural for JavaScript developers.

## <a id="local-simulator">🧪 Local simulator</a>

This package includes a local MailChannels simulator you can run via the CLI. It holds state in
memory and emulates the SDK-supported endpoints, letting you develop and test your application
locally without hitting the real MailChannels service.

| API       | Source                                                                                                                                 |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Email API | [`src/simulator/email-api.mjs`](https://bitbucket.org/mailchannels/mailchannels-email-api-sdk-js/src/main/src/simulator/email-api.mjs) |

> [!IMPORTANT]
> The simulator approximates the MailChannels service for local development and testing. It is not a
> production implementation and may differ from the live service.

### Start the simulator

CLI:

```sh
# default: http://127.0.0.1:8787
npx @mailchannels/sdk simulate
```

Programmatically:

```ts
import { createSimulator } from '@mailchannels/sdk/simulator'

const simulator = createSimulator()
const simulatorUrl = await simulator.listen()
```

### Options

| Option            | Description             | Default     |
| ----------------- | ----------------------- | ----------- |
| `--port <number>` | Port to listen on       | `8787`      |
| `--host <host>`   | Host address            | `127.0.0.1` |
| `--silent`        | Suppress simulator logs | `false`     |

You can override the bind address with the `--host` and `--port` options:

```sh
npx @mailchannels/sdk simulate --host 127.0.0.1 --port 8787
```

Disable logs with the `--silent` option:

```sh
npx @mailchannels/sdk simulate --silent
```

### Point the SDK at the simulator

Use the optional `baseUrl` constructor option when creating the client:

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels('local-test-key', {
  baseUrl: 'http://127.0.0.1:8787'
})

const { data, error } = await mailchannels.emails.send({
  from: 'sender@example.com',
  to: 'recipient@example.com',
  subject: 'Hello from the simulator',
  html: '<p>Local test</p>'
})
```

If you started the simulator programmatically, use the same API key to find the captured messages.

```ts
const scope = simulator.state.emailApi.apiKeyScopes.get('local-test-key')
const messages = scope?.account.messages
```

### What the simulator supports today

- Email sends and async sends with in-memory message capture
- Domain checks
- DKIM key create, list, rotate, and update
- Custom tracking domain create, list, update, and delete
- Webhook enrollment, listing, validation, signing key lookup, and batch inspection
- Sub-account lifecycle, API keys, SMTP passwords, limits, and usage
- Engagement, performance, recipient behaviour, sender, volume, and usage metrics
- Suppression create, list, and delete

### Current limitations

- State is in-memory only and is reset when the process stops
- Any non-empty `X-API-Key` is accepted, with separate in-memory state per API key
- Webhook responses are simulated locally, but the simulator does not yet emit real webhook
  callbacks to your application
- Custom tracking domain verification is simulated, but the simulator does not yet check DNS records

The next planned expansion is outbound webhook delivery so client applications can test webhook
ingestion flows against the simulator as well.

## <a name="using-with-nodemailer">📬 Using with Nodemailer</a>

The SDK provides a transport for Nodemailer that allows you to send emails using the MailChannels
Email API.

### Install

```sh
# npm
npm i @mailchannels/sdk nodemailer

# yarn
yarn add @mailchannels/sdk nodemailer

# pnpm
pnpm add @mailchannels/sdk nodemailer
```

### Sending

```ts
import nodemailer from 'nodemailer'
import { mailchannelsTransport } from '@mailchannels/sdk/nodemailer'

const transport = nodemailer.createTransport(
  mailchannelsTransport({
    apiKey: 'your-api-key',
    sendMode: 'async' // 'async' or 'sync'. Default is 'async'
    // SDK client options: `baseUrl`, `timeout`, `signal`, `retry`, `retryOnTimeout`
  })
)

transport.sendMail({
  from: 'sender@example.com',
  to: 'recipient@example.com',
  subject: 'Hello from Nodemailer',
  html: '<p>Hello World</p>',
  mailchannels: {
    // SDK send options: `campaignId`, `tracking`, `transactional`, `unsubscribe`
  }
}, (error, info) => {
  if (error) {
    console.error('Error sending email:', error)
    return;
  }
  console.log('Sent message info:', info)
})
```

### Limitations

The MailChannels Nodemailer transport maps a subset of Nodemailer features to the MailChannels SDK.
Some features are not supported or have limitations:

- Only a single `replyTo` address is supported
- Multiple DKIM signatures are not supported
- For async sends (`sendMode: 'async'`), the response will have a `messageId` of `null`, and both
  the `accepted` and `rejected` arrays will be empty
- MailChannels-specific send options must be passed via the augmented `mailchannels` field in the
  `sendMail` options
- Some advanced Nodemailer behaviors may be ignored or transformed when mapped to the SDK

## <a name="using-with-an-ai-agent">🤖 Using with an AI agent</a>

This repository ships two complete agent skills:

| Skill                                                                  | Teaches an AI coding agent to…                                                            |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [`.agents/skills/mailchannels-js/`](.agents/skills/mailchannels-js/)   | use the `@mailchannels/sdk` package correctly in JavaScript/TypeScript code.              |
| [`.agents/skills/mailchannels-cli/`](.agents/skills/mailchannels-cli/) | run the bundled `mailchannels` command-line interface from a terminal, script, or CI job. |

Each skill breaks the documentation down into focused per-topic files with a decision tree so the
agent loads only the parts the task actually needs.

Layout (the same for both skills):

```sh
.agents/skills/mailchannels-js/    # or mailchannels-cli/
├── SKILL.md              # entry point: scope, decision tree, conventions
└── resources/            # focused recipes (sending, attachments, webhooks, …)
```

Every file is plain Markdown. The skills work with any agent that can be pointed at a directory of
context files — Claude Code, Cursor, Codex CLI, Aider, Continue, and similar tools all consume them
without modification.

### Install

The skills ship inside the `@mailchannels/sdk` npm package. Use `npm pack` to download the tarball,
extract it, and copy the skill directories you need wherever your agent looks for skills, rules, or
context files:

```bash
# Make a temp directory to hold the tarball and extracted files:
mkdir /tmp/mc-js-sdk

# Pin the version to match the SDK you have installed — omit the pin to
# grab the latest release:
npm pack --pack-destination /tmp/mc-js-sdk @mailchannels/sdk

# Extract the tarball:
tar -xzf /tmp/mc-js-sdk/mailchannels-sdk-*.tgz -C /tmp/mc-js-sdk

# Replace the destination with your agent's path:
mkdir -p <your-agent's-skills-dir>
cp -r /tmp/mc-js-sdk/package/.agents/skills/mailchannels-js <your-agent's-skills-dir>/
cp -r /tmp/mc-js-sdk/package/.agents/skills/mailchannels-cli <your-agent's-skills-dir>/

# Clean up:
rm -r /tmp/mc-js-sdk
```

Re-run the same commands when you upgrade the SDK so the skills stay in step with the installed
version.

Common destinations:

| Agent       | Where to put it                                           |
| ----------- | --------------------------------------------------------- |
| Claude Code | `.claude/skills/` (project) or `~/.claude/skills/` (user) |
| Cursor      | `.cursor/rules/` (or attach files inline with `@`)        |
| Codex CLI   | referenced from the project's `AGENTS.md`                 |
| Aider       | referenced from the conventions file in `.aider.conf.yml` |
| Continue    | registered as a custom context provider                   |

If your tool isn't listed, look for the equivalent of "skill", "rule", "context bundle", or
"conventions file" — any mechanism that lets the agent read a directory of Markdown will work.

## <a id="license">⚖️ License</a>

[MIT License](https://bitbucket.org/mailchannels/mailchannels-email-api-sdk-js/src/HEAD/LICENSE)

## <a id="development">💻 Development</a>

Local development

```sh
# Install dependencies
pnpm install

# Build the package
pnpm build

# Run Oxlint
pnpm lint

# Run Vitest
pnpm test
pnpm test:watch

# Run typecheck
pnpm test:types

# Refresh API parity fixtures and README version note
pnpm parity:fixtures

# Run the local simulator
pnpm simulate

# Run a playground script
pnpx jiti playground/emails/send.ts

# Release new version
pnpm release
```

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/@mailchannels/sdk.svg?style=flat&colorA=070a30&colorB=35a047
[npm-version-href]: https://npmjs.com/package/@mailchannels/sdk

[npm-downloads-src]: https://img.shields.io/npm/dm/@mailchannels/sdk.svg?style=flat&colorA=070a30&colorB=35a047
[npm-downloads-href]: https://npmjs.com/package/@mailchannels/sdk

[build-status-src]: https://img.shields.io/bitbucket/pipelines/mailchannels/mailchannels-email-api-sdk-js/main.svg?style=flat&colorA=070a30
[build-status-href]: https://bitbucket.org/mailchannels/mailchannels-email-api-sdk-js/pipelines

[license-src]: https://img.shields.io/npm/l/@mailchannels/sdk.svg?style=flat&colorA=070a30&colorB=35a047
[license-href]: https://bitbucket.org/mailchannels/mailchannels-email-api-sdk-js/src/HEAD/LICENSE

[typescript-src]: https://img.shields.io/badge/TypeScript-supported-35a047?style=flat&colorA=070a30
[typescript-href]: https://www.typescriptlang.org

[node-src]: https://img.shields.io/node/v/@mailchannels/sdk.svg?style=flat&colorA=070a30&colorB=35a047
[node-href]: https://bitbucket.org/mailchannels/mailchannels-email-api-sdk-js/src/HEAD/package.json
