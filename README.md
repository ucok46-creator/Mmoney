# Mmoney

Mmoney adalah aplikasi pencatatan keuangan berbasis web untuk mengelola saldo dompet, pemasukan, pengeluaran, tagihan, statistik, dan target tabungan.

## Fitur

- Login menggunakan email yang tersedia di `data.json`
- Multi-akun tanpa password
- Kelola beberapa dompet
- Tambah, ubah, dan hapus transaksi
- Kelola kategori pemasukan dan pengeluaran
- Kelola tagihan bulanan
- Statistik pemasukan dan pengeluaran
- Kelola target tabungan
- Tema terang dan gelap
- Penyimpanan data lokal menggunakan `localStorage` browser/perangkat

## Teknologi

- HTML
- CSS
- JavaScript
- localStorage browser

Aplikasi dapat digunakan sebagai website statis. Tidak diperlukan database atau server API.

## Struktur Folder

```text
.
├── index.html
├── style.css
├── script.js
├── data.json
├── logo.png
└── vercel.json
```

## Cara Menjalankan Secara Lokal

Buka `index.html` langsung melalui browser, atau jalankan server statis sederhana:

```powershell
npx serve .
```

Lalu buka alamat yang ditampilkan oleh `serve`, biasanya `http://localhost:3000`.

## Deploy ke Vercel

1. Upload folder proyek ke repository GitHub.
2. Import repository di Vercel.
3. Pilih framework `Other` atau deploy sebagai website statis.
4. Vercel tidak memerlukan environment variable atau database.
5. Pastikan `index.html`, `script.js`, `style.css`, `data.json`, dan `logo.png` ikut terunggah.

## Konversi ke APK

Website yang sudah berhasil di-deploy dapat dimasukkan ke Webtoapk atau converter sejenis menggunakan URL Vercel:

```text
https://nama-project.vercel.app
```

## Akun Demo

Masukkan salah satu email berikut pada halaman login:

| Nama | Email |
|---|---|
| Budi | `budi123.com` |
| Jarvis | `jarvis123.com` |
| Andi | `andi123.com` |
| Tony | `tony123.com` |
| Raka | `raka123.com` |

Akun-akan ini tersedia tanpa password.

## Penyimpanan Data

- `data.json` hanya berisi daftar nama dan email akun yang boleh login.
- Semua data keuangan disimpan di `localStorage` browser perangkat.
- Saldo dan perubahan transaksi tidak dikirim ke server atau database.
- Data tidak sinkron antar browser, HP, atau perangkat lain.
- Menghapus data situs/browser dapat menghapus seluruh data Mmoney pada perangkat tersebut.

`localStorage` juga digunakan untuk mengingat akun yang terakhir login.

## Menambah atau Mengubah Akun

Daftar akun dapat diubah pada `data.json` di bagian `users`. Setiap akun memiliki struktur:

```json
{
  "nama": "Nama Akun",
  "email": "email123.com",
  "data": {
    "tema": "terang",
    "dompetAktif": 1,
    "dompet": [
      {
        "id": 1,
        "nama": "Dompet Utama",
        "ikon": "dompet",
        "warna": "mint",
        "saldo": 0
      }
    ],
    "transaksi": [],
    "tagihan": [],
    "target": [],
    "kategori": {
      "out": ["Makan & minuman", "Transportasi", "Belanja", "Tagihan", "Hiburan", "Bioskop"],
      "in": ["Gaji", "Freelance", "Bisnis", "Bonus", "Penjualan", "Hadiah"]
    }
  }
}

```

## Deployment

Untuk mendistribusikan aplikasi ini sebagai aplikasi seluler, gunakan [WebToAPK](https://webtoapk.com/) untuk mengonversi aplikasi web menjadi aplikasi Android.

Ikuti langkah-langkah di situs WebToAPK untuk mengonfigurasi dan mengunduh file APK.

## Catatan

- Aplikasi ini dihosting di Vercel. Perubahan pada kode sumber akan otomatis terdeploy.
- Data disimpan per perangkat menggunakan `localStorage`. Jika aplikasi dibuka di perangkat atau browser lain, data tidak akan tersedia.
