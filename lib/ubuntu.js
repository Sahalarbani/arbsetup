const logger = require("./logger");
const { commandExists, run } = require("./run");
const { exists } = require("./files");

async function ensureUbuntuProot(context) {
  logger.step("Setup Ubuntu proot container");

  if (context.skipUbuntu) {
    logger.warn("Melewati setup Ubuntu proot karena flag --skip-ubuntu dipakai.");
    return { skipped: true };
  }

  if (exists(context.ubuntuRootHome)) {
    logger.success("Container Ubuntu proot sudah ada.");
    return { skipped: false, preExisting: true };
  }

  if (!commandExists("proot-distro")) {
    logger.warn("Perintah 'proot-distro' tidak ada. Instalasi Ubuntu dilewati.");
    return { skipped: true };
  }

  await run("proot-distro", ["install", "ubuntu"], context);
  logger.success("Container Ubuntu proot berhasil diinstall.");
  return { skipped: false, preExisting: false };
}

module.exports = {
  ensureUbuntuProot,
};
