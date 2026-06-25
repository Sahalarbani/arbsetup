const { spawn, spawnSync } = require("child_process");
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

  if (out.includes("dpkg was interrupted") || out.includes("could not get lock") || /\block\b/.test(out)) {
    return (
      "Solusi yang bisa dicoba:\n" +
      "  1. Jalankan: dpkg --configure -a\n" +
      "  2. Tutup semua sesi Termux lain, lalu coba: pkg update -y\n" +
      "  3. Kalau masih lock, hapus lock file, restart Termux, jalankan ulang setup."
    );
  }
  if (out.includes("repository is under maintenance") || out.includes("404")) {
    return (
      "Solusi yang bisa dicoba:\n" +
      "  Ganti repository Termux:\n" +
      "  termux-change-repo\n" +
      "  Pilih 'Main repository' dan mirror terdekat."
    );
  }
  if (out.includes("connection reset") || out.includes("download failed") || out.includes("unable to resolve host")) {
    return (
      "Solusi yang bisa dicoba:\n" +
      "  Koneksi internet gagal. Pastikan WiFi/data aktif dan stabil,\n" +
      "  atau coba pakai VPN, lalu jalankan ulang."
    );
  }
  if (out.includes("no space left") || out.includes("disk quota")) {
    return (
      "Solusi yang bisa dicoba:\n" +
      "  Storage HP penuh. Hapus file/app yang tidak terpakai,\n" +
      "  lalu jalankan ulang setup."
    );
  }
  if (out.includes("permission denied")) {
    return (
      "Solusi yang bisa dicoba:\n" +
      "  Izin akses ditolak. Pastikan kamu menjalankan ini di Termux biasa,\n" +
      "  bukan dengan 'su' atau root. Coba juga: termux-setup-storage"
    );
  }
  if (command.includes("proot-distro")) {
    return (
      "Solusi yang bisa dicoba:\n" +
      "  Bersihkan instalasi Ubuntu yang korup:\n" +
      "  proot-distro remove ubuntu\n" +
      "  Lalu jalankan ulang setup."
    );
  }
  if (command.includes("pkg")) {
    return (
      "Solusi yang bisa dicoba:\n" +
      "  Coba update manual dulu:\n" +
      "  pkg update -y\n" +
      "  Kalau masih gagal, coba: termux-change-repo"
    );
  }
  return (
    "Solusi yang bisa dicoba:\n" +
    "  1. Periksa log error di atas\n" +
    "  2. Pastikan storage permission diizinkan: termux-setup-storage\n" +
    "  3. Jalankan ulang: npx github:Sahalarbani/arbsetup"
  );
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
      reject(new Error(
        `Gagal memulai proses: ${command}\n${err.message}\n\n` +
        getTroubleshootHint(command, err.message)
      ));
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
        const details = errLines || outLines || "(Tidak ada output dari command)";
        const hint = getTroubleshootHint(command, stderrData + stdoutData);

        reject(new Error(
          `Command gagal (exit code ${code}): ${printable}\n\n` +
          `--- Rincian Error (15 baris terakhir) ---\n${details}\n` +
          `------------------------------------------\n\n` +
          hint
        ));
      }
    });
  });
}

module.exports = {
  commandExists,
  run,
};
