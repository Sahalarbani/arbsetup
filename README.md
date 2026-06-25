# arbsetup

One-command setup untuk environment Termux dan proot-distro Ubuntu.
Repository ini menyimpan custom `.bashrc` dan environment config milik Sahal.

## Cara Menggunakan

Jika Termux belum sengaja ter-uninstall atau berada di HP baru, cukup jalankan:

```bash
npx arbsetup
```

Script ini akan otomatis:
1. Memastikan file penyimpanan tersambung (`termux-setup-storage`).
2. Menginstall tools dasar (git, nano, proot-distro).
3. Meng-copy custom `.bashrc` untuk Termux utama.
4. Menginstall Ubuntu via `proot-distro` (jika belum ada).
5. Meng-copy custom `.bashrc` khusus ke *rootfs* Ubuntu proot.

> **Aman digunakan berulang kali.** File `.bashrc` yang sudah ada akan otomatis di-backup terlebih dahulu (format: `.bashrc.backup.<timestamp>`).

## Customisasi (Untuk Owner)

1. Clone repo ini.
2. Edit file `files/termux/bashrc` untuk mengubah tampilan bashrc Termux.
3. Edit file `files/ubuntu/bashrc` untuk mengubah tampilan bashrc Ubuntu proot.
4. Publish perubahan ke npm: `npm publish` (atau update saja repo Git-nya, lalu bisa dijalankan via `npx github:Sahalarbani/arbsetup`).

## Dry Run (Tes Tanpa Eksekusi)

Untuk melihat apa saja yang dilakukan script tanpa mengubah satu file pun di perangkat:

```bash
npx arbsetup --dry-run
```
