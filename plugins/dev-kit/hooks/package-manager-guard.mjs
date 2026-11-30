// PreToolUse (Bash/PowerShell): use the project's own package manager, the one
// its lockfile names, and block the others. Exit code 2 blocks the tool call and
// sends stderr back to Claude. Projects with no lockfile and no `packageManager`
// in .claude/kit.json are left alone.
import { binaryName, commandIndex, commandSegments, loadConfig, readStdinJson, recordUsage } from "./lib.mjs";

const config = loadConfig();
if (!config.enforcePackageManager || !config.packageManager) process.exit(0);

const MANAGERS = ["npm", "yarn", "pnpm", "bun"];
const RUNNERS = { npx: "npm", pnpx: "pnpm", bunx: "bun" };
const RUNNER_REPLACEMENT = {
  npm: "npx --no-install",
  pnpm: "pnpm dlx (or pnpm exec for local bins)",
  yarn: "yarn dlx (or yarn <bin> for local bins)",
  bun: "bunx",
};

// Read-only subcommands of the other managers; they change nothing in the project.
const READ_ONLY = {
  npm: ["view", "info", "show", "ls", "list", "outdated", "explain", "why", "help"],
  pnpm: ["view", "info", "ls", "list", "outdated", "why", "help"],
  yarn: ["info", "why", "help"],
  bun: ["pm ls", "outdated", "help"],
};

function isReadOnly(bin, args) {
  if (args[0] === "--version") return true;
  // A flag before the subcommand may take a value, so the subcommand can't be told apart.
  const count = bin === "bun" && args[0] === "pm" ? 2 : 1;
  return READ_ONLY[bin].includes(args.slice(0, count).join(" "));
}

const chosen = config.packageManager;
const input = await readStdinJson();
const command = input?.tool_input?.command ?? "";

for (const words of commandSegments(command, { blankQuotes: true })) {
  const index = commandIndex(words);
  const bin = binaryName(words[index]);
  const blockedManager = MANAGERS.includes(bin) && bin !== chosen && !isReadOnly(bin, words.slice(index + 1));
  const blockedRunner = bin in RUNNERS && RUNNERS[bin] !== chosen;
  if (blockedManager || blockedRunner) {
    const replacement = blockedRunner ? RUNNER_REPLACEMENT[chosen] : chosen;
    console.error(`Blocked "${bin}": this project uses ${chosen} only (its lockfile says so). Use ${replacement} instead.`);
    recordUsage("package-manager-guard", "block");
    process.exit(2);
  }
}
