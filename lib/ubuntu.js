const logger = require("./logger");
const { commandExists, run } = require("./run");
const { exists } = require("./files");

async function ensureUbuntuProot(context) {
  logger.step("Ubuntu proot container");

  if (context.skipUbuntu) {
    logger.warn("Skipping Ubuntu proot setup because --skip-ubuntu was set.");
    return;
  }

  if (exists(context.ubuntuRootHome)) {
    logger.success("Ubuntu proot container already exists.");
    return;
  }

  if (!commandExists("proot-distro")) {
    logger.warn("proot-distro is not available yet. Ubuntu install skipped.");
    return;
  }

  await run("proot-distro", ["install", "ubuntu"], context);
  logger.success("Ubuntu proot container installed.");
}

module.exports = {
  ensureUbuntuProot,
};
