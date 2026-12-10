import { defineCommand } from "citty";
import { getApiKey } from "../../utils/shared/get-api-key";
import { writeJsonOutput } from "../../utils/shared/output";
import { sharedArgs } from "../../utils/shared/args";
import { parsePagination } from "../../utils/shared/parse-pagination";
import { styleText } from "../../utils/shared/style";
import { tabulatedSections } from "../../utils/shared/sections";
import { SubAccounts } from "../../../mailchannels";
import { MailChannelsCliClient } from "../../client";

export default defineCommand({
  meta: {
    name: "list",
    description: "List sub-accounts"
  },
  args: {
    ...sharedArgs,
    limit: { type: "string", alias: "l", valueHint: "number" },
    offset: { type: "string", alias: "o", valueHint: "number" }
  },
  async run ({ args }) {
    const apiKey = getApiKey(args["api-key"]);
    const client = new MailChannelsCliClient(apiKey);
    const subAccounts = new SubAccounts(client);

    const { data, error } = await subAccounts.list({
      ...parsePagination(args["limit"], args["offset"])
    });

    if (args["json"]) return writeJsonOutput({ data, error });

    if (error) {
      console.error(`[Sub-Accounts] ${error.message}`);
      process.exit(1);
    }

    if (!data.length) {
      console.info("[Sub-Accounts] No sub-accounts found.");
      return;
    }

    console.info("[Sub-Accounts] Retrieved sub-accounts:"
      + tabulatedSections(data)
    );
    console.info(
      "[Sub-Accounts] Total sub-accounts retrieved:", data.length,
      `(with limit: ${styleText("yellow", args["limit"] ?? "1000")}, offset: ${styleText("yellow", args["offset"] ?? "0")})`
    );
  }
});
