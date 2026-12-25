/**
 * Mmoney Web — Logika State, Render UI, Modal & Event Handler
 */

(function () {
  let state = loadState();
  let txDraftType = 'expense';
  let txDraftCat = '';
  let goalDraftColor = 'yellow';
  let walletDraftIcon = '▣';
  let walletDraftColor = 'mint';
  let activeDetailTxId = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const loaded = Object.assign(structuredClone(DEFAULT_STATE), parsed);
        const now = new Date();
        loaded.calYear = now.getFullYear();
        loaded.calMonth = now.getMonth();
        loaded.calSelectedDay = now.getDate();
        loaded.statsMonth = formatLocalDate(now).slice(0, 7);
        return loaded;
      }
    } catch (e) {}
    return structuredClone(DEFAULT_STATE);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function uid(prefix) {
    return prefix + '_' + Math.random().toString(36).slice(2, 9);
  }

  function formatRp(num) {
    const n = Math.round(Number(num) || 0);
    return 'Rp ' + Math.abs(n).toLocaleString('id-ID');
  }

  function formatRpShort(num) {
    const n = Math.abs(Number(num) || 0);
    if (n >= 1000000) return 'Rp ' + (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1).replace('.', ',') + ' jt';
    if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
    return 'Rp ' + n;
  }

  function formatDateId(dateStr) {
    if (!dateStr) return '-';
    const [y, m, d] = dateStr.split('-').map(Number);
    return `${d} ${MONTH_SHORT[(m || 1) - 1]} ${y}`;
  }

  function formatLocalDate(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  function getPalette(key) {
    return PALETTE.find(p => p.key === key) || PALETTE[0];
  }

  function getCatObj(type, name) {
    const list = state.categories[type] || [];
    return list.find(c => c.name === name) || { name, colorKey: 'mint' };
  }

  function getWallet(id) {
    return state.wallets.find(w => w.id === id) || state.wallets[0];
  }

  function toast(msg) {
    const wrap = document.getElementById('toastWrap');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, s => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[s]));
  }

  function startLiveClock() {
    const el = document.getElementById('liveDateTime');
    if (!el) return;

    const update = () => {
      const now = new Date();
      el.textContent = `${now.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Jakarta'
      })} · ${now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZone: 'Asia/Jakarta'
      })} WIB`;
    };

    update();
    setInterval(update, 1000);
  }

  /* ---------------- Theme ---------------- */
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const label = document.getElementById('sidebarThemeLabel');
    if (label) label.textContent = state.theme === 'dark' ? 'Tema gelap' : 'Tema terang';
    document.querySelectorAll('[data-theme-btn]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.themeBtn === state.theme);
    });
  }

  function toggleTheme(force) {
    state.theme = force || (state.theme === 'light' ? 'dark' : 'light');
    applyTheme();
    saveState();
  }

  /* ---------------- Navigation ---------------- */
  function navigate(view) {
    state.activeView = view;
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
    document.querySelectorAll('[data-nav]').forEach(el => {
      if (el.classList.contains('brand')) return;
      el.classList.toggle('active', el.dataset.nav === view);
    });
    saveState();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- Calendar Renderer ---------------- */
  function renderCalendar(targetId) {
    const container = document.getElementById(targetId);
    if (!container) return;

    const year = state.calYear;
    const month = state.calMonth;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const dueMap = {};
    state.bills.forEach(b => {
      const d = Math.min(b.day, daysInMonth);
      if (!dueMap[d]) dueMap[d] = [];
      dueMap[d].push(b);
    });

    let html = `
      <div class="cal-header">
        <span class="cal-month">${MONTH_NAMES[month]} ${year}</span>
        <div style="display:flex;gap:6px;">
          <button class="cal-nav-btn" data-cal-prev type="button" aria-label="Bulan sebelumnya">‹</button>
          <button class="cal-nav-btn" data-cal-next type="button" aria-label="Bulan berikutnya">›</button>
        </div>
      </div>
      <div class="cal-grid">
        ${DOW_SHORT.map(d => `<div class="cal-dow">${d}</div>`).join('')}
    `;

    for (let i = 0; i < firstDay; i++) {
      html += `<div class="cal-day empty"></div>`;
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const billsOnDay = dueMap[d] || [];
      const hasUnpaid = billsOnDay.some(b => !b.paid);
      const now = new Date();
      const isToday = year === now.getFullYear() && month === now.getMonth() && d === now.getDate();
      const isSelected = d === state.calSelectedDay;
      const cls = [
        'cal-day',
        isToday ? 'today' : '',
        billsOnDay.length ? 'has-bill' : '',
        isSelected ? 'selected' : ''
      ].filter(Boolean).join(' ');
      html += `<button type="button" class="${cls}" data-cal-day="${d}" title="${billsOnDay.length ? billsOnDay.map(b => b.name).join(', ') : ''}">${d}${hasUnpaid && !isSelected ? '' : ''}</button>`;
    }

    html += `</div>`;

    const selBills = dueMap[state.calSelectedDay] || [];
    html += `<div class="cal-detail">`;
    if (selBills.length) {
      html += `<div style="font-weight:700;margin-bottom:6px;color:var(--text-primary);">Jatuh tempo ${state.calSelectedDay} ${MONTH_SHORT[month]}</div>`;
      html += selBills.map(b => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;">
          <span>${escapeHtml(b.name)} ${b.paid ? '<span style="color:var(--positive);font-weight:700;">(Lunas)</span>' : ''}</span>
          <span class="tabular" style="font-weight:700;">${formatRp(b.amount)}</span>
        </div>
      `).join('');
    } else {
      html += `<span style="color:var(--text-muted);">Tidak ada tagihan jatuh tempo pada ${state.calSelectedDay} ${MONTH_SHORT[month]}.</span>`;
    }
    html += `</div>`;

    container.innerHTML = html;

    container.querySelector('[data-cal-prev]').onclick = () => {
      state.calMonth--;
      if (state.calMonth < 0) { state.calMonth = 11; state.calYear--; }
      renderCalendar('homeCalendarCard');
      renderCalendar('billsCalendarCard');
    };
    container.querySelector('[data-cal-next]').onclick = () => {
      state.calMonth++;
      if (state.calMonth > 11) { state.calMonth = 0; state.calYear++; }
      renderCalendar('homeCalendarCard');
      renderCalendar('billsCalendarCard');
    };
    container.querySelectorAll('[data-cal-day]').forEach(btn => {
      btn.onclick = () => {
        state.calSelectedDay = Number(btn.dataset.calDay);
        renderCalendar('homeCalendarCard');
        renderCalendar('billsCalendarCard');
      };
    });
  }

  /* ---------------- Weekly Bar Chart ---------------- */
  function renderWeeklyChart(targetId, txList, peakLabelId) {
    const el = document.getElementById(targetId);
    if (!el) return;

    // 7-day window ending today
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      const sum = txList.filter(t => t.date === iso).reduce((s, t) => s + t.amount, 0);
      days.push({ label: DOW_SHORT[dt.getDay()].slice(0, 3), fullLabel: `${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]}`, sum });
    }

    const maxVal = Math.max(...days.map(d => d.sum), 1);
    const peak = days.reduce((best, d) => (d.sum > best.sum ? d : best), days[0]);
    const total = days.reduce((s, d) => s + d.sum, 0);

    if (peakLabelId) {
      const lbl = document.getElementById(peakLabelId);
      if (lbl) {
        if (peakLabelId === 'statsAvgLabel') {
          lbl.textContent = `Rata-rata ${formatRpShort(total / 7)}/hr`;
        } else {
          lbl.textContent = peak.sum > 0 ? `Tertinggi: ${peak.fullLabel}` : 'Belum ada';
        }
      }
    }

    el.innerHTML = days.map(d => {
      const hPct = d.sum > 0 ? Math.max(10, Math.round((d.sum / maxVal) * 86)) : 4;
      const isPeak = d === peak && d.sum > 0;
      const isZero = d.sum === 0;
      return `
        <div class="bar-col ${isPeak ? 'peak' : ''} ${isZero ? 'zero' : ''}" title="${d.fullLabel}: ${formatRp(d.sum)}">
          <div class="bar-val tabular">${d.sum > 0 ? Math.round(d.sum / 1000) + 'k' : '—'}</div>
          <div class="bar-stick" style="height:${hPct}px;"></div>
          <div class="bar-day">${d.label}</div>
        </div>
      `;
    }).join('');
  }

  /* ---------------- Render Beranda ---------------- */
  function renderBeranda() {
    const filterSel = document.getElementById('homeWalletFilter');
    filterSel.innerHTML = `<option value="all">Semua dompet</option>` +
      state.wallets.map(w => `<option value="${w.id}">${escapeHtml(w.name)}</option>`).join('');
    filterSel.value = state.homeWalletFilter === 'all' || state.wallets.some(w => w.id === state.homeWalletFilter)
      ? state.homeWalletFilter : 'all';
    state.homeWalletFilter = filterSel.value;

    const filteredWallets = state.homeWalletFilter === 'all'
      ? state.wallets
      : state.wallets.filter(w => w.id === state.homeWalletFilter);

    const totalBal = filteredWallets.reduce((s, w) => s + Number(w.balance || 0), 0);

    const currentMonth = TODAY_STR.slice(0, 7);
    const monthTx = state.transactions.filter(t =>
      t.date.startsWith(currentMonth) &&
      (state.homeWalletFilter === 'all' || t.walletId === state.homeWalletFilter)
    );
    const monthInc = monthTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const monthExp = monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    document.getElementById('homeHeroBalance').textContent = formatRp(totalBal);
    document.getElementById('homeHeroIncome').textContent = '+ ' + formatRp(monthInc);
    document.getElementById('homeHeroExpense').textContent = '− ' + formatRp(monthExp);

    // Wallet selector grid
    const wGrid = document.getElementById('homeWalletGrid');
    wGrid.innerHTML = state.wallets.map(w => {
      const pal = getPalette(w.colorKey);
      const isSel = state.homeWalletFilter === w.id;
      return `
        <button type="button" class="wallet-card ${isSel ? 'selected' : ''}" data-select-home-wallet="${w.id}">
          <div class="wallet-icon-box" style="background:${pal.bg};">${escapeHtml(w.icon)}</div>
          <div style="min-width:0;">
            <div class="wallet-name">${escapeHtml(w.name)}</div>
            <div class="wallet-type">${escapeHtml(w.type)}</div>
            <div class="wallet-bal tabular">${formatRp(w.balance)}</div>
          </div>
        </button>
      `;
    }).join('');

    wGrid.querySelectorAll('[data-select-home-wallet]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.selectHomeWallet;
        state.homeWalletFilter = state.homeWalletFilter === id ? 'all' : id;
        saveState();
        renderBeranda();
      };
    });

    // Target Preview (top 2)
    const tPrev = document.getElementById('homeTargetPreview');
    tPrev.innerHTML = state.goals.slice(0, 2).map(g => {
      const pct = Math.min(100, Math.round((g.saved / Math.max(g.target, 1)) * 100));
      const pal = getPalette(g.colorKey);
      return `
        <div class="card card-clickable" style="background:${pal.bg};padding:14px 16px;" data-open-topup="${g.id}">
          <div style="font-size:12px;font-weight:700;color:var(--text-secondary);">${escapeHtml(g.name)}</div>
          <div class="tabular" style="font-size:19px;font-weight:800;margin:6px 0 4px;">${formatRpShort(g.target)}</div>
          <div style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:8px;">${pct}% terkumpul</div>
          <div class="progress-track" style="height:7px;background:rgba(255,255,255,0.45);">
            <div class="progress-fill" style="width:${pct}%;background:var(--bg-hero);"></div>
          </div>
        </div>
      `;
    }).join('') || `<div class="empty-state" style="grid-column:1/-1;">Belum ada target tabungan.</div>`;

    tPrev.querySelectorAll('[data-open-topup]').forEach(el => {
      el.onclick = () => openGoalTopupModal(el.dataset.openTopup);
    });

    // Recent Transactions
    const recentTx = state.transactions
      .filter(t => state.homeWalletFilter === 'all' || t.walletId === state.homeWalletFilter)
      .slice()
      .sort((a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')))
      .slice(0, 5);

    renderTxRows(document.getElementById('homeRecentTx'), recentTx);

    // Calendar & Weekly Chart
    renderCalendar('homeCalendarCard');
    const weekExp = state.transactions.filter(t => t.type === 'expense' && (state.homeWalletFilter === 'all' || t.walletId === state.homeWalletFilter));
    renderWeeklyChart('homeWeeklyChart', weekExp, 'homePeakDayLabel');
  }

  function renderTxRows(container, list) {
    if (!list.length) {
      container.innerHTML = `<div class="empty-state">Belum ada transaksi yang cocok. Klik <b>+ Catat transaksi</b> untuk mulai mencatat.</div>`;
      return;
    }
    container.innerHTML = list.map(t => {
      const cat = getCatObj(t.type, t.category);
      const pal = getPalette(cat.colorKey);
      const w = getWallet(t.walletId);
      const isExp = t.type === 'expense';
      return `
        <button type="button" class="tx-row" data-tx-detail="${t.id}">
          <div class="tx-left">
            <div class="tx-badge" style="background:${pal.bg};">${isExp ? '↙' : '↗'}</div>
            <div style="min-width:0;">
              <div class="tx-title">${escapeHtml(t.title || t.category)}</div>
              <div class="tx-meta">
                <span class="tag-pill">${escapeHtml(t.category)}</span>
                <span>${escapeHtml(w ? w.name : '-')}</span>
                <span>·</span>
                <span>${formatDateId(t.date)}</span>
              </div>
            </div>
          </div>
          <div class="tx-amount tabular ${isExp ? 'text-neg' : 'text-pos'}">
            ${isExp ? '−' : '+'} ${formatRp(t.amount)}
          </div>
        </button>
      `;
    }).join('');

    container.querySelectorAll('[data-tx-detail]').forEach(btn => {
      btn.onclick = () => openTxDetailModal(btn.dataset.txDetail);
    });
  }

  /* ---------------- Render Tagihan ---------------- */
  function renderTagihan() {
    const unpaidBills = state.bills.filter(b => !b.paid);
    const total = state.bills.reduce((s, b) => s + Number(b.amount || 0), 0);
    const now = new Date();
    document.getElementById('billsListHeading').textContent =
      `Akan datang · ${now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`;

    document.getElementById('sidebarBillBadge').textContent = unpaidBills.length;
    document.getElementById('billsTotalAmount').textContent = formatRp(total);
    document.getElementById('billsCountText').textContent = `${state.bills.length} tagihan terjadwal · ${unpaidBills.length} belum dibayar`;

    document.querySelectorAll('[data-bill-filter]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.billFilter === state.billFilter);
    });

    const filtered = state.bills
      .filter(b => state.billFilter === 'all' ? true : state.billFilter === 'paid' ? b.paid : !b.paid)
      .slice()
      .sort((a, b) => a.day - b.day);

    const listEl = document.getElementById('billsList');
    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-state">Tidak ada tagihan di filter ini.</div>`;
    } else {
      listEl.innerHTML = filtered.map(b => `
        <div class="bill-card ${b.paid ? 'paid' : ''}">
          <div style="display:flex;align-items:center;gap:12px;min-width:0;">
            <button type="button" class="bill-check ${b.paid ? 'checked' : ''}" data-toggle-bill="${b.id}" aria-label="Tandai lunas">
              ${b.paid ? '✓' : ''}
            </button>
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:14px;${b.paid ? 'text-decoration:line-through;' : ''}">${escapeHtml(b.name)}</div>
              <div style="font-size:12px;color:var(--text-muted);display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                <span class="tag-pill">${escapeHtml(b.category)}</span>
                <span>Jatuh tempo ${b.day} Des</span>
              </div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="tabular" style="font-weight:800;font-size:15px;">${formatRp(b.amount)}</span>
            <button type="button" class="modal-close" style="width:28px;height:28px;font-size:17px;" data-del-bill="${b.id}" title="Hapus tagihan">×</button>
          </div>
        </div>
      `).join('');

      listEl.querySelectorAll('[data-toggle-bill]').forEach(btn => {
        btn.onclick = () => {
          const bill = state.bills.find(x => x.id === btn.dataset.toggleBill);
          if (!bill) return;
          bill.paid = !bill.paid;
          saveState();
          renderTagihan();
          renderCalendar('homeCalendarCard');
          toast(bill.paid ? `${bill.name} ditandai lunas` : `${bill.name} dikembalikan ke belum bayar`);
        };
      });

      listEl.querySelectorAll('[data-del-bill]').forEach(btn => {
        btn.onclick = () => {
          const bill = state.bills.find(x => x.id === btn.dataset.delBill);
          state.bills = state.bills.filter(x => x.id !== btn.dataset.delBill);
          saveState();
          renderTagihan();
          renderCalendar('homeCalendarCard');
          if (bill) toast(`Tagihan ${bill.name} dihapus`);
        };
      });
    }

    renderCalendar('billsCalendarCard');
  }

  /* ---------------- Render Statistik ---------------- */
  function renderStatistik() {
    const now = new Date();
    const currentMonth = formatLocalDate(now).slice(0, 7);
    const previous = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousMonth = formatLocalDate(previous).slice(0, 7);
    const currentOption = document.getElementById('statsCurrentMonthOption');
    const previousOption = document.getElementById('statsPreviousMonthOption');
    currentOption.value = currentMonth;
    currentOption.textContent = now.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
    previousOption.value = previousMonth;
    previousOption.textContent = previous.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });

    const wSel = document.getElementById('statsWalletFilter');
    wSel.innerHTML = `<option value="all">Semua dompet</option>` +
      state.wallets.map(w => `<option value="${w.id}">${escapeHtml(w.name)}</option>`).join('');
    wSel.value = state.statsWallet === 'all' || state.wallets.some(w => w.id === state.statsWallet) ? state.statsWallet : 'all';
    state.statsWallet = wSel.value;

    document.getElementById('statsMonthFilter').value = state.statsMonth;
    document.querySelectorAll('[data-stats-type]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.statsType === state.statsType);
    });

    const baseFiltered = state.transactions.filter(t => {
      if (t.type !== state.statsType) return false;
      if (state.statsMonth !== 'all' && !t.date.startsWith(state.statsMonth)) return false;
      if (state.statsWallet !== 'all' && t.walletId !== state.statsWallet) return false;
      return true;
    });

    const total = baseFiltered.reduce((s, t) => s + t.amount, 0);
    const isExp = state.statsType === 'expense';

    document.getElementById('statsTotalLabel').textContent = isExp ? 'Total pengeluaran' : 'Total pemasukan';
    document.getElementById('statsTotalAmount').textContent = formatRp(total);
    document.getElementById('statsBreakdownTitle').textContent = isExp ? 'Ke mana uangmu pergi?' : 'Dari mana pemasukanmu?';
    document.getElementById('statsTxCountLabel').textContent = `${baseFiltered.length} transaksi`;

    // Comparison vs previous month if viewing the current month
    const cmpEl = document.getElementById('statsTotalCompare');
    if (state.statsMonth === formatLocalDate(now).slice(0, 7)) {
      const previousMonthStr = previousMonth;
      const prevTotal = state.transactions
        .filter(t => t.type === state.statsType && t.date.startsWith(previousMonthStr) && (state.statsWallet === 'all' || t.walletId === state.statsWallet))
        .reduce((s, t) => s + t.amount, 0);
      if (prevTotal > 0) {
        const diff = Math.round(((total - prevTotal) / prevTotal) * 100);
        const arrow = diff <= 0 ? '↓' : '↑';
        cmpEl.textContent = `${arrow} ${Math.abs(diff)}% dari bulan lalu (${formatRpShort(prevTotal)})`;
        cmpEl.className = (isExp ? diff <= 0 : diff >= 0) ? 'text-pos-hero' : 'text-neg-hero';
      } else {
        cmpEl.textContent = `${baseFiltered.length} catatan di bulan ${now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`;
        cmpEl.className = 'text-pos-hero';
      }
    } else {
      cmpEl.textContent = `${baseFiltered.length} catatan transaksi ditampilkan`;
      cmpEl.className = 'text-pos-hero';
    }

    // Group by category
    const catMap = {};
    baseFiltered.forEach(t => {
      catMap[t.category] = (catMap[t.category] || 0) + t.amount;
    });
    const sortedCats = Object.entries(catMap).sort((a, b) => b[1] - a[1]);

    const catList = document.getElementById('statsCategoryList');
    if (!sortedCats.length) {
      catList.innerHTML = `<div class="empty-state">Belum ada data kategori pada periode ini.</div>`;
    } else {
      catList.innerHTML = sortedCats.map(([name, val]) => {
        const pct = total > 0 ? Math.round((val / total) * 100) : 0;
        const cat = getCatObj(state.statsType, name);
        const pal = getPalette(cat.colorKey);
        return `
          <div class="cat-card">
            <div class="cat-row-top">
              <div class="cat-row-name">
                <span class="cat-dot" style="background:${pal.bar};"></span>
                <span>${escapeHtml(name)}</span>
                <span style="font-size:12px;color:var(--text-muted);font-weight:600;">${pct}%</span>
              </div>
              <div class="tabular" style="font-weight:800;font-size:15px;">${formatRpShort(val)}</div>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${Math.max(4, pct)}%;background:${pal.bar};"></div>
            </div>
          </div>
        `;
      }).join('');
    }

    // Dynamic Insight
    const insightEl = document.getElementById('statsInsightText');
    if (sortedCats.length) {
      const [topName, topVal] = sortedCats[0];
      const topPct = total > 0 ? Math.round((topVal / total) * 100) : 0;
      insightEl.textContent = isExp
        ? `${topName} menjadi kategori pengeluaran terbesar (${topPct}% · ${formatRp(topVal)}). Atur batas mingguan supaya budget tetap aman sampai akhir bulan.`
        : `${topName} menjadi sumber pemasukan terbesar (${topPct}% · ${formatRp(topVal)}). Sisihkan sebagian ke Target tabungan agar progres makin cepat!`;
    } else {
      insightEl.textContent = 'Belum ada transaksi di periode ini. Mulai catat transaksi harianmu untuk melihat insight otomatis.';
    }

    // Weekly chart
    renderWeeklyChart('statsWeeklyChart', baseFiltered, 'statsAvgLabel');

    // Search-filtered transaction list
    const q = (state.statsSearch || '').trim().toLowerCase();
    const txSearched = baseFiltered
      .filter(t => !q || `${t.title} ${t.category} ${t.note}`.toLowerCase().includes(q))
      .slice()
      .sort((a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')));

    renderTxRows(document.getElementById('statsTxList'), txSearched);
  }

  /* ---------------- Render Target Tabungan ---------------- */
  function renderTarget() {
    const totalSaved = state.goals.reduce((s, g) => s + Number(g.saved || 0), 0);
    document.getElementById('goalsTotalSaved').textContent = formatRp(totalSaved);
    document.getElementById('goalsSummaryText').textContent = `Dari ${state.goals.length} target aktif`;

    const grid = document.getElementById('goalsGrid');
    if (!state.goals.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">Belum ada target tabungan. Klik <b>+ Buat target</b> untuk memulai.</div>`;
      return;
    }

    grid.innerHTML = state.goals.map(g => {
      const pct = Math.min(100, Math.round((g.saved / Math.max(g.target, 1)) * 100));
      const pal = getPalette(g.colorKey);
      return `
        <div class="goal-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-weight:800;font-size:15px;">${escapeHtml(g.name)}</span>
            <span class="tag-pill" style="background:${pal.bg};">${pct}%</span>
          </div>
          <div class="tabular" style="font-size:24px;font-weight:800;letter-spacing:-0.02em;">${formatRp(g.saved)}</div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%;background:${pal.bar};"></div>
          </div>
          <div style="font-size:12px;color:var(--text-muted);display:flex;justify-content:space-between;">
            <span>Target ${formatRp(g.target)}</span>
            <span>Sisa ${formatRp(Math.max(0, g.target - g.saved))}</span>
          </div>
          <button type="button" class="btn btn-sm" style="margin-top:4px;background:${pal.bg};" data-topup-btn="${g.id}">+ Tambah saldo</button>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-topup-btn]').forEach(btn => {
      btn.onclick = () => openGoalTopupModal(btn.dataset.topupBtn);
    });
  }

  /* ---------------- Render Dompet ---------------- */
  function renderDompet() {
    const total = state.wallets.reduce((s, w) => s + Number(w.balance || 0), 0);
    document.getElementById('walletsTotalBalance').textContent = formatRp(total);
    document.getElementById('walletsCountText').textContent = `${state.wallets.length} dompet terdaftar`;

    const grid = document.getElementById('walletsManageGrid');
    grid.innerHTML = state.wallets.map(w => {
      const pal = getPalette(w.colorKey);
      const isHomeActive = state.homeWalletFilter === w.id;
      return `
        <div class="card" style="background:${pal.bg};display:flex;align-items:center;justify-content:space-between;gap:14px;">
          <div style="display:flex;align-items:center;gap:14px;min-width:0;">
            <div class="wallet-icon-box" style="background:var(--bg-surface);width:44px;height:44px;font-size:20px;">${escapeHtml(w.icon)}</div>
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:16px;">${escapeHtml(w.name)}</div>
              <div style="font-size:12px;color:var(--text-secondary);">${escapeHtml(w.type)}${isHomeActive ? ' · Aktif di Beranda' : ''}</div>
              <div class="tabular" style="font-weight:800;font-size:20px;margin-top:4px;">${formatRp(w.balance)}</div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            <button type="button" class="btn btn-sm" data-edit-wallet="${w.id}">Edit</button>
            <button type="button" class="btn btn-sm" style="background:${isHomeActive ? 'var(--accent)' : 'var(--bg-surface)'};color:${isHomeActive ? '#fff' : 'var(--text-primary)'};" data-pin-wallet="${w.id}">
              ${isHomeActive ? '✓ Aktif' : 'Pilih'}
            </button>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-edit-wallet]').forEach(btn => {
      btn.onclick = () => openWalletModal(btn.dataset.editWallet);
    });
    grid.querySelectorAll('[data-pin-wallet]').forEach(btn => {
      btn.onclick = () => {
        state.homeWalletFilter = state.homeWalletFilter === btn.dataset.pinWallet ? 'all' : btn.dataset.pinWallet;
        saveState();
        renderDompet();
        toast('Filter dompet Beranda diperbarui');
      };
    });
  }

  /* ---------------- Render Profil & Kelola Kategori ---------------- */
  function renderProfil() {
    document.querySelectorAll('[data-manage-cat-type]').forEach(btn => {
      btn.classList.toggle('active-dark', btn.dataset.manageCatType === state.manageCatType);
    });

    const grid = document.getElementById('manageCatGrid');
    const list = state.categories[state.manageCatType] || [];
    grid.innerHTML = list.map(c => {
      const pal = getPalette(c.colorKey);
      return `
        <div class="cat-chip" style="background:${pal.bg};justify-content:space-between;">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(c.name)}</span>
          <button type="button" data-del-cat="${c.id}" style="font-size:15px;color:var(--text-secondary);padding:0 2px;" title="Hapus kategori">×</button>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-del-cat]').forEach(btn => {
      btn.onclick = () => {
        if (list.length <= 1) {
          toast('Minimal harus ada 1 kategori');
          return;
        }
        state.categories[state.manageCatType] = list.filter(c => c.id !== btn.dataset.delCat);
        saveState();
        renderProfil();
        toast('Kategori dihapus');
      };
    });
  }

  /* ---------------- Modals Logic ---------------- */
  function openModal(id) {
    document.getElementById(id).classList.add('open');
  }
  function closeModal(id) {
    document.getElementById(id).classList.remove('open');
  }

  function renderTxCategoryChips() {
    const list = state.categories[txDraftType] || [];
    if (!txDraftCat || !list.some(c => c.name === txDraftCat)) {
      txDraftCat = list[0] ? list[0].name : '';
    }
    const wrap = document.getElementById('txCatChips');
    wrap.innerHTML = list.map(c => {
      const pal = getPalette(c.colorKey);
      return `
        <button type="button" class="cat-chip ${txDraftCat === c.name ? 'selected' : ''}" style="background:${pal.bg};" data-pick-cat="${escapeHtml(c.name)}">
          <span>${escapeHtml(c.name)}</span>
        </button>
      `;
    }).join('');

    wrap.querySelectorAll('[data-pick-cat]').forEach(btn => {
      btn.onclick = () => {
        txDraftCat = btn.dataset.pickCat;
        renderTxCategoryChips();
      };
    });
  }

  function openTxModal(opts = {}) {
    const editTx = opts.editId ? state.transactions.find(t => t.id === opts.editId) : null;
    document.getElementById('modalTxTitle').textContent = editTx ? 'Edit Transaksi' : 'Tambah Transaksi';
    document.getElementById('txEditId').value = editTx ? editTx.id : '';

    txDraftType = editTx ? editTx.type : (opts.type || 'expense');
    txDraftCat = editTx ? editTx.category : (opts.category || '');

    document.querySelectorAll('[data-tx-type]').forEach(btn => {
      btn.classList.toggle('active-dark', btn.dataset.txType === txDraftType);
    });

    const wSel = document.getElementById('txWallet');
    wSel.innerHTML = state.wallets.map(w => `<option value="${w.id}">${escapeHtml(w.name)} (${formatRpShort(w.balance)})</option>`).join('');

    document.getElementById('txAmount').value = editTx ? editTx.amount : '';
    document.getElementById('txDesc').value = editTx ? editTx.title : '';
    document.getElementById('txWallet').value = editTx ? editTx.walletId : (state.homeWalletFilter !== 'all' ? state.homeWalletFilter : state.wallets[0].id);
    document.getElementById('txDate').value = editTx ? editTx.date : TODAY_STR;
    document.getElementById('txNote').value = editTx ? (editTx.note || '') : '';

    renderTxCategoryChips();
    openModal('modalTx');
  }

  function openTxDetailModal(id) {
    const t = state.transactions.find(x => x.id === id);
    if (!t) return;
    activeDetailTxId = id;
    const isExp = t.type === 'expense';
    const w = getWallet(t.walletId);
    const content = document.getElementById('txDetailContent');
    content.innerHTML = `
      <div class="card-hero" style="padding:18px 20px;">
        <div class="card-label">${isExp ? 'Total pengeluaran' : 'Total pemasukan'}</div>
        <div class="hero-amount tabular" style="margin:6px 0 4px;">${isExp ? '−' : '+'}${formatRp(t.amount)}</div>
        <div style="font-size:13px;color:var(--text-hero-muted);">${escapeHtml(t.title || t.category)} · ${formatDateId(t.date)}</div>
      </div>
      <div class="bento-grid-2">
        <div class="bento-tile" style="background:var(--pastel-yellow);">
          <div class="bento-tile-label">Tanggal</div>
          <div class="bento-tile-val">${formatDateId(t.date)}</div>
        </div>
        <div class="bento-tile" style="background:var(--pastel-blue);">
          <div class="bento-tile-label">Jam transaksi</div>
          <div class="bento-tile-val tabular">${escapeHtml(t.time || '12:00')}</div>
        </div>
        <div class="bento-tile" style="background:var(--pastel-mint);">
          <div class="bento-tile-label">Kategori</div>
          <div class="bento-tile-val">${escapeHtml(t.category)}</div>
        </div>
        <div class="bento-tile" style="background:var(--pastel-lavender);">
          <div class="bento-tile-label">${isExp ? 'Dari dompet' : 'Ke dompet'}</div>
          <div class="bento-tile-val">${escapeHtml(w ? w.name : '-')}</div>
        </div>
      </div>
      <div class="bento-tile" style="margin-top:10px;background:var(--bg-surface);">
        <div class="bento-tile-label">Catatan</div>
        <div style="font-size:14px;color:var(--text-primary);">${escapeHtml(t.note || 'Tidak ada catatan.')}</div>
      </div>
      <div style="display:flex;gap:10px;margin-top:18px;">
        <button type="button" class="btn btn-danger" id="btnDetailDelete" style="flex:0 0 110px;">Hapus</button>
        <button type="button" class="btn btn-primary" id="btnDetailEdit" style="flex:1;padding:12px;">Edit transaksi</button>
      </div>
    `;

    content.querySelector('#btnDetailDelete').onclick = () => {
      const wObj = getWallet(t.walletId);
      if (wObj) {
        wObj.balance += (t.type === 'expense' ? t.amount : -t.amount);
      }
      state.transactions = state.transactions.filter(x => x.id !== t.id);
      saveState();
      closeModal('modalTxDetail');
      renderAll();
      toast('Transaksi dihapus & saldo disesuaikan');
    };

    content.querySelector('#btnDetailEdit').onclick = () => {
      closeModal('modalTxDetail');
      openTxModal({ editId: t.id });
    };

    openModal('modalTxDetail');
  }

  function renderSwatches(containerId, selectedKey, onPick) {
    const el = document.getElementById(containerId);
    el.innerHTML = PALETTE.map(p => `
      <button type="button" class="swatch ${selectedKey === p.key ? 'selected' : ''}" style="background:${p.hex};" data-swatch="${p.key}" aria-label="${p.key}"></button>
    `).join('');
    el.querySelectorAll('[data-swatch]').forEach(btn => {
      btn.onclick = () => {
        onPick(btn.dataset.swatch);
        renderSwatches(containerId, btn.dataset.swatch, onPick);
      };
    });
  }

  function openGoalTopupModal(id) {
    const g = state.goals.find(x => x.id === id);
    if (!g) return;
    const pct = Math.min(100, Math.round((g.saved / Math.max(g.target, 1)) * 100));
    const pal = getPalette(g.colorKey);
    document.getElementById('topupGoalId').value = g.id;
    document.getElementById('modalGoalTopupTitle').textContent = g.name;
    document.getElementById('goalTopupHeader').innerHTML = `
      <div class="card" style="background:${pal.bg};padding:14px 16px;">
        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:6px;">
          <span>Terkumpul ${formatRp(g.saved)}</span>
          <span>Target ${formatRp(g.target)} (${pct}%)</span>
        </div>
        <div class="progress-track" style="background:rgba(255,255,255,0.5);">
          <div class="progress-fill" style="width:${pct}%;background:var(--bg-hero);"></div>
        </div>
      </div>
    `;
    document.getElementById('topupAmount').value = '';
    const wSel = document.getElementById('topupWallet');
    wSel.innerHTML = state.wallets.map(w => `<option value="${w.id}">${escapeHtml(w.name)} (${formatRp(w.balance)})</option>`).join('') +
      `<option value="none">Jangan potong saldo dompet</option>`;
    openModal('modalGoalTopup');
  }

  function openWalletModal(editId = '') {
    const w = editId ? state.wallets.find(x => x.id === editId) : null;
    document.getElementById('modalWalletTitle').textContent = w ? `Edit ${w.name}` : 'Tambah dompet';
    document.getElementById('walletEditId').value = w ? w.id : '';
    document.getElementById('walletName').value = w ? w.name : '';
    document.getElementById('walletType').value = w ? w.type : 'Dompet pribadi';
    document.getElementById('walletBalance').value = w ? w.balance : 0;
    document.getElementById('btnDeleteWallet').style.display = w && state.wallets.length > 1 ? 'inline-flex' : 'none';

    walletDraftIcon = w ? w.icon : '▣';
    walletDraftColor = w ? w.colorKey : 'mint';

    const iconWrap = document.getElementById('walletIconChoices');
    const renderIcons = () => {
      iconWrap.innerHTML = WALLET_ICONS.map(ic => `
        <button type="button" class="swatch ${walletDraftIcon === ic ? 'selected' : ''}" style="background:var(--bg-surface-alt);display:flex;align-items:center;justify-content:center;font-size:16px;" data-wicon="${ic}">${ic}</button>
      `).join('');
      iconWrap.querySelectorAll('[data-wicon]').forEach(btn => {
        btn.onclick = () => { walletDraftIcon = btn.dataset.wicon; renderIcons(); };
      });
    };
    renderIcons();
    renderSwatches('walletColorChoices', walletDraftColor, k => walletDraftColor = k);
    openModal('modalWallet');
  }

  function renderAll() {
    applyTheme();
    renderBeranda();
    renderTagihan();
    renderStatistik();
    renderTarget();
    renderDompet();
    renderProfil();
  }

  /* ---------------- Event Wiring ---------------- */
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(el.dataset.nav);
    });
  });

  document.getElementById('btnSidebarAdd').onclick = () => openTxModal();
  document.getElementById('btnMobileAdd').onclick = () => openTxModal();

  document.getElementById('sidebarThemeToggle').onclick = () => toggleTheme();
  document.querySelectorAll('[data-theme-btn]').forEach(btn => {
    btn.onclick = () => toggleTheme(btn.dataset.themeBtn);
  });

  document.getElementById('homeWalletFilter').onchange = (e) => {
    state.homeWalletFilter = e.target.value;
    saveState();
    renderBeranda();
  };

  document.querySelectorAll('[data-bill-filter]').forEach(btn => {
    btn.onclick = () => {
      state.billFilter = btn.dataset.billFilter;
      renderTagihan();
    };
  });

  document.getElementById('statsMonthFilter').onchange = (e) => {
    state.statsMonth = e.target.value;
    renderStatistik();
  };
  document.getElementById('statsWalletFilter').onchange = (e) => {
    state.statsWallet = e.target.value;
    renderStatistik();
  };
  document.getElementById('statsSearchInput').oninput = (e) => {
    state.statsSearch = e.target.value;
    renderStatistik();
  };
  document.querySelectorAll('[data-stats-type]').forEach(btn => {
    btn.onclick = () => {
      state.statsType = btn.dataset.statsType;
      renderStatistik();
    };
  });

  document.querySelectorAll('[data-manage-cat-type]').forEach(btn => {
    btn.onclick = () => {
      state.manageCatType = btn.dataset.manageCatType;
      renderProfil();
    };
  });

  document.getElementById('addCategoryForm').onsubmit = (e) => {
    e.preventDefault();
    const input = document.getElementById('newCatName');
    const name = input.value.trim();
    if (!name) return;
    const list = state.categories[state.manageCatType];
    if (list.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      toast('Kategori sudah ada');
      return;
    }
    const colorKey = PALETTE[list.length % PALETTE.length].key;
    list.push({ id: uid('cat'), name, colorKey });
    input.value = '';
    saveState();
    renderProfil();
    toast(`Kategori "${name}" ditambahkan`);
  };

  document.querySelectorAll('[data-tx-type]').forEach(btn => {
    btn.onclick = () => {
      txDraftType = btn.dataset.txType;
      txDraftCat = '';
      document.querySelectorAll('[data-tx-type]').forEach(b => b.classList.toggle('active-dark', b.dataset.txType === txDraftType));
      renderTxCategoryChips();
    };
  });

  document.querySelectorAll('[data-nom]').forEach(btn => {
    btn.onclick = () => {
      document.getElementById('txAmount').value = btn.dataset.nom;
    };
  });
  document.querySelectorAll('[data-topup]').forEach(btn => {
    btn.onclick = () => {
      document.getElementById('topupAmount').value = btn.dataset.topup;
    };
  });

  document.getElementById('btnQuickManageCat').onclick = () => {
    closeModal('modalTx');
    state.manageCatType = txDraftType;
    navigate('profil');
  };

  document.getElementById('txForm').onsubmit = (e) => {
    e.preventDefault();
    const editId = document.getElementById('txEditId').value;
    const amount = Number(document.getElementById('txAmount').value);
    if (!amount || amount <= 0) { toast('Masukkan nominal yang valid'); return; }
    const walletId = document.getElementById('txWallet').value;
    const title = document.getElementById('txDesc').value.trim() || txDraftCat;
    const date = document.getElementById('txDate').value || TODAY_STR;
    const note = document.getElementById('txNote').value.trim();

    if (editId) {
      const old = state.transactions.find(x => x.id === editId);
      if (old) {
        const oldW = getWallet(old.walletId);
        if (oldW) oldW.balance += (old.type === 'expense' ? old.amount : -old.amount);
        Object.assign(old, { type: txDraftType, category: txDraftCat, title, amount, walletId, date, note });
        const newW = getWallet(walletId);
        if (newW) newW.balance += (txDraftType === 'expense' ? -amount : amount);
      }
      toast('Transaksi berhasil diperbarui');
    } else {
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      state.transactions.unshift({
        id: uid('t'),
        type: txDraftType,
        category: txDraftCat,
        title,
        amount,
        walletId,
        date,
        time,
        note
      });
      const targetW = getWallet(walletId);
      if (targetW) targetW.balance += (txDraftType === 'expense' ? -amount : amount);
      toast(`${txDraftType === 'expense' ? 'Pengeluaran' : 'Pemasukan'} ${formatRp(amount)} tersimpan`);
    }

    saveState();
    closeModal('modalTx');
    renderAll();
  };

  document.getElementById('btnAddBill').onclick = () => {
    document.getElementById('billForm').reset();
    document.getElementById('billDay').value = 25;
    openModal('modalBill');
  };

  document.getElementById('billForm').onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('billName').value.trim();
    const amount = Number(document.getElementById('billAmount').value);
    const day = Math.min(31, Math.max(1, Number(document.getElementById('billDay').value)));
    const category = document.getElementById('billCategory').value;
    state.bills.push({ id: uid('b'), name, amount, day, category, paid: false });
    saveState();
    closeModal('modalBill');
    renderTagihan();
    renderCalendar('homeCalendarCard');
    toast(`Tagihan "${name}" ditambahkan`);
  };

  document.getElementById('btnAddGoal').onclick = () => {
    document.getElementById('goalForm').reset();
    goalDraftColor = 'yellow';
    renderSwatches('goalSwatches', goalDraftColor, k => goalDraftColor = k);
    openModal('modalGoal');
  };

  document.getElementById('goalForm').onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('goalName').value.trim();
    const target = Number(document.getElementById('goalTarget').value);
    const saved = Number(document.getElementById('goalSaved').value) || 0;
    state.goals.push({ id: uid('g'), name, saved, target, colorKey: goalDraftColor });
    saveState();
    closeModal('modalGoal');
    renderAll();
    toast(`Target "${name}" dibuat`);
  };

  document.getElementById('goalTopupForm').onsubmit = (e) => {
    e.preventDefault();
    const id = document.getElementById('topupGoalId').value;
    const amount = Number(document.getElementById('topupAmount').value);
    const walletId = document.getElementById('topupWallet').value;
    const g = state.goals.find(x => x.id === id);
    if (!g || !amount) return;
    g.saved += amount;
    if (walletId !== 'none') {
      const w = getWallet(walletId);
      if (w) w.balance -= amount;
    }
    saveState();
    closeModal('modalGoalTopup');
    renderAll();
    toast(`+ ${formatRp(amount)} ditambahkan ke ${g.name}`);
  };

  document.getElementById('btnDeleteGoal').onclick = () => {
    const id = document.getElementById('topupGoalId').value;
    state.goals = state.goals.filter(x => x.id !== id);
    saveState();
    closeModal('modalGoalTopup');
    renderAll();
    toast('Target tabungan dihapus');
  };

  document.getElementById('btnAddWallet').onclick = () => openWalletModal('');

  document.getElementById('walletForm').onsubmit = (e) => {
    e.preventDefault();
    const editId = document.getElementById('walletEditId').value;
    const name = document.getElementById('walletName').value.trim();
    const type = document.getElementById('walletType').value;
    const balance = Number(document.getElementById('walletBalance').value) || 0;
    if (editId) {
      const w = state.wallets.find(x => x.id === editId);
      if (w) Object.assign(w, { name, type, balance, icon: walletDraftIcon, colorKey: walletDraftColor });
      toast(`Dompet "${name}" diperbarui`);
    } else {
      state.wallets.push({ id: uid('w'), name, type, balance, icon: walletDraftIcon, colorKey: walletDraftColor });
      toast(`Dompet "${name}" ditambahkan`);
    }
    saveState();
    closeModal('modalWallet');
    renderAll();
  };

  document.getElementById('btnDeleteWallet').onclick = () => {
    const editId = document.getElementById('walletEditId').value;
    if (state.wallets.length <= 1) return;
    state.wallets = state.wallets.filter(w => w.id !== editId);
    if (state.homeWalletFilter === editId) state.homeWalletFilter = 'all';
    saveState();
    closeModal('modalWallet');
    renderAll();
    toast('Dompet dihapus');
  };

  document.getElementById('btnOpenLoginPreview').onclick = () => openModal('modalLogin');

  document.getElementById('btnExportCsv').onclick = () => {
    const rows = [['Tanggal', 'Jam', 'Jenis', 'Kategori', 'Keterangan', 'Nominal', 'Dompet', 'Catatan']];
    state.transactions.forEach(t => {
      const w = getWallet(t.walletId);
      rows.push([t.date, t.time || '', t.type === 'expense' ? 'Pengeluaran' : 'Pemasukan', t.category, t.title || '', t.amount, w ? w.name : '', t.note || '']);
    });
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mmoney-transaksi.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast('File CSV berhasil diunduh');
  };

  document.getElementById('btnResetDemo').onclick = () => {
    state.wallets = state.wallets.map(wallet => ({ ...wallet, balance: 0 }));
    state.transactions = [];
    state.bills = [];
    state.goals = [];
    state.homeWalletFilter = 'all';
    state.statsWallet = 'all';
    state.statsSearch = '';
    state.billFilter = 'all';
    activeDetailTxId = null;
    saveState();
    navigate('beranda');
    toast('Semua data berhasil direset');
  };

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.onclick = () => closeModal(btn.dataset.closeModal);
  });

  document.querySelectorAll('.modal-backdrop').forEach(bd => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) bd.classList.remove('open');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
    } else if ((e.key === 'n' || e.key === 'N') && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      openTxModal();
    }
  });

  // Boot
  startLiveClock();
  navigate(state.activeView || 'beranda');
})();
