const path = require("path");
const logger = require("./logger");
const { exists, installFile } = require("./files");

function installTermuxBashrc(context) {
  logger.step("Install .bashrc Termux");

  const source = path.join(context.repoRoot, "files/termux/bashrc");
  const target = path.join(context.termuxHome, ".bashrc");
  const backupPath = installFile(source, target, context);

  if (backupPath) {
    logger.info(`File .bashrc Termux lama dibackup ke ${backupPath}`);
  }

  logger.success(`.bashrc Termux berhasil diinstall ke ${target}`);
  return { skipped: false, target, backupPath };
}

function installUbuntuBashrc(context) {
  logger.step("Install .bashrc Ubuntu proot");

  if (context.skipUbuntu) {
    logger.warn("Melewati .bashrc Ubuntu karena flag --skip-ubuntu dipakai.");
    return { skipped: true };
  }

  if (!exists(context.ubuntuRootHome)) {
    logger.warn(
      `Folder root Ubuntu tidak ditemukan: ${context.ubuntuRootHome}. ` +
      "Jalankan 'proot-distro install ubuntu', lalu ulangi arbsetup.",
    );
    return { skipped: true };
  }

  const source = path.join(context.repoRoot, "files/ubuntu/bashrc");
  const target = path.join(context.ubuntuRootHome, ".bashrc");
  const backupPath = installFile(source, target, context);

  if (backupPath) {
    logger.info(`File .bashrc Ubuntu lama dibackup ke ${backupPath}`);
  }

  logger.success(`.bashrc Ubuntu proot berhasil diinstall ke ${target}`);
  return { skipped: false, target, backupPath };
}

module.exports = {
  installTermuxBashrc,
  installUbuntuBashrc,
};
