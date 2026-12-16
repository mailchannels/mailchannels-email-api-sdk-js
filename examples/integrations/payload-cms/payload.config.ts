import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { buildConfig } from "payload";
import { mailChannelsAdapter } from "@mailchannels/payload-email";
import { mailChannelsApiKey, testEmailEndpoint } from "./endpoints/test-email";

const payloadSecret = process.env.PAYLOAD_SECRET!;

if (!payloadSecret) {
  throw new Error("Set PAYLOAD_SECRET in playground/.env before starting Payload.");
}

export default buildConfig({
  db: sqliteAdapter({
    client: {
      url: "file::memory:"
    }
  }),
  graphQL: {
    disable: true
  },
  email: mailChannelsAdapter({
    apiKey: mailChannelsApiKey,
    defaultFromAddress: "acme@example.com",
    defaultFromName: "Acme Corporation"
  }),
  endpoints: [testEmailEndpoint],
  secret: payloadSecret
});
