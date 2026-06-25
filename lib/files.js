const fs = require("fs");
const path = require("path");
const logger = require("./logger");

function exists(targetPath) {
  return fs.existsSync(targetPath);
}

function ensureDir(dirPath, context) {
  if (context.dryRun) {
    logger.info(`[dry-run] mkdir -p ${dirPath}`);
    return;
  }

  try {
    fs.mkdirSync(dirPath, { recursive: true });
  } catch (error) {
    throw new Error(
      `Gagal membuat folder ${dirPath}.\n` +
      `Detail: ${error.message}\n\n` +
      `Solusi: Pastikan script ini dijalankan di dalam lingkungan Termux yang benar, bukan di root HP (su).`
    );
  }
}

function backupFile(targetPath, context) {
  if (!exists(targetPath)) {
    return null;
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = `${targetPath}.arbsetup-backup-${timestamp}`;

  if (context.dryRun) {
    logger.info(`[dry-run] backup ${targetPath} -> ${backupPath}`);
    return backupPath;
  }

  try {
    fs.copyFileSync(targetPath, backupPath);
    return backupPath;
  } catch (error) {
    throw new Error(
      `Gagal membackup file lama: ${targetPath}\n` +
      `Detail: ${error.message}\n\n` +
      `Solusi: File mungkin dikunci oleh proses lain atau tidak ada izin tulis.`
    );
  }
}

function installFile(sourcePath, targetPath, context) {
  if (!exists(sourcePath)) {
    throw new Error(`File sumber hilang/tidak ada: ${sourcePath}`);
  }

  ensureDir(path.dirname(targetPath), context);
  const backupPath = backupFile(targetPath, context);

  if (context.dryRun) {
    logger.info(`[dry-run] install ${sourcePath} -> ${targetPath}`);
    return backupPath;
  }

  try {
    fs.copyFileSync(sourcePath, targetPath);
    return backupPath;
  } catch (error) {
    throw new Error(
      `Gagal mengcopy config ke: ${targetPath}\n` +
      `Detail: ${error.message}\n\n` +
      `Solusi: Pastikan environment proot-ubuntu sudah terinstall sempurna dan kamu punya izin menulis file tersebut.`
    );
  }
}

module.exports = {
  backupFile,
  ensureDir,
  exists,
  installFile,
};
