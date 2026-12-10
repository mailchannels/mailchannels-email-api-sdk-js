import { defineCommand } from "citty";
import { getApiKey } from "../../utils/shared/get-api-key";
import { writeJsonOutput } from "../../utils/shared/output";
import { sharedArgs } from "../../utils/shared/args";
import { toWordsKeys } from "../../utils/shared/style";
import { Webhooks } from "../../../mailchannels";
import { MailChannelsCliClient } from "../../client";

export default defineCommand({
  meta: {
    name: "list",
    description: "List all webhook endpoints"
  },
  args: {
    ...sharedArgs
  },
  async run ({ args }) {
    const apiKey = getApiKey(args["api-key"]);
    const client = new MailChannelsCliClient(apiKey);
    const webhooks = new Webhooks(client);

    const { data, error } = await webhooks.list();

    if (args["json"]) return writeJsonOutput({ data, error });

    if (error) {
      console.error(`[Webhooks] ${error.message}`);
      process.exit(1);
    }

    if (!data.length) {
      console.info("[Webhooks] No registered webhooks found.");
      return;
    }

    console.info("[Webhooks] Registered webhook endpoints:");
    console.table(toWordsKeys(data));
  }
});
