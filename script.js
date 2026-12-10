// =====================================================
// MMONEY WEB (HTML + CSS + JavaScript biasa)
// Urutan file ini:
// 1. Data & penyimpanan   2. Fungsi bantuan   3. Pindah layar
// 4. Gambar tiap layar    5. Pop-up           6. Pasang tombol
// =====================================================

// ===== 1. DATA & PENYIMPANAN =====
// Daftar akun berasal dari data.json. Data keuangan setiap akun disimpan
// hanya di localStorage browser perangkat ini, bukan di server/database.
const KUNCI_SESI = 'mmoney-account-active';
const KUNCI_DATA_AKUN = 'mmoney-account-data-';
const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const BULAN_PENDEK = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

// Warna pastel (bg) dan warna ikon
const WARNA = {
  mint:   { bg: '#bce8d5', ikon: '#3e8f72' },
  lilac:  { bg: '#dcd7f7', ikon: '#7866a0' },
  biru:   { bg: '#cfe5f4', ikon: '#3b7fb0' },
  kuning: { bg: '#f2e7b5', ikon: '#a67c1a' },
  pink:   { bg: '#f2d9df', ikon: '#c75a7f' },
  hijau:  { bg: '#a8dcb9', ikon: '#2f8a55' }
};
const IKON = {
  dompet:  { simbol: '▣', nama: 'Dompet' },
  bank:    { simbol: '▤', nama: 'Bank' },
  ewallet: { simbol: '◈', nama: 'E-wallet' }
};
const WARNA_CHIP = ['#dcefe6', '#dcd7f7', '#d1e5f5', '#f2e8cc', '#f2d9df'];
const KATEGORI_TAGIHAN = ['Internet WiFi', 'Netflix', 'Spotify', 'Kos', 'PLN', 'Lainnya'];
const KATEGORI_TARGET = ['Liburan', 'Gadget', 'Laptop', 'Motor / Mobil', 'Pernikahan', 'Dana darurat', 'Pendidikan', 'Rumah'];

function isoLocal(d) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const t = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + t;
}

// Data contoh fallback hanya dipakai sebelum data akun dimuat.
function dataAwal() {
  const now = new Date();
  const tgl = function (hari) { return isoLocal(new Date(now.getFullYear(), now.getMonth(), hari)); };
  return {
    masuk: false,
    nama: 'Sayyid',
    email: '',
    tema: 'terang',
    dompetAktif: 1,
    dompet: [
      { id: 1, nama: 'Dompet 1', ikon: 'dompet', warna: 'mint',   saldo: 6000000 },
      { id: 2, nama: 'Dompet 2', ikon: 'bank',   warna: 'lilac',  saldo: 1000000 }
    ],
    transaksi: [
      { id: 1, jenis: 'in',  kategori: 'Gaji',            nominal: 1000000, ket: 'Gaji bulanan',  dompetId: 1, tanggal: tgl(1) },
      { id: 2, jenis: 'out', kategori: 'Makan & minuman', nominal: 100000,  ket: 'All u can eat', dompetId: 1, tanggal: tgl(2) },
      { id: 3, jenis: 'out', kategori: 'Transportasi',    nominal: 20000,   ket: 'Parkir',        dompetId: 1, tanggal: tgl(3) },
      { id: 4, jenis: 'in',  kategori: 'Freelance',       nominal: 1000000, ket: 'Proyek desain', dompetId: 2, tanggal: tgl(1) },
      { id: 5, jenis: 'out', kategori: 'Transportasi',    nominal: 214000,  ket: 'Bensin',        dompetId: 2, tanggal: tgl(4) },
      { id: 6, jenis: 'out', kategori: 'Hiburan',         nominal: 186000,  ket: 'Netflix',       dompetId: 2, tanggal: tgl(4) }
    ],
    tagihan: [
      { id: 1, nama: 'YouTube Premium', nominal: 69000,  hari: 30 },
      { id: 2, nama: 'Spotify Premium', nominal: 54990,  hari: 30 },
      { id: 3, nama: 'Internet WiFi',   nominal: 350000, hari: 28 },
      { id: 4, nama: 'Listrik',         nominal: 450000, hari: 25 },
      { id: 5, nama: 'Netflix',         nominal: 186000, hari: 30 }
    ],
    target: [
      { id: 1, nama: 'Liburan ke Jepang', kategori: 'Liburan',      terkumpul: 32000000, tujuan: 50000000, warna: 'kuning' },
      { id: 2, nama: 'Laptop baru',       kategori: 'Laptop',       terkumpul: 5000000,  tujuan: 12500000, warna: 'biru' },
      { id: 3, nama: 'Dana darurat',      kategori: 'Dana darurat', terkumpul: 1000000,  tujuan: 5000000,  warna: 'lilac' }
    ],
    kategori: {
      out: ['Makan & minuman', 'Transportasi', 'Belanja', 'Tagihan', 'Hiburan', 'Bioskop'],
      in:  ['Gaji', 'Freelance', 'Bisnis', 'Bonus', 'Penjualan', 'Hadiah']
    }
  };
}

// Data tiap akun disimpan di localStorage browser. data.json hanya berisi daftar akun awal.
let data = dataAwal();
let semuaUser = [];

function kunciDataAkun(email) {
  return KUNCI_DATA_AKUN + String(email).toLowerCase();
}

function ambilDataLokal(email) {
  try {
    const isi = localStorage.getItem(kunciDataAkun(email));
    return isi ? JSON.parse(isi) : null;
  } catch (e) {
    return null;
  }
}

function akunDenganDataLokal(akun) {
  const isiLokal = ambilDataLokal(akun.email);
  return isiLokal ? { nama: akun.nama, email: akun.email, data: isiLokal } : akun;
}

// Simpan perubahan akun hanya pada browser/perangkat ini.
function simpan() {
  if (!data.email) return;
  const isi = Object.assign({}, data);
  delete isi.masuk;
  delete isi.nama;
  delete isi.email;
  try {
    localStorage.setItem(kunciDataAkun(data.email), JSON.stringify(isi));
  } catch (e) {
    toast('Browser tidak bisa menyimpan data. Cek penyimpanan situs.');
  }
}

// Ambil daftar akun dari data.json secara statis. Berjalan di Vercel tanpa server/database.
async function muatUser() {
  try {
    const res = await fetch('data.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    if (Array.isArray(json.users)) {
      semuaUser = json.users;
    } else if (Array.isArray(json)) {
      semuaUser = json;
    } else if (json && typeof json === 'object' && json.email) {
      semuaUser = [json];
    } else {
      semuaUser = [];
    }
    return true;
  } catch (e) {
    return false;
  }
}

// Ubah satu akun dari data.json jadi data yang dipakai aplikasi.
// Data awal cuma punya "hari" (tanggal di bulan ini). Data yang sudah pernah
// disimpan aplikasi punya "tanggal" lengkap dan id, jadi dipakai apa adanya.
function buatDataAkun(akun) {
  const awal = dataAwal();
  const now = new Date();
  const isi = akun.data || {};
  const dompet = (isi.dompet || []).map(function (d, i) {
    return { id: d.id || (i + 1), nama: d.nama, ikon: d.ikon, warna: d.warna, saldo: d.saldo || 0 };
  });
  const transaksi = (isi.transaksi || []).map(function (t, i) {
    return {
      id: t.id || (i + 1),
      jenis: t.jenis,
      kategori: t.kategori,
      nominal: t.nominal,
      ket: t.ket || '',
      catatan: t.catatan || '',
      dompetId: t.dompetId,
      tanggal: t.tanggal || isoLocal(new Date(now.getFullYear(), now.getMonth(), t.hari || i + 1))
    };
  });
  const tagihan = (isi.tagihan || []).map(function (b, i) {
    return { id: b.id || (i + 1), nama: b.nama, nominal: b.nominal, hari: b.hari, catatan: b.catatan || '' };
  });
  const target = (isi.target || []).map(function (t, i) {
    return { id: t.id || (i + 1), nama: t.nama, kategori: t.kategori, terkumpul: t.terkumpul, tujuan: t.tujuan, warna: t.warna };
  });

  awal.nama = akun.nama;
  awal.email = akun.email;
  awal.masuk = true;
  awal.tema = isi.tema || 'terang';
  if (dompet.length) awal.dompet = dompet;
  const aktif = awal.dompet.find(function (d) { return d.id === isi.dompetAktif; });
  awal.dompetAktif = aktif ? aktif.id : awal.dompet[0].id;
  // Kalau akun punya daftar ini (walau kosong), pakai itu. Jangan balik ke data contoh.
  if (isi.transaksi) awal.transaksi = transaksi;
  if (isi.tagihan) awal.tagihan = tagihan;
  if (isi.target) awal.target = target;
  if (isi.kategori) awal.kategori = isi.kategori;
  return awal;
}

// ===== 2. FUNGSI BANTUAN =====
function $(id) { return document.getElementById(id); }

// 7000000 -> "Rp 7.000.000"
function rupiah(n) { return 'Rp ' + n.toLocaleString('id-ID'); }

// 50000000 -> "Rp 50 jt", 54990 -> "Rp 55 rb"
function singkat(n) {
  if (n >= 1000000) {
    const v = n / 1000000;
    return 'Rp ' + (Number.isInteger(v) ? v : v.toFixed(1).replace('.', ',')) + ' jt';
  }
  if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return 'Rp ' + n;
}

// "Rp 1.500.000" -> 1500000
function parseUang(teks) { return Number(String(teks).replace(/\D/g, '')) || 0; }

function jumlah(daftar) { return daftar.reduce(function (a, t) { return a + t.nominal; }, 0); }
function idBaru() { return Date.now() + Math.floor(Math.random() * 1000); }
function kunciBulan(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }

// Cegah teks buatan user merusak HTML
function esc(teks) {
  return String(teks).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function dompetAktif() {
  return data.dompet.find(function (d) { return d.id === data.dompetAktif; }) || data.dompet[0];
}

let timerToast;
function toast(pesan) {
  $('toast').textContent = pesan;
  $('toast').classList.remove('hidden');
  clearTimeout(timerToast);
  timerToast = setTimeout(function () { $('toast').classList.add('hidden'); }, 2200);
}
function galat(idElemen, pesan) { $(idElemen).textContent = pesan; }

// ===== 3. PINDAH LAYAR =====
const LAYAR_UTAMA = ['home', 'bills', 'stats', 'targets'];
let layarAktif = 'splash';

function stateMmoney(kind, id) {
  return { mmoney: { kind: kind, id: id } };
}

function tampilkanLayar(id, opsi) {
  opsi = opsi || {};
  layarAktif = id;
  document.querySelectorAll('.screen').forEach(function (s) { s.classList.add('hidden'); });
  $(id).classList.remove('hidden');
  $('bottom-nav').classList.toggle('hidden', !LAYAR_UTAMA.includes(id));
  document.querySelectorAll('.nav-item').forEach(function (b) {
    b.classList.toggle('active', b.dataset.screen === id);
  });
  gambarUlang();
  window.scrollTo(0, 0);

  if (opsi.replace) {
    history.replaceState(stateMmoney('screen', id), '', '#screen=' + id);
  } else if (opsi.push !== false) {
    history.pushState(stateMmoney('screen', id), '', '#screen=' + id);
  }
}

function kembaliLayar(idFallback) {
  if (history.state && history.state.mmoney && history.state.mmoney.kind === 'screen') {
    history.back();
  } else {
    tampilkanLayar(idFallback || 'home', { push: true });
  }
}

// Gambar ulang layar yang lagi tampil (dipanggil setelah data berubah)
function gambarUlang() {
  if (layarAktif === 'home') renderHome();
  if (layarAktif === 'bills') renderTagihan();
  if (layarAktif === 'stats') renderStatistik();
  if (layarAktif === 'targets') renderTarget();
  if (layarAktif === 'wallets') renderDompet();
  if (layarAktif === 'profile') renderAkun();
}

// ===== 4. GAMBAR TIAP LAYAR =====

// ---------- Beranda ----------
const sekarang = new Date();
let kalTahun = sekarang.getFullYear();
let kalBulan = sekarang.getMonth();

function renderHome() {
  const now = new Date();
  $('home-date').textContent = now
    .toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase();
  $('home-greet').textContent = 'Halo, ' + data.nama + ' 👋';

  const w = dompetAktif();
  const bln = kunciBulan(now);
  const transaksiDompet = data.transaksi.filter(function (t) { return t.dompetId === w.id && t.tanggal.startsWith(bln); });
  $('home-wallet-top').textContent = w.nama + ' ▾';
  $('home-balance').textContent = rupiah(w.saldo);
  $('home-income').textContent = '+ ' + rupiah(jumlah(transaksiDompet.filter(function (t) { return t.jenis === 'in'; })));
  $('home-expense').textContent = '− ' + rupiah(jumlah(transaksiDompet.filter(function (t) { return t.jenis === 'out'; })));

  // Pilihan dompet
  let html = '';
  data.dompet.forEach(function (d) {
    html +=
      '<button class="wallet' + (d.id === w.id ? ' selected' : '') + '" data-id="' + d.id + '">' +
        '<span class="wallet-icon" style="color:' + WARNA[d.warna].ikon + '">' + IKON[d.ikon].simbol + '</span>' +
        '<span class="wallet-info label"><span class="wallet-name">' + esc(d.nama) + '</span>' +
        '<span class="wallet-balance">' + rupiah(d.saldo) + '</span></span>' +
      '</button>';
  });
  $('home-picker').innerHTML = html;

  // Dua target pertama
  html = '';
  data.target.slice(0, 2).forEach(function (t) {
    const persen = Math.min(100, Math.round(t.terkumpul / t.tujuan * 100));
    html +=
      '<div class="card target" data-target="' + t.id + '" style="background:' + WARNA[t.warna].bg + '">' +
        '<span class="label muted small">' + esc(t.nama) + '</span>' +
        '<span class="label target-amount">' + singkat(t.tujuan) + '</span>' +
        '<span class="label muted">' + persen + '% terkumpul</span>' +
      '</div>';
  });
  $('home-targets').innerHTML = html || '<p class="muted">Belum ada target.</p>';

  renderKalender();
}

function renderKalender() {
  const hariPertama = new Date(kalTahun, kalBulan, 1).getDay();
  const jumlahHari = new Date(kalTahun, kalBulan + 1, 0).getDate();
  const bulanIni = kalTahun === sekarang.getFullYear() && kalBulan === sekarang.getMonth();
  const jatuhTempo = data.tagihan.map(function (b) { return Math.min(b.hari, jumlahHari); });

  $('cal-title').textContent = BULAN[kalBulan] + ' ' + kalTahun;

  let html = '';
  for (let i = 0; i < hariPertama; i++) html += '<span></span>';
  for (let tgl = 1; tgl <= jumlahHari; tgl++) {
    let kelas = 'day';
    if (bulanIni && tgl === sekarang.getDate()) kelas += ' today';
    else if (jatuhTempo.includes(tgl)) kelas += ' due';
    html += '<span class="' + kelas + '">' + tgl + '</span>';
  }
  $('cal-days').innerHTML = html;
}

function gantiBulanKalender(langkah) {
  const d = new Date(kalTahun, kalBulan + langkah, 1);
  kalTahun = d.getFullYear();
  kalBulan = d.getMonth();
  renderKalender();
}

// ---------- Tagihan ----------
function renderTagihan() {
  const now = new Date();
  const total = jumlah(data.tagihan.map(function (b) { return { nominal: b.nominal }; }));
  $('bill-total').textContent = rupiah(total);
  $('bill-count').textContent = data.tagihan.length + ' tagihan terjadwal';
  $('bill-heading').textContent = 'Akan datang · ' + BULAN[now.getMonth()] + ' ' + now.getFullYear();

  const urut = data.tagihan.slice().sort(function (a, b) { return b.hari - a.hari; });
  let html = '';
  urut.forEach(function (b) {
    html +=
      '<div class="card item">' +
        '<div class="item-top"><span class="item-name">' + esc(b.nama) + '</span>' +
        '<span class="item-date">' + b.hari + ' ' + BULAN_PENDEK[now.getMonth()] + '</span></div>' +
        '<div class="item-top"><span class="item-amount">' + rupiah(b.nominal) + '</span>' +
        '<button class="item-del" data-hapus="' + b.id + '">Hapus</button></div>' +
      '</div>';
  });
  $('bill-list').innerHTML = html || '<p class="muted empty">Belum ada tagihan. Tekan "+ Tambah" untuk membuat.</p>';
}

// ---------- Statistik ----------
let statTab = 'out';

function renderStatistik() {
  const now = new Date();
  const bln = kunciBulan(now);
  const lalu = kunciBulan(new Date(now.getFullYear(), now.getMonth() - 1, 1));

  $('stats-month').textContent = BULAN_PENDEK[now.getMonth()] + ' ' + now.getFullYear() + ' ▾';
  $('stats-tab-out').classList.toggle('active', statTab === 'out');
  $('stats-tab-in').classList.toggle('active', statTab === 'in');
  $('stats-total-label').textContent = statTab === 'out' ? 'TOTAL PENGELUARAN' : 'TOTAL PEMASUKAN';

  const semua = data.transaksi.filter(function (t) { return t.jenis === statTab; });
  const bulanIni = semua.filter(function (t) { return t.tanggal.startsWith(bln); });
  const bulanLalu = semua.filter(function (t) { return t.tanggal.startsWith(lalu); });
  const total = jumlah(bulanIni);
  const totalLalu = jumlah(bulanLalu);
  $('stats-total').textContent = rupiah(total);

  // Persen perubahan dari bulan lalu (muncul kalau bulan lalu ada datanya)
  const elDelta = $('stats-delta');
  if (totalLalu > 0) {
    const persen = Math.round((total - totalLalu) / totalLalu * 100);
    elDelta.textContent = (persen <= 0 ? '↓ ' : '↑ ') + Math.abs(persen) + '% dari bulan lalu';
    elDelta.classList.remove('hidden');
  } else {
    elDelta.classList.add('hidden');
  }

  // Kelompokkan per kategori, urut dari yang terbesar
  const perKategori = {};
  bulanIni.forEach(function (t) { perKategori[t.kategori] = (perKategori[t.kategori] || 0) + t.nominal; });
  const baris = Object.keys(perKategori)
    .map(function (k) { return { nama: k, nominal: perKategori[k] }; })
    .sort(function (a, b) { return b.nominal - a.nominal; });

  const warnaBar = ['#bce8d5', '#dcd7f7', '#cfe5f4', '#f2d9df', '#f2e7b5'];
  let html = '';
  bulanIni.slice().sort(function (a, b) { return b.tanggal.localeCompare(a.tanggal); }).forEach(function (t, i) {
    const dompet = data.dompet.find(function (d) { return d.id === t.dompetId; });
    const nominalBar = baris.find(function (b) { return b.nama === t.kategori; });
    const lebar = nominalBar && baris[0] ? Math.max(6, Math.round(nominalBar.nominal / baris[0].nominal * 100)) : 30;
    html +=
      '<button class="card item stats-transaction" data-transaksi="' + t.id + '">' +
        '<div class="item-top"><span class="item-name">' + esc(t.ket || t.kategori) + '</span>' +
        '<span class="item-amount">' + (statTab === 'out' ? '− ' : '+ ') + rupiah(t.nominal) + '</span></div>' +
        '<div class="item-top"><span class="muted small">' + esc(t.kategori) + ' · ' + esc(dompet ? dompet.nama : '') + '</span>' +
        '<span class="item-date">' + t.tanggal.slice(8, 10) + ' ' + BULAN_PENDEK[now.getMonth()] + '</span></div>' +
        '<div class="bar"><div class="bar-fill" style="width:' + lebar + '%;background:' + warnaBar[i % warnaBar.length] + '"></div></div>' +
      '</div>';
  });
  $('stats-list').innerHTML = html || '<p class="muted empty">Belum ada transaksi bulan ini. Tekan + untuk menambah.</p>';

  if (!baris.length) {
    $('stats-insight').textContent = 'Catat transaksi pertamamu supaya insight muncul di sini.';
  } else if (statTab === 'out') {
    $('stats-insight').textContent = baris[0].nama + ' menjadi kategori pengeluaran terbesar. Atur batas mingguan agar budget tetap terjaga.';
  } else {
    $('stats-insight').textContent = baris[0].nama + ' menjadi sumber pemasukan terbesar bulan ini.';
  }
}

// ---------- Target tabungan ----------
function renderTarget() {
  $('target-total').textContent = rupiah(jumlah(data.target.map(function (t) { return { nominal: t.terkumpul }; })));
  let html = '';
  data.target.forEach(function (t) {
    const persen = Math.min(100, Math.round(t.terkumpul / t.tujuan * 100));
    html +=
      '<button class="card item" data-target="' + t.id + '">' +
        '<div class="item-top"><span class="item-name" style="font-size:14px">' + esc(t.nama) + '</span><span>' + persen + '%</span></div>' +
        '<span class="item-amount big22">' + rupiah(t.terkumpul) + '</span>' +
        '<div class="bar"><div class="bar-fill" style="width:' + persen + '%;background:' + WARNA[t.warna].bg + '"></div></div>' +
        '<span class="muted small" style="font-size:12px">Target ' + rupiah(t.tujuan) + '</span>' +
      '</button>';
  });
  $('target-list').innerHTML = html || '<p class="muted empty">Belum ada target. Tekan "+ Buat target".</p>';
}

// ---------- Kelola dompet ----------
function renderDompet() {
  $('wallets-total').textContent = rupiah(jumlah(data.dompet.map(function (d) { return { nominal: d.saldo }; })));
  let html = '';
  data.dompet.forEach(function (d) {
    html +=
      '<div class="card wallet-card' + (d.id === data.dompetAktif ? ' selected' : '') + '" data-id="' + d.id + '" role="button">' +
        '<span class="wallet-icon" style="color:' + WARNA[d.warna].ikon + '">' + IKON[d.ikon].simbol + '</span>' +
        '<span class="grow label"><span class="wallet-name">' + esc(d.nama) + '</span><br>' +
        '<span class="muted small-10">' + IKON[d.ikon].nama + '</span></span>' +
        '<span class="label">' + rupiah(d.saldo) + '</span>' +
        '<button class="label edit" data-edit="' + d.id + '">Edit</button>' +
      '</div>';
  });
  $('wallets-list').innerHTML = html;
}

// ---------- Tambah / edit dompet ----------
let wfId = null;      // id dompet yang diedit (null = dompet baru)
let wfIkon = 'dompet';
let wfWarna = 'mint';

function renderPilihanWarna(idElemen, terpilih) {
  let html = '';
  Object.keys(WARNA).forEach(function (k) {
    html += '<button class="swatch' + (k === terpilih ? ' selected' : '') + '" data-warna="' + k + '" style="background:' + WARNA[k].bg + '" aria-label="' + k + '"></button>';
  });
  $(idElemen).innerHTML = html;
}

function renderFormDompet() {
  let html = '';
  Object.keys(IKON).forEach(function (k) {
    html += '<button class="icon-pick label' + (k === wfIkon ? ' selected' : '') + '" data-ikon="' + k + '"><b>' + IKON[k].simbol + '</b><span class="small-10">' + IKON[k].nama + '</span></button>';
  });
  $('wf-icons').innerHTML = html;
  renderPilihanWarna('wf-colors', wfWarna);
}

function bukaFormDompet(id) {
  wfId = id;
  const d = id ? data.dompet.find(function (x) { return x.id === id; }) : null;
  wfIkon = d ? d.ikon : 'dompet';
  wfWarna = d ? d.warna : 'mint';
  $('wf-title').textContent = d ? 'Edit dompet' : 'Tambah dompet';
  $('wf-name').value = d ? d.nama : '';
  $('wf-saldo').value = d ? 'Rp ' + d.saldo.toLocaleString('id-ID') : '';
  $('wf-error').textContent = '';
  $('btn-wf-hapus').classList.toggle('hidden', !d);
  renderFormDompet();
  tampilkanLayar('wallet-form');
}

function simpanDompet() {
  const nama = $('wf-name').value.trim();
  if (!nama) return galat('wf-error', 'Isi nama dompet dulu.');
  const saldo = parseUang($('wf-saldo').value);
  if (wfId) {
    const d = data.dompet.find(function (x) { return x.id === wfId; });
    d.nama = nama; d.saldo = saldo; d.ikon = wfIkon; d.warna = wfWarna;
  } else {
    data.dompet.push({ id: idBaru(), nama: nama, ikon: wfIkon, warna: wfWarna, saldo: saldo });
  }
  simpan();
  toast('Dompet tersimpan');
  tampilkanLayar('wallets');
}

function hapusDompet() {
  if (data.dompet.length <= 1) return toast('Minimal satu dompet harus tetap ada.');
  if (!confirm('Hapus dompet ini beserta riwayat transaksinya?')) return;
  data.dompet = data.dompet.filter(function (d) { return d.id !== wfId; });
  data.transaksi = data.transaksi.filter(function (t) { return t.dompetId !== wfId; });
  if (data.dompetAktif === wfId) data.dompetAktif = data.dompet[0].id;
  simpan();
  toast('Dompet dihapus');
  tampilkanLayar('wallets');
}

// ---------- Buat target ----------
let tfKat = null;
let tfWarna = 'mint';

function bukaFormTarget() {
  tfKat = null;
  tfWarna = 'mint';
  $('tf-nama').value = '';
  $('tf-nominal').value = '';
  $('tf-error').textContent = '';
  renderFormTarget();
  tampilkanLayar('target-form');
}

function renderFormTarget() {
  let html = '';
  KATEGORI_TARGET.forEach(function (k, i) {
    html += '<button class="chip label' + (k === tfKat ? ' selected' : '') + '" data-kat="' + esc(k) + '" style="background:' + WARNA_CHIP[i % WARNA_CHIP.length] + '">' + esc(k) + '</button>';
  });
  $('tf-kategori').innerHTML = html;
  renderPilihanWarna('tf-colors', tfWarna);
}

function simpanTarget() {
  const nama = $('tf-nama').value.trim() || tfKat;
  const tujuan = parseUang($('tf-nominal').value);
  if (!nama) return galat('tf-error', 'Pilih kategori atau tulis nama target.');
  if (tujuan <= 0) return galat('tf-error', 'Isi nominal target yang lebih dari 0.');
  data.target.push({ id: idBaru(), nama: nama, kategori: tfKat || 'Lainnya', terkumpul: 0, tujuan: tujuan, warna: tfWarna });
  simpan();
  toast('Target tersimpan');
  tampilkanLayar('targets');
}

// ---------- Akun ----------
function renderAkun() {
  $('pf-name').textContent = data.nama;
  $('pf-email').textContent = data.email;
  $('pf-light-state').textContent = data.tema === 'terang' ? 'Aktif' : 'Pilih';
  $('pf-dark-state').textContent = data.tema === 'gelap' ? 'Aktif' : 'Pilih';
}

function setTema(tema) {
  data.tema = tema;
  document.body.dataset.tema = tema === 'gelap' ? 'dark' : 'light';
  simpan();
  renderAkun();
}

// ===== 5. POP-UP =====
function bukaSheet(id, opsi) {
  opsi = opsi || {};
  const overlay = $('overlay');
  overlay.classList.remove('hidden', 'closing');
  overlay.classList.add('open');

  document.querySelectorAll('.sheet').forEach(function (s) {
    s.classList.remove('sheet-open', 'dragging');
    s.style.transform = '';
    s.classList.add('hidden');
  });

  const sheet = $(id);
  sheet.classList.remove('hidden');
  void sheet.offsetWidth;
  sheet.classList.add('sheet-open');

  if (opsi.push !== false) history.pushState(stateMmoney('sheet', id), '', '#popup=' + id);
}

function tutupSheetTanpaRiwayat() {
  const overlay = $('overlay');
  if (overlay.classList.contains('hidden')) return;

  overlay.classList.remove('open');
  overlay.classList.add('closing');
  document.querySelectorAll('.sheet').forEach(function (s) {
    s.classList.remove('sheet-open', 'dragging');
    s.style.transform = '';
  });

  window.clearTimeout(overlay._mmoneyCloseTimer);
  overlay._mmoneyCloseTimer = window.setTimeout(function () {
    overlay.classList.add('hidden');
    overlay.classList.remove('closing');
    document.querySelectorAll('.sheet').forEach(function (s) { s.classList.add('hidden'); });
  }, 240);
}

function tutupSheet() {
  const overlay = $('overlay');
  if (overlay.classList.contains('hidden')) return;

  if (history.state && history.state.mmoney && history.state.mmoney.kind === 'sheet') {
    history.back();
  } else {
    tutupSheetTanpaRiwayat();
  }
}

// Geser bottom sheet ke bawah untuk menutup; geser ke atas untuk memperluas.
function pasangGeserSheet() {
  document.querySelectorAll('.sheet').forEach(function (sheet) {
    let mulaiY = 0;
    let geserY = 0;
    let aktif = false;

    sheet.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      mulaiY = e.touches[0].clientY;
      geserY = 0;
      aktif = sheet.scrollTop <= 2;
    }, { passive: true });

    sheet.addEventListener('touchmove', function (e) {
      if (!aktif || e.touches.length !== 1) return;
      geserY = e.touches[0].clientY - mulaiY;

      if (geserY > 0) {
        sheet.classList.add('dragging');
        sheet.style.transform = 'translateY(' + Math.min(geserY, 260) + 'px)';
      } else if (geserY < -18) {
        sheet.classList.add('dragging');
        sheet.style.transform = 'translateY(' + Math.max(geserY, -120) + 'px)';
      }
    }, { passive: false });

    sheet.addEventListener('touchend', function () {
      if (!aktif) return;
      sheet.classList.remove('dragging');
      if (geserY > 90) {
        sheet.style.transform = 'translateY(100%)';
        window.setTimeout(tutupSheet, 120);
      } else if (geserY < -55) {
        sheet.style.transform = '';
        sheet.classList.add('sheet-expanded');
      } else {
        sheet.style.transform = '';
      }
      aktif = false;
    }, { passive: true });

    // marker
    sheet.addEventListener('touchcancel', function () {
      if (!aktif) return;
      sheet.classList.remove('dragging');
      sheet.style.transform = '';
      aktif = false;
    }, { passive: true });
  });
}

// Isi <select> dompet
function isiPilihanDompet(idSelect, terpilihId) {
  let html = '';
  data.dompet.forEach(function (d) { html += '<option value="' + d.id + '"' + (d.id === terpilihId ? ' selected' : '') + '>' + esc(d.nama) + ' · ' + rupiah(d.saldo) + '</option>'; });
  $(idSelect).innerHTML = html;
}

// Tambah transaksi
let trxJenis = 'out'; let trxKat = null;
function bukaTransaksi() {
  trxJenis = 'out'; trxKat = null; $('trx-nominal').value = ''; $('trx-ket').value = ''; $('trx-catatan').value = '';
  $('trx-tanggal').value = isoLocal(new Date()); $('trx-error').textContent = ''; isiPilihanDompet('trx-dompet', data.dompetAktif); renderTransaksi(); bukaSheet('sheet-trx');
}
function renderTransaksi() {
  $('trx-tab-out').classList.toggle('active', trxJenis === 'out'); $('trx-tab-in').classList.toggle('active', trxJenis === 'in');
  let html = ''; data.kategori[trxJenis].forEach(function (k, i) { html += '<button class="chip label' + (k === trxKat ? ' selected' : '') + '" data-kat="' + esc(k) + '" style="background:' + WARNA_CHIP[i % WARNA_CHIP.length] + '">' + esc(k) + '</button>'; }); $('trx-kategori').innerHTML = html;
}
function simpanTransaksi() {
  const nominal = parseUang($('trx-nominal').value); if (!trxKat) return galat('trx-error', 'Pilih kategori dulu.'); if (nominal <= 0) return galat('trx-error', 'Isi nominal yang lebih dari 0.');
  const w = data.dompet.find(function (d) { return d.id === Number($('trx-dompet').value); }); if (trxJenis === 'out' && nominal > w.saldo) return galat('trx-error', 'Saldo tidak cukup.');
  data.transaksi.push({ id: idBaru(), jenis: trxJenis, kategori: trxKat, nominal: nominal, ket: $('trx-ket').value.trim(), catatan: $('trx-catatan').value.trim(), dompetId: w.id, tanggal: $('trx-tanggal').value || isoLocal(new Date()) }); w.saldo += trxJenis === 'in' ? nominal : -nominal;
  simpan(); tutupSheet(); gambarUlang(); toast('Transaksi tersimpan');
}

// Kelola kategori
let katJenis = 'out';
function bukaKelolaKategori() { katJenis = trxJenis; $('kat-add-row').classList.add('hidden'); $('kat-input').value = ''; renderKelolaKategori(); bukaSheet('sheet-kat'); }
function renderKelolaKategori() {
  $('kat-tab-out').classList.toggle('active', katJenis === 'out'); $('kat-tab-in').classList.toggle('active', katJenis === 'in'); $('kat-label').textContent = katJenis === 'out' ? 'KATEGORI PENGELUARAN' : 'KATEGORI PEMASUKAN';
  let html = ''; data.kategori[katJenis].forEach(function (k, i) { html += '<span class="chip label" style="background:' + WARNA_CHIP[i % WARNA_CHIP.length] + '">' + esc(k) + '<button class="x" data-hapus-kat="' + esc(k) + '">🗑</button></span>'; }); $('kat-list').innerHTML = html;
}

// Tagihan
let billKat = null; let billHari = null;
function bukaTagihan() { billKat = null; billHari = null; $('bill-custom').value = ''; $('bill-nominal').value = ''; $('bill-catatan').value = ''; $('bill-error').textContent = ''; renderFormTagihan(); bukaSheet('sheet-bill'); }
function renderFormTagihan() {
  let html = ''; KATEGORI_TAGIHAN.forEach(function (k, i) { html += '<button class="chip label' + (k === billKat ? ' selected' : '') + '" data-kat="' + esc(k) + '" style="background:' + WARNA_CHIP[i % WARNA_CHIP.length] + '">' + esc(k) + '</button>'; }); $('bill-kategori').innerHTML = html;
  html = ''; for (let h = 1; h <= 31; h++) html += '<button class="pick-day' + (h === billHari ? ' selected' : '') + '" data-hari="' + h + '">' + h + '</button>'; $('bill-hari').innerHTML = html;
}
function simpanTagihan() {
  const custom = $('bill-custom').value.trim(); const nama = custom || (billKat && billKat !== 'Lainnya' ? billKat : ''); const nominal = parseUang($('bill-nominal').value);
  if (!nama) return galat('bill-error', 'Pilih kategori atau tulis nama tagihan.'); if (nominal <= 0) return galat('bill-error', 'Isi nominal yang lebih dari 0.'); if (!billHari) return galat('bill-error', 'Pilih tanggal jatuh tempo.');
  data.tagihan.push({ id: idBaru(), nama: nama, nominal: nominal, hari: billHari, catatan: $('bill-catatan').value.trim() }); simpan(); tutupSheet(); gambarUlang(); toast('Tagihan tersimpan');
}

// Saldo tabungan
let saldoTargetId = null;
function bukaSaldo(id) { saldoTargetId = id; const t = data.target.find(function (x) { return x.id === id; }); const persen = Math.min(100, Math.round(t.terkumpul / t.tujuan * 100)); $('saldo-nama').textContent = t.nama; $('saldo-kategori').textContent = t.kategori.toUpperCase(); $('saldo-icon').style.background = WARNA[t.warna].bg; $('saldo-icon').style.color = WARNA[t.warna].ikon; $('saldo-terkumpul').textContent = rupiah(t.terkumpul); $('saldo-target').textContent = rupiah(t.tujuan); $('saldo-bar').style.width = persen + '%'; $('saldo-bar').style.background = WARNA[t.warna].bg; $('saldo-nominal').value = ''; $('saldo-catatan').value = ''; $('saldo-tanggal').value = isoLocal(new Date()); $('saldo-error').textContent = ''; isiPilihanDompet('saldo-dompet', data.dompetAktif); bukaSheet('sheet-saldo'); }
function simpanSaldo() { const nominal = parseUang($('saldo-nominal').value); const w = data.dompet.find(function (d) { return d.id === Number($('saldo-dompet').value); }); const t = data.target.find(function (x) { return x.id === saldoTargetId; }); if (nominal <= 0) return galat('saldo-error', 'Isi nominal.'); if (nominal > w.saldo) return galat('saldo-error', 'Saldo tidak cukup.'); w.saldo -= nominal; t.terkumpul += nominal; data.transaksi.push({ id: idBaru(), jenis: 'out', kategori: 'Tabungan', nominal: nominal, ket: t.nama, catatan: $('saldo-catatan').value.trim(), dompetId: w.id, tanggal: $('saldo-tanggal').value || isoLocal(new Date()) }); simpan(); tutupSheet(); gambarUlang(); toast('Saldo tabungan ditambahkan'); }
function hapusTargetDariSaldo() { const t = data.target.find(function (x) { return x.id === saldoTargetId; }); if (!t) return; data.target = data.target.filter(function (x) { return x.id !== saldoTargetId; }); simpan(); tutupSheet(); gambarUlang(); toast('Target dihapus'); }

// Detail & edit transaksi statistik
let editTransaksiId = null; let editJenis = 'out'; let editKat = null;
function bukaDetailTransaksi(id) { const t = data.transaksi.find(function (x) { return x.id === id; }); if (!t) return; editTransaksiId = id; const d = data.dompet.find(function (w) { return w.id === t.dompetId; }); const date = new Date(t.tanggal + 'T12:00:00'); $('detail-jenis').textContent = t.jenis === 'out' ? 'TOTAL PENGELUARAN' : 'TOTAL PEMASUKAN'; $('detail-nominal').textContent = rupiah(t.nominal); $('detail-ket').textContent = t.ket || t.kategori; $('detail-tanggal').textContent = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); $('detail-jam').textContent = '11:32'; $('detail-kategori').textContent = t.kategori; $('detail-dompet').textContent = d ? d.nama : '-'; $('detail-catatan').textContent = t.catatan || '-'; bukaSheet('sheet-detail-trx'); }
function renderEditTransaksi() { $('edit-tab-out').classList.toggle('active', editJenis === 'out'); $('edit-tab-in').classList.toggle('active', editJenis === 'in'); let html = ''; data.kategori[editJenis].forEach(function (k, i) { html += '<button type="button" class="chip label' + (k === editKat ? ' selected' : '') + '" data-edit-kat="' + esc(k) + '" style="background:' + WARNA_CHIP[i % WARNA_CHIP.length] + '">' + esc(k) + '</button>'; }); $('edit-kategori').innerHTML = html; }
function bukaEditTransaksi() { const t = data.transaksi.find(function (x) { return x.id === editTransaksiId; }); if (!t) return; editJenis = t.jenis; editKat = t.kategori; $('edit-nominal').value = 'Rp ' + t.nominal.toLocaleString('id-ID'); $('edit-tanggal').value = t.tanggal; $('edit-ket').value = t.ket || ''; isiPilihanDompet('edit-dompet', t.dompetId); renderEditTransaksi(); bukaSheet('sheet-edit-trx'); }
function simpanEditTransaksi() { const t = data.transaksi.find(function (x) { return x.id === editTransaksiId; }); if (!t) return; const nominal = parseUang($('edit-nominal').value); if (nominal <= 0) return toast('Isi nominal yang lebih dari 0.'); if (!editKat) return toast('Pilih kategori dulu.'); const lama = data.dompet.find(function (d) { return d.id === t.dompetId; }); const baru = data.dompet.find(function (d) { return d.id === Number($('edit-dompet').value); }); if (lama) lama.saldo += t.jenis === 'in' ? -t.nominal : t.nominal; t.jenis = editJenis; t.kategori = editKat; t.nominal = nominal; t.ket = $('edit-ket').value.trim(); t.tanggal = $('edit-tanggal').value || t.tanggal; t.dompetId = baru.id; baru.saldo += editJenis === 'in' ? nominal : -nominal; simpan(); tutupSheet(); gambarUlang(); toast('Transaksi diperbarui'); }
function hapusDetailTransaksi() { const t = data.transaksi.find(function (x) { return x.id === editTransaksiId; }); if (!t) return; const d = data.dompet.find(function (w) { return w.id === t.dompetId; }); if (d) d.saldo += t.jenis === 'in' ? -t.nominal : t.nominal; data.transaksi = data.transaksi.filter(function (x) { return x.id !== editTransaksiId; }); simpan(); tutupSheet(); gambarUlang(); toast('Transaksi dihapus'); }

// Pasang tombol
function pasang() {
  window.addEventListener('popstate', function (event) {
    const state = event.state && event.state.mmoney ? event.state.mmoney : null;

    if (state && state.kind === 'sheet') {
      bukaSheet(state.id, { push: false });
      return;
    }

    if (!$('overlay').classList.contains('hidden')) {
      tutupSheetTanpaRiwayat();
    }

    if (state && state.kind === 'screen') {
      tampilkanLayar(state.id, { replace: true });
    }
  });

  function masuk(akun) {
    const akunAktif = akunDenganDataLokal(akun);
    data = buatDataAkun(akunAktif);
    localStorage.setItem(KUNCI_SESI, akun.email);
    document.body.dataset.tema = data.tema === 'gelap' ? 'dark' : 'light';
    tampilkanLayar('home');
  }

  $('btn-email-lanjut').addEventListener('click', async function () {
    const email = $('email-input').value.trim().toLowerCase();
    if (!email) return $('email-hint').textContent = 'Isi email terlebih dahulu.';
    if (!(await muatUser())) return $('email-hint').textContent = 'Daftar akun tidak dapat dimuat.';
    const akun = semuaUser.find(function (item) { return item.email.toLowerCase() === email; });
    if (!akun) return $('email-hint').textContent = 'Email tidak terdaftar.';
    masuk(akun);
  });
  $('email-input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') $('btn-email-lanjut').click();
  });

  document.querySelectorAll('.nav-item').forEach(function (b) {
    b.addEventListener('click', function () { tampilkanLayar(b.dataset.screen); });
  });

  $('btn-plus').addEventListener('click', bukaTransaksi);
  $('btn-avatar').addEventListener('click', function () { tampilkanLayar('profile'); });
  $('btn-kelola').addEventListener('click', function () { tampilkanLayar('wallets'); });
  $('btn-lihat-target').addEventListener('click', function () { tampilkanLayar('targets'); });
  $('btn-tambah-tagihan').addEventListener('click', bukaTagihan);
  $('btn-buat-target').addEventListener('click', bukaFormTarget);
  $('btn-tambah-dompet').addEventListener('click', function () { bukaFormDompet(null); });

  $('cal-prev').addEventListener('click', function () { gantiBulanKalender(-1); });
  $('cal-next').addEventListener('click', function () { gantiBulanKalender(1); });

  $('stats-tab-out').addEventListener('click', function () { statTab = 'out'; renderStatistik(); });
  $('stats-tab-in').addEventListener('click', function () { statTab = 'in'; renderStatistik(); });
  $('stats-list').addEventListener('click', function (e) {
    const kartu = e.target.closest('[data-transaksi]');
    if (kartu) bukaDetailTransaksi(Number(kartu.dataset.transaksi));
  });

  $('detail-edit').addEventListener('click', bukaEditTransaksi);
  $('detail-hapus').addEventListener('click', hapusDetailTransaksi);
  $('edit-batal').addEventListener('click', function () { history.back(); });
  $('edit-simpan').addEventListener('click', simpanEditTransaksi);
  $('edit-kategori').addEventListener('click', function (e) {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    editKat = chip.dataset.editKat;
    renderEditTransaksi();
  });
  $('edit-tab-out').addEventListener('click', function () { editJenis = 'out'; editKat = null; renderEditTransaksi(); });
  $('edit-tab-in').addEventListener('click', function () { editJenis = 'in'; editKat = null; renderEditTransaksi(); });

  $('overlay').addEventListener('click', function (e) { if (e.target === $('overlay')) tutupSheet(); });
  document.querySelectorAll('[data-tutup]').forEach(function (b) { b.addEventListener('click', tutupSheet); });

  $('trx-tab-out').addEventListener('click', function () { trxJenis = 'out'; trxKat = null; renderTransaksi(); });
  $('trx-tab-in').addEventListener('click', function () { trxJenis = 'in'; trxKat = null; renderTransaksi(); });
  $('trx-kategori').addEventListener('click', function (e) {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    trxKat = chip.dataset.kat;
    renderTransaksi();
  });
  $('trx-kelola').addEventListener('click', bukaKelolaKategori);
  $('trx-simpan').addEventListener('click', simpanTransaksi);

  // Kelola kategori
  $('kat-kembali').addEventListener('click', function () { history.back(); });
  $('kat-tab-out').addEventListener('click', function () { katJenis = 'out'; renderKelolaKategori(); });
  $('kat-tab-in').addEventListener('click', function () { katJenis = 'in'; renderKelolaKategori(); });
  $('kat-tambah').addEventListener('click', function () {
    $('kat-add-row').classList.toggle('hidden');
    if (!$('kat-add-row').classList.contains('hidden')) $('kat-input').focus();
  });
  $('kat-simpan-baru').addEventListener('click', function () {
    const nama = $('kat-input').value.trim();
    if (!nama) return toast('Isi nama kategori.');
    if (!data.kategori[katJenis].includes(nama)) data.kategori[katJenis].push(nama);
    $('kat-input').value = '';
    $('kat-add-row').classList.add('hidden');
    if (katJenis === trxJenis) renderTransaksi();
    renderKelolaKategori();
    simpan();
  });
  $('kat-list').addEventListener('click', function (e) {
    const tombol = e.target.closest('[data-hapus-kat]');
    if (!tombol) return;
    const nama = tombol.dataset.hapusKat;
    if (!confirm('Hapus kategori "' + nama + '"?')) return;
    data.kategori[katJenis] = data.kategori[katJenis].filter(function (k) { return k !== nama; });
    if (trxKat === nama) trxKat = null;
    renderKelolaKategori();
    if (katJenis === trxJenis) renderTransaksi();
    simpan();
  });

  // Tagihan
  $('bill-kategori').addEventListener('click', function (e) {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    billKat = chip.dataset.kat;
    renderFormTagihan();
  });
  $('bill-hari').addEventListener('click', function (e) {
    const day = e.target.closest('[data-hari]');
    if (!day) return;
    billHari = Number(day.dataset.hari);
    renderFormTagihan();
  });
  $('bill-simpan').addEventListener('click', simpanTagihan);
  $('bill-list').addEventListener('click', function (e) {
    const tombol = e.target.closest('[data-hapus]');
    if (!tombol) return;
    data.tagihan = data.tagihan.filter(function (b) { return b.id !== Number(tombol.dataset.hapus); });
    simpan();
    renderTagihan();
    renderKalender();
    toast('Tagihan dihapus');
  });

  // Target tabungan
  $('target-list').addEventListener('click', function (e) {
    const kartu = e.target.closest('[data-target]');
    if (kartu) bukaSaldo(Number(kartu.dataset.target));
  });
  $('home-targets').addEventListener('click', function (e) {
    const kartu = e.target.closest('[data-target]');
    if (kartu) bukaSaldo(Number(kartu.dataset.target));
  });
  $('saldo-simpan').addEventListener('click', simpanSaldo);
  $('saldo-hapus').addEventListener('click', hapusTargetDariSaldo);
  $('btn-tf-back').addEventListener('click', function () { kembaliLayar('targets'); });
  $('tf-kategori').addEventListener('click', function (e) {
    const chip = e.target.closest('[data-kat]');
    if (!chip) return;
    tfKat = chip.dataset.kat;
    $('tf-nama').value = '';
    renderFormTarget();
  });
  $('tf-colors').addEventListener('click', function (e) {
    const swatch = e.target.closest('[data-warna]');
    if (!swatch) return;
    tfWarna = swatch.dataset.warna;
    renderPilihanWarna('tf-colors', tfWarna);
  });
  $('btn-tf-simpan').addEventListener('click', simpanTarget);

  // Dompet
  $('btn-wallets-back').addEventListener('click', function () { kembaliLayar('home'); });
  $('wallets-list').addEventListener('click', function (e) {
    const edit = e.target.closest('[data-edit]');
    if (edit) return bukaFormDompet(Number(edit.dataset.edit));
    const kartu = e.target.closest('[data-id]');
    if (!kartu) return;
    data.dompetAktif = Number(kartu.dataset.id);
    simpan();
    renderDompet();
    renderHome();
    toast('Dompet aktif diperbarui');
  });
  $('btn-wf-back').addEventListener('click', function () { kembaliLayar('wallets'); });
  $('wf-icons').addEventListener('click', function (e) {
    const ikon = e.target.closest('[data-ikon]');
    if (!ikon) return;
    wfIkon = ikon.dataset.ikon;
    renderFormDompet();
  });
  $('wf-colors').addEventListener('click', function (e) {
    const swatch = e.target.closest('[data-warna]');
    if (!swatch) return;
    wfWarna = swatch.dataset.warna;
    renderPilihanWarna('wf-colors', wfWarna);
  });
  $('btn-wf-simpan').addEventListener('click', simpanDompet);
  $('btn-wf-hapus').addEventListener('click', hapusDompet);

  // Akun
  $('btn-profile-close').addEventListener('click', function () { kembaliLayar('home'); });
  $('pf-theme-light').addEventListener('click', function () { setTema('terang'); });
  $('pf-theme-dark').addEventListener('click', function () { setTema('gelap'); });
  $('pf-settings').addEventListener('click', function () {
    toast('Pengaturan umum sudah memakai akun kamu.');
  });
  $('pf-account').addEventListener('click', function () {
    const namaBaru = prompt('Nama akun:', data.nama);
    if (namaBaru === null) return;
    const nama = namaBaru.trim();
    if (!nama) return toast('Nama tidak boleh kosong.');
    data.nama = nama;
    simpan();
    renderAkun();
    renderHome();
    toast('Nama akun diperbarui');
  });
  $('btn-logout').addEventListener('click', function () {
    if (!confirm('Keluar dari akun ini?')) return;
    localStorage.removeItem(KUNCI_SESI);
    data = dataAwal();
    document.body.dataset.tema = 'light';
    $('email-input').value = '';
    $('email-input').setAttribute('autocomplete', 'off');
    tampilkanLayar('email', { replace: true });
  });

  document.addEventListener('input', function (e) {
    if (!e.target.classList.contains('uang')) return;
    const n = parseUang(e.target.value);
    e.target.value = n ? 'Rp ' + n.toLocaleString('id-ID') : '';
  });
}

(async function jalankan() {
  const berhasil = await muatUser();
  const emailSesi = localStorage.getItem(KUNCI_SESI);
  let akunSesi = berhasil && emailSesi
    ? semuaUser.find(function (item) { return item.email.toLowerCase() === emailSesi.toLowerCase(); })
    : null;

  if (akunSesi) {
    akunSesi = akunDenganDataLokal(akunSesi);
    data = buatDataAkun(akunSesi);
  }

  document.body.dataset.tema = data.tema === 'gelap' ? 'dark' : 'light';
  pasang();
  pasangGeserSheet();
  const emailInput = $('email-input');
  emailInput.value = '';
  emailInput.setAttribute('autocomplete', 'off');
  tampilkanLayar('splash', { replace: true });
  setTimeout(function () {
    const splash = $('splash');
    splash.classList.add('leaving');
    setTimeout(function () {
      if (!akunSesi) {
        $('email-input').value = '';
        $('email-input').setAttribute('autocomplete', 'off');
      }
      tampilkanLayar(akunSesi ? 'home' : 'email', { replace: true });
    }, 350);
  }, 1400);
})();
