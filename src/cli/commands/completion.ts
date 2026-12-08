import { type CommandDef, type SubCommandsDef, defineCommand } from "citty";
import { collectEntries } from "../utils/completion/collect-entries";
import { install } from "../utils/completion/install";
import { renderBash, renderFish, renderPowerShell, renderZsh } from "../utils/completion/render";

export const createCompletionCommand = (getRoot: () => CommandDef) => {
  const shellRenderers = [
    ["bash", renderBash],
    ["zsh", renderZsh],
    ["fish", renderFish],
    ["powershell", renderPowerShell]
  ] as const;

  const subCommands: SubCommandsDef = {};
  for (const [shell, render] of shellRenderers) {
    subCommands[shell] = defineCommand({
      meta: {
        name: shell,
        description: `Render or install the ${shell} completion script`
      },
      args: {
        install: { type: "boolean" }
      },
      async run ({ args }) {
        if (!args.install) {
          const entries = await collectEntries(getRoot());
          process.stdout.write(render(entries));
          return;
        }

        try {
          for (const profile of await install(shell)) {
            if (profile.added) console.info(`[Completion] Installed in ${profile.path}`);
            else console.info(`[Completion] Already installed in ${profile.path}`);
          }
          console.info("[Completion] Open a new shell to load completions.");
        }
        catch (error) {
          console.error(`[Completion] ${error instanceof Error ? error.message : String(error)}`);
          process.exitCode = 1;
        }
      }
    });
  }

  return defineCommand({
    meta: {
      name: "completion",
      description: "Render or install a shell completion script"
    },
    subCommands
  });
};
