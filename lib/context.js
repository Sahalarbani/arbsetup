const os = require("os");
const path = require("path");

function createContext(argv) {
  const args = new Set(argv);
  const dryRun = args.has("--dry-run");
  const yes = args.has("--yes") || args.has("-y");
  const skipPackages = args.has("--skip-packages");
  const skipUbuntu = args.has("--skip-ubuntu");
  const repoRoot = path.resolve(__dirname, "..");
  const defaultTermuxPrefix = "/data/data/com.termux/files/usr";
  const termuxPrefix = process.env.PREFIX || "";
  const termuxHome = process.env.HOME || os.homedir();
  const ubuntuRootHome =
    process.env.ARBSETUP_UBUNTU_ROOT_HOME ||
    path.join(
      termuxPrefix || defaultTermuxPrefix,
      "var/lib/proot-distro/containers/ubuntu/rootfs/root",
    );

  return {
    args,
    dryRun,
    repoRoot,
    skipPackages,
    skipUbuntu,
    termuxHome,
    termuxPrefix,
    ubuntuRootHome,
    yes,
  };
}

module.exports = {
  createContext,
};
