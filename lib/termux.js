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

async function setupTermuxPackages(context) {
  logger.step("Setup paket Termux");

  if (context.skipPackages) {
    logger.warn("Melewati instalasi paket karena flag --skip-packages dipakai.");
    return { skipped: true };
  }

  if (!isTermux(context)) {
    logger.warn("Environment bukan Termux. Instalasi paket dilewati.");
    return { skipped: true };
  }

  if (!commandExists("pkg")) {
    logger.warn("Perintah 'pkg' tidak ditemukan. Instalasi paket dilewati.");
    return { skipped: true };
  }

  await run("pkg", ["update", "-y"], context);
  await run("pkg", ["install", "-y", ...TERMUX_PACKAGES], context);
  logger.success("Paket Termux berhasil diinstall.");
  return { skipped: false };
}

module.exports = {
  setupTermuxPackages,
};
