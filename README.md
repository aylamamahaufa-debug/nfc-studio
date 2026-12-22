# NFC Studio

Aplikasi web NFC Reader dan Writer berbasis Web NFC API.

## Fitur
- Membaca record NDEF dari tag NFC.
- Menulis record teks dan URL ke tag NFC.
- Riwayat aktivitas lokal di browser.
- Antarmuka responsif untuk Android.

## Menjalankan
Buka `index.html` melalui hosting HTTPS. Web NFC membutuhkan browser yang mendukung Web NFC (umumnya Chrome Android), perangkat dengan NFC, serta izin pengguna.

## Batasan
Web NFC beroperasi pada record NDEF. Aplikasi ini tidak menyediakan akses mentah ke sektor kartu, pembacaan UID arbitrer, bypass proteksi, atau kloning kartu akses/pembayaran.

## Deploy Cloudflare Pages
1. Buka Cloudflare Dashboard → Workers & Pages → Create → Pages.
2. Hubungkan akun GitHub dan pilih repository `nfc-studio`.
3. Untuk proyek statis tanpa proses build: Build command kosong, Build output directory `/`.
4. Deploy. Pastikan situs memakai HTTPS.

Lisensi: MIT.
