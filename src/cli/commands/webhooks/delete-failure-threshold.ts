import { defineCommand } from "citty";
import { getApiKey } from "../../utils/shared/get-api-key";
import { writeJsonOutput } from "../../utils/shared/output";
import { sharedArgs } from "../../utils/shared/args";
import { Webhooks } from "../../../mailchannels";
import { MailChannelsCliClient } from "../../client";

export default defineCommand({
  meta: {
    name: "delete-failure-threshold",
    description: "Delete the failure threshold for a specific webhook endpoint"
  },
  args: {
    ...sharedArgs,
    endpoint: { type: "string", alias: "e", required: true, valueHint: "url" }
  },
  async run ({ args }) {
    const apiKey = getApiKey(args["api-key"]);
    const client = new MailChannelsCliClient(apiKey);
    const webhooks = new Webhooks(client);

    const { success, error } = await webhooks.deleteFailureThreshold(args["endpoint"]);

    if (args["json"]) return writeJsonOutput({ success, error });

    if (error) {
      console.error(`[Webhooks] ${error.message}`);
      process.exit(1);
    }

    console.info("[Webhooks] Failure threshold removed successfully.");
  }
});
