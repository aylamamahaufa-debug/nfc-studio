export const CARD_CATEGORIES = [
 {id:"identity",name:"Identitas & dokumen",icon:"▣",items:["e-KTP / KTP elektronik","SIM elektronik (Surat Izin Mengemudi)","Paspor elektronik","Kartu identitas pegawai","Kartu pelajar/mahasiswa","Kartu identitas pemerintah"],note:"Identitas digital dapat memakai chip contactless, aplikasi, atau QR. SIM elektronik tidak otomatis berarti kartu NFC."},
 {id:"payment",name:"Pembayaran & uang elektronik",icon:"◈",items:["Mandiri e-money","BCA Flazz","BRIZZI","BNI TapCash","Kartu debit/kredit contactless","Kartu prabayar dan closed-loop"],note:"Saldo/transaksi memerlukan protokol dan otorisasi penerbit. UID bukan data saldo."},
 {id:"transit",name:"Transportasi & tiket",icon:"⇄",items:["KRL Commuter Line","MRT/LRT","Bus dan BRT","Kartu tol","Parkir berlangganan","Tiket event/perjalanan"],note:"Sistem transportasi dapat memakai kartu proprietary; dukungan harus diuji per operator."},
 {id:"access",name:"Akses & keamanan",icon:"⌑",items:["Akses kantor/gedung","Kartu hotel","Apartemen/perumahan","Kartu absensi","Kartu kampus/sekolah","Kartu akses fasilitas"],note:"Aplikasi hanya inspeksi yang diizinkan. Tidak menyediakan kloning, bypass, atau penyalinan kredensial."},
 {id:"membership",name:"Keanggotaan & layanan",icon:"▤",items:["Kartu member/loyalty","Perpustakaan","Rumah sakit/klinik","Kartu pelanggan","Kartu komunitas","Kartu layanan publik"],note:"Data akun biasanya tersimpan di sistem penyedia, bukan terbuka dari UID."},
 {id:"ndef",name:"Tag informasi & otomasi",icon:"⌁",items:["NFC sticker","Tag URL/vCard","Smart poster","Tag konfigurasi Wi-Fi","Pemicu smart home","Tag produk/interaktif"],note:"NDEF dapat dibaca/ditulis bila tag mendukung dan tidak terkunci."},
 {id:"industry",name:"Industri, aset & logistik",icon:"▦",items:["Pelacakan inventaris","Identifikasi alat","Logistik dan gudang","Pemeliharaan aset","Autentikasi produk","Tag sensor industri"],note:"Sebagian menggunakan NFC-V/ISO 15693 atau tag khusus; aplikasi ini menampilkan kemampuan yang diekspos Android."},
 {id:"health",name:"Kesehatan & keselamatan",icon:"＋",items:["Gelang pasien","Identitas sampel","Tag alat medis","Kartu tanggap darurat","Tag informasi alergi (jika diotorisasi)"],note:"Informasi kesehatan bersifat sensitif; jangan simpan atau tampilkan tanpa persetujuan dan kontrol akses."},
 {id:"dev",name:"Pengembangan & pengujian",icon:"⌘",items:["NTAG213/215/216","MIFARE Ultralight","MIFARE Classic","MIFARE DESFire","FeliCa","ISO 15693 / NFC-V","Tag NFC Forum Type 1–5","Kartu uji dan tag kosong"],note:"Nama keluarga chip hanya kandidat berdasarkan karakteristik teknis; identifikasi pasti perlu data/protokol vendor."}
];
export const TECH_INFO = [
 {id:"NfcA",name:"NFC-A",standard:"ISO 14443-A",hint:"Kartu proximity; keluarga chip beragam"},
 {id:"NfcB",name:"NFC-B",standard:"ISO 14443-B",hint:"Smartcard contactless; aplikasi identitas/pembayaran tertentu"},
 {id:"NfcF",name:"NFC-F / FeliCa",standard:"JIS X 6319-4",hint:"Umum pada ekosistem FeliCa"},
 {id:"NfcV",name:"NFC-V",standard:"ISO 15693",hint:"Vicinity/industrial & tag jarak relatif lebih jauh"},
 {id:"IsoDep",name:"ISO-DEP",standard:"ISO 14443-4",hint:"Lapisan komunikasi smartcard; bukan identitas penerbit"},
 {id:"Ndef",name:"NDEF",standard:"NFC Forum",hint:"Format record teks, URL, dan data terstruktur"},
 {id:"MifareClassic",name:"MIFARE Classic",standard:"Proprietary family",hint:"Dukungan Android opsional; tidak tersedia di semua ponsel"},
 {id:"MifareUltralight",name:"MIFARE Ultralight",standard:"Type 2 family",hint:"Tag memori sederhana; akses tergantung konfigurasi"}
];
