import { defineCommand } from "citty";
import { getApiKey } from "../../../utils/shared/get-api-key";
import { writeJsonOutput } from "../../../utils/shared/output";
import { sharedArgs } from "../../../utils/shared/args";
import { SubAccounts } from "../../../../mailchannels";
import { MailChannelsCliClient } from "../../../client";

export default defineCommand({
  meta: {
    name: "update",
    description: "Enable or disable a sub-account API key"
  },
  args: {
    ...sharedArgs,
    handle: { type: "string", required: true, valueHint: "handle" },
    id: { type: "string", required: true, valueHint: "id" },
    enabled: { type: "string", required: true, valueHint: "true|false" }
  },
  async run ({ args }) {
    if (!/^[+-]?\d+(?:\.0+)?$/.test(args.id)) {
      console.error("[Sub-Accounts] '--id' must be a valid integer API key ID.");
      process.exit(1);
    }

    if (args.enabled !== "true" && args.enabled !== "false") {
      console.error("[Sub-Accounts] '--enabled' must be 'true' or 'false'.");
      process.exit(1);
    }

    const apiKey = getApiKey(args["api-key"]);
    const client = new MailChannelsCliClient(apiKey);
    const subAccounts = new SubAccounts(client);

    const enabled = args.enabled === "true";
    const { success, error } = await subAccounts.apiKeys.update(
      args["handle"],
      Number(args["id"]),
      enabled
    );

    if (args["json"]) return writeJsonOutput({ success, error });

    if (error) {
      console.error(`[Sub-Accounts] ${error.message}`);
      process.exit(1);
    }

    console.info(
      `[Sub-Accounts] Sub-account API key ${enabled ? "enabled" : "disabled"} successfully.`
    );
  }
});
