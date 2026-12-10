import { defineCommand } from "citty";
import { getApiKey } from "../../utils/shared/get-api-key";
import { writeJsonOutput } from "../../utils/shared/output";
import { sharedArgs } from "../../utils/shared/args";
import { tabulatedSections } from "../../utils/shared/sections";
import { Webhooks } from "../../../mailchannels";
import { MailChannelsCliClient } from "../../client";

export default defineCommand({
  meta: {
    name: "resend-batch",
    description: "Resend a webhook batch"
  },
  args: {
    ...sharedArgs,
    "batch-id": { type: "string", alias: "b", required: true, valueHint: "id" }
  },
  async run ({ args }) {
    const apiKey = getApiKey(args["api-key"]);
    const client = new MailChannelsCliClient(apiKey);
    const webhooks = new Webhooks(client);

    const { data, error } = await webhooks.resendBatch(Number(args["batch-id"]));

    if (args["json"]) return writeJsonOutput({ data, error });

    if (error) {
      console.error(`[Webhooks] ${error.message}`);
      process.exit(1);
    }

    console.info("[Webhooks] Webhook batch resent:"
      + tabulatedSections(data)
    );
  }
});
