import { defineCommand } from "citty";
import { getApiKey } from "../../utils/shared/get-api-key";
import { writeJsonOutput } from "../../utils/shared/output";
import { sharedArgs } from "../../utils/shared/args";
import { tabulatedSections } from "../../utils/shared/sections";
import { styleText } from "../../utils/shared/style";
import {
  Domains,
  type DomainsCustomTrackingScope,
  type DomainsCustomTrackingUpdateOptions
} from "../../../mailchannels";
import { MailChannelsCliClient } from "../../client";

export default defineCommand({
  meta: {
    name: "update",
    description: "Update an existing custom tracking domain by its hostname and scope"
  },
  args: {
    ...sharedArgs,
    hostname: { type: "string", required: true, valueHint: "hostname" },
    scope: { type: "string", required: true, valueHint: "scope" },
    name: { type: "string", valueHint: "name" },
    status: { type: "string", valueHint: "status" }
  },
  async run ({ args }) {
    const apiKey = getApiKey(args["api-key"]);
    const client = new MailChannelsCliClient(apiKey);
    const domains = new Domains(client);

    const { data, error } = await domains.customTracking.update(
      args["hostname"],
      args["scope"] as DomainsCustomTrackingScope,
      {
        name: args["name"],
        status: args["status"] as DomainsCustomTrackingUpdateOptions["status"]
      }
    );

    if (args["json"]) return writeJsonOutput({ data, error });

    if (error) {
      console.error(`[Custom Tracking] ${error.message}`);
      if (error.response && error.response.instructions) {
        console.info(
          `[Custom Tracking] Instructions: ${styleText("yellow", error.response.instructions as string)}`
        );
      }
      process.exit(1);
    }

    const message = data.dnsSetupRequired
      ? "DNS setup required to complete domain update."
      : "Custom tracking domain updated successfully:";

    console.info(`[Custom Tracking] ${message}` + tabulatedSections(data));
  }
});
