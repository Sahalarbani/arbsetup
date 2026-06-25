const { spawnSync } = require("child_process");
const logger = require("./logger");

function commandExists(command) {
  const result = spawnSync("sh", ["-lc", `command -v ${command}`], {
    encoding: "utf8",
    stdio: "ignore",
  });

  return result.status === 0;
}

function run(command, args, context, options = {}) {
  const printable = [command, ...args].join(" ");

  if (context.dryRun) {
    logger.info(`[dry-run] ${printable}`);
    return;
  }

  logger.info(printable);

  const result = spawnSync(command, args, {
    cwd: options.cwd || process.cwd(),
    env: process.env,
    encoding: "utf8",
    shell: false,
    stdio: options.capture ? "pipe" : "inherit",
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    const detail = result.stderr ? `\n${result.stderr.trim()}` : "";
    throw new Error(`Command failed (${result.status}): ${printable}${detail}`);
  }

  return result.stdout;
}

module.exports = {
  commandExists,
  run,
};
