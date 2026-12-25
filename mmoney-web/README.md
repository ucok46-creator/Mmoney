# Mmoney Web

Versi web responsif (Chrome desktop & mobile) dari desain Figma **Mmoney** (`nyoba-aja`).

## Struktur File

```text
mmoney-web/
├── index.html       # Struktur HTML semantik & semua halaman/modal
├── css/
│   └── styles.css   # Design tokens (light/dark), layout bento, komponen & responsif
├── js/
│   ├── data.js      # Konstanta, palet pastel, nama bulan/hari & data awal
│   └── app.js       # State, localStorage, kalender, grafik, modal & CRUD transaksi
├── assets/
│   └── logo.svg     # Logo dompet Mmoney (favicon & ikon)
├── manifest.json    # Konfigurasi dasar Web App / PWA untuk Chrome
└── README.md
```

## Cara Menjalankan di Chrome

1. **Paling cepat:** buka langsung file `index.html` di Google Chrome (double-click).
2. **Dengan server lokal (disarankan untuk PWA / manifest):**
   ```bash
   cd mmoney-web
   python3 -m http.server 8000
   ```
   Lalu buka `http://localhost:8000` di Chrome.

## Fitur Utama

- **Beranda:** Saldo dompet + filter dompet, pintasan catat cepat, target tabungan, kalender tagihan, dan grafik pengeluaran 7 hari terakhir.
- **Tagihan:** Daftar tagihan rutin dengan filter (`Semua`, `Belum bayar`, `Lunas`), centang status bayar, tambah/hapus, dan kalender jatuh tempo.
- **Statistik:** Toggle `Pengeluaran / Pemasukan`, filter bulan & dompet, progress bar per kategori, insight dinamis, pencarian, dan **Detail Transaksi Bento** (edit/hapus).
- **Target Tabungan:** Total terkumpul dinamis, progress bar akurat, buat target baru, dan top-up saldo dari dompet.
- **Kelola Dompet:** Multi dompet dengan pilihan ikon & warna pastel.
- **Akun kamu:** Tema terang/gelap, kelola kategori kustom, ekspor CSV, reset data contoh, dan preview halaman masuk.

> Data disimpan otomatis di `localStorage` browser (`mmoney_web_state_v1`).
