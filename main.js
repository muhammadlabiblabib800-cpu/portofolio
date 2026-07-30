// Inisialisasi Data Awal jika belum ada
if (!localStorage.getItem('assets')) {
  const initialAssets = [
    { id: '1', name: 'TikTok Affiliate', balance: 1000000 },
    { id: '2', name: 'DANA', balance: 40000 },
    { id: '3', name: 'Bitcoin', balance: 250000 },
    { id: '4', name: 'XRP', balance: 135000 }
  ];
  localStorage.setItem('assets', JSON.stringify(initialAssets));
}

if (!localStorage.getItem('transactions')) {
  localStorage.setItem('transactions', JSON.stringify([]));
}

if (!localStorage.getItem('budgetLimit')) {
  localStorage.setItem('budgetLimit', '2000000');
}

// Simulasi histori portofolio awal untuk Grafik Candlestick
if (!localStorage.getItem('portfolioHistory')) {
  const today = new Date();
  const sampleHistory = [];
  let baseVal = 1350000;
  
  for (let i = 60; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    
    const change = (Math.random() - 0.45) * 50000;
    const open = Math.round(baseVal);
    const close = Math.round(Math.max(1000000, baseVal + change));
    const high = Math.round(Math.max(open, close) + Math.random() * 30000);
    const low = Math.round(Math.min(open, close) - Math.random() * 20000);
    
    sampleHistory.push({ date: dateStr, open, high, low, close });
    baseVal = close;
  }
  localStorage.setItem('portfolioHistory', JSON.stringify(sampleHistory));
}

function applyTheme() {
  const isDark = localStorage.getItem('darkMode') === 'true';
  if (isDark) {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
}
applyTheme();

function formatRupiah(number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(number);
}

function getAssets() { return JSON.parse(localStorage.getItem('assets')) || []; }
function getTransactions() { return JSON.parse(localStorage.getItem('transactions')) || []; }
function getPortfolioHistory() { return JSON.parse(localStorage.getItem('portfolioHistory')) || []; }

function getTotalBalance() {
  return getAssets().reduce((acc, curr) => acc + Number(curr.balance), 0);
}

// Catat Snapshot Portofolio Harian
function updateTodayPortfolioSnapshot() {
  const history = getPortfolioHistory();
  const todayStr = new Date().toISOString().split('T')[0];
  const currentTotal = getTotalBalance();

  const existingIdx = history.findIndex(h => h.date === todayStr);
  if (existingIdx !== -1) {
    const todayData = history[existingIdx];
    todayData.close = currentTotal;
    todayData.high = Math.max(todayData.high, currentTotal);
    todayData.low = Math.min(todayData.low, currentTotal);
  } else {
    const prevClose = history.length > 0 ? history[history.length - 1].close : currentTotal;
    history.push({
      date: todayStr,
      open: prevClose,
      high: Math.max(prevClose, currentTotal),
      low: Math.min(prevClose, currentTotal),
      close: currentTotal
    });
  }
  localStorage.setItem('portfolioHistory', JSON.stringify(history));
}

function addTransaction(type, amount, category, assetId, note, date) {
  const transactions = getTransactions();
  const assets = getAssets();
  
  const assetIndex = assets.findIndex(a => a.id === assetId);
  if (assetIndex === -1) return alert('Aset tidak ditemukan!');

  amount = Number(amount);
  if (type === 'in') {
    assets[assetIndex].balance += amount;
  } else {
    assets[assetIndex].balance -= amount;
  }

  transactions.unshift({
    id: Date.now().toString(),
    type,
    amount,
    category,
    assetName: assets[assetIndex].name,
    note,
    date
  });

  localStorage.setItem('assets', JSON.stringify(assets));
  localStorage.setItem('transactions', JSON.stringify(transactions));
  updateTodayPortfolioSnapshot();
  alert('Transaksi berhasil disimpan!');
}

function updateAssetBalance(assetId, newBalance) {
  const assets = getAssets();
  const idx = assets.findIndex(a => a.id === assetId);
  if (idx !== -1) {
    assets[idx].balance = Number(newBalance);
    localStorage.setItem('assets', JSON.stringify(assets));
    updateTodayPortfolioSnapshot();
    return true;
  }
  return false;
}

function deleteAsset(assetId) {
  let assets = getAssets();
  if (assets.length <= 1) {
    alert('Minimal harus ada 1 aset tersisa!');
    return false;
  }
  assets = assets.filter(a => a.id !== assetId);
  localStorage.setItem('assets', JSON.stringify(assets));
  updateTodayPortfolioSnapshot();
  return true;
}

function resetAllData() {
  if (confirm('Apakah Anda yakin ingin MENGHAPUS SEMUA DATA? Tindakan ini tidak dapat dibatalkan!')) {
    localStorage.clear();
    alert('Semua data berhasil dihapus. Halaman akan dirumat (reload).');
    window.location.href = 'dashboard.html';
  }
}