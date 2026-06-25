const path = require("path");
const logger = require("./logger");
const { exists, installFile } = require("./files");

function installTermuxBashrc(context) {
  logger.step("Termux .bashrc");

  const source = path.join(context.repoRoot, "files/termux/bashrc");
  const target = path.join(context.termuxHome, ".bashrc");
  const backupPath = installFile(source, target, context);

  if (backupPath) {
    logger.info(`Previous Termux .bashrc backed up to ${backupPath}`);
  }

  logger.success(`Installed Termux .bashrc to ${target}`);
}

function installUbuntuBashrc(context) {
  logger.step("Ubuntu proot .bashrc");

  if (context.skipUbuntu) {
    logger.warn("Skipping Ubuntu proot setup because --skip-ubuntu was set.");
    return;
  }

  if (!exists(context.ubuntuRootHome)) {
    logger.warn(
      `Ubuntu root home not found: ${context.ubuntuRootHome}. Run proot-distro install ubuntu first, then re-run arbsetup.`,
    );
    return;
  }

  const source = path.join(context.repoRoot, "files/ubuntu/bashrc");
  const target = path.join(context.ubuntuRootHome, ".bashrc");
  const backupPath = installFile(source, target, context);

  if (backupPath) {
    logger.info(`Previous Ubuntu .bashrc backed up to ${backupPath}`);
  }

  logger.success(`Installed Ubuntu proot .bashrc to ${target}`);
}

module.exports = {
  installTermuxBashrc,
  installUbuntuBashrc,
};
