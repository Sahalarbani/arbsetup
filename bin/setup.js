#!/usr/bin/env node

const logger = require("../lib/logger");
const { createContext } = require("../lib/context");
const { setupTermuxPackages } = require("../lib/termux");
const { ensureUbuntuProot } = require("../lib/ubuntu");
const { installTermuxBashrc, installUbuntuBashrc } = require("../lib/dotfiles");

const { colors } = logger;

function printBanner() {
  console.log(`
${colors.cyan}    _         _     ____       _
   / \\   _ __| |__ / ___|  ___| |_ _   _ _ __
  / _ \\ | '__| '_ \\\\___ \\ / _ \\ __| | | | '_ \\
 / ___ \\| |  | |_) |___) |  __/ |_| |_| | |_) |
/_/   \\_\\_|  |_.__/|____/ \\___|\\__|\\__,_| .__/
                                        |_|${colors.reset}
${colors.dim}  Termux + Ubuntu proot setup by Sahal${colors.reset}
`);
}

function printHelp() {
  console.log(`arbsetup - Setup Termux + Ubuntu proot dalam satu perintah

Usage:
  npx github:Sahalarbani/arbsetup [options]

Options:
  --dry-run        Simulasi tanpa mengubah file
  --skip-packages  Lewati instalasi paket Termux
  --skip-ubuntu    Lewati setup Ubuntu proot
  --help, -h       Tampilkan bantuan ini

Environment:
  ARBSETUP_UBUNTU_ROOT_HOME  Override path home root Ubuntu proot
`);
}

function printSummary(results) {
  const { colors } = logger;
  console.log(`\n${colors.dim}${"=".repeat(50)}${colors.reset}`);
  console.log(`${colors.cyan} RINGKASAN SETUP${colors.reset}`);
  console.log(`${colors.dim}${"=".repeat(50)}${colors.reset}`);

  for (const item of results) {
    let icon;
    let detail = "";
    if (item.status === "ok") {
      icon = `${colors.green}OK${colors.reset}    `;
    } else if (item.status === "skip") {
      icon = `${colors.yellow}SKIP${colors.reset}  `;
    } else {
      icon = `${colors.red}FAIL${colors.reset}  `;
    }

    if (item.backupPath) {
      detail = `\n         ${colors.dim}backup: ${item.backupPath}${colors.reset}`;
    }

    console.log(`  ${icon} ${item.label}${detail}`);
  }

  console.log(`${colors.dim}${"=".repeat(50)}${colors.reset}\n`);
}

async function main() {
  const argv = process.argv.slice(2);

  if (argv.includes("--help") || argv.includes("-h")) {
    printHelp();
    return;
  }

  printBanner();

  const context = createContext(argv);

  if (context.dryRun) {
    logger.warn("Mode DRY RUN aktif. Tidak ada file yang akan diubah.\n");
  }

  const summary = [];

  try {
    // Step 1: Paket Termux
    const pkgResult = await setupTermuxPackages(context);
    summary.push({
      label: "Paket Termux (git, nodejs, python, dll)",
      status: pkgResult.skipped ? "skip" : "ok",
    });

    // Step 2: Ubuntu proot container
    const ubuntuResult = await ensureUbuntuProot(context);
    summary.push({
      label: "Ubuntu proot container",
      status: ubuntuResult.skipped ? "skip" : "ok",
    });

    // Step 3: .bashrc Termux
    const termuxBashrc = installTermuxBashrc(context);
    summary.push({
      label: ".bashrc Termux",
      status: termuxBashrc.skipped ? "skip" : "ok",
      backupPath: termuxBashrc.backupPath || null,
    });

    // Step 4: .bashrc Ubuntu proot
    const ubuntuBashrc = installUbuntuBashrc(context);
    summary.push({
      label: ".bashrc Ubuntu proot",
      status: ubuntuBashrc.skipped ? "skip" : "ok",
      backupPath: ubuntuBashrc.backupPath || null,
    });

    printSummary(summary);
    logger.success("Setup selesai! Restart terminal atau jalankan: source ~/.bashrc");

  } catch (error) {
    // Kalau ada step yang sudah selesai sebelum crash, tetap tampilkan
    if (summary.length > 0) {
      printSummary(summary);
    }
    logger.error("Setup terhenti karena error.");
    console.error(`\n${colors.red}${error.message}${colors.reset}\n`);
    process.exit(1);
  }
}

main();
