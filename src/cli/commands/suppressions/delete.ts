import { defineCommand } from "citty";
import { getApiKey } from "../../utils/shared/get-api-key";
import { writeJsonOutput } from "../../utils/shared/output";
import { sharedArgs } from "../../utils/shared/args";
import { Suppressions, type SuppressionsSource } from "../../../mailchannels";
import { MailChannelsCliClient } from "../../client";

export default defineCommand({
  meta: {
    name: "delete",
    description: "Delete a suppression entry"
  },
  args: {
    ...sharedArgs,
    recipient: { type: "string", required: true, valueHint: "address" },
    source: { type: "string", valueHint: "source" }
  },
  async run ({ args }) {
    const apiKey = getApiKey(args["api-key"]);
    const client = new MailChannelsCliClient(apiKey);
    const suppressions = new Suppressions(client);

    const { success, error } = await suppressions.delete(
      args["recipient"],
      args["source"] as SuppressionsSource | "all" | undefined
    );

    if (args["json"]) return writeJsonOutput({ success, error });

    if (error) {
      console.error(`[Suppressions] ${error.message}`);
      process.exit(1);
    }

    console.info("[Suppressions] Suppression entry deleted successfully.");
  }
});
