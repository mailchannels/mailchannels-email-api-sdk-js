import { type CommandDef, type SubCommandsDef, defineCommand } from "citty";
import { collectEntries } from "../utils/completion/collect-entries";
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
        description: `Render the ${shell} completion script`
      },
      async run () {
        const entries = await collectEntries(getRoot());
        process.stdout.write(render(entries));
      }
    });
  }

  return defineCommand({
    meta: {
      name: "completion",
      description: "Render a shell completion script"
    },
    subCommands
  });
};
