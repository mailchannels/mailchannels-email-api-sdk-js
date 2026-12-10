import { defineCommand } from "citty";
import { getApiKey } from "../../utils/shared/get-api-key";
import { writeJsonOutput } from "../../utils/shared/output";
import { emailArgs } from "../../utils/emails/args";
import { parseOptions } from "../../utils/emails/parse-options";
import { tabulatedSections } from "../../utils/shared/sections";
import { Emails } from "../../../mailchannels";
import { MailChannelsCliClient } from "../../client";

export default defineCommand({
  meta: {
    name: "queue",
    description: "Queue an email to be sent"
  },
  args: emailArgs,
  async run ({ args }) {
    const apiKey = getApiKey(args["api-key"]);
    const client = new MailChannelsCliClient(apiKey);
    const emails = new Emails(client);

    const sendOptions = await parseOptions(args);
    const { data, error } = await emails.queue(sendOptions);

    if (args["json"]) return writeJsonOutput({ data, error });

    if (error) {
      console.error(`[Emails] ${error.message}`);
      process.exit(1);
    }

    console.info("[Emails] Email queued successfully."
      + (data ? tabulatedSections(data) : "")
    );
  }
});
