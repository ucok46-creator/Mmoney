/**
 * Mmoney Web — Konstanta, Palet Warna & Data Awal
 * Sumber desain: Figma (nyoba-aja / Mmoney)
 */

const STORAGE_KEY = 'mmoney_web_state_v1';

const REAL_NOW = new Date();

function formatLocalDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function dateOffset(days) {
  const date = new Date(REAL_NOW.getFullYear(), REAL_NOW.getMonth(), REAL_NOW.getDate() + days);
  return formatLocalDate(date);
}

const TODAY_STR = formatLocalDate(REAL_NOW);
const CURRENT_MONTH_STR = TODAY_STR.slice(0, 7);

const PALETTE = [
  { key: 'mint', bg: 'var(--pastel-mint)', hex: '#dcefe6', bar: '#7ac7a8' },
  { key: 'yellow', bg: 'var(--pastel-yellow)', hex: '#f2e7b5', bar: '#e0c66c' },
  { key: 'blue', bg: 'var(--pastel-blue)', hex: '#cfe5f4', bar: '#7db6db' },
  { key: 'lavender', bg: 'var(--pastel-lavender)', hex: '#dcd7f7', bar: '#a79ae2' },
  { key: 'pink', bg: 'var(--pastel-pink)', hex: '#f2d9df', bar: '#df9aa9' }
];

const WALLET_ICONS = ['▣', '▤', '◆', '◎', '★'];

const DEFAULT_STATE = {
  theme: 'light',
  activeView: 'beranda',
  homeWalletFilter: 'all',
  calYear: REAL_NOW.getFullYear(),
  calMonth: REAL_NOW.getMonth(),
  calSelectedDay: REAL_NOW.getDate(),
  billFilter: 'all',
  statsType: 'expense',
  statsMonth: CURRENT_MONTH_STR,
  statsWallet: 'all',
  statsSearch: '',
  manageCatType: 'expense',
  wallets: [
    { id: 'w1', name: 'Dompet 1', type: 'Dompet pribadi', balance: 6000000, icon: '▣', colorKey: 'mint' },
    { id: 'w2', name: 'Dompet 2', type: 'Bank', balance: 1000000, icon: '▤', colorKey: 'lavender' }
  ],
  categories: {
    expense: [
      { id: 'ce1', name: 'Makan & minuman', colorKey: 'mint' },
      { id: 'ce2', name: 'Transportasi', colorKey: 'blue' },
      { id: 'ce3', name: 'Belanja', colorKey: 'pink' },
      { id: 'ce4', name: 'Tagihan', colorKey: 'lavender' },
      { id: 'ce5', name: 'Hiburan', colorKey: 'yellow' },
      { id: 'ce6', name: 'Bioskop', colorKey: 'pink' }
    ],
    income: [
      { id: 'ci1', name: 'Gaji', colorKey: 'mint' },
      { id: 'ci2', name: 'Freelance', colorKey: 'blue' },
      { id: 'ci3', name: 'Bisnis', colorKey: 'yellow' },
      { id: 'ci4', name: 'Bonus', colorKey: 'lavender' },
      { id: 'ci5', name: 'Penjualan', colorKey: 'mint' },
      { id: 'ci6', name: 'Tabungan', colorKey: 'blue' }
    ]
  },
  transactions: [
    { id: 't1', type: 'expense', category: 'Makan & minuman', title: 'All u can eat', amount: 100000, walletId: 'w1', date: dateOffset(0), time: '11:32', note: 'Makan siang bareng teman' },
    { id: 't2', type: 'expense', category: 'Transportasi', title: 'Transportasi mingguan', amount: 420000, walletId: 'w1', date: dateOffset(-1), time: '08:15', note: 'Isi bensin & tol' },
    { id: 't3', type: 'expense', category: 'Tagihan', title: 'Netflix', amount: 186000, walletId: 'w2', date: dateOffset(-2), time: '19:00', note: 'Paket premium bulanan' },
    { id: 't4', type: 'expense', category: 'Tagihan', title: 'Spotify Premium', amount: 54990, walletId: 'w2', date: dateOffset(-3), time: '09:40', note: 'Langganan musik' },
    { id: 't5', type: 'expense', category: 'Makan & minuman', title: 'Kopi & sarapan', amount: 65000, walletId: 'w1', date: dateOffset(0), time: '07:50', note: '' },
    { id: 't6', type: 'expense', category: 'Belanja', title: 'Belanja bulanan', amount: 580000, walletId: 'w1', date: dateOffset(-5), time: '16:20', note: 'Kebutuhan rumah' },
    { id: 't7', type: 'expense', category: 'Hiburan', title: 'Nonton bioskop', amount: 120000, walletId: 'w1', date: dateOffset(-4), time: '20:10', note: 'Akhir pekan' },
    { id: 't8', type: 'income', category: 'Gaji', title: 'Gaji bulanan', amount: 1000000, walletId: 'w1', date: dateOffset(-3), time: '09:00', note: 'Pemasukan awal bulan' },
    { id: 't9', type: 'income', category: 'Freelance', title: 'Desain landing page', amount: 750000, walletId: 'w2', date: dateOffset(-6), time: '14:30', note: 'Proyek klien' }
  ],
  bills: [
    { id: 'b1', name: 'YouTube Premium', amount: 69000, day: 30, category: 'Langganan', paid: false },
    { id: 'b2', name: 'Spotify Premium', amount: 54990, day: 30, category: 'Langganan', paid: false },
    { id: 'b3', name: 'Internet WiFi', amount: 350000, day: 28, category: 'Utilitas', paid: false },
    { id: 'b4', name: 'Listrik', amount: 450000, day: 25, category: 'Utilitas', paid: false },
    { id: 'b5', name: 'Netflix', amount: 186000, day: 15, category: 'Langganan', paid: true },
    { id: 'b6', name: 'Iuran air & lingkungan', amount: 120000, day: 12, category: 'Rumah', paid: false }
  ],
  goals: [
    { id: 'g1', name: 'Liburan ke Jepang', saved: 32000000, target: 50000000, colorKey: 'yellow' },
    { id: 'g2', name: 'Laptop baru', saved: 5000000, target: 12500000, colorKey: 'blue' },
    { id: 'g3', name: 'Dana darurat', saved: 1000000, target: 5000000, colorKey: 'lavender' }
  ]
};

const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const DOW_SHORT = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
