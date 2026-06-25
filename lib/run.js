const { spawn } = require("child_process");
const { spawnSync } = require("child_process");
const logger = require("./logger");

function commandExists(command) {
  const result = spawnSync("sh", ["-lc", `command -v ${command}`], {
    encoding: "utf8",
    stdio: "ignore",
  });
  return result.status === 0;
}

function getTroubleshootHint(command, errOutput) {
  const out = (errOutput || "").toLowerCase();

  let hint = "";
  if (out.includes("dpkg was interrupted") || out.includes("lock") || out.includes("could not get lock")) {
    hint = 
      "Solusi yang bisa dicoba:\n" +
      "  1. Jalankan: dpkg --configure -a\n" +
      "  2. Tutup semua sesi Termux lain, lalu coba update mandiri: pkg update -y\n" +
      "  3. Kalau masih lock, hapus lock file secara manual, restart Termux, dan jalankan ulang setup.";
  } else if (out.includes("repository is under maintenance") || out.includes("404")) {
    hint = 
      "Solusi yang bisa dicoba:\n" +
      "  Ganti repository Termux dengan menjalankan perintah:\n" +
      "  termux-change-repo\n" +
      "  Lalu pilih 'Main repository' dan mirror yang terdekat.";
  } else if (out.includes("connection reset") || out.includes("download failed")) {
    hint = 
      "Solusi yang bisa dicoba:\n" +
      "  Gagal mendownload paket/rootfs. Pastikan koneksi internet stabil\n" +
      "  atau gunakan VPN, lalu jalankan script ini lagi.";
  } else if (command.includes("proot-distro")) {
    hint = 
      "Solusi yang bisa dicoba:\n" +
      "  Instalasi Ubuntu korup. Jalankan perintah ini untuk membersihkan sisa instalasi:\n" +
      "  proot-distro clear ubuntu\n" +
      "  Kemudian jalankan ulang setup arbsetup.";
  } else if (command.includes("pkg")) {
    hint = 
      "Solusi yang bisa dicoba:\n" +
      "  Pastikan internet stabil. Coba perbarui Termux secara manual:\n" +
      "  pkg update -y";
  } else {
    hint = 
      "Solusi yang bisa dicoba:\n" +
      "  1. Periksa log error di atas\n" +
      "  2. Pastikan storage permission Termux sudah diizinkan dengan menjalankan: termux-setup-storage";
  }
  
  return hint;
}

function run(command, args, context, options = {}) {
  const printable = [command, ...args].join(" ");

  if (context.dryRun) {
    logger.info(`[dry-run] ${printable}`);
    return Promise.resolve();
  }

  const progressBar = new logger.ProgressBar(`Menjalankan: ${printable}`);
  progressBar.start();

  let currentProgress = 0;
  const simInterval = setInterval(() => {
    if (currentProgress < 95) {
      currentProgress += Math.random() * 2; 
      progressBar.update(currentProgress);
    }
  }, 300);

  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd || process.cwd(),
      env: process.env,
      shell: false,
    });

    let stdoutData = "";
    let stderrData = "";

    child.stdout.on("data", (data) => stdoutData += data.toString());
    child.stderr.on("data", (data) => stderrData += data.toString());

    child.on("error", (err) => {
      clearInterval(simInterval);
      progressBar.stop();
      reject(new Error(`Gagal memulai proses: ${command}\n${err.message}\n\n${getTroubleshootHint(command, err.message)}`));
    });

    child.on("close", (code) => {
      clearInterval(simInterval);
      if (code === 0) {
        progressBar.stop(`Selesai: ${printable}`);
        resolve(stdoutData);
      } else {
        progressBar.stop(`Gagal: ${printable}`, "error");
        
        const errLines = stderrData.trim().split("\n").slice(-15).join("\n");
        const outLines = stdoutData.trim().split("\n").slice(-15).join("\n");
        const details = errLines || outLines || "(Tidak ada output error yang diberikan)";
        const hint = getTroubleshootHint(command, stderrData + stdoutData);
        
        reject(new Error(
          `Command gagal dengan exit code ${code}: ${printable}\n\n` +
          `--- Rincian Error (15 baris terakhir) ---\n${details}\n------------------------------------------\n\n` +
          `${hint}`
        ));
      }
    });
  });
}

module.exports = {
  commandExists,
  run,
};
