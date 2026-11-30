# Vercel Functions

Send emails using [Vercel Functions](https://vercel.com/docs/functions) and the MailChannels Node.js
SDK.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/mailchannels/mailchannels-email-api-sdk-js/tree/main/examples/serverless/vercel-functions&env=MAILCHANNELS_API_KEY&envDefaults=%7B%22MAILCHANNELS_API_KEY%22%3A%22your-api-key%22%7D&project-name=mailchannels-vercel-functions-example&repository-name=mailchannels-vercel-functions-example)

In this guide we use [Next.js](https://nextjs.org/) route handlers to create Vercel Functions, but
you can use any framework that supports Vercel Functions.

## Prerequisites

- [Create a MailChannels account](https://www.mailchannels.com/pricing/#for_devs)
- [Create an API key](https://dash.mailchannels.com/account/api-keys)
- [Install the Vercel CLI](https://vercel.com/docs/cli#installing-vercel-cli)

## 1. Install

Add the `@mailchannels/sdk` package dependency to your Next.js project.

```sh
# npm
npm i @mailchannels/sdk

# yarn
yarn add @mailchannels/sdk

# pnpm
pnpm add @mailchannels/sdk
```

## 2. Configure your API key

Add your MailChannels API key to your `.env` or `.env.local` file.

**.env.local**

```sh
MAILCHANNELS_API_KEY=your-api-key
```

## 3. Create a Next.js function

Register an [App route handler](https://nextjs.org/docs/app/getting-started/route-handlers) under
`app/api/send/route.ts`. Each route file you create under `app/api/` is automatically deployed as a
Vercel Function.

Use the `html` property to send an email with HTML content.

**app/api/send/route.ts**

```ts
import { MailChannels } from '@mailchannels/sdk'

const mailchannels = new MailChannels(process.env.MAILCHANNELS_API_KEY)

export async function POST() {
  const { data, error } = await mailchannels.emails.send({
    from: 'Name <from@example.com>',
    to: 'to@example.com',
    subject: 'Test email',
    html: '<p>Hello World</p>'
  })

  if (error) {
    return Response.json(error, {
      status: error.statusCode || 400
    })
  }

  return Response.json(data)
}
```

## 4. Test locally

Start the Next.js development server.

```sh
npm run dev
```

Your function will be available at `http://localhost:3000/api/send` as a POST endpoint.

## 5. Deploy to Vercel

Add your `MAILCHANNELS_API_KEY` as an environment variable in your Vercel project.

Then deploy your project with the Vercel CLI.

```sh
vercel
```

Your function will be available at `https://your-project.vercel.app/api/send`.
