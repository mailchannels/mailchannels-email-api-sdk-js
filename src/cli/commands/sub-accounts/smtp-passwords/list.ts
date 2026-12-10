import { defineCommand } from "citty";
import { getApiKey } from "../../../utils/shared/get-api-key";
import { writeJsonOutput } from "../../../utils/shared/output";
import { sharedArgs } from "../../../utils/shared/args";
import { toWordsKeys } from "../../../utils/shared/style";
import { SubAccounts } from "../../../../mailchannels";
import { MailChannelsCliClient } from "../../../client";

export default defineCommand({
  meta: {
    name: "list",
    description: "List sub-account SMTP passwords"
  },
  args: {
    ...sharedArgs,
    handle: { type: "string", required: true, valueHint: "handle" }
  },
  async run ({ args }) {
    const apiKey = getApiKey(args["api-key"]);
    const client = new MailChannelsCliClient(apiKey);
    const subAccounts = new SubAccounts(client);

    const { data, error } = await subAccounts.smtpPasswords.list(args["handle"]);

    if (args["json"]) return writeJsonOutput({ data, error });

    if (error) {
      console.error(`[Sub-Accounts] ${error.message}`);
      process.exit(1);
    }

    if (!data.length) {
      console.info("[Sub-Accounts] No SMTP passwords found for this sub-account.");
      return;
    }

    console.info("[Sub-Accounts] Sub-account SMTP passwords:");
    console.table(toWordsKeys(data));
  }
});
