import { afterEach, describe, expect, it, vi } from "vitest";
import { type CommandDef, runCommand } from "citty";
import { createCompletionCommand } from "~/cli/commands/completion";
import emails from "~/cli/commands/emails";
import subAccounts from "~/cli/commands/sub-accounts";
import { collectEntries } from "~/cli/utils/completion/collect-entries";

const completion = createCompletionCommand(() => fakeRoot);
const fakeRoot: CommandDef = {
  subCommands: {
    emails,
    "sub-accounts": subAccounts,
    completion,
    "test": {},
    "inspect": async () => ({
      meta: { alias: "view" },
      args: {
        format: { type: "string", alias: ["f", "output-format"] },
        mode: { type: "enum", alias: "m", options: ["short", "long"] },
        verbose: { type: "boolean", alias: "v" }
      }
    })
  }
};

describe("completion", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ["bash", "complete -o default -F _mailchannels mailchannels"],
    ["zsh", "compdef _mailchannels mailchannels"],
    ["fish", "complete -c mailchannels -n"],
    ["powershell", "Register-ArgumentCompleter -Native -CommandName"]
  ])("prints the %s script for the registered CLI commands", async (shell, registration) => {
    const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);

    await runCommand(completion, { rawArgs: [shell] });

    expect(write).toHaveBeenCalledOnce();
    const script = write.mock.calls[0]?.[0];
    expect(script).toContain(registration);
    expect(script).toContain("mailchannels sub-accounts smtp-passwords create");
    expect(script).toContain("mailchannels emails queue");
    expect(script).toContain("--api-key");
    expect(script).toContain(shell === "fish" ? "'no-transactional'" : "--no-transactional");
    expect(script).toContain("mailchannels completion fish");
    expect(script).toContain("mailchannels completion powershell");
    expect(script).toContain("mailchannels test");
    expect(script).toContain("mailchannels inspect");
  });

  it("registers Fish flags with their argument requirements", async () => {
    const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);

    await runCommand(completion, { rawArgs: ["fish"] });

    const script = String(write.mock.calls[0]?.[0]);
    const sendOptions = script.split("\n")
      .filter(line => line.startsWith("complete ") && line.includes("mailchannels emails send"));

    expect(sendOptions).toEqual(expect.arrayContaining([
      expect.stringMatching(/ -l 'text-file' -r$/),
      expect.stringMatching(/ -s 'k' -r$/),
      expect.stringMatching(/ -l 'no-transactional'$/)
    ]));
  });

  it.each(["inspect", "view"])("collects value flags and their aliases for %s", async (command) => {
    const entries = await collectEntries(fakeRoot);
    const entry = entries.find(({ path }) => path === `mailchannels ${command}`);

    expect(entry?.valueFlags).toEqual(["--format", "-f", "--output-format", "--mode", "-m"]);
  });

  it("requires a shell argument", async () => {
    await expect(runCommand(completion, { rawArgs: [] })).rejects.toThrow("No command specified.");
  });

  it("rejects an unsupported shell", async () => {
    await expect(runCommand(completion, { rawArgs: ["tcsh"] })).rejects.toThrow("Unknown command");
  });
});
