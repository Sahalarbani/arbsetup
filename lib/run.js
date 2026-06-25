const { spawn } = require("child_process");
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
    return Promise.resolve();
  }

  const spinner = new logger.Spinner(`Running: ${printable}...`);
  spinner.start();

  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd || process.cwd(),
      env: process.env,
      shell: false,
    });

    let stdoutData = "";
    let stderrData = "";

    child.stdout.on("data", (data) => {
      stdoutData += data.toString();
    });

    child.stderr.on("data", (data) => {
      stderrData += data.toString();
    });

    child.on("error", (err) => {
      spinner.stop();
      reject(new Error(`Failed to start command: ${command}\n${err.message}`));
    });

    child.on("close", (code) => {
      if (code === 0) {
        spinner.stop(`Finished: ${printable}`);
        resolve(stdoutData);
      } else {
        spinner.stop(`Failed: ${printable}`, "error");
        
        // Log last few lines of stderr and stdout so the user knows why it failed
        const errLines = stderrData.trim().split("\n").slice(-10).join("\n");
        const outLines = stdoutData.trim().split("\n").slice(-10).join("\n");
        const details = errLines || outLines || "No output provided by command.";
        
        reject(new Error(`Command failed with exit code ${code}: ${printable}\n\n--- Command Output (last 10 lines) ---\n${details}\n---------------------------------------`));
      }
    });
  });
}

module.exports = {
  commandExists,
  run,
};
