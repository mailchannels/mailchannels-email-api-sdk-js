import { defineCommand } from "citty";
import { getApiKey } from "../utils/shared/get-api-key";
import { writeJsonOutput } from "../utils/shared/output";
import { sharedArgs } from "../utils/shared/args";
import { tabulatedSections } from "../utils/shared/sections";
import { Metrics } from "../../mailchannels";
import { MailChannelsCliClient } from "../client";

export default defineCommand({
  meta: {
    name: "usage",
    description: "Retrieves usage statistics during the current billing period"
  },
  args: {
    ...sharedArgs
  },
  async run ({ args }) {
    const apiKey = getApiKey(args["api-key"]);
    const client = new MailChannelsCliClient(apiKey);
    const metrics = new Metrics(client);

    const { data, error } = await metrics.usage();

    if (args["json"]) return writeJsonOutput({ data, error });

    if (error) {
      console.error(`[Usage] ${error.message}`);
      process.exit(1);
    }

    console.info("[Usage] Account usage:"
      + tabulatedSections(data)
    );
  }
});
