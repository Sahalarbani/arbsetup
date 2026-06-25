const logger = require("./logger");
const { commandExists, run } = require("./run");

const TERMUX_PACKAGES = [
  "git",
  "nodejs",
  "python",
  "openssh",
  "proot-distro",
  "nano",
  "wget",
  "curl",
];

function isTermux(context) {
  return context.termuxPrefix.includes("/com.termux/files/usr");
}

function setupTermuxPackages(context) {
  logger.step("Termux packages");

  if (context.skipPackages) {
    logger.warn("Skipping package install because --skip-packages was set.");
    return;
  }

  if (!isTermux(context)) {
    logger.warn("This does not look like Termux. Package install skipped.");
    return;
  }

  if (!commandExists("pkg")) {
    logger.warn("pkg command not found. Package install skipped.");
    return;
  }

  run("pkg", ["update", "-y"], context);
  run("pkg", ["upgrade", "-y"], context);
  run("pkg", ["install", "-y", ...TERMUX_PACKAGES], context);
  logger.success("Termux packages are ready.");
}

module.exports = {
  setupTermuxPackages,
};
