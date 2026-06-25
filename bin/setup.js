#!/usr/bin/env node

const logger = require("../lib/logger");
const { createContext } = require("../lib/context");
const { setupTermuxPackages } = require("../lib/termux");
const { ensureUbuntuProot } = require("../lib/ubuntu");
const { installTermuxBashrc, installUbuntuBashrc } = require("../lib/dotfiles");

function printHelp() {
  console.log(`arbsetup

Usage:
  npx arbsetup [options]
  npm start -- [options]

Options:
  --dry-run        Show actions without changing files or installing packages
  --skip-packages  Skip Termux pkg update/upgrade/install
  --skip-ubuntu    Skip proot Ubuntu install and Ubuntu .bashrc install
  --help, -h       Show this help

Environment:
  ARBSETUP_UBUNTU_ROOT_HOME  Override Ubuntu proot root home path
`);
}

async function main() {
  const argv = process.argv.slice(2);

  if (argv.includes("--help") || argv.includes("-h")) {
    printHelp();
    return;
  }

  const context = createContext(argv);

  if (context.dryRun) {
    logger.warn("Running in DRY RUN mode. No changes will be made.");
  }

  try {
    await setupTermuxPackages(context);
    await ensureUbuntuProot(context);
    installTermuxBashrc(context);
    installUbuntuBashrc(context);

    logger.step("Finished");
    logger.success("Setup complete!");
  } catch (error) {
    logger.error("Setup halted due to an error.");
    console.error(`\x1b[31m${error.message}\x1b[0m`);
    process.exit(1);
  }
}

main();
