#!/usr/bin/env node
import { type CommandDef, defineCommand, runMain, showUsage } from "citty";
import pkg from "../../package.json";
import simulate from "./commands/simulate";
import emails from "./commands/emails";
import dkim from "./commands/dkim";
import customTracking from "./commands/custom-tracking";
import metrics from "./commands/metrics";
import suppressions from "./commands/suppressions";
import subAccounts from "./commands/sub-accounts";
import usage from "./commands/usage";
import webhooks from "./commands/webhooks";
import docs from "./commands/docs";
import dashboard from "./commands/dashboard";
import { createCompletionCommand } from "./commands/completion";
import { checkUpdate } from "./utils/shared/check-update";

const main: CommandDef = defineCommand({
  meta: {
    name: "pkg" in process ? "mailchannels" : pkg.name,
    description: "MailChannels CLI",
    version: pkg.version
  },
  subCommands: {
    simulate,
    emails,
    dkim,
    "custom-tracking": customTracking,
    metrics,
    suppressions,
    "sub-accounts": subAccounts,
    usage,
    webhooks,
    docs,
    dashboard,
    "completion": createCompletionCommand(() => main)
  },
  setup () {
    const LOGGER_NAME = "[MailChannels-CLI]";
    console.info = console.info.bind(console, LOGGER_NAME);
    console.warn = console.warn.bind(console, LOGGER_NAME);
    console.error = console.error.bind(console, LOGGER_NAME);
  },
  run ({ args, rawArgs }) {
    if (rawArgs.length <= 0) {
      return showUsage(main);
    }

    if (args["json"]) return;

    checkUpdate().catch(() => {});
  }
});

runMain(main);
