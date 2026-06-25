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

  fs.mkdirSync(dirPath, { recursive: true });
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

  fs.copyFileSync(targetPath, backupPath);
  return backupPath;
}

function installFile(sourcePath, targetPath, context) {
  if (!exists(sourcePath)) {
    throw new Error(`Source file missing: ${sourcePath}`);
  }

  ensureDir(path.dirname(targetPath), context);
  const backupPath = backupFile(targetPath, context);

  if (context.dryRun) {
    logger.info(`[dry-run] install ${sourcePath} -> ${targetPath}`);
    return backupPath;
  }

  fs.copyFileSync(sourcePath, targetPath);
  return backupPath;
}

module.exports = {
  backupFile,
  ensureDir,
  exists,
  installFile,
};
