# arbsetup

One-command setup untuk environment Termux dan proot-distro Ubuntu milik Sahal.

## Install

Jalankan perintah ini di Termux fresh install:

```bash
npx github:Sahalarbani/arbsetup
```

Tidak perlu clone repo atau publish ke npm. Setiap kali kamu update repo GitHub-nya, perintah ini langsung pakai versi terbaru.

Script akan otomatis:
1. Install tools dasar via `pkg` (git, nodejs, python, openssh, proot-distro, nano, wget, curl).
2. Copy custom `.bashrc` ke home Termux.
3. Install Ubuntu via `proot-distro` (jika belum ada).
4. Copy custom `.bashrc` ke rootfs Ubuntu proot.

> **Aman dijalankan berulang kali.** File `.bashrc` yang sudah ada akan di-backup otomatis sebelum ditimpa (format: `.bashrc.arbsetup-backup-<timestamp>`).

Saat proses instalasi berjalan, arbsetup menampilkan progress bar aktif supaya kamu tahu tool masih jalan. Progress bar ini adalah indikator aktivitas, bukan persen download asli dari `pkg` atau `proot-distro`.

## Flag Opsional

| Flag | Fungsi |
|---|---|
| `--dry-run` | Simulasi tanpa mengubah file apapun |
| `--skip-packages` | Skip `pkg install` |
| `--skip-ubuntu` | Skip setup proot Ubuntu |

Contoh dry run:
```bash
npx github:Sahalarbani/arbsetup --dry-run
```

## Update Config

Untuk mengubah isi `.bashrc`:
1. Edit `files/termux/bashrc` atau `files/ubuntu/bashrc` di repo ini.
2. `git push` ke GitHub.
3. Selesai. Perintah `npx` berikutnya otomatis pakai config terbaru.
