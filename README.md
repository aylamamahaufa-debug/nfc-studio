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
3. Untuk proyek statis tanpa proses build: Build command kosong, Build output directory `.`.
4. Deploy. Pastikan situs memakai HTTPS.

Lisensi: MIT.

## Katalog kategori NFC
Aplikasi menyertakan katalog fungsi kartu: identitas/dokumen, pembayaran, transportasi, akses, keanggotaan/layanan, tag NDEF/otomasi, industri/aset/logistik, kesehatan/keselamatan, serta pengembangan/pengujian.

Klasifikasi hasil pemindaian hanya berupa kandidat berdasarkan teknologi yang dilaporkan Android (NFC-A/B/F/V, ISO-DEP, NDEF, MIFARE jika tersedia). Teknologi dan UID tidak membuktikan merek, penerbit, fungsi, keaslian, atau isi kartu.

### Batas dukungan
- NDEF: baca/tulis record pada tag yang mendukung dan dapat ditulis.
- ISO-DEP dan keluarga kartu: inspeksi teknologi; komunikasi aplikasi lanjutan memerlukan spesifikasi, autentikasi, izin, dan integrasi resmi.
- e-KTP, SIM elektronik, paspor, pembayaran, saldo, transit, dan akses: tidak mengklaim dapat membaca data pribadi/saldo atau memverifikasi keaslian tanpa sistem resmi.
- SIM elektronik dapat berupa kredensial digital/aplikasi/QR atau media fisik; tidak semua SIM merupakan kartu NFC.
- Tidak ada fitur kloning, bypass, ekstraksi kunci, atau penyalinan kredensial akses/pembayaran.
