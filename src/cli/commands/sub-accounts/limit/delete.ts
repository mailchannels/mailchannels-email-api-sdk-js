import { defineCommand } from "citty";
import { getApiKey } from "../../../utils/shared/get-api-key";
import { writeJsonOutput } from "../../../utils/shared/output";
import { sharedArgs } from "../../../utils/shared/args";
import { SubAccounts } from "../../../../mailchannels";
import { MailChannelsCliClient } from "../../../client";

export default defineCommand({
  meta: {
    name: "delete",
    description: "Delete sub-account limit"
  },
  args: {
    ...sharedArgs,
    handle: { type: "string", required: true, valueHint: "handle" }
  },
  async run ({ args }) {
    const apiKey = getApiKey(args["api-key"]);
    const client = new MailChannelsCliClient(apiKey);
    const subAccounts = new SubAccounts(client);

    const { success, error } = await subAccounts.limits.delete(args["handle"]);

    if (args["json"]) return writeJsonOutput({ success, error });

    if (error) {
      console.error(`[Sub-Accounts] ${error.message}`);
      process.exit(1);
    }

    console.info("[Sub-Accounts] Sub-account limit deleted successfully.");
  }
});
