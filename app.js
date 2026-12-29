document.addEventListener('DOMContentLoaded', () => {
    // --- STATE & LOCALSTORAGE ---
    let state = {
        streak: parseInt(localStorage.getItem('habitcore_streak')) || parseInt(localStorage.getItem('abdulhay_streak')) || 14,
        bestStreak: parseInt(localStorage.getItem('habitcore_best_streak')) || parseInt(localStorage.getItem('abdulhay_best_streak')) || 28,
        freezeCount: parseInt(localStorage.getItem('habitcore_freeze')) || parseInt(localStorage.getItem('abdulhay_freeze')) || 2,
        completedPomos: parseInt(localStorage.getItem('habitcore_pomos')) || parseInt(localStorage.getItem('abdulhay_pomos')) || 5,
        totalFocusMinutes: parseInt(localStorage.getItem('habitcore_focus_mins')) || parseInt(localStorage.getItem('abdulhay_focus_mins')) || 125,
        theme: localStorage.getItem('habitcore_theme') || localStorage.getItem('abdulhay_theme') || 'dark',
        mood: localStorage.getItem('habitcore_mood') || localStorage.getItem('abdulhay_mood') || '5',
        reflection: localStorage.getItem('habitcore_reflection') || localStorage.getItem('abdulhay_reflection') || 'Zo\'r fokus bo\'ldi va barcha vazifalar bajarildi!',
        xp: parseInt(localStorage.getItem('habitcore_xp')) || 1420,
        vacationMode: localStorage.getItem('habitcore_vacation') === 'true',
        top3: JSON.parse(localStorage.getItem('habitcore_top3')) || [
            { id: 1, text: "LeetCode 2 ta masala yechish", done: true },
            { id: 2, text: "30 bet kitob o'qish", done: false },
            { id: 3, text: "Sport mashg'uloti (5 km)", done: true }
        ],
        habits: JSON.parse(localStorage.getItem('habitcore_habits')) || JSON.parse(localStorage.getItem('abdulhay_habits')) || [
            { id: 1, name: "Ertalabki yugurish (5 km)", category: "Sport", timeOfDay: "Tonggi", frequency: "Har kuni", type: "check", targetGoal: 1, currentCount: 1, unit: "", streak: 14, bestStreak: 28, completed: true, history30: Array(30).fill(1), subtasks: [{text: "Kiyinish", done: true}, {text: "Yugurish", done: true}] },
            { id: 2, name: "Algoritmlar va LeetCode", category: "O'rganish", timeOfDay: "Kunduzgi", frequency: "Har kuni", type: "check", targetGoal: 1, currentCount: 1, unit: "", streak: 14, bestStreak: 25, completed: true, history30: Array(30).fill(1), subtasks: [{text: "IDE ochish", done: true}, {text: "2 ta masala", done: true}] },
            { id: 3, name: "Ingliz tili (Advanced listening)", category: "Tillar", timeOfDay: "Kechki", frequency: "Hafta kunlari", type: "check", targetGoal: 1, currentCount: 0, unit: "", streak: 8, bestStreak: 18, completed: false, history30: [1,1,1,0,1,1,1,0,1,1,1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,0], subtasks: [{text: "Podcast tinglash", done: false}] },
            { id: 4, name: "Suv ichish normasi", category: "Sog'liq", timeOfDay: "Istalgan vaqt", frequency: "Har kuni", type: "counter", targetGoal: 8, currentCount: 8, unit: "stakan", streak: 19, bestStreak: 30, completed: true, history30: Array(30).fill(1), subtasks: [] },
            { id: 5, name: "Kechki kitob mutolaasi", category: "Ko'nikma & Ijod", timeOfDay: "Kechki", frequency: "Har kuni", type: "counter", targetGoal: 30, currentCount: 20, unit: "bet", streak: 5, bestStreak: 12, completed: false, history30: [0,1,1,1,0,1,1,0,1,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,0,1,1,0,0], subtasks: [] }
        ],
        history: JSON.parse(localStorage.getItem('habitcore_history')) || JSON.parse(localStorage.getItem('abdulhay_history')) || generateDefaultHistory()
    };

    function saveState() {
        if (typeof sortHabitsAlpha === 'function') sortHabitsAlpha();
        localStorage.setItem('habitcore_streak', state.streak);
        localStorage.setItem('habitcore_best_streak', state.bestStreak);
        localStorage.setItem('habitcore_freeze', state.freezeCount);
        localStorage.setItem('habitcore_pomos', state.completedPomos);
        localStorage.setItem('habitcore_focus_mins', state.totalFocusMinutes);
        localStorage.setItem('habitcore_theme', state.theme);
        localStorage.setItem('habitcore_mood', state.mood);
        localStorage.setItem('habitcore_reflection', state.reflection);
        localStorage.setItem('habitcore_xp', state.xp);
        localStorage.setItem('habitcore_vacation', state.vacationMode);
        localStorage.setItem('habitcore_top3', JSON.stringify(state.top3));
        localStorage.setItem('habitcore_habits', JSON.stringify(state.habits));
        localStorage.setItem('habitcore_history', JSON.stringify(state.history));
        if (state.challengesState) localStorage.setItem('habitcore_challenges', JSON.stringify(state.challengesState));
    }


    // ===== BOSHLANISH SANASI, KUNLIK JURNAL (v3) =====
    function pad2(n) { return String(n).padStart(2, '0'); }
    // Kun hisobi: Toshkent vaqti (UTC+5) bo'yicha yangi kun ERTALAB 05:00 da boshlanadi.
    function habitNow() {
        const DAY_TZ_OFFSET = 5;   // Toshkent = UTC+5
        const DAY_START_HOUR = 5;  // yangi kun boshlanish soati (ertalab 05:00)
        const u = new Date(Date.now() + (DAY_TZ_OFFSET - DAY_START_HOUR) * 3600000);
        return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), u.getUTCHours(), u.getUTCMinutes(), u.getUTCSeconds());
    }
    function localDate(d) { d = d || habitNow(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
    function getStartDate() { try { return localStorage.getItem('habitcore_start_date') || '2026-12-21'; } catch (e) { return '2026-12-21'; } }
    function beforeStart(d) { return (d || localDate()) < getStartDate(); }
    // ----- TA'TIL DAVRLARI (sana oralig'i): kiritish yopiladi, statistikaga kirmaydi, streak saqlanadi -----
    function loadVacations() { try { const v = JSON.parse(localStorage.getItem('habitcore_vacations')); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
    function saveVacations(list) { try { localStorage.setItem('habitcore_vacations', JSON.stringify(list)); } catch (e) { console.error(e); } }
    function getVacation(d) { d = d || localDate(); return loadVacations().find(v => d >= v.from && d <= v.to) || null; }
    function isVacationDay(d) { return !!getVacation(d); }
    function addDaysStr(s, n) { const [y, m, dd] = s.split('-').map(Number); return localDate(new Date(y, m - 1, dd + n)); }
    function fmtShort(s) { const [y, m, dd] = s.split('-').map(Number); return dd + '-' + ['yan','fev','mar','apr','may','iyn','iyl','avg','sen','okt','noy','dek'][m - 1]; }
    function inactiveToday() { return beforeStart() || isVacationDay(); }
    function renderVacationBanner() {
        const wb = document.querySelector('.welcome-banner'); if (!wb || !wb.parentNode) return;
        let b = document.getElementById('vacationBanner'); const v = getVacation();
        if (!v) { if (b) b.remove(); return; }
        if (!b) { b = document.createElement('div'); b.id = 'vacationBanner';
            b.style.cssText = "background:rgba(59,130,246,0.1); border:1px solid rgba(59,130,246,0.4); color:#60a5fa; padding:0.8rem 1rem; border-radius:12px; margin-bottom:1rem; font-weight:600;";
            wb.parentNode.insertBefore(b, wb); }
        b.innerHTML = `<i class="fa-solid fa-umbrella-beach"></i> Ta'til: ${fmtShort(v.from)} – ${fmtShort(v.to)}. Bu kunlarda odat kiritilmaydi, natija hisobga olinmaydi, streak saqlanadi.`;
    }
    function renderVacationList() {
        const box = document.getElementById('vacationListBox'); if (!box) return;
        const list = loadVacations().sort((a, b) => a.from.localeCompare(b.from));
        box.innerHTML = list.length ? list.map(v => `<div style="display:flex; justify-content:space-between; align-items:center; padding:0.4rem 0; border-bottom:1px solid var(--border-color);"><span>🌴 ${v.from} → ${v.to}</span><button class="btn-secondary-sm" onclick="removeVacation('${v.id}')">O'chirish</button></div>`).join('') : '<div style="color:var(--text-muted); font-size:0.85rem;">Ta\'til davri yo\'q</div>';
    }
    window.removeVacation = function (id) { saveVacations(loadVacations().filter(v => v.id !== id)); renderVacationList(); renderAll(); showToast("Ta'til davri o'chirildi", "success"); };

    function loadXpHist() { try { return JSON.parse(localStorage.getItem('habitcore_xp_history')) || {}; } catch (e) { return {}; } }
    function saveXpHist(h) { try { localStorage.setItem('habitcore_xp_history', JSON.stringify(h)); } catch (e) { console.error(e); } }
    function habitMax(h) { return (h.counterLevels && h.counterLevels.length) ? h.counterLevels[h.counterLevels.length - 1] : (h.targetGoal || 1); }
    function isDone(h) { return h.type === 'counter' ? (!!h.completed || (h.currentCount || 0) >= habitMax(h)) : !!h.completed; }
    function guardStart() {
        if (beforeStart()) { showToast("Tizim " + getStartDate() + " dan boshlanadi. Hozircha belgilab bo'lmaydi.", "error"); return true; }
        const v = getVacation();
        if (v) { showToast("🌴 Ta'til davri (" + fmtShort(v.from) + " – " + fmtShort(v.to) + "): bu kunlarda odat kiritib bo'lmaydi.", "error"); return true; }
        return false;
    }
    // Demo ma'lumotni bir martalik tozalash (zaxira bilan)
    (function () {
        try {
            if (localStorage.getItem('habitcore_start_migrated_v1')) return;
            const bk = {};
            Object.keys(localStorage).filter(k => k.startsWith('habitcore_') || k.startsWith('abdulhay_')).forEach(k => bk[k] = localStorage.getItem(k));
            localStorage.setItem('habitcore_demo_backup', JSON.stringify(bk));
            state.streak = 0; state.bestStreak = 0; state.completedPomos = 0; state.totalFocusMinutes = 0; state.xp = 0; state.history = {};
            state.reflection = '';
            state.habits.forEach(h => {
                h.streak = 0; h.bestStreak = 0; h.completed = false;
                if (h.type === 'counter') h.currentCount = 0;
                if (Array.isArray(h.history30)) h.history30 = h.history30.map(() => 0);
                if (Array.isArray(h.subtasks)) h.subtasks.forEach(s => s.done = false);
            });
            localStorage.removeItem('habitcore_xp_history'); localStorage.removeItem('habitcore_anti_events');
            localStorage.setItem('habitcore_start_date', getStartDate());
            localStorage.setItem('habitcore_last_date', localDate());
            saveState();
            localStorage.setItem('habitcore_start_migrated_v1', '1');
        } catch (e) { console.error('Migratsiya xatosi', e); }
    })();

    function rolloverIfNewDay() {
        try {
            const t = localDate(), last = localStorage.getItem('habitcore_last_date');
            if (last === t) return false;
            localStorage.setItem('habitcore_last_date', t);
            if (!last) return false;
            // Kechagi natija updateTodayXP orqali xp_history ga allaqachon yozilgan. Endi yangi kun uchun tozalaymiz.
            let skipped = 0;
            for (let x = addDaysStr(last, 1); x < t; x = addDaysStr(x, 1)) { if (!isVacationDay(x)) skipped++; }
            const lastWasActive = last >= getStartDate() && !isVacationDay(last);
            state.habits.forEach(h => {
                if (lastWasActive && !state.vacationMode && (!isDone(h) || skipped > 0)) h.streak = 0;
                h.completed = false;
                if (h.type === 'counter') h.currentCount = 0;
                if (Array.isArray(h.subtasks)) h.subtasks.forEach(s => s.done = false);
            });
            state.streak = state.habits.reduce((m, h) => Math.max(m, h.streak || 0), 0);
            saveState();
            return true;
        } catch (e) { console.error(e); return false; }
    }

    function sortHabitsAlpha() {
        try {
            state.habits.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'uz', { sensitivity: 'base' }) || String(a.id).localeCompare(String(b.id)));
        } catch (e) { console.error(e); }
    }
    sortHabitsAlpha();

    function heatLevel(done, total) {
        if (!total || done <= 0) return 0;
        const r = done / total;
        return r >= 14 / 18 ? 4 : r >= 10 / 18 ? 3 : r >= 7 / 18 ? 2 : 1;
    }

    function renderStartBanner() {
        renderVacationBanner();
        const wb = document.querySelector('.welcome-banner');
        if (!wb || !wb.parentNode) return;
        let b = document.getElementById('startBanner');
        if (!beforeStart()) { if (b) b.remove(); return; }
        const days = Math.ceil((new Date(getStartDate() + 'T00:00:00') - new Date(localDate() + 'T00:00:00')) / 864e5);
        if (!b) {
            b = document.createElement('div'); b.id = 'startBanner';
            b.style.cssText = "background:rgba(245,158,11,0.1); border:1px solid rgba(245,158,11,0.4); color:var(--amber, #f59e0b); padding:0.8rem 1rem; border-radius:12px; margin-bottom:1rem; font-weight:600;";
            wb.parentNode.insertBefore(b, wb);
        }
        b.innerHTML = `<i class="fa-solid fa-hourglass-start"></i> Tizim ${getStartDate()} da boshlanadi (${days} kun qoldi). Shu kungacha statistika va XP hisoblanmaydi.`;
    }

    let xpChartInstance = null;
    function renderXpAnalytics() {
        const sel = document.getElementById('xpTimeframeSelect'), cv = document.getElementById('xpAnalyticsChart');
        if (!sel || !cv) return;
        const n = parseInt(sel.value) || 30, hist = loadXpHist(), start = getStartDate();
        const mk = k => { const a = []; for (let i = n - 1; i >= 0; i--) { const d = habitNow(); d.setDate(d.getDate() - i - k * n); a.push(localDate(d)); } return a; };
        const dates = mk(0).filter(d => d >= start && !isVacationDay(d)), vals = dates.map(d => (hist[d] && hist[d].xp) || 0);
        const prev = mk(1).filter(d => d >= start && !isVacationDay(d)).map(d => (hist[d] && hist[d].xp) || 0);
        const nz = vals.filter(v => v > 0), sum = a => a.reduce((x, y) => x + y, 0);
        const set = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
        set('maxXPStat', (vals.length ? Math.max(...vals) : 0) + ' XP');
        set('minXPStat', (nz.length ? Math.min(...nz) : 0) + ' XP');
        set('avgXPStat', (vals.length ? Math.round(sum(vals) / vals.length) : 0) + ' XP');
        const gb = document.getElementById('xpGrowthBadge');
        if (gb) {
            if (!dates.length) gb.textContent = "Ma'lumot " + start + " dan boshlanadi";
            else if (sum(prev) > 0) { const g = Math.round((sum(vals) - sum(prev)) / sum(prev) * 100); gb.textContent = (g >= 0 ? '▲ +' : '▼ ') + g + '% oldingi davrga nisbatan'; }
            else gb.textContent = "Oldingi davr ma'lumoti yo'q";
        }
        if (xpChartInstance) { xpChartInstance.destroy(); xpChartInstance = null; }
        if (!window.Chart || !dates.length) return;
        xpChartInstance = new Chart(cv, { type: 'line', data: { labels: dates.map(d => d.slice(5)), datasets: [{ label: 'XP', data: vals, borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.12)', fill: true, tension: 0.3, pointRadius: n > 40 ? 0 : 3 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } } });
    }

    let daysTableLimit = 30;
    const WD = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'], MO = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
    function renderDaysTable() {
        const wrap = document.getElementById('daysTableWrap'); if (!wrap) return;
        const hist = loadXpHist(), start = getStartDate();
        const days = Object.keys(hist).filter(d => d >= start && !isVacationDay(d)).sort().reverse();
        const sm = document.getElementById('daysTableSummary');
        if (!days.length) {
            wrap.innerHTML = `<div style="padding:1.5rem; text-align:center; color:var(--text-muted);">Ma'lumot ${start} dan boshlanadi. Odatlarni belgilang, kunlar shu yerda saqlanadi.</div>`;
            if (sm) sm.textContent = ''; return;
        }
        const xs = days.map(d => hist[d].xp || 0), nz = xs.filter(v => v > 0), tot = xs.reduce((a, b) => a + b, 0);
        if (sm) sm.textContent = `Jami ${Math.round(tot)} XP · o'rtacha ${Math.round(tot / days.length)} · maks ${Math.max(...xs)} · min ${nz.length ? Math.min(...nz) : 0} · ${days.length} kun (ta'til kunlari hisobga olinmaydi)`;
        const rows = days.slice(0, daysTableLimit).map(d => {
            const e = hist[d], dt = new Date(d + 'T00:00:00'), pct = e.total ? Math.round((e.done || 0) / e.total * 100) : 0, lv = heatLevel(e.done || 0, e.total || 0);
            const detail = `<tr id="dd-${d}" style="display:none;"><td colspan="5" style="padding:0.6rem 1rem; background:var(--bg-main); font-size:0.8rem;"><strong>Bajarilgan odatlar:</strong> ${(e.doneNames && e.doneNames.length) ? e.doneNames.map(escapeHtml).join(', ') : "yo'q"}<br><strong style="color:var(--emerald);">Qo'shimcha XP:</strong> ${(e.extraItems && e.extraItems.length) ? e.extraItems.map(escapeHtml).join(', ') : "yo'q"}<br><strong style="color:var(--rose);">Anti-odatlar:</strong> ${(e.antis && e.antis.length) ? e.antis.map(escapeHtml).join(', ') : "yo'q"}</td></tr>`;
            return `<tr onclick="toggleDayDetail('${d}')" style="cursor:pointer; border-bottom:1px solid var(--border-color);">
                <td style="padding:0.5rem;">${dt.getDate()}-${MO[dt.getMonth()]}, ${WD[dt.getDay()]}${d === localDate() ? ' <span class="badge blue">bugun</span>' : ''}</td>
                <td style="padding:0.5rem; font-weight:700; color:var(--emerald);">${e.xp || 0} XP</td>
                <td style="padding:0.5rem;">${e.done || 0}/${e.total || 0} <span style="display:inline-block; width:70px; height:6px; background:var(--bg-main); border-radius:4px; vertical-align:middle; margin:0 0.3rem;"><span style="display:block; height:100%; width:${pct}%; background:var(--emerald); border-radius:4px;"></span></span>${pct}%</td>
                <td style="padding:0.5rem; color:var(--rose);">${e.penalty ? '-' + e.penalty : '—'}</td>
                <td style="padding:0.5rem;"><div class="l-box level-${lv}" style="width:14px; height:14px; display:inline-block;"></div></td></tr>${detail}`;
        }).join('');
        wrap.innerHTML = `<table style="width:100%; border-collapse:collapse; font-size:0.85rem;"><thead><tr style="text-align:left; color:var(--text-muted); border-bottom:1px solid var(--border-color);"><th style="padding:0.5rem;">Sana</th><th>Kunlik XP</th><th>Odatlar</th><th>Jarima</th><th>Daraja</th></tr></thead><tbody>${rows}</tbody></table>
            ${days.length > daysTableLimit ? `<div style="text-align:center; margin-top:0.8rem;"><button class="btn-secondary-sm" onclick="showMoreDays()">Yana ko'rsatish</button></div>` : ''}`;
    }
    window.toggleDayDetail = function (d) { const r = document.getElementById('dd-' + d); if (r) r.style.display = r.style.display === 'none' ? 'table-row' : 'none'; };
    window.showMoreDays = function () { daysTableLimit += 30; renderDaysTable(); };

    function renderHeatmap() {
        if (!heatmapGridEl) return;
        heatmapGridEl.innerHTML = '';
        const hist = loadXpHist(), start = getStartDate(), today = habitNow();
        for (let i = 89; i >= 0; i--) {
            const d = new Date(today); d.setDate(d.getDate() - i);
            const ds = localDate(d), e = hist[ds], cell = document.createElement('div');
            if (isVacationDay(ds)) { cell.className = 'heatmap-cell level-0'; cell.style.background = 'rgba(59,130,246,0.45)'; cell.title = `${ds}: 🌴 Ta'til (hisobga olinmaydi)`; }
            else if (ds < start) { cell.className = 'heatmap-cell level-0'; cell.style.opacity = '0.25'; cell.title = `${ds}: tizim hali boshlanmagan`; }
            else { const lv = e ? heatLevel(e.done || 0, e.total || 0) : 0; cell.className = `heatmap-cell level-${lv}`; cell.title = e ? `${ds}: ${e.done || 0}/${e.total || 0} odat, ${e.xp || 0} XP` : `${ds}: ma'lumot yo'q`; }
            heatmapGridEl.appendChild(cell);
        }
    }
    // ===== /v3 =====

    function generateDefaultHistory() {
        let hist = {};
        let today = habitNow();
        for (let i = 0; i < 90; i++) {
            let d = new Date(today);
            d.setDate(d.getDate() - i);
            let dateStr = localDate(d);
            let level = Math.random() > 0.3 ? Math.floor(Math.random() * 4) + 1 : 0;
            if (i === 0) level = 4;
            hist[dateStr] = level;
        }
        return hist;
    }

    // --- DOM REFERENCES ---
    const bodyEl = document.body;
    const themeToggleBtn = document.getElementById('themeToggle');
    const navItems = document.querySelectorAll('.nav-item');
    const viewSections = document.querySelectorAll('.view-section');
    const globalSearchInput = document.getElementById('globalSearch');
    
    const headerStreakEl = document.getElementById('headerStreak');
    const dashStreakNumEl = document.getElementById('dashStreakNum');
    const dashBestStreakEl = document.getElementById('dashBestStreak');
    const freezeCountEl = document.getElementById('freezeCount');
    const dashCompletedCountEl = document.getElementById('dashCompletedCount');
    const dashEfficiencyEl = document.getElementById('dashEfficiency');
    const circularProgressEl = document.getElementById('circularProgress');
    const circularPercentEl = document.getElementById('circularPercent');
    const todayStatusBadgeEl = document.getElementById('todayStatusBadge');
    const currentDateStringEl = document.getElementById('currentDateString');
    const dailyQuoteEl = document.getElementById('dailyQuote');
    const userLevelBadgeEl = document.getElementById('userLevelBadge');
    const vacationModeToggle = document.getElementById('vacationModeToggle');

    const dashHabitsListEl = document.getElementById('dashHabitsList');
    const habitsFullContainerEl = document.getElementById('habitsFullContainer');
    const heatmapGridEl = document.getElementById('heatmapGrid');
    const heatmapStreakInfoEl = document.getElementById('heatmapStreakInfo');
    const top3GoalsListEl = document.getElementById('top3GoalsList');
    const weeklySummaryContentEl = document.getElementById('weeklySummaryContent');
    const copyWeeklySummaryBtn = document.getElementById('copyWeeklySummaryBtn');

    const filterCategoryEl = document.getElementById('filterCategory');
    const filterTimeOfDayEl = document.getElementById('filterTimeOfDay');

    const habitModal = document.getElementById('habitModal');
    const openAddModalBtn = document.getElementById('openAddModalBtn');
    const quickAddBtn = document.getElementById('quickAddBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelModalBtn = document.getElementById('cancelModalBtn');
    const habitForm = document.getElementById('habitForm');
    const modalTitle = document.getElementById('modalTitle');
    const editHabitId = document.getElementById('editHabitId');
    const habitNameInput = document.getElementById('habitNameInput');
    const habitCategoryInput = document.getElementById('habitCategoryInput');
    const habitTimeOfDayInput = document.getElementById('habitTimeOfDayInput');
    const habitDifficultyInput = document.getElementById('habitDifficultyInput');
    const habitXpInput = document.getElementById('habitXpInput');
    const habitXpPerUnitInput = document.getElementById('habitXpPerUnitInput');
    const habitCompletionBonusInput = document.getElementById('habitCompletionBonusInput');
    const habitCounterLevelsInput = document.getElementById('habitCounterLevelsInput');
    const habitCheckLevelsInput = document.getElementById('habitCheckLevelsInput');
    const checkXpRow = document.getElementById('checkXpRow');
    const counterXpRow = document.getElementById('counterXpRow');
    const habitTypeInput = document.getElementById('habitTypeInput');
    const counterTargetRow = document.getElementById('counterTargetRow');
    const habitUnitInput = document.getElementById('habitUnitInput');
    const habitSubtasksInput = document.getElementById('habitSubtasksInput');

    const habitDetailsModal = document.getElementById('habitDetailsModal');
    const closeDetailsModalBtn = document.getElementById('closeDetailsModalBtn');
    const closeDetailsBtn = document.getElementById('closeDetailsBtn');
    const habitDetailsBody = document.getElementById('habitDetailsBody');

    const top3Modal = document.getElementById('top3Modal');
    const editTop3Btn = document.getElementById('editTop3Btn');
    const closeTop3ModalBtn = document.getElementById('closeTop3ModalBtn');
    const cancelTop3ModalBtn = document.getElementById('cancelTop3ModalBtn');
    const top3Form = document.getElementById('top3Form');
    const top3Input1 = document.getElementById('top3Input1');
    const top3Input2 = document.getElementById('top3Input2');
    const top3Input3 = document.getElementById('top3Input3');

    const freshStartBtn = document.getElementById('freshStartBtn');
    const resetDataBtn = document.getElementById('resetDataBtn');
    const moodSelector = document.getElementById('moodSelector');
    const dailyReflectionInput = document.getElementById('dailyReflectionInput');
    const saveReflectionBtn = document.getElementById('saveReflectionBtn');
    const toastContainer = document.getElementById('toastContainer');

    // --- THEME INIT & VACATION MODE ---
    if (state.theme === 'light') {
        bodyEl.classList.add('light-theme');
        if (themeToggleBtn) themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }

    if (vacationModeToggle) {
        vacationModeToggle.checked = state.vacationMode;
        vacationModeToggle.addEventListener('change', (e) => {
            state.vacationMode = e.target.checked;
            saveState();
            if (state.vacationMode) {
                showToast("🌴 Dam olish / Ta'til rejimi yoqildi! Streak muzlatildi.", "success");
            } else {
                showToast("⚡ Ta'til rejimi o'chirildi.", "success");
            }
        });
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            bodyEl.classList.toggle('light-theme');
            const isLight = bodyEl.classList.contains('light-theme');
            state.theme = isLight ? 'light' : 'dark';
            themeToggleBtn.innerHTML = isLight ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
            saveState();
            showToast("Tema o'zgartirildi", "success");
        });
    }

    // --- NAVIGATION TABS ---
    window.switchTab = function(tabId) {
        navItems.forEach(nav => {
            if (nav.getAttribute('data-tab') === tabId) {
                nav.classList.add('active');
            } else {
                nav.classList.remove('active');
            }
        });

        viewSections.forEach(sec => {
            sec.classList.remove('active');
            if (sec.id === tabId + 'View') {
                sec.classList.add('active');
            }
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = item.getAttribute('data-tab');
            switchTab(tab);
        });
    });

    // --- LEVEL & XP SYSTEM ---
    function calculateLevelAndXP() {
        let level = Math.floor(state.xp / 300) + 1;
        if (userLevelBadgeEl) {
            userLevelBadgeEl.textContent = `Level ${level} • ${state.xp} XP`;
        }
    }

    // ----- Qo'shimcha XP daftari (challenge, reaksiya, refleksiya, Top 3, fokus, iqtibos) -----
    // Kalit bo'yicha saqlanadi: bir manba kuniga bir marta hisoblanadi (qayta bosib XP yig'ib bo'lmaydi).
    function loadExtraXP() { try { return JSON.parse(localStorage.getItem('habitcore_extra_xp')) || {}; } catch (e) { return {}; } }
    function saveExtraXP(o) { try { localStorage.setItem('habitcore_extra_xp', JSON.stringify(o)); } catch (e) { console.error(e); } }
    function setExtraXP(key, label, amount) {
        if (inactiveToday()) return;
        const all = loadExtraXP(), d = localDate();
        all[d] = all[d] || {};
        all[d][key] = { label: label, amount: amount };
        saveExtraXP(all);
        try { updateTodayXP(); } catch (e) { console.error(e); }
    }
    function removeExtraXP(key) {
        const all = loadExtraXP(), d = localDate();
        if (all[d] && all[d][key]) { delete all[d][key]; saveExtraXP(all); try { updateTodayXP(); } catch (e) { console.error(e); } return true; }
        return false;
    }
    function hasExtraXP(key) { const all = loadExtraXP(), d = localDate(); return !!(all[d] && all[d][key]); }
    function getExtraXP(d) {
        const o = loadExtraXP()[d || localDate()] || {};
        const items = Object.values(o);
        return { total: items.reduce((s, x) => s + (x.amount || 0), 0), items: items.map(x => x.label + ' (+' + x.amount + ')') };
    }

    function addXP(amount) {
        if (inactiveToday()) return;
        state.xp += amount;
        calculateLevelAndXP();
        saveState();
    }

    // --- DATE & QUOTES ---
    function initHeaderDateAndQuote() {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const todayStr = habitNow().toLocaleDateString('uz-UZ', options);
        if (currentDateStringEl) currentDateStringEl.textContent = `Bugun — ${todayStr}. habitcore — Intizom OS.`;
        if (dailyReflectionInput) dailyReflectionInput.value = state.reflection;
        
        if (moodSelector) {
            moodSelector.querySelectorAll('.mood-btn').forEach(btn => {
                if (btn.getAttribute('data-mood') === state.mood) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
        }
    }

    // --- RENDER ENGINE ---
    function renderAll() {
        renderStartBanner();
        if (headerStreakEl) headerStreakEl.textContent = state.streak;
        if (dashStreakNumEl) dashStreakNumEl.textContent = state.streak;
        if (dashBestStreakEl) dashBestStreakEl.textContent = state.bestStreak;
        if (freezeCountEl) freezeCountEl.textContent = state.freezeCount + ' ta';
        if (heatmapStreakInfoEl) heatmapStreakInfoEl.textContent = `Faol streak: ${state.streak} kun`;

        calculateLevelAndXP();
        renderDashboardHabits();
        renderFullHabits();
        renderProgressMetrics();
        renderHeatmap();
        renderTop3Goals();
        renderWeeklySummary();
        renderCharts();
        renderAntiHabits();
        renderAllHabitsCriteria();
    }

    // --- TOP 3 GOALS RENDER & EDIT (Weekly Random Rotation) ---
    const weeklyPoolGoals = [
        "LeetCode 2 ta masala yechish",
        "30 bet kitob o'qish",
        "Sport mashg'uloti (5 km)",
        "Ingliz tili 30 min listening",
        "Full-stack qismni yakunlash",
        "Ertalabki zaryad & meditatsiya",
        "Moliyaviy hisob-kitobni tekshirish",
        "10 ta yangi so'z yodlash",
        "Toza kod yozish va refactoring",
        "100% telefonsiz kechki mutolaa"
    ];

    function checkAndRotateWeeklyTop3() {
        try {
            const now = habitNow();
            // Calculate week number of the year
            const startOfYear = new Date(now.getFullYear(), 0, 1);
            const weekNumber = Math.ceil((((now - startOfYear) / 86400000) + startOfYear.getDay() + 1) / 7);
            const yearWeekKey = `${now.getFullYear()}-W${weekNumber}`;

            const savedWeekKey = localStorage.getItem('habitcore_top3_week');
            if (savedWeekKey !== yearWeekKey) {
                // Rotate randomly
                const shuffled = [...weeklyPoolGoals].sort(() => 0.5 - Math.random());
                state.top3 = [
                    { id: 1, text: shuffled[0], done: false },
                    { id: 2, text: shuffled[1], done: false },
                    { id: 3, text: shuffled[2], done: false }
                ];
                localStorage.setItem('habitcore_top3_week', yearWeekKey);
                saveState();
            }
        } catch(e) {}
    }
    checkAndRotateWeeklyTop3();

    function renderTop3Goals() {
        if (!top3GoalsListEl) return;
        top3GoalsListEl.innerHTML = '';
        state.top3.forEach((goal, idx) => {
            const row = document.createElement('div');
            row.style.cssText = "display: flex; align-items: center; justify-content: space-between; background: var(--bg-main); border: 1px solid var(--border-color); padding: 0.5rem 0.85rem; border-radius: 8px;";
            row.innerHTML = `
                <div style="display: flex; align-items: center; gap: 0.6rem; cursor: pointer;" onclick="toggleTop3Goal(${goal.id})">
                    <div class="custom-checkbox ${goal.done ? 'checked' : ''}" style="width:18px; height:18px; border-radius:4px; display:flex; align-items:center; justify-content:center; border:2px solid var(--text-muted); ${goal.done ? 'background:var(--emerald); border-color:var(--emerald); color:#fff;' : ''}">
                        ${goal.done ? '<i class="fa-solid fa-check" style="font-size:0.7rem;"></i>' : ''}
                    </div>
                    <span style="font-size:0.85rem; font-weight:500; ${goal.done ? 'text-decoration:line-through; color:var(--text-muted);' : ''}">${idx+1}. ${escapeHtml(goal.text)}</span>
                </div>
            `;
            top3GoalsListEl.appendChild(row);
        });
    }

    window.toggleTop3Goal = function(id) {
        if (guardStart()) { renderTop3Goals(); return; }
        const g = state.top3.find(item => item.id === id);
        if (g) {
            g.done = !g.done;
            if (g.done) { addXP(20); setExtraXP('top3_' + g.id, 'Top 3 maqsad', 20); }
            else if (removeExtraXP('top3_' + g.id)) { state.xp = Math.max(0, state.xp - 20); calculateLevelAndXP(); }
            saveState();
            renderTop3Goals();
            showToast(g.done ? "Top 3 maqsad bajarildi! (+20 XP)" : "Maqsad qayta ochildi", "success");
        }
    };

    if (editTop3Btn) {
        editTop3Btn.addEventListener('click', () => {
            top3Input1.value = state.top3[0] ? state.top3[0].text : '';
            top3Input2.value = state.top3[1] ? state.top3[1].text : '';
            top3Input3.value = state.top3[2] ? state.top3[2].text : '';
            top3Modal.classList.add('active');
        });
    }

    if (closeTop3ModalBtn) closeTop3ModalBtn.addEventListener('click', () => top3Modal.classList.remove('active'));
    if (cancelTop3ModalBtn) cancelTop3ModalBtn.addEventListener('click', () => top3Modal.classList.remove('active'));

    if (top3Form) {
        top3Form.addEventListener('submit', (e) => {
            e.preventDefault();
            state.top3[0].text = top3Input1.value.trim();
            state.top3[1].text = top3Input2.value.trim();
            state.top3[2].text = top3Input3.value.trim();
            saveState();
            renderTop3Goals();
            top3Modal.classList.remove('active');
            showToast("Top 3 maqsadlar yangilandi!", "success");
        });
    }

    // --- WEEKLY SUMMARY & AUTO HABIT CHALLENGE ---
    const challengesList = [
        "7 kun davomida har kuni erta turish (Wake Up) va to'shak yig'ish (+50 XP)",
        "5 kun ketma-ket gazli ichimliksiz kunlar (Anti-Habit Master, +40 XP)",
        "Hafta davomida jami 150 bet kitob mutolaasi (+60 XP)",
        "Har kuni 25 daqiqalik kamida 1 ta Pomodoro fokus sessiyasi (+50 XP)",
        "Til o'rganish odatlarini (Grammar, New Words) 6 kun bajarish (+55 XP)"
    ];

    if (!state.currentChallenge) {
        state.currentChallenge = challengesList[Math.floor(Math.random() * challengesList.length)];
        saveState();
    }

    function renderWeeklySummary() {
        if (!weeklySummaryContentEl) return;
        weeklySummaryContentEl.innerHTML = `
            <p>🔥 <strong>Streak:</strong> ${state.streak} kun | ⚡ <strong>XP:</strong> +${state.xp} | ⏱️ <strong>Fokus:</strong> ${state.totalFocusMinutes}m</p>
            <p>🎯 <strong>Avtomatik Challenge:</strong> ${escapeHtml(state.currentChallenge)} (65% bajarildi)</p>
        `;
    }

    const newAutoChallengeBtn = document.getElementById('newAutoChallengeBtn');
    if (newAutoChallengeBtn) {
        newAutoChallengeBtn.addEventListener('click', () => {
            state.currentChallenge = challengesList[Math.floor(Math.random() * challengesList.length)];
            saveState();
            renderWeeklySummary();
            showToast("🎲 Yangi avtomatik challenge berildi!", "success");
        });
    }

    if (copyWeeklySummaryBtn) {
        copyWeeklySummaryBtn.addEventListener('click', () => {
            const text = `habitcore Natija Hisoboti:\n🔥 Streak: ${state.streak} kun\n⚡ XP: ${state.xp}\n⏱️ Jami Fokus: ${state.totalFocusMinutes} daqiqa\n🎯 Faol Challenge: ${state.currentChallenge}`;
            navigator.clipboard.writeText(text).then(() => {
                showToast("📋 Natija va challenge nusxalandi!", "success");
            });
        });
    }

    // --- DASHBOARD HABITS & PROGRESS ---
    function renderDashboardHabits() {
        if (!dashHabitsListEl) return;
        dashHabitsListEl.innerHTML = '';
        if (state.habits.length === 0) {
            dashHabitsListEl.innerHTML = '<p class="text-muted" style="text-align:center; padding:1rem;">Hozircha odatlar yo\'q.</p>';
            return;
        }

        state.habits.slice(0, 5).forEach(habit => {
            const item = document.createElement('div');
            item.className = `habit-row-item ${habit.completed ? 'completed' : ''}`;
            
            let controlHtml = '';
            if (habit.type === 'counter') {
                controlHtml = `
                    <div class="counter-widget-inline">
                        <button class="cnt-btn" onclick="decrementCounter(${habit.id})">-</button>
                        <input type="number" inputmode="numeric" class="cnt-input-editable" value="${habit.currentCount}" oninput="updateCounterInput(${habit.id}, this.value)" onblur="commitCounterInput(${habit.id}, this.value, this)" title="Bosib o'zgartiring" />
                        <span style="font-size:0.8rem; color:var(--emerald); font-weight:600;">/${habit.targetGoal} ${habit.unit || ''}</span>
                        <button class="cnt-btn" onclick="incrementCounter(${habit.id})">+</button>
                    </div>
                `;
            } else {
                controlHtml = `
                    <div class="custom-checkbox" onclick="toggleHabitStatus(${habit.id})">
                        ${habit.completed ? '<i class="fa-solid fa-check"></i>' : ''}
                    </div>
                `;
            }

            let subtasksHtml = '';
            if (habit.subtasks && habit.subtasks.length > 0) {
                const doneSub = habit.subtasks.filter(s => s.done).length;
                subtasksHtml = `<span style="font-size:0.7rem; color:var(--text-muted); margin-left:0.5rem;"><i class="fa-solid fa-list-check"></i> ${doneSub}/${habit.subtasks.length}</span>`;
            }

            item.innerHTML = `
                <div class="habit-left" style="cursor: pointer;" onclick="openHabitDetails(${habit.id})">
                    ${controlHtml}
                    <div>
                        <div class="habit-title-text">${escapeHtml(habit.name)} ${subtasksHtml}</div>
                        <div class="habit-meta-tags">
                            <span class="tag-badge tag-${getTagClass(habit.category)}">${habit.category}</span>
                            <span class="tag-badge time-${habit.timeOfDay}">${habit.timeOfDay}</span>
                        </div>
                    </div>
                </div>
                <div class="habit-right">
                    <span class="streak-badge-item"><i class="fa-solid fa-fire"></i> ${habit.streak}</span>
                </div>
            `;
            dashHabitsListEl.appendChild(item);
        });
    }

    function updateTodayXP() {
        const el = document.getElementById('dashTodayXP');
        
        let currentXP = 0;
        let maxXP = 0;
        let penaltyTotal = 0;

        state.habits.forEach(habit => {
            if (habit.type === 'counter') {
                let maxLimit = habit.targetGoal || 1;
                if (habit.counterLevels && habit.counterLevels.length > 0) {
                    maxLimit = habit.counterLevels[habit.counterLevels.length - 1];
                }
                const unitXp = habit.xpPerUnit !== undefined && habit.xpPerUnit !== null ? habit.xpPerUnit : (habit.difficulty === 'easy' ? 1 : habit.difficulty === 'hard' ? 4 : 2);
                const bonus = habit.completionBonus !== undefined && habit.completionBonus !== null ? habit.completionBonus : 0;

                const cCount = habit.currentCount || 0;
                let cXP = cCount * unitXp;
                if (cCount >= maxLimit) cXP += bonus;
                currentXP += cXP;

                let mXP = maxLimit * unitXp + bonus;
                maxXP += mXP;
            } else {
                const habitXp = habit.xp !== undefined && habit.xp !== null ? habit.xp : (habit.difficulty === 'easy' ? 3 : habit.difficulty === 'hard' ? 10 : 6);
                maxXP += habitXp;
                if (habit.completed) {
                    currentXP += habitXp;
                }
            }
        });

        try {
            const events = JSON.parse(localStorage.getItem('habitcore_anti_events')) || [];
            const todayStr = localDate();
            events.forEach(ev => {
                if (ev.date === todayStr && ev.deducted) {
                    penaltyTotal += ev.deducted;
                    currentXP = Math.max(0, currentXP - ev.deducted);
                }
            });
        } catch(e) {}

        const extra = getExtraXP(localDate());
        currentXP += extra.total;
        currentXP = Math.round(currentXP * 10) / 10;
        maxXP = Math.round(maxXP * 10) / 10;

        if (el) {
            el.textContent = `${currentXP} / ${maxXP}`;
            el.title = extra.total ? `Shundan qo'shimcha: +${extra.total} XP (${extra.items.join(', ')})` : '';
        }

        // Save to XP history (kunlik jurnal)
        try {
            const todayStr = localDate();
            if (!beforeStart(todayStr) && !isVacationDay(todayStr)) {
                const history = loadXpHist();
                const di = [], dn = [], an = [];
                state.habits.forEach(h => { if (isDone(h)) { di.push(h.id); dn.push(h.name); } });
                try { (JSON.parse(localStorage.getItem('habitcore_anti_events')) || []).forEach(ev => { if (ev.date === todayStr) { const a = state.antiHabits.find(x => x.id == ev.ahId); an.push((a ? a.name : ev.ahId) + ' (-' + (ev.deducted || 0) + ')'); } }); } catch (e) {}
                history[todayStr] = { xp: currentXP, max: maxXP, penalty: penaltyTotal, extra: extra.total, extraItems: extra.items, done: di.length, total: state.habits.length, doneIds: di, doneNames: dn, antis: an };
                saveXpHist(history);
            }
            renderHeatmap(); renderXpAnalytics(); renderDaysTable();
        } catch(e) { console.error(e); }
    }

    let xpDynamicsDays = 10;

    window.setXpDynamicsDays = function(days) {
        xpDynamicsDays = days;
        document.querySelectorAll('.xp-time-btn').forEach(btn => {
            if (parseInt(btn.getAttribute('data-days')) === days) {
                btn.classList.add('active');
                btn.style.background = 'var(--blue)';
                btn.style.color = '#fff';
            } else {
                btn.classList.remove('active');
                btn.style.background = '';
                btn.style.color = '';
            }
        });
        renderXpDynamicsChart();
    };

    function renderXpDynamicsChart() {
        const container = document.getElementById('xpDynamicsChartContainer');
        if (!container) return;

        let history = {};
        try {
            history = JSON.parse(localStorage.getItem('habitcore_xp_history')) || {};
        } catch(e) {}

        const avgEl = document.getElementById('xpDynAvg');
        const maxEl = document.getElementById('xpDynMax');
        const minEl = document.getElementById('xpDynMin');
        const growthEl = document.getElementById('xpDynGrowth');

        const dates = [];
        const now = habitNow();
        for (let i = xpDynamicsDays - 1; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(now.getDate() - i);
            dates.push(localDate(d));
        }

        const values = dates.map(dt => {
            const entry = history[dt];
            return entry ? (entry.xp || 0) : 0;
        });

        const nonZeroVals = values.filter(v => v > 0);
        const avgVal = values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
        const maxVal = values.length ? Math.max(...values) : 0;
        const minVal = nonZeroVals.length ? Math.min(...nonZeroVals) : 0;

        // Growth computation
        let growthVal = 0;
        if (values.length >= 2) {
            const half = Math.floor(values.length / 2);
            const firstHalfAvg = values.slice(0, half).reduce((a, b) => a + b, 0) / half || 1;
            const secondHalfAvg = values.slice(half).reduce((a, b) => a + b, 0) / (values.length - half) || 1;
            growthVal = Math.round(((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100);
        }

        if (avgEl) avgEl.textContent = `${avgVal} XP`;
        if (maxEl) maxEl.textContent = `${maxVal} XP`;
        if (minEl) minEl.textContent = `${minVal} XP`;
        if (growthEl) {
            growthEl.textContent = `${growthVal >= 0 ? '+' : ''}${growthVal}%`;
            growthEl.style.color = growthVal >= 0 ? 'var(--emerald)' : 'var(--rose)';
        }

        const maxScale = Math.max(100, maxVal * 1.1);

        if (dates.every(dt => !history[dt] || history[dt].xp === 0)) {
            container.innerHTML = `<div style="width:100%; text-align:center; padding:2rem; color:var(--text-muted); font-size:0.85rem;">
                <i class="fa-solid fa-chart-column" style="font-size:1.5rem; margin-bottom:0.4rem; color:var(--text-muted);"></i>
                <p>Hali ma'lumot yo'q. Odatlarni bajarib boring!</p>
            </div>`;
            return;
        }

        container.innerHTML = '';
        const todayStr = localDate();

        dates.forEach((dt, idx) => {
            const entry = history[dt] || { xp: 0, max: 100 };
            const xp = entry.xp || 0;
            const max = entry.max || 100;
            const heightPct = Math.min(100, Math.max(4, Math.round((xp / maxScale) * 100)));
            const isToday = (dt === todayStr);

            const [yr, mo, dy] = dt.split('-');
            const dateLabel = `${parseInt(dy)}/${parseInt(mo)}`;
            const tooltipText = `${parseInt(dy)}-dek: ${xp} / ${max} XP`;

            const col = document.createElement('div');
            col.style.cssText = "flex:1; display:flex; flex-direction:column; align-items:center; height:100%; justify-content:flex-end; position:relative; cursor:pointer;";
            col.title = tooltipText;

            const numSpan = document.createElement('span');
            numSpan.style.cssText = "font-size:0.6rem; color:var(--text-muted); margin-bottom:2px; white-space:nowrap;";
            numSpan.textContent = xp > 0 ? xp : '';

            const bar = document.createElement('div');
            bar.style.cssText = `width:100%; max-width:24px; height:${heightPct}%; background:${isToday ? 'var(--emerald)' : 'var(--blue)'}; border-radius:4px 4px 0 0; transition:height 0.3s ease; opacity:${xp > 0 ? '0.9' : '0.3'};`;

            const labelSpan = document.createElement('span');
            labelSpan.style.cssText = `font-size:0.6rem; color:${isToday ? 'var(--emerald)' : 'var(--text-muted)'}; margin-top:4px; white-space:nowrap; font-weight:${isToday ? '700' : '400'};`;
            labelSpan.textContent = dateLabel;

            col.appendChild(numSpan);
            col.appendChild(bar);
            col.appendChild(labelSpan);
            container.appendChild(col);
        });
    }

    function renderProgressMetrics() {
        const total = state.habits.length;
        const completed = state.habits.filter(h => h.completed).length;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

        if (dashCompletedCountEl) dashCompletedCountEl.textContent = `${completed}/${total}`;
        if (dashEfficiencyEl) dashEfficiencyEl.textContent = `${percent}%`;
        if (circularPercentEl) circularPercentEl.textContent = `${percent}%`;

        const deg = (percent / 100) * 360;
        if (circularProgressEl) circularProgressEl.style.background = `conic-gradient(var(--emerald) ${deg}deg, var(--bg-main) ${deg}deg)`;

        if (todayStatusBadgeEl) {
            if (percent === 100 && total > 0) {
                todayStatusBadgeEl.textContent = "Bajarildi! 🔥";
                todayStatusBadgeEl.className = "badge emerald";
            } else {
                todayStatusBadgeEl.textContent = "Jarayonda";
                todayStatusBadgeEl.className = "badge blue";
            }
        }
    }

    // --- FULL HABITS MANAGEMENT ---
    function renderFullHabits() {
        if (!habitsFullContainerEl) return;
        habitsFullContainerEl.innerHTML = '';
        const catFilter = filterCategoryEl ? filterCategoryEl.value : 'all';
        const timeFilter = filterTimeOfDayEl ? filterTimeOfDayEl.value : 'all';

        const filtered = state.habits.filter(h => {
            if (catFilter !== 'all' && h.category !== catFilter) return false;
            if (timeFilter !== 'all' && h.timeOfDay !== timeFilter) return false;
            return true;
        });

        if (filtered.length === 0) {
            habitsFullContainerEl.innerHTML = '<p class="text-muted" style="text-align:center; padding:2rem;">Mos keladigan odatlar topilmadi.</p>';
            return;
        }

        filtered.forEach(habit => {
            const item = document.createElement('div');
            item.className = `habit-row-item ${habit.completed ? 'completed' : ''}`;
            
            let controlHtml = '';
            if (habit.type === 'counter') {
                controlHtml = `
                    <div class="counter-widget-inline">
                        <button class="cnt-btn" onclick="decrementCounter(${habit.id})">-</button>
                        <input type="number" inputmode="numeric" class="cnt-input-editable" value="${habit.currentCount}" oninput="updateCounterInput(${habit.id}, this.value)" onblur="commitCounterInput(${habit.id}, this.value, this)" title="Bosib o'zgartiring" />
                        <span style="font-size:0.8rem; color:var(--emerald); font-weight:600;">/${habit.targetGoal} ${habit.unit || ''}</span>
                        <button class="cnt-btn" onclick="incrementCounter(${habit.id})">+</button>
                    </div>
                `;
            } else {
                controlHtml = `
                    <div class="custom-checkbox" onclick="toggleHabitStatus(${habit.id})">
                        ${habit.completed ? '<i class="fa-solid fa-check"></i>' : ''}
                    </div>
                `;
            }

            let subtasksChecklistHtml = '';
            if (habit.subtasks && habit.subtasks.length > 0) {
                subtasksChecklistHtml = `<div class="subtasks-list-box" style="margin-top:0.5rem; display:flex; flex-direction:column; gap:0.25rem;">`;
                habit.subtasks.forEach((sub, sIdx) => {
                    subtasksChecklistHtml += `
                        <div style="display:flex; align-items:center; gap:0.4rem; font-size:0.78rem; color:var(--text-muted);">
                            <input type="checkbox" ${sub.done ? 'checked' : ''} onchange="toggleSubtask(${habit.id}, ${sIdx})">
                            <span style="${sub.done ? 'text-decoration:line-through;' : ''}">${escapeHtml(sub.text)}</span>
                        </div>
                    `;
                });
                subtasksChecklistHtml += `</div>`;
            }

            item.innerHTML = `
                <div class="habit-left" style="align-items: flex-start;">
                    ${controlHtml}
                    <div>
                        <div class="habit-title-text" style="cursor: pointer;" onclick="openHabitDetails(${habit.id})">${escapeHtml(habit.name)}</div>
                        <div class="habit-meta-tags">
                            <span class="tag-badge tag-${getTagClass(habit.category)}">${habit.category}</span>
                            <span class="tag-badge time-${habit.timeOfDay}">${habit.timeOfDay}</span>
                            <span class="tag-badge" style="background:var(--bg-main); color:var(--text-muted);">${habit.frequency}</span>
                        </div>
                        ${subtasksChecklistHtml}
                    </div>
                </div>
                <div class="habit-right">
                    <span class="streak-badge-item"><i class="fa-solid fa-fire"></i> ${habit.streak} kun</span>
                    <div class="habit-actions-group">
                        <button class="icon-btn" onclick="openHabitDetails(${habit.id})" title="Batafsil tahlil"><i class="fa-solid fa-chart-line"></i></button>
                        <button class="icon-btn" onclick="openEditModal(${habit.id})" title="Tahrirlash"><i class="fa-solid fa-pen"></i></button>
                        <button class="icon-btn danger" onclick="deleteHabitItem(${habit.id})" title="O'chirish"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>
            `;
            habitsFullContainerEl.appendChild(item);
        });
    }

    function getTagClass(cat) {
        if (cat === 'Sport') return 'sport';
        if (cat === 'O\'rganish') return 'study';
        if (cat === 'Tillar') return 'languages';
        if (cat === 'Sog\'liq') return 'health';
        if (cat === 'Intizom') return 'discipline';
        if (cat === 'Ruhiyat') return 'mindfulness';
        if (cat === 'Moliya & Ish') return 'finance';
        if (cat === 'Anti-Habit') return 'antihabit';
        if (cat === 'Oila & Muloqot') return 'family';
        return 'creativity';
    }

    window.toggleHabitStatus = function(id) {
        if (guardStart()) return;
        const habit = state.habits.find(h => h.id === id);
        if (habit && habit.type === 'check') {
            habit.completed = !habit.completed;
            const habitXp = habit.xp !== undefined && habit.xp !== null ? habit.xp : (habit.difficulty === 'easy' ? 3 : habit.difficulty === 'hard' ? 10 : 6);
            if (habit.completed) {
                habit.streak += 1;
                if (habit.streak > habit.bestStreak) habit.bestStreak = habit.streak;
                if (habit.streak > state.streak) state.streak = habit.streak;
                addXP(habitXp);
                showToast(`"${habit.name}" bajarildi! 🔥 (+${habitXp} XP)`, "success");
            } else {
                habit.streak = Math.max(0, habit.streak - 1);
                state.xp = Math.max(0, state.xp - habitXp);
            }
            saveState();
            renderAll();
        }
    };

    window.toggleSubtask = function(habitId, subIdx) {
        if (guardStart()) return;
        const habit = state.habits.find(h => h.id === habitId);
        if (habit && habit.subtasks && habit.subtasks[subIdx]) {
            habit.subtasks[subIdx].done = !habit.subtasks[subIdx].done;
            
            const allDone = habit.subtasks.every(s => s.done);
            const habitXp = habit.xp !== undefined && habit.xp !== null ? habit.xp : (habit.difficulty === 'easy' ? 3 : habit.difficulty === 'hard' ? 10 : 6);
            if (allDone && !habit.completed && habit.type === 'check') {
                habit.completed = true;
                habit.streak += 1;
                if (habit.streak > habit.bestStreak) habit.bestStreak = habit.streak;
                if (habit.streak > state.streak) state.streak = habit.streak;
                addXP(habitXp);
                showToast(`Barcha qadamlar bajarildi! Odat yakunlandi! 🔥 (+${habitXp} XP)`, "success");
            }
            saveState();
            renderAll();
        }
    };

    function calculateCounterTotalXP(habit, count) {
        let maxLimit = habit.targetGoal || 1;
        if (habit.counterLevels && habit.counterLevels.length > 0) {
            maxLimit = habit.counterLevels[habit.counterLevels.length - 1];
        }
        const unitXp = habit.xpPerUnit !== undefined && habit.xpPerUnit !== null ? habit.xpPerUnit : (habit.difficulty === 'easy' ? 1 : habit.difficulty === 'hard' ? 4 : 2);
        const bonus = habit.completionBonus !== undefined && habit.completionBonus !== null ? habit.completionBonus : 0;

        let totalXP = count * unitXp;
        if (count >= maxLimit) {
            totalXP += bonus;
        }
        return totalXP;
    }

    window.incrementCounter = function(id) {
        if (guardStart()) return;
        const habit = state.habits.find(h => h.id === id);
        if (habit && habit.type === 'counter') {
            let maxLimit = habit.targetGoal;
            if (habit.counterLevels && habit.counterLevels.length > 0) {
                maxLimit = habit.counterLevels[habit.counterLevels.length - 1];
            }
            const oldVal = habit.currentCount;
            const newVal = Math.min(maxLimit, oldVal + 1);
            if (newVal === oldVal) return;

            const oldXP = calculateCounterTotalXP(habit, oldVal);
            const newXP = calculateCounterTotalXP(habit, newVal);
            const diffXP = newXP - oldXP;

            habit.currentCount = newVal;
            if (diffXP !== 0) {
                state.xp = Math.max(0, state.xp + diffXP);
            }

            if (habit.currentCount >= habit.targetGoal) {
                habit.completed = true;
                habit.streak += 1;
                if (habit.streak > habit.bestStreak) habit.bestStreak = habit.streak;
                if (habit.streak > state.streak) state.streak = habit.streak;
                if (diffXP > 0 && oldVal < habit.targetGoal) {
                    showToast(`"${habit.name}" maqsadi bajarildi! 🎉 (+${Math.round(diffXP*10)/10} XP)`, "success");
                }
            }
            saveState();
            renderAll();
        }
    };

    window.decrementCounter = function(id) {
        if (guardStart()) return;
        const habit = state.habits.find(h => h.id === id);
        if (habit && habit.type === 'counter') {
            const oldVal = habit.currentCount;
            const newVal = Math.max(0, oldVal - 1);
            if (newVal === oldVal) return;

            const oldXP = calculateCounterTotalXP(habit, oldVal);
            const newXP = calculateCounterTotalXP(habit, newVal);
            const diffXP = newXP - oldXP; // negative

            habit.currentCount = newVal;
            if (diffXP !== 0) {
                state.xp = Math.max(0, state.xp + diffXP);
            }

            if (habit.currentCount < habit.targetGoal) {
                habit.completed = false;
            }
            saveState();
            renderAll();
        }
    };

    window.deleteHabitItem = function(id) {
        if (confirm("Ushbu odatni o'chirmoqchimisiz?")) {
            state.habits = state.habits.filter(h => h.id !== id);
            saveState();
            renderAll();
            showToast("Odat o'chirildi", "success");
        }
    };

    window.updateCounterInput = function(id, valStr) {
        if (guardStart()) return;
        const habit = state.habits.find(h => h.id === id);
        if (!habit || habit.type !== 'counter') return;

        if (valStr.trim() === '' || isNaN(valStr) || valStr.includes('-')) {
            return;
        }

        let val = parseFloat(valStr);
        if (isNaN(val)) return;

        let maxLimit = habit.targetGoal;
        if (habit.counterLevels && habit.counterLevels.length > 0) {
            maxLimit = habit.counterLevels[habit.counterLevels.length - 1];
        }

        if (val > maxLimit) {
            val = maxLimit;
            showToast(`Maksimum: ${maxLimit}`, "warning");
        }
        if (val < 0) val = 0;

        const oldVal = habit.currentCount;
        if (val === oldVal) return;

        const oldXP = calculateCounterTotalXP(habit, oldVal);
        const newXP = calculateCounterTotalXP(habit, val);
        const diffXP = newXP - oldXP;

        habit.currentCount = val;
        if (diffXP !== 0) {
            state.xp = Math.max(0, state.xp + diffXP);
        }

        if (habit.currentCount >= habit.targetGoal) {
            habit.completed = true;
            habit.streak += 1;
            if (habit.streak > habit.bestStreak) habit.bestStreak = habit.streak;
            if (habit.streak > state.streak) state.streak = habit.streak;
        } else {
            habit.completed = false;
        }

        saveState();
        renderProgressMetrics();
    };

    window.commitCounterInput = function(id, valStr, inputEl) {
        updateCounterInput(id, valStr);
        renderAll();
    };

    if (filterCategoryEl) filterCategoryEl.addEventListener('change', renderFullHabits);
    if (filterTimeOfDayEl) filterTimeOfDayEl.addEventListener('change', renderFullHabits);

    // --- MODAL HANDLING & SUBTASKS ---
    if (habitTypeInput) {
        habitTypeInput.addEventListener('change', (e) => {
            const isCounter = e.target.value === 'counter';
            if (counterTargetRow) counterTargetRow.style.display = isCounter ? 'grid' : 'none';
            if (checkXpRow) checkXpRow.style.display = isCounter ? 'none' : 'flex';
            if (counterXpRow) counterXpRow.style.display = isCounter ? 'flex' : 'none';
        });
    }

    if (openAddModalBtn) {
    openAddModalBtn.addEventListener('click', () => {
    modalTitle.textContent = "Yangi Odat Qo'shish";
    editHabitId.value = '';
    habitNameInput.value = '';
    habitCategoryInput.value = 'Sport';
    habitTimeOfDayInput.value = 'Tonggi';
    if (habitDifficultyInput) habitDifficultyInput.value = 'medium';
    if (habitXpInput) habitXpInput.value = '10';
    if (habitXpPerUnitInput) habitXpPerUnitInput.value = '';
    if (habitCompletionBonusInput) habitCompletionBonusInput.value = '';
    habitTypeInput.value = 'check';
    if (counterTargetRow) counterTargetRow.style.display = 'none';
    if (checkXpRow) checkXpRow.style.display = 'flex';
    if (counterXpRow) counterXpRow.style.display = 'none';
    if (habitCounterLevelsInput) habitCounterLevelsInput.value = '';
    if (habitCheckLevelsInput) habitCheckLevelsInput.value = '';
    habitUnitInput.value = '';
    if (habitSubtasksInput) habitSubtasksInput.value = '';
    habitModal.classList.add('active');
    });
    }

    if (quickAddBtn) {
    quickAddBtn.addEventListener('click', () => {
    openAddModalBtn.click();
    });
    }

    if (closeModalBtn) closeModalBtn.addEventListener('click', () => habitModal.classList.remove('active'));
    if (cancelModalBtn) cancelModalBtn.addEventListener('click', () => habitModal.classList.remove('active'));

    window.openEditModal = function(id) {
    const habit = state.habits.find(h => h.id === id);
    if (habit) {
    modalTitle.textContent = "Odatni Tahrirlash";
    editHabitId.value = habit.id;
    habitNameInput.value = habit.name;
    habitCategoryInput.value = habit.category;
    habitTimeOfDayInput.value = habit.timeOfDay || 'Tonggi';
    if (habitDifficultyInput) habitDifficultyInput.value = habit.difficulty || 'medium';
    if (habitXpInput) habitXpInput.value = habit.xp !== undefined ? habit.xp : 10;
    if (habitXpPerUnitInput) habitXpPerUnitInput.value = habit.xpPerUnit !== undefined && habit.xpPerUnit !== null ? habit.xpPerUnit : '';
    if (habitCompletionBonusInput) habitCompletionBonusInput.value = habit.completionBonus !== undefined && habit.completionBonus !== null ? habit.completionBonus : '';
    habitTypeInput.value = habit.type || 'check';
            const isCnt = habit.type === 'counter';
            if (counterTargetRow) counterTargetRow.style.display = isCnt ? 'grid' : 'none';
            if (checkXpRow) checkXpRow.style.display = isCnt ? 'none' : 'flex';
            if (counterXpRow) counterXpRow.style.display = isCnt ? 'flex' : 'none';
            if (habitCounterLevelsInput) habitCounterLevelsInput.value = (habit.counterLevels || []).join(', ');
            if (habitCheckLevelsInput) habitCheckLevelsInput.value = (habit.checkLevels || []).join(' / ');
            habitUnitInput.value = habit.unit || '';
            if (habit.subtasks && habitSubtasksInput) {
                habitSubtasksInput.value = habit.subtasks.map(s => s.text).join(', ');
            }
            habitModal.classList.add('active');
        }
    };

    if (habitForm) {
        habitForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const idVal = editHabitId.value;
            const name = habitNameInput.value.trim();
            const category = habitCategoryInput.value;
            const timeOfDay = habitTimeOfDayInput.value;
            const frequency = 'Har kuni';
            const type = habitTypeInput.value;
            const difficulty = habitDifficultyInput ? habitDifficultyInput.value : 'medium';
            const xpVal = habitXpInput && habitXpInput.value.trim() !== '' ? (parseFloat(habitXpInput.value) || 0) : (difficulty === 'easy' ? 3 : difficulty === 'hard' ? 10 : 6);
            const xpPerUnitVal = habitXpPerUnitInput && habitXpPerUnitInput.value.trim() !== '' ? (parseFloat(habitXpPerUnitInput.value) || 0) : (difficulty === 'easy' ? 1 : difficulty === 'hard' ? 4 : 2);
            const completionBonusVal = habitCompletionBonusInput && habitCompletionBonusInput.value.trim() !== '' ? (parseFloat(habitCompletionBonusInput.value) || 0) : 0;
            const counterLevels = (habitCounterLevelsInput ? habitCounterLevelsInput.value : '')
                .split(/[,/]/).map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
            const checkLevels = (habitCheckLevelsInput ? habitCheckLevelsInput.value : '')
                .split('/').map(s => s.trim()).filter(Boolean);
            const targetGoal = (type === 'counter' && counterLevels.length)
                ? counterLevels[counterLevels.length - 1] : 1;
            const unit = habitUnitInput.value.trim();
            
            let subtasks = [];
            if (habitSubtasksInput && habitSubtasksInput.value.trim()) {
                subtasks = habitSubtasksInput.value.split(',').map(s => ({ text: s.trim(), done: false })).filter(s => s.text);
            }

            if (!name) return;

            if (idVal) {
                const habit = state.habits.find(h => h.id == idVal);
                if (habit) {
                    habit.name = name;
                    habit.category = category;
                    habit.timeOfDay = timeOfDay;
                    habit.frequency = frequency;
                    habit.type = type;
                    habit.targetGoal = targetGoal;
                    habit.difficulty = difficulty;
                    habit.xp = xpVal;
                    habit.xpPerUnit = xpPerUnitVal;
                    habit.completionBonus = completionBonusVal;
                    habit.counterLevels = counterLevels;
                    habit.checkLevels = checkLevels;
                    habit.unit = unit;
                    habit.subtasks = subtasks;
                    showToast("Odat yangilandi", "success");
                }
            } else {
                const newHabit = {
                    id: Date.now(),
                    name,
                    category,
                    timeOfDay,
                    frequency,
                    type,
                    targetGoal,
                    difficulty,
                    xp: xpVal,
                    xpPerUnit: xpPerUnitVal,
                    completionBonus: completionBonusVal,
                    counterLevels,
                    checkLevels,
                    currentCount: type === 'counter' ? 0 : 1,
                    unit,
                    streak: 1,
                    bestStreak: 1,
                    completed: false,
                    history30: Array(30).fill(1),
                    subtasks
                };
                state.habits.push(newHabit);
                showToast("Odat qo'shildi", "success");
            }

            saveState();
            renderAll();
            habitModal.classList.remove('active');
        });
    }

    // --- HABIT DETAILS MODAL (Batafsil Tahlil) ---
    window.openHabitDetails = function(id) {
        const habit = state.habits.find(h => h.id === id);
        if (!habit) return;

        document.getElementById('detailsModalTitle').innerHTML = `<i class="fa-solid fa-chart-line"></i> ${escapeHtml(habit.name)} Tahlili`;
        
        let history30Html = '';
        const histArr = habit.history30 || Array(30).fill(1);
        histArr.forEach((val, idx) => {
            history30Html += `<div class="mini-cal-box ${val ? 'active' : ''}" title="Kun ${idx+1}: ${val ? 'Bajarilgan' : 'Bajarilmagan'}"></div>`;
        });

        const successRate = Math.round((histArr.filter(v => v === 1).length / histArr.length) * 100);

        habitDetailsBody.innerHTML = `
            <div class="habit-details-grid">
                <div class="detail-stat-box">
                    <span class="d-label">Bajarilish foizi (Success Rate)</span>
                    <span class="d-val text-emerald">${successRate}%</span>
                </div>
                <div class="detail-stat-box">
                    <span class="d-label">Joriy Streak</span>
                    <span class="d-val text-amber"><i class="fa-solid fa-fire"></i> ${habit.streak} kun</span>
                </div>
                <div class="detail-stat-box">
                    <span class="d-label">Eng yaxshi Rekord</span>
                    <span class="d-val">${habit.bestStreak || habit.streak} kun</span>
                </div>
                <div class="detail-stat-box">
                    <span class="d-label">Kategoriya & Vaqt</span>
                    <span class="d-val" style="font-size:0.9rem;">${habit.category} • ${habit.timeOfDay}</span>
                </div>
            </div>
            <div class="mini-calendar-section">
                <h4>Oxirgi 30 kunlik kalendar</h4>
                <div class="mini-calendar-grid">
                    ${history30Html}
                </div>
            </div>
        `;
        habitDetailsModal.classList.add('active');
    };

    if (closeDetailsModalBtn) closeDetailsModalBtn.addEventListener('click', () => habitDetailsModal.classList.remove('active'));
    if (closeDetailsBtn) closeDetailsBtn.addEventListener('click', () => habitDetailsModal.classList.remove('active'));

    // --- HEATMAP WITH BACKFILL FUNCTIONALITY ---
    // --- CHARTS (10 Categories) ---
    let weeklyChartInstance = null;
    let donutChartInstance = null;
    let monthlyChartInstance = null;

    function renderCharts() {
        const weeklyCtx = document.getElementById('weeklyMiniChart');
        if (weeklyCtx) {
            if (weeklyChartInstance) weeklyChartInstance.destroy();

            // Real-time calculation from habitcore_xp_history for the last 7 days
            let history = {};
            try {
                history = JSON.parse(localStorage.getItem('habitcore_xp_history')) || {};
            } catch(e) {}

            const labels = [];
            const dataCounts = [];
            const now = habitNow();
            const dayNames = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Juma', 'Shan'];

            for (let i = 6; i >= 0; i--) {
                const d = new Date(now);
                d.setDate(now.getDate() - i);
                const dtStr = localDate(d);
                const dayLabel = dayNames[d.getDay()];
                labels.push(dayLabel);

                const entry = history[dtStr];
                // Count completed habits for that day or calculate based on XP / 80% rule
                let completedCount = 0;
                if (entry && entry.xp > 0) {
                    completedCount = Math.round(entry.xp / 20) || 1; // Real-time calculation based on actual progress
                }
                dataCounts.push(completedCount);
            }

            weeklyChartInstance = new Chart(weeklyCtx.getContext('2d'), {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Bajarilgan odatlar',
                        data: dataCounts,
                        backgroundColor: '#10B981',
                        borderRadius: 6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        x: { grid: { display: false }, ticks: { color: '#9CA3AF' } },
                        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9CA3AF', stepSize: 1 }, beginAtZero: true }
                    }
                }
            });
        }

        const donutCtx = document.getElementById('categoryDonutChart');
        if (donutCtx) {
            if (donutChartInstance) donutChartInstance.destroy();

            const allCategories = [
                "Sport", "O'rganish", "Tillar", "Sog'liq", "Intizom",
                "Ruhiyat", "Moliya & Ish", "Anti-Habit", "Oila & Muloqot", "Ko'nikma & Ijod"
            ];
            
            let catCounts = {};
            allCategories.forEach(c => catCounts[c] = 0);
            state.habits.forEach(h => {
                if (catCounts[h.category] !== undefined) catCounts[h.category]++;
                else catCounts[h.category] = 1;
            });

            const catColors = [
                '#F43F5E', '#3B82F6', '#6366F1', '#10B981', '#8B5CF6',
                '#EC4899', '#14B8A6', '#F59E0B', '#84CC16', '#06B6D4'
            ];

            donutChartInstance = new Chart(donutCtx.getContext('2d'), {
                type: 'doughnut',
                data: {
                    labels: Object.keys(catCounts),
                    datasets: [{
                        data: Object.values(catCounts),
                        backgroundColor: catColors,
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'right', labels: { color: '#9CA3AF', boxWidth: 10, font: { size: 10 } } }
                    }
                }
            });
        }

        const monthlyCtx = document.getElementById('monthlyAnalyticsChart');
        if (monthlyCtx) {
            if (monthlyChartInstance) monthlyChartInstance.destroy();
            monthlyChartInstance = new Chart(monthlyCtx.getContext('2d'), {
                type: 'line',
                data: {
                    labels: ['1-hafta', '2-hafta', '3-hafta', '4-hafta', 'Joriy'],
                    datasets: [{
                        label: 'Intizom Foizi (%)',
                        data: [85, 90, 78, 95, 92],
                        borderColor: '#10B981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 3
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        x: { grid: { display: false }, ticks: { color: '#9CA3AF' } },
                        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9CA3AF' }, min: 50, max: 100 }
                    }
                }
            });
        }
    }

    // --- POMODORO TIMER ---
    let pomoSeconds = 25 * 60;
    let pomoTimerId = null;
    let pomoMode = 'work';
    let isPomoRunning = false;

    const mainTimerDisplay = document.getElementById('mainTimerDisplay');
    const miniTimerDisplay = document.getElementById('miniTimerDisplay');
    const timerStateLabel = document.getElementById('timerStateLabel');
    const mainStartBtn = document.getElementById('mainStartBtn');
    const mainPauseBtn = document.getElementById('mainPauseBtn');
    const mainResetBtn = document.getElementById('mainResetBtn');
    const miniStartBtn = document.getElementById('miniStartBtn');
    const miniResetBtn = document.getElementById('miniResetBtn');
    const completedPomosEl = document.getElementById('completedPomos');
    const totalFocusMinutesEl = document.getElementById('totalFocusMinutes');
    const miniPomoStatus = document.getElementById('miniPomoStatus');

    if (completedPomosEl) completedPomosEl.textContent = state.completedPomos;
    if (totalFocusMinutesEl) totalFocusMinutesEl.textContent = state.totalFocusMinutes;

    document.querySelectorAll('.pomo-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.pomo-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const mode = tab.getAttribute('data-mode');
            setPomoMode(mode);
        });
    });

    function setPomoMode(mode) {
        pomoMode = mode;
        stopPomoTimer();
        if (mode === 'work') {
            pomoSeconds = 25 * 60;
            if (timerStateLabel) timerStateLabel.textContent = "Ish vaqti — Diqqatni jamlang";
        } else if (mode === 'shortBreak') {
            pomoSeconds = 5 * 60;
            if (timerStateLabel) timerStateLabel.textContent = "Qisqa tanaffus — Dam oling";
        } else if (mode === 'longBreak') {
            pomoSeconds = 15 * 60;
            if (timerStateLabel) timerStateLabel.textContent = "Uzoq tanaffus — Kuch yig'ing";
        }
        updateTimerDisplays();
    }

    function updateTimerDisplays() {
        const m = Math.floor(pomoSeconds / 60);
        const s = pomoSeconds % 60;
        const timeStr = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        if (mainTimerDisplay) mainTimerDisplay.textContent = timeStr;
        if (miniTimerDisplay) miniTimerDisplay.textContent = timeStr;
    }

    function startPomoTimer() {
        if (isPomoRunning) return;
        isPomoRunning = true;
        if (mainStartBtn) mainStartBtn.style.display = 'none';
        if (mainPauseBtn) mainPauseBtn.style.display = 'inline-flex';
        if (miniPomoStatus) {
            miniPomoStatus.textContent = "Jarayonda";
            miniPomoStatus.className = "badge emerald";
        }

        pomoTimerId = setInterval(() => {
            if (pomoSeconds > 0) {
                pomoSeconds--;
                updateTimerDisplays();
            } else {
                stopPomoTimer();
                if (pomoMode === 'work' && !guardStart()) {
                    state.completedPomos++;
                    state.totalFocusMinutes += 25;
                    if (completedPomosEl) completedPomosEl.textContent = state.completedPomos;
                    if (totalFocusMinutesEl) totalFocusMinutesEl.textContent = state.totalFocusMinutes;
                    addXP(100);
                    setExtraXP('pomo_' + Date.now(), 'Fokus (Pomodoro)', 100);
                    saveState();
                    showToast("Tabriklayman! 25 daqiqalik fokus yakunlandi! 🎉 (+100 XP)", "success");
                } else {
                    showToast("Tanaffus vaqti tugadi!", "success");
                }
            }
        }, 1000);
    }

    function stopPomoTimer() {
        isPomoRunning = false;
        clearInterval(pomoTimerId);
        if (mainStartBtn) mainStartBtn.style.display = 'inline-flex';
        if (mainPauseBtn) mainPauseBtn.style.display = 'none';
        if (miniPomoStatus) {
            miniPomoStatus.textContent = "To'xtatilgan";
            miniPomoStatus.className = "badge blue";
        }
    }

    if (mainStartBtn) mainStartBtn.addEventListener('click', startPomoTimer);
    if (miniStartBtn) {
        miniStartBtn.addEventListener('click', () => {
            switchTab('pomodoro');
            startPomoTimer();
        });
    }

    if (mainPauseBtn) mainPauseBtn.addEventListener('click', stopPomoTimer);
    if (mainResetBtn) {
        mainResetBtn.addEventListener('click', () => {
            stopPomoTimer();
            setPomoMode(pomoMode);
        });
    }
    if (miniResetBtn) {
        miniResetBtn.addEventListener('click', () => {
            stopPomoTimer();
            setPomoMode('work');
        });
    }

    // --- DYNAMIC QUOTES SYSTEM (500+ Base & LocalStorage) ---
    let customQuotes = JSON.parse(localStorage.getItem('habitcore_custom_quotes')) || [];
    let allQuotesDatabase = [...(window.DISCIPLINE_QUOTES || []), ...customQuotes];
    let lastQuoteIndex = parseInt(localStorage.getItem('habitcore_last_quote_idx')) || 0;

    const quoteEnTextEl = document.getElementById('quoteEnText');
    const quoteAuthorTextEl = document.getElementById('quoteAuthorText');
    const nextQuoteBtn = document.getElementById('nextQuoteBtn');
    const openAddQuoteModalBtn = document.getElementById('openAddQuoteModalBtn');
    const quoteModal = document.getElementById('quoteModal');
    const closeQuoteModalBtn = document.getElementById('closeQuoteModalBtn');
    const cancelQuoteModalBtn = document.getElementById('cancelQuoteModalBtn');
    const quoteForm = document.getElementById('quoteForm');
    const newQuoteUz = document.getElementById('newQuoteUz');
    const newQuoteEn = document.getElementById('newQuoteEn');
    const newQuoteAuthor = document.getElementById('newQuoteAuthor');
    const newQuoteCategory = document.getElementById('newQuoteCategory');

    function displayRandomQuote() {
        if (!allQuotesDatabase || allQuotesDatabase.length === 0) return;
        let nextIdx;
        do {
            nextIdx = Math.floor(Math.random() * allQuotesDatabase.length);
        } while (nextIdx === lastQuoteIndex && allQuotesDatabase.length > 1);

        lastQuoteIndex = nextIdx;
        localStorage.setItem('habitcore_last_quote_idx', lastQuoteIndex);

        const q = allQuotesDatabase[nextIdx];
        if (dailyQuoteEl) dailyQuoteEl.textContent = `"${q.uz}"`;
        if (quoteEnTextEl) quoteEnTextEl.textContent = `"${q.en}"`;
        if (quoteAuthorTextEl) quoteAuthorTextEl.textContent = `— ${q.author} (${q.category || 'Intizom'})`;
    }

    if (nextQuoteBtn) nextQuoteBtn.addEventListener('click', displayRandomQuote);

    if (openAddQuoteModalBtn) {
        openAddQuoteModalBtn.addEventListener('click', () => {
            newQuoteUz.value = '';
            newQuoteEn.value = '';
            newQuoteAuthor.value = '';
            if (quoteModal) quoteModal.classList.add('active');
        });
    }

    if (closeQuoteModalBtn) closeQuoteModalBtn.addEventListener('click', () => quoteModal.classList.remove('active'));
    if (cancelQuoteModalBtn) cancelQuoteModalBtn.addEventListener('click', () => quoteModal.classList.remove('active'));

    if (quoteForm) {
        quoteForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const uz = newQuoteUz.value.trim();
            const en = newQuoteEn.value.trim();
            const author = newQuoteAuthor.value.trim();
            const category = newQuoteCategory.value;

            if (!uz || !en || !author) return;

            const newQ = { en, uz, author, category };
            customQuotes.push(newQ);
            localStorage.setItem('habitcore_custom_quotes', JSON.stringify(customQuotes));
            allQuotesDatabase = [...(window.DISCIPLINE_QUOTES || []), ...customQuotes];

            addXP(25);
            setExtraXP('quote_' + Date.now(), 'Yangi iqtibos', 25);
            showToast(beforeStart() ? "Yangi iqtibos bazaga qo'shildi!" : "Yangi iqtibos bazaga qo'shildi! (+25 XP) ✨", "success");
            if (quoteModal) quoteModal.classList.remove('active');

            if (dailyQuoteEl) dailyQuoteEl.textContent = `"${uz}"`;
            if (quoteEnTextEl) quoteEnTextEl.textContent = `"${en}"`;
            if (quoteAuthorTextEl) quoteAuthorTextEl.textContent = `— ${author} (${category})`;
        });
    }

    const originalSwitchTab = window.switchTab;
    window.switchTab = function(tabId) {
        if (originalSwitchTab) originalSwitchTab(tabId);
        if (tabId === 'dashboard') {
            displayRandomQuote();
        }
    };

    displayRandomQuote();

    // --- DAILY REFLECTION & MOOD ---
    if (moodSelector) {
        moodSelector.addEventListener('click', (e) => {
            if (e.target.classList.contains('mood-btn')) {
                moodSelector.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                state.mood = e.target.getAttribute('data-mood');
                saveState();
                showToast("Reaksiya belgilandi", "success");
            }
        });
    }

    if (saveReflectionBtn) {
        saveReflectionBtn.addEventListener('click', () => {
            state.reflection = dailyReflectionInput.value.trim();
            saveState();
            showToast("Kunlik refleksiya saqlandi!", "success");
        });
    }

    // --- FRESH START & EXPORT / IMPORT ---
    if (freshStartBtn) {
        freshStartBtn.addEventListener('click', () => {
            const step1 = prompt("Ikki bosqichli himoya: Statistikani 0 ga tushirish uchun tasdiq kodini kiriting:\n(Iltimos, '@habitcore' deb yozing)");
            if (step1 !== "@habitcore") {
                showToast("Xato tasdiq kodi! Amal bekor qilindi.", "error");
                return;
            }
            const step2 = prompt("Ikkinchi bosqich: Tasdiqlash uchun quyidagi matnni kiriting:\n(Iltimos, 'are you confirm' deb yozing)");
            if (!step2 || step2.toLowerCase() !== "are you confirm") {
                showToast("Tasdiq matni noto'g'ri! Amal bekor qilindi.", "error");
                return;
            }
            const step3 = prompt("So'nggi qadam: Statistikani 0 ga tushirishni tasdiqlaysizmi?\n(Iltimos, 'yes' deb yozing)");
            if (step3 && step3.toLowerCase().trim() === "yes") {
                state.streak = 0;
                state.bestStreak = 0;
                state.completedPomos = 0;
                state.totalFocusMinutes = 0;
                state.xp = 0;
                try { localStorage.removeItem('habitcore_xp_history'); localStorage.removeItem('habitcore_anti_events'); state.history = {}; } catch (e) {}
                state.habits.forEach(h => {
                    h.streak = 0;
                    h.bestStreak = 0;
                    h.completed = false;
                    h.currentCount = h.type === 'counter' ? 0 : h.currentCount;
                    if (h.history30) h.history30.fill(0);
                });
                saveState();
                renderAll();
                showToast("Fresh Start amalga oshirildi! Statistikalar 0 ga tushirildi. 🚀", "success");
            } else {
                showToast("Amal tasdiqlanmadi va bekor qilindi.", "error");
            }
        });
    }

    const exportJsonBtn = document.getElementById('exportJsonBtn');
    if (exportJsonBtn) {
        exportJsonBtn.addEventListener('click', () => {
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
            const dlAnchor = document.createElement('a');
            dlAnchor.setAttribute("href", dataStr);
            dlAnchor.setAttribute("download", `habitcore_backup_${localDate()}.json`);
            document.body.appendChild(dlAnchor);
            dlAnchor.click();
            dlAnchor.remove();
            showToast("Backup JSON muvaffaqiyatli yuklandi", "success");
        });
    }

    const importJsonFile = document.getElementById('importJsonFile');
    if (importJsonFile) {
        importJsonFile.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(event) {
                try {
                    const parsed = JSON.parse(event.target.result);
                    if (parsed && parsed.habits) {
                        state = parsed;
                        saveState();
                        renderAll();
                        showToast("Ma'lumotlar muvaffaqiyatli tiklandi!", "success");
                    } else {
                        alert("Noto'g'ri JSON formati!");
                    }
                } catch(err) {
                    alert("JSON faylni o'qishda xatolik yuz berdi.");
                }
            };
            reader.readAsText(file);
        });
    }

    if (resetDataBtn) {
        resetDataBtn.addEventListener('click', () => {
            if (confirm("Barcha ma'lumotlarni butunlay tozalaymizmi?")) {
                localStorage.clear();
                location.reload();
            }
        });
    }

    // --- CHALLENGES & FORMULA SYSTEM ---
    try { state.challengesState = JSON.parse(localStorage.getItem('habitcore_challenges')); } catch (e) { console.error(e); }
    if (!state.challengesState) {
        state.challengesState = {
            dailyDone: false,
            weeklyPercent: 70,
            weeklyMaxXP: 100,
            weeklyCompleted: false,
            monthlySelection: "20 ta sport mashg'uloti (250 XP)",
            monthlyPercent: 85,
            monthlyMaxXP: 250,
            monthlyCompleted: false
        };
    }

    const dailyChallengeTitle = document.getElementById('dailyChallengeTitle');
    const completeDailyChallengeBtn = document.getElementById('completeDailyChallengeBtn');
    
    const weeklyChallengeTitle = document.getElementById('weeklyChallengeTitle');
    const weeklyChallengePercentText = document.getElementById('weeklyChallengePercentText');
    const weeklyChallengeProgressBar = document.getElementById('weeklyChallengeProgressBar');
    const weeklyBaseXPResult = document.getElementById('weeklyBaseXPResult');
    const weeklyBonusXPResult = document.getElementById('weeklyBonusXPResult');
    const weeklyTotalXPResult = document.getElementById('weeklyTotalXPResult');
    const weeklyProgressSlider = document.getElementById('weeklyProgressSlider');
    const saveWeeklyProgressBtn = document.getElementById('saveWeeklyProgressBtn');

    const monthlyChallengeSelect = document.getElementById('monthlyChallengeSelect');
    const monthlyChallengePercentText = document.getElementById('monthlyChallengePercentText');
    const monthlyChallengeProgressBar = document.getElementById('monthlyChallengeProgressBar');
    const monthlyBaseXPResult = document.getElementById('monthlyBaseXPResult');
    const monthlyBonusXPResult = document.getElementById('monthlyBonusXPResult');
    const monthlyTotalXPResult = document.getElementById('monthlyTotalXPResult');
    const monthlyProgressSlider = document.getElementById('monthlyProgressSlider');
    const saveMonthlyProgressBtn = document.getElementById('saveMonthlyProgressBtn');

    const dailyChallengesPool = [
        { title: "Erta turish & 15 min zaryad", xp: 5 },
        { title: "Kun davomida 1.5 litr suv ichish", xp: 5 },
        { title: "Zikr aytish va Istig'for keltirish", xp: 5 },
        { title: "3 partiya shaxmat o'ynash", xp: 5 },
        { title: "Keraksiz xarajat qilmaslik", xp: 5 },
        { title: "Otamga yoki Onamga qo'ng'iroq", xp: 5 },
        { title: "Kun davomida yomon so'z ishlatmaslik", xp: 10 },
        { title: "10 ming so'm budget ga ajrat va ishlatma", xp: 5 }
    ];

    const weeklyChallengesPool = [
        { title: "Pentester kitobi yoki Computer Science ni takrorlash", maxXP: 50 },
        { title: "Sport mashg'uloti anjemaniya(100) va 2 km yugurish (1)", maxXP: 55 },
        { title: "Ingliz tili: article o'qish va speaking (30 min)", maxXP: 50 },
        { title: "HackTheBox da 1 ta pathni yakunlash", maxXP: 50 },
        { title: "Bomdod namozi hafta davomida", maxXP: 60 },
        { title: "20 ta quote yodlash", maxXP: 40 },
        { title: "40 ta yangi so'z yodlash (Ing)", maxXP: 50 },
        { title: "Kali Linux: 25 ta eski va 5 ta yangi komanda bilan tanishish", maxXP: 60 },
        { title: "Shayx ma'ruzalari hafta davomida", maxXP: 40 },
        { title: "7 kun davomida erta turish va to'shak yig'ish", maxXP: 50 },
        { title: "5 kun ketma-ket gazli ichimliksiz (Anti-Habit Master)", maxXP: 40 },
        { title: "Hafta davomida jami 100 bet kitob mutolaasi", maxXP: 60 },
        { title: "Til o'rganish odatlarini (Grammar, New Words) 6 kun bajarish", maxXP: 55 },
        { title: "Hafta davomida Python ni takrorlash", maxXP: 50 },
        { title: "Haftada jami 3 soat ingliz tili amaliyoti", maxXP: 50 },
        { title: "Barcha kunlik odatlarni 75%+ bajarish", maxXP: 60 },
        { title: "Shodiary", maxXP: 70 }
    ];

    const monthlyChallengesPool = [
        "300 bet kitob o'qish (250 XP)",
        "20 ta sport mashg'uloti (250 XP)",
        "HackTheBox da 1 ta kursni tugatish (250 XP)",
        "Penetration testing kitobini qaytarib o'qib chiqish (250 XP)",
        "Kali Linux ning 60 ta komandasini qayta ko'rib chiqish (250 XP)",
        "10 ta ingliz speaking savoliga javob berish (250 XP)"
    ];
    if (monthlyChallengeSelect) {
        monthlyChallengeSelect.innerHTML = monthlyChallengesPool.map((v, i) => `<option value="${v.replace(/"/g, '&quot;')}">${i + 1}. ${v}</option>`).join('');
    }
    if (!monthlyChallengesPool.includes(state.challengesState.monthlySelection)) {
        state.challengesState.monthlySelection = monthlyChallengesPool[1];
    }

    // Kunlik challenge har kuni, haftalik challenge har hafta (dushanbadan) random tanlanadi
    function refreshChallenges() {
        const cs = state.challengesState;
        const today = localDate();
        const monday = habitNow();
        monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
        const weekKey = localDate(monday);
        let changed = false;
        const monthKey = today.slice(0, 7);
        if (!cs.monthKey) { cs.monthKey = monthKey; changed = true; }
        else if (cs.monthKey !== monthKey) { cs.monthKey = monthKey; cs.monthlyPercent = 0; cs.monthlyAwarded = 0; changed = true; }

        if (cs.dateKey !== today) {
            const d = dailyChallengesPool[Math.floor(Math.random() * dailyChallengesPool.length)];
            cs.dateKey = today;
            cs.dailyTitle = d.title;
            cs.dailyXP = d.xp;
            cs.dailyDone = false;
            changed = true;
        }
        if (cs.weekKey !== weekKey) {
            const w = weeklyChallengesPool[Math.floor(Math.random() * weeklyChallengesPool.length)];
            cs.weekKey = weekKey;
            cs.weeklyTitle = w.title;
            cs.weeklyMaxXP = w.maxXP;
            cs.weeklyPercent = 0;
            cs.weeklyAwarded = 0;
            cs.weeklyCompleted = false;
            changed = true;
        }
        if (changed) saveState();
    }

    function renderChallengesUI() {
        refreshChallenges();
        const cs = state.challengesState;
        if (dailyChallengeTitle) dailyChallengeTitle.textContent = cs.dailyTitle || "Erta turish & 15 min zaryad";
        if (completeDailyChallengeBtn) {
            if (cs.dailyDone) {
                completeDailyChallengeBtn.textContent = "Bajarildi ✅";
                completeDailyChallengeBtn.className = "btn-secondary-sm";
                completeDailyChallengeBtn.disabled = true;
            } else {
                completeDailyChallengeBtn.textContent = "Bajarildi deb belgilash";
                completeDailyChallengeBtn.className = "btn-primary-sm";
                completeDailyChallengeBtn.disabled = false;
            }
        }

        if (weeklyChallengeTitle) weeklyChallengeTitle.textContent = cs.weeklyTitle || "Haftada 5 kun LeetCode / Algoritm";
        if (weeklyProgressSlider) weeklyProgressSlider.value = cs.weeklyPercent;
        
        // Formula calculation for Weekly (80% part + 20% completion bonus)
        let wPct = cs.weeklyPercent / 100;
        let wMax = cs.weeklyMaxXP || 100;
        let wBasePart = Math.round((wMax * 0.8) * wPct);
        let wBonusPart = (cs.weeklyPercent >= 100) ? Math.round(wMax * 0.2) : 0;
        let wTotalCalculated = wBasePart + wBonusPart;

        if (weeklyChallengePercentText) weeklyChallengePercentText.textContent = `${cs.weeklyPercent}%`;
        if (weeklyChallengeProgressBar) weeklyChallengeProgressBar.style.width = `${cs.weeklyPercent}%`;
        if (weeklyBaseXPResult) weeklyBaseXPResult.textContent = `${wBasePart} XP (${Math.round(wMax * 0.8)} * ${cs.weeklyPercent}%)`;
        if (weeklyBonusXPResult) weeklyBonusXPResult.textContent = `${wBonusPart} XP (${cs.weeklyPercent >= 100 ? 'To\'liq 100% bajarildi!' : 'Faqat 100% da beriladi'})`;
        if (weeklyTotalXPResult) weeklyTotalXPResult.textContent = `${wTotalCalculated} / ${wMax} XP`;

        // Monthly calculation
        if (monthlyChallengeSelect) monthlyChallengeSelect.value = cs.monthlySelection || "20 ta sport mashg'uloti (250 XP)";
        if (monthlyProgressSlider) monthlyProgressSlider.value = cs.monthlyPercent;

        let mMax = 250;
        let selVal = cs.monthlySelection || "";
        if (selVal.includes("300 XP")) mMax = 300;
        else if (selVal.includes("250 XP")) mMax = 250;
        else if (selVal.includes("500 XP")) mMax = 500;
        else if (selVal.includes("400 XP")) mMax = 400;

        cs.monthlyMaxXP = mMax;
        let mPct = cs.monthlyPercent / 100;
        let mBasePart = Math.round((mMax * 0.8) * mPct);
        let mBonusPart = (cs.monthlyPercent >= 100) ? Math.round(mMax * 0.2) : 0;
        let mTotalCalculated = mBasePart + mBonusPart;

        if (monthlyChallengePercentText) monthlyChallengePercentText.textContent = `${cs.monthlyPercent}%`;
        if (monthlyChallengeProgressBar) monthlyChallengeProgressBar.style.width = `${cs.monthlyPercent}%`;
        if (monthlyBaseXPResult) monthlyBaseXPResult.textContent = `${mBasePart} XP (${Math.round(mMax * 0.8)} * ${cs.monthlyPercent}%)`;
        if (monthlyBonusXPResult) monthlyBonusXPResult.textContent = `${mBonusPart} XP (${cs.monthlyPercent >= 100 ? 'To\'liq 100% bajarildi!' : 'Faqat 100% da beriladi'})`;
        if (monthlyTotalXPResult) monthlyTotalXPResult.textContent = `${mTotalCalculated} / ${mMax} XP`;
    }

    if (completeDailyChallengeBtn) {
        completeDailyChallengeBtn.addEventListener('click', () => {
            if (guardStart()) return;
            if (!state.challengesState.dailyDone) {
                state.challengesState.dailyDone = true;
                let reward = state.challengesState.dailyXP || 50;
                addXP(reward);
                setExtraXP('daily_challenge', 'Kunlik challenge', reward);
                saveState();
                renderChallengesUI();
                renderAll();
                showToast(`Kunlik challenge bajarildi! (+${reward} XP) 🎉`, "success");
            }
        });
    }

    if (weeklyProgressSlider) {
        weeklyProgressSlider.addEventListener('input', (e) => {
            if (guardStart()) { renderChallengesUI(); return; }
            state.challengesState.weeklyPercent = parseInt(e.target.value) || 0;
            renderChallengesUI();
        });
    }

    if (saveWeeklyProgressBtn) {
        saveWeeklyProgressBtn.addEventListener('click', () => {
            const cs = state.challengesState, pct = (cs.weeklyPercent || 0) / 100, mx = cs.weeklyMaxXP || 100;
            const earned = Math.round(mx * 0.8 * pct) + (pct >= 1 ? Math.round(mx * 0.2) : 0);
            const delta = earned - (cs.weeklyAwarded || 0);
            if (delta > 0 && !beforeStart()) { cs.weeklyAwarded = earned; addXP(delta); }
            saveState();
            showToast(delta > 0 && !beforeStart() ? `Haftalik challenge saqlandi! (+${delta} XP)` : "Haftalik challenge jarayoni saqlandi!", "success");
        });
    }

    if (monthlyProgressSlider) {
        monthlyProgressSlider.addEventListener('input', (e) => {
            if (guardStart()) { renderChallengesUI(); return; }
            state.challengesState.monthlyPercent = parseInt(e.target.value) || 0;
            renderChallengesUI();
        });
    }

    if (monthlyChallengeSelect) {
        monthlyChallengeSelect.addEventListener('change', (e) => {
            state.challengesState.monthlySelection = e.target.value;
            renderChallengesUI();
        });
    }

    if (saveMonthlyProgressBtn) {
        saveMonthlyProgressBtn.addEventListener('click', () => {
            const cs = state.challengesState, pct = (cs.monthlyPercent || 0) / 100, mx = cs.monthlyMaxXP || 250;
            const earned = Math.round(mx * 0.8 * pct) + (pct >= 1 ? Math.round(mx * 0.2) : 0);
            const delta = earned - (cs.monthlyAwarded || 0);
            if (delta > 0 && !beforeStart()) { cs.monthlyAwarded = earned; addXP(delta); }
            saveState();
            showToast(delta > 0 && !beforeStart() ? `Oylik challenge saqlandi! (+${delta} XP)` : "Oylik challenge ma'lumotlari saqlandi!", "success");
        });
    }

    const originalRenderAll = renderAll;
    renderAll = function() {
        if (originalRenderAll) originalRenderAll();
        renderChallengesUI();
        updateTodayXP();
    };

    window.showToast = function(message, type = 'success') {
        if (!toastContainer) return;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${escapeHtml(message)}</span>`;
        toastContainer.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    };

    function escapeHtml(text) {
        if (!text) return '';
        const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
        return String(text).replace(/[&<>"']/g, function(m) { return map[m]; });
    }

    // --- ALL HABITS CRITERIA & REAL-TIME SEARCH ---
    const allHabitsCriteriaContainer = document.getElementById('allHabitsCriteriaContainer');
    const ruleSearchInput = document.getElementById('ruleSearchInput');
    const ruleSearchResultBox = document.getElementById('ruleSearchResultBox');

    window.renderAllHabitsCriteria = function(filterQuery = '') {
        if (!allHabitsCriteriaContainer) return;
        allHabitsCriteriaContainer.innerHTML = '';
        
        const query = (filterQuery || '').toLowerCase().trim();
        const filtered = query ? state.habits.filter(h => h.name.toLowerCase().includes(query) || (h.category && h.category.toLowerCase().includes(query))) : state.habits;

        if (filtered.length === 0) {
            allHabitsCriteriaContainer.innerHTML = `<div style="grid-column: 1 / -1; text-align:center; padding: 2rem; color:var(--text-muted);">
                <i class="fa-solid fa-triangle-exclamation" style="font-size: 2rem; margin-bottom: 0.5rem; color: var(--amber);"></i>
                <p>Mos odat topilmadi ("${escapeHtml(query)}")</p>
            </div>`;
            if (ruleSearchResultBox) {
                ruleSearchResultBox.style.display = 'block';
                ruleSearchResultBox.innerHTML = `<div class="bento-card glass-card" style="border: 1px solid var(--amber); padding: 1.25rem; text-align:center;">
                    <p style="color:var(--text-muted); font-size:0.9rem;"><i class="fa-solid fa-triangle-exclamation" style="color:var(--amber);"></i> Mos odat topilmadi ("${escapeHtml(query)}")</p>
                </div>`;
            }
            return;
        }

        if (query && ruleSearchResultBox) {
            ruleSearchResultBox.style.display = 'block';
            let resHtml = `<div class="bento-card glass-card" style="border: 1px solid var(--blue); padding: 1.25rem;">
                <h4 style="color:var(--blue); margin-bottom:0.75rem;"><i class="fa-solid fa-search"></i> Qidiruv natijasi (${filtered.length} ta): "${escapeHtml(query)}"</h4>
                <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 0.75rem;">`;
            filtered.forEach(h => {
                resHtml += `<div style="background:var(--bg-main); padding:0.85rem; border-radius:10px; border:1px solid var(--border-color); font-size:0.85rem;">
                    <strong>${escapeHtml(h.name)}</strong><br>
                    <span style="color:var(--text-muted);">Kategoriya: ${escapeHtml(h.category || 'Umumiy')} • Turi: ${h.type}</span><br>
                    <span style="color:var(--emerald);">Baholash: ${h.type === 'counter' ? 'Miqdoriy (' + (h.targetGoal || 1) + ' ' + (h.unit || '') + ')' : 'Check / 3 Daraja'} | +${h.xp || 50} XP</span>
                </div>`;
            });
            resHtml += `</div></div>`;
            ruleSearchResultBox.innerHTML = resHtml;
        } else if (ruleSearchResultBox) {
            ruleSearchResultBox.style.display = 'none';
            ruleSearchResultBox.innerHTML = '';
        }

        filtered.forEach(h => {
            const card = document.createElement('div');
            card.style.cssText = "background: var(--bg-main); border: 1px solid var(--border-color); padding: 1rem; border-radius: 12px; display: flex; flex-direction: column; gap: 0.5rem;";
            
            let criteriaText = "";
            if (h.type === 'counter') {
                criteriaText = `Miqdoriy o'lchov: <strong>${h.targetGoal || 1} ${escapeHtml(h.unit || 'birlik')}</strong> maqsadiga yetganda to'liq bajariladi.`;
            } else if (h.type === 'time') {
                criteriaText = `Vaqtli mezon: Belgilangan vaqtda (${h.targetTime || '07:00'}) bajarilsa to'liq XP beriladi.`;
            } else {
                criteriaText = `Checkbox / 3 Darajali mezon: Minimum, Odatiy yoki Ideal darajada bajarilib, streak va +${h.xp || 50} XP taqdim etadi.`;
            }

            card.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                    <h4 style="color:var(--text-main); font-size:0.95rem; font-weight:700;">${escapeHtml(h.name)}</h4>
                    <span class="badge blue" style="font-size:0.7rem;">${escapeHtml(h.category || 'Umumiy')}</span>
                </div>
                <p style="font-size:0.8rem; color:var(--text-muted);">${criteriaText}</p>
                <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--text-muted); border-top:1px solid var(--border-color); padding-top:0.5rem; margin-top:auto;">
                    <span>Takrorlanish: ${escapeHtml(h.frequency || 'Har kuni')}</span>
                    <strong style="color:var(--emerald);">Mukofot: +${h.xp || 50} XP</strong>
                </div>
            `;
            allHabitsCriteriaContainer.appendChild(card);
        });
    };

    if (ruleSearchInput) {
        ruleSearchInput.addEventListener('input', (e) => {
            renderAllHabitsCriteria(e.target.value);
        });
    }

    // --- ANTI-HABITS STATE & MANAGEMENT ---
    if (!state.antiHabits) {
        state.antiHabits = JSON.parse(localStorage.getItem('habitcore_antihabits')) || (window.HABITS_CONFIG && window.HABITS_CONFIG.antiHabits) || [
            { id: "ah1", name: "Gazli ichimlik ichildi", xpPenalty: 8 },
            { id: "ah2", name: "Fast food yeyildi", xpPenalty: 10 },
            { id: "ah3", name: "Shirinlik / ortiqcha shakar", xpPenalty: 5 },
            { id: "ah4", name: "Ijtimoiy tarmoqda 2+ soat", xpPenalty: 8 }
        ];
    } else {
        // Ensure xpPenalty exists on loaded antiHabits
        state.antiHabits.forEach(ah => {
            if (ah.xpPenalty === undefined || ah.xpPenalty === null) ah.xpPenalty = 10;
        });
    }

    const antiHabitsContainer = document.getElementById('antiHabitsContainer');
    const antiHabitModal = document.getElementById('antiHabitModal');
    const openAddAntiModalBtn = document.getElementById('openAddAntiModalBtn');
    const closeAntiModalBtn = document.getElementById('closeAntiModalBtn');
    const cancelAntiModalBtn = document.getElementById('cancelAntiModalBtn');
    const antiHabitForm = document.getElementById('antiHabitForm');
    const antiHabitModalTitle = document.getElementById('antiHabitModalTitle') || document.querySelector('#antiHabitModal h3');
    const editAntiHabitId = document.getElementById('editAntiHabitId');
    const antiHabitNameInput = document.getElementById('antiHabitNameInput');
    const antiHabitXpInput = document.getElementById('antiHabitXpInput');

    function renderAntiHabits() {
        if (!antiHabitsContainer) return;
        antiHabitsContainer.innerHTML = '';
        
        let events = [];
        try {
            events = JSON.parse(localStorage.getItem('habitcore_anti_events')) || [];
        } catch(e) {}

        const todayStr = localDate();

        state.antiHabits.forEach(ah => {
            const activeEvent = events.find(ev => ev.ahId === ah.id && ev.date === todayStr);
            const isTriggered = !!activeEvent;

            const card = document.createElement('div');
            card.title = "Bosish: qayd etish / qayta bosish: bekor qilish";
            if (isTriggered) {
                card.style.cssText = "background: rgba(244,63,94,0.08); border: 1px solid rgba(244,63,94,0.4); padding: 0.85rem; border-radius: 10px; display: flex; align-items: center; justify-content: space-between; font-size: 0.85rem; transition: var(--transition);";
            } else {
                card.style.cssText = "background: rgba(16,185,129,0.08); border: 1px solid rgba(16,185,129,0.4); padding: 0.85rem; border-radius: 10px; display: flex; align-items: center; justify-content: space-between; font-size: 0.85rem; transition: var(--transition);";
            }

            card.innerHTML = `
                <div>
                    <strong style="color:var(--text-main); display:block; margin-bottom:0.2rem; cursor:pointer;" onclick="openEditAntiModal('${ah.id}')" title="Tahrirlash (nomi va jarima XP)">${escapeHtml(ah.name)}</strong>
                    <span style="color:${isTriggered ? 'var(--rose)' : 'var(--emerald)'}; font-size:0.75rem; cursor:pointer;" onclick="openEditAntiModal('${ah.id}')" title="Tahrirlash (nomi va jarima XP)">
                        ${isTriggered ? `Qayd etildi: -${activeEvent.deducted} XP` : `Jarima: -${ah.xpPenalty || 10} XP (Tiyildim)`}
                    </span>
                </div>
                <div style="display:flex; gap:0.4rem; align-items:center;">
                    <button class="btn-secondary-sm" onclick="openEditAntiModal('${ah.id}')" title="Tahrirlash (nomi va jarima XP)" style="padding:0.2rem 0.4rem;"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn-secondary-sm" onclick="triggerAntiHabit('${ah.id}')" style="color:${isTriggered ? 'var(--rose)' : 'var(--emerald)'}; border-color:${isTriggered ? 'rgba(244,63,94,0.3)' : 'rgba(16,185,129,0.3)'}; background:${isTriggered ? 'rgba(244,63,94,0.1)' : 'rgba(16,185,129,0.1)'};">
                        ${isTriggered ? '<i class="fa-solid fa-xmark"></i> Qilindi (bekor qilish)' : '<i class="fa-solid fa-check"></i> Tiyildim'}
                    </button>
                </div>
            `;
            antiHabitsContainer.appendChild(card);
        });
    }

    window.triggerAntiHabit = function(id) {
        if (guardStart()) return;
        try {
            const ah = state.antiHabits.find(a => a.id == id);
            if (!ah) return;

            const todayStr = localDate();
            let events = [];
            try {
                events = JSON.parse(localStorage.getItem('habitcore_anti_events')) || [];
            } catch(e) {}

            const existingIdx = events.findIndex(ev => ev.ahId === id && ev.date === todayStr);

            if (existingIdx >= 0) {
                // Already triggered today -> CANCEL (Refund XP)
                const ev = events[existingIdx];
                state.xp = state.xp + (ev.deducted || 0);
                events.splice(existingIdx, 1);
                localStorage.setItem('habitcore_anti_events', JSON.stringify(events));
                saveState();
                renderAll();
                showToast(`Bekor qilindi (+${ev.deducted} XP qaytarildi) ✨`, "success");
            } else {
                // Not triggered today -> TRIGGER (Deduct XP)
                const penalty = ah.xpPenalty || 10;
                const deducted = Math.min(state.xp, penalty);
                state.xp = Math.max(0, state.xp - penalty);
                
                events.push({ ahId: id, date: todayStr, deducted: penalty });
                localStorage.setItem('habitcore_anti_events', JSON.stringify(events));
                saveState();
                renderAll();
                showToast(`⚠️ Anti-odat qayd etildi! (-${penalty} XP)`, "error");
            }
        } catch (err) {
            console.error(err);
            showToast("Xatolik yuz berdi!", "error");
        }
    };

    if (openAddAntiModalBtn) {
        openAddAntiModalBtn.addEventListener('click', () => {
            if (antiHabitModal) {
                if (antiHabitModalTitle) antiHabitModalTitle.innerHTML = `<i class="fa-solid fa-ban" style="color:var(--rose);"></i> Yangi Anti-Odat Qo'shish`;
                if (editAntiHabitId) editAntiHabitId.value = '';
                if (antiHabitNameInput) antiHabitNameInput.value = '';
                if (antiHabitXpInput) antiHabitXpInput.value = '15';
                antiHabitModal.classList.add('active');
            }
        });
    }

    window.openEditAntiModal = function(id) {
        const ah = state.antiHabits.find(a => a.id == id);
        if (ah && antiHabitModal) {
            if (antiHabitModalTitle) antiHabitModalTitle.innerHTML = `<i class="fa-solid fa-pen" style="color:var(--rose);"></i> Anti-Odatni Tahrirlash`;
            if (editAntiHabitId) editAntiHabitId.value = ah.id;
            if (antiHabitNameInput) antiHabitNameInput.value = ah.name;
            if (antiHabitXpInput) antiHabitXpInput.value = ah.xpPenalty || 10;
            antiHabitModal.classList.add('active');
        }
    };

    if (closeAntiModalBtn) {
        closeAntiModalBtn.addEventListener('click', () => {
            if (antiHabitModal) antiHabitModal.classList.remove('active');
        });
    }

    if (cancelAntiModalBtn) {
        cancelAntiModalBtn.addEventListener('click', () => {
            if (antiHabitModal) antiHabitModal.classList.remove('active');
        });
    }

    if (antiHabitForm) {
        antiHabitForm.addEventListener('submit', (e) => {
            e.preventDefault();
            try {
                const idVal = editAntiHabitId ? editAntiHabitId.value : '';
                const name = antiHabitNameInput ? antiHabitNameInput.value.trim() : '';
                const xpPenalty = parseFloat(antiHabitXpInput ? antiHabitXpInput.value : 15);
                if (!name) return;
                if (isNaN(xpPenalty) || xpPenalty <= 0) { showToast("Jarima XP musbat son bo'lishi kerak", "error"); return; }

                if (idVal) {
                    const ah = state.antiHabits.find(a => a.id == idVal);
                    if (ah) {
                        ah.name = name;
                        ah.xpPenalty = xpPenalty;
                        showToast("Anti-odat yangilandi! 🛡️", "success");
                    }
                } else {
                    const newAh = {
                        id: 'ah_' + Date.now(),
                        name,
                        xpPenalty
                    };
                    state.antiHabits.push(newAh);
                    showToast("Yangi anti-odat muvaffaqiyatli qo'shildi! 🛡️", "success");
                }

                localStorage.setItem('habitcore_antihabits', JSON.stringify(state.antiHabits));
                renderAntiHabits();
                if (antiHabitModal) antiHabitModal.classList.remove('active');
            } catch (err) {
                console.error(err);
                showToast("Anti-odatni saqlashda xatolik!", "error");
            }
        });
    }

    rolloverIfNewDay();
    (function () {
        const fs = document.getElementById('freshStartBtn');
        if (fs && fs.parentElement && !document.getElementById('startDateInput')) {
            const w = document.createElement('div'); w.style.cssText = 'margin-bottom:1rem;';
            w.innerHTML = `<label style="display:block; font-size:0.85rem; color:var(--text-muted); margin-bottom:0.3rem;">Boshlanish sanasi (shu kungacha XP va statistika hisoblanmaydi)</label><input type="date" id="startDateInput" value="${getStartDate()}" class="custom-select">`;
            fs.parentElement.insertBefore(w, fs);
            w.querySelector('input').addEventListener('change', e => { if (e.target.value) { try { localStorage.setItem('habitcore_start_date', e.target.value); } catch (er) {} showToast('Boshlanish sanasi saqlandi', 'success'); renderAll(); } });
        }
        if (fs && fs.parentElement && !document.getElementById('vacationListBox')) {
            const w = document.createElement('div'); w.style.cssText = 'margin-bottom:1rem; padding:1rem; border:1px solid var(--border-color); border-radius:12px;';
            w.innerHTML = `<label style="display:block; font-size:0.9rem; font-weight:600; margin-bottom:0.5rem;">🌴 Ta'til davri (bayram, safar)</label>
                <div style="font-size:0.8rem; color:var(--text-muted); margin-bottom:0.6rem;">Shu kunlarda odat kiritib bo'lmaydi, natija statistika va o'rtachaga kirmaydi, streak saqlanadi.</div>
                <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center; margin-bottom:0.6rem;"><input type="date" id="vacFrom" class="custom-select"> – <input type="date" id="vacTo" class="custom-select"><button class="btn-primary-sm" id="vacAddBtn">Qo'shish</button></div>
                <div id="vacationListBox"></div>`;
            fs.parentElement.insertBefore(w, fs);
            w.querySelector('#vacAddBtn').addEventListener('click', () => {
                const f = document.getElementById('vacFrom').value, t = document.getElementById('vacTo').value;
                if (!f || !t || t < f) { showToast("Sanalarni to'g'ri kiriting (tugash sanasi boshlanishdan keyin bo'lsin)", "error"); return; }
                const list = loadVacations(); list.push({ id: 'v' + Date.now(), from: f, to: t }); saveVacations(list);
                renderVacationList(); renderAll(); showToast("Ta'til davri qo'shildi: " + fmtShort(f) + " – " + fmtShort(t), "success");
            });
            renderVacationList();
        }
        const sel = document.getElementById('xpTimeframeSelect');
        if (sel) sel.addEventListener('change', renderXpAnalytics);
        setInterval(() => { if (rolloverIfNewDay()) renderAll(); }, 60000);
        document.addEventListener('visibilitychange', () => { if (!document.hidden && rolloverIfNewDay()) renderAll(); });
    })();
    initHeaderDateAndQuote();
    renderAll();

    // --- EXCEL HABITS CRITERIA & BONUS TIERS EDITOR ---
    const excelCriteriaCardsGrid = document.getElementById('excelCriteriaCardsGrid');
    const excelCriteriaTableContainer = document.getElementById('excelCriteriaTableContainer');
    const excelTotalXpBadge = document.getElementById('excelTotalXpBadge');
    const excelSearchInput = document.getElementById('excelSearchInput');
    const excelCategoryFilter = document.getElementById('excelCategoryFilter');
    const excelDifficultyFilter = document.getElementById('excelDifficultyFilter');
    const excelSortSelect = document.getElementById('excelSortSelect');
    const excelNoCriteriaFound = document.getElementById('excelNoCriteriaFound');
    const addNewCriterionBtn = document.getElementById('addNewCriterionBtn');
    const toggleViewModeBtn = document.getElementById('toggleViewModeBtn');
    const exportCriteriaJsonBtn = document.getElementById('exportCriteriaJsonBtn');
    const importCriteriaJsonFile = document.getElementById('importCriteriaJsonFile');
    const resetAllCriteriaBtn = document.getElementById('resetAllCriteriaBtn');
    const excelBonusTiersEditor = document.getElementById('excelBonusTiersEditor');
    const saveExcelBonusBtn = document.getElementById('saveExcelBonusBtn');

    let excelViewMode = 'card'; // 'card' or 'table'

    function getStoredExcelCriteria() {
        try {
            const saved = localStorage.getItem('habitcore_excel_criteria');
            if (saved) return JSON.parse(saved);
        } catch(e) {}
        return (window.HabitcoreCriteria && window.HabitcoreCriteria.get) ? window.HabitcoreCriteria.get() : (window.HABIT_CRITERIA || []);
    }

    function getOriginalExcelCriteria() {
        return window.HABIT_CRITERIA || [];
    }

    function getStoredExcelBonusTiers() {
        try {
            const saved = localStorage.getItem('habitcore_excel_bonus');
            if (saved) return JSON.parse(saved);
        } catch(e) {}
        return window.HABIT_BONUS_TIERS || [
            { id: "b1", min: 1, max: 4, bonus: 0 },
            { id: "b2", min: 5, max: 8, bonus: 6 },
            { id: "b3", min: 9, max: 12, bonus: 8 },
            { id: "b4", min: 13, max: 15, bonus: 10 },
            { id: "b5", min: 16, max: 20, bonus: 14 }
        ];
    }

    function updateCategoryDropdown(criteriaList) {
        if (!excelCategoryFilter) return;
        const currentVal = excelCategoryFilter.value;
        const categories = Array.from(new Set(criteriaList.map(c => c.category || 'Umumiy'))).sort();
        
        let opts = `<option value="all">Barcha kategoriyalar</option>`;
        categories.forEach(cat => {
            opts += `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`;
        });
        excelCategoryFilter.innerHTML = opts;
        excelCategoryFilter.value = categories.includes(currentVal) ? currentVal : 'all';
    }

    function validateAndSaveField(item, fieldKey, rawVal, inputEl) {
        let val = rawVal;
        if (fieldKey === 'xp') {
            val = parseFloat(rawVal);
            if (isNaN(val) || val < 0) {
                inputEl.style.borderColor = 'var(--rose)';
                inputEl.style.backgroundColor = 'rgba(244,63,94,0.1)';
                inputEl.title = "Xato: Manfiy yoki noto'g'ri son!";
                showToast("Xato: Noto'g'ri XP soni kiritildi!", "error");
                return false;
            }
        }
        
        inputEl.style.borderColor = 'var(--border-color)';
        inputEl.style.backgroundColor = 'var(--bg-card)';
        inputEl.title = "";

        item[fieldKey] = val;
        try {
            const currentList = getStoredExcelCriteria();
            const idx = currentList.findIndex(c => c.id === item.id);
            if (idx >= 0) {
                currentList[idx] = item;
            } else {
                currentList.push(item);
            }
            localStorage.setItem('habitcore_excel_criteria', JSON.stringify(currentList));
            if (window.HabitcoreCriteria && window.HabitcoreCriteria.set) {
                window.HabitcoreCriteria.set(currentList);
            }

            // Update total badge
            let total = 0;
            currentList.forEach(c => total += (parseFloat(c.xp) || 0));
            if (excelTotalXpBadge) excelTotalXpBadge.textContent = `Jami baza XP: ${Math.round(total)} XP`;

            showToast("Saqlandi ✅", "success");
        } catch(e) {
            console.error(e);
            showToast("Saqlashda xatolik!", "error");
        }
        return true;
    }

    function renderExcelCriteriaAndBonus() {
        if (!excelCriteriaCardsGrid) return;
        const criteriaList = getStoredExcelCriteria();
        updateCategoryDropdown(criteriaList);

        const originals = getOriginalExcelCriteria();
        const origMap = new Map();
        originals.forEach(o => origMap.set(o.id, o));

        // Filter and Search
        const searchQuery = excelSearchInput ? excelSearchInput.value.toLowerCase().trim() : '';
        const catFilter = excelCategoryFilter ? excelCategoryFilter.value : 'all';
        const diffFilter = excelDifficultyFilter ? excelDifficultyFilter.value : 'all';
        const sortMode = excelSortSelect ? excelSortSelect.value : 'default';

        let filtered = criteriaList.filter(item => {
            const matchSearch = !searchQuery || 
                (item.name && item.name.toLowerCase().includes(searchQuery)) ||
                (item.category && item.category.toLowerCase().includes(searchQuery)) ||
                (item.type && item.type.toLowerCase().includes(searchQuery)) ||
                (item.rule && item.rule.toLowerCase().includes(searchQuery));
            
            const matchCat = catFilter === 'all' || item.category === catFilter;
            const matchDiff = diffFilter === 'all' || item.difficulty === diffFilter;
            return matchSearch && matchCat && matchDiff;
        });

        // Sort
        if (sortMode === 'xp-desc') {
            filtered.sort((a, b) => (parseFloat(b.xp)||0) - (parseFloat(a.xp)||0));
        } else if (sortMode === 'xp-asc') {
            filtered.sort((a, b) => (parseFloat(a.xp)||0) - (parseFloat(b.xp)||0));
        } else if (sortMode === 'name-asc') {
            filtered.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        }

        if (excelNoCriteriaFound) {
            excelNoCriteriaFound.style.display = filtered.length === 0 ? 'block' : 'none';
        }

        let totalBazaXp = 0;
        criteriaList.forEach(item => totalBazaXp += (parseFloat(item.xp) || 0));
        if (excelTotalXpBadge) {
            excelTotalXpBadge.textContent = `Jami baza XP: ${Math.round(totalBazaXp)} XP`;
        }

        // Render Cards View
        excelCriteriaCardsGrid.innerHTML = '';
        if (excelViewMode === 'card') {
            excelCriteriaCardsGrid.style.display = 'grid';
            if (excelCriteriaTableContainer) excelCriteriaTableContainer.style.display = 'none';

            filtered.forEach((item, idx) => {
                const orig = origMap.get(item.id);
                const isModified = orig && (
                    item.name !== orig.name ||
                    item.type !== orig.type ||
                    item.xp !== orig.xp ||
                    item.target !== orig.target ||
                    item.max !== orig.max ||
                    item.difficulty !== orig.difficulty ||
                    item.category !== orig.category ||
                    item.rule !== orig.rule
                );

                const card = document.createElement('div');
                card.style.cssText = "background: var(--bg-main); border: 1px solid var(--border-color); padding: 1rem; border-radius: 12px; display: flex; flex-direction: column; gap: 0.6rem; position: relative;";
                
                let headerBadgeHtml = `<span class="badge blue" style="font-size:0.7rem;">${escapeHtml(item.difficulty || 'O\'rta')}</span>`;
                if (isModified) {
                    headerBadgeHtml = `<div style="display:flex; gap:0.4rem; align-items:center;">
                        <span class="badge amber" style="font-size:0.65rem; background:rgba(245,158,11,0.15); color:var(--amber);">O'zgartirilgan (Asl: ${orig.xp} XP)</span>
                        ${headerBadgeHtml}
                    </div>`;
                }

                card.innerHTML = `
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-size:0.75rem; color:var(--blue); font-weight:600;">#${idx+1} • ${escapeHtml(item.category || 'Umumiy')}</span>
                        ${headerBadgeHtml}
                    </div>
                    <div>
                        <label style="font-size:0.75rem; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Odat Nomi</label>
                        <input type="text" class="excel-crit-name" data-id="${item.id}" value="${escapeHtml(item.name)}" style="width:100%; padding:0.4rem 0.6rem; background:var(--bg-card); border:1px solid var(--border-color); border-radius:6px; color:var(--text-main); font-size:0.85rem;">
                    </div>
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.5rem;">
                        <div>
                            <label style="font-size:0.75rem; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Kiritish turi</label>
                            <input type="text" class="excel-crit-type" data-id="${item.id}" value="${escapeHtml(item.type)}" style="width:100%; padding:0.4rem 0.6rem; background:var(--bg-card); border:1px solid var(--border-color); border-radius:6px; color:var(--text-main); font-size:0.85rem;">
                        </div>
                        <div>
                            <label style="font-size:0.75rem; color:var(--text-muted); display:block; margin-bottom:0.2rem;">XP Qiymati</label>
                            <input type="number" class="excel-crit-xp" data-id="${item.id}" value="${item.xp}" style="width:100%; padding:0.4rem 0.6rem; background:var(--bg-card); border:1px solid var(--border-color); border-radius:6px; color:var(--text-main); font-size:0.85rem;">
                        </div>
                    </div>
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.5rem;">
                        <div>
                            <label style="font-size:0.75rem; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Maqsad / Target</label>
                            <input type="text" class="excel-crit-target" data-id="${item.id}" value="${escapeHtml(item.target)}" style="width:100%; padding:0.4rem 0.6rem; background:var(--bg-card); border:1px solid var(--border-color); border-radius:6px; color:var(--text-main); font-size:0.85rem;">
                        </div>
                        <div>
                            <label style="font-size:0.75rem; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Maksimum</label>
                            <input type="text" class="excel-crit-max" data-id="${item.id}" value="${escapeHtml(item.max)}" style="width:100%; padding:0.4rem 0.6rem; background:var(--bg-card); border:1px solid var(--border-color); border-radius:6px; color:var(--text-main); font-size:0.85rem;">
                        </div>
                    </div>
                    <div>
                        <label style="font-size:0.75rem; color:var(--text-muted); display:block; margin-bottom:0.2rem;">Hisoblash qoidasi</label>
                        <textarea class="excel-crit-rule" data-id="${item.id}" rows="2" style="width:100%; padding:0.4rem 0.6rem; background:var(--bg-card); border:1px solid var(--border-color); border-radius:6px; color:var(--text-main); font-size:0.8rem; resize:vertical;">${escapeHtml(item.rule)}</textarea>
                    </div>
                    <!-- HISOBKAGICH / SIMULATOR & ACTION BUTTONS -->
                    <div style="background:var(--bg-card); padding:0.6rem; border-radius:8px; border:1px solid var(--border-color); display:flex; flex-direction:column; gap:0.4rem; margin-top:0.2rem;">
                        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.8rem;">
                            <span style="color:var(--text-muted);"><i class="fa-solid fa-calculator" style="color:var(--blue);"></i> Hisoblagich simulyatori:</span>
                            <span class="calc-result-badge" data-id="${item.id}" style="font-weight:700; color:var(--emerald);">Natija: ${item.xp} XP</span>
                        </div>
                        <div style="display:flex; gap:0.5rem; align-items:center;">
                            <input type="text" class="calc-input" data-id="${item.id}" placeholder="Qiymat kiritib tekshiring (masalan: 10, 07:00)..." style="flex:1; padding:0.3rem 0.5rem; background:var(--bg-main); border:1px solid var(--border-color); border-radius:6px; font-size:0.75rem; color:var(--text-main);">
                        </div>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:0.4rem; gap:0.5rem;">
                        <button class="btn-secondary-sm reset-single-crit" data-id="${item.id}" style="font-size:0.75rem; padding:0.25rem 0.5rem; color:var(--text-muted);"><i class="fa-solid fa-rotate-left"></i> Asliga qaytarish</button>
                        <button class="btn-secondary-sm delete-single-crit" data-id="${item.id}" style="font-size:0.75rem; padding:0.25rem 0.5rem; color:var(--rose); border-color:rgba(244,63,94,0.3); background:rgba(244,63,94,0.05);"><i class="fa-solid fa-trash"></i> O'chirish</button>
                    </div>
                `;
                excelCriteriaCardsGrid.appendChild(card);
            });
        } else {
            // Table view
            excelCriteriaCardsGrid.style.display = 'none';
            if (excelCriteriaTableContainer) {
                excelCriteriaTableContainer.style.display = 'block';
                let tHtml = `<table style="width:100%; border-collapse:collapse; font-size:0.85rem; color:var(--text-main);">
                    <thead>
                        <tr style="border-bottom:2px solid var(--border-color); text-align:left; color:var(--text-muted);">
                            <th style="padding:0.5rem;">#</th>
                            <th style="padding:0.5rem;">Nomi</th>
                            <th style="padding:0.5rem;">Kategoriya</th>
                            <th style="padding:0.5rem;">Turi</th>
                            <th style="padding:0.5rem;">XP</th>
                            <th style="padding:0.5rem;">Maqsad</th>
                            <th style="padding:0.5rem;">Maksimum</th>
                            <th style="padding:0.5rem;">Amallar</th>
                        </tr>
                    </thead>
                    <tbody>`;
                
                filtered.forEach((item, idx) => {
                    tHtml += `<tr style="border-bottom:1px solid var(--border-color);">
                        <td style="padding:0.5rem;">${idx+1}</td>
                        <td style="padding:0.5rem;"><input type="text" class="excel-crit-name" data-id="${item.id}" value="${escapeHtml(item.name)}" style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:4px; padding:0.2rem 0.4rem; color:var(--text-main); font-size:0.8rem; width:140px;"></td>
                        <td style="padding:0.5rem;">${escapeHtml(item.category)}</td>
                        <td style="padding:0.5rem;">${escapeHtml(item.type)}</td>
                        <td style="padding:0.5rem;"><input type="number" class="excel-crit-xp" data-id="${item.id}" value="${item.xp}" style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:4px; padding:0.2rem 0.4rem; color:var(--text-main); font-size:0.8rem; width:60px;"></td>
                        <td style="padding:0.5rem;"><input type="text" class="excel-crit-target" data-id="${item.id}" value="${escapeHtml(item.target)}" style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:4px; padding:0.2rem 0.4rem; color:var(--text-main); font-size:0.8rem; width:80px;"></td>
                        <td style="padding:0.5rem;"><input type="text" class="excel-crit-max" data-id="${item.id}" value="${escapeHtml(item.max)}" style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:4px; padding:0.2rem 0.4rem; color:var(--text-main); font-size:0.8rem; width:60px;"></td>
                        <td style="padding:0.5rem; display:flex; gap:0.4rem;">
                            <button class="btn-secondary-sm reset-single-crit" data-id="${item.id}" style="font-size:0.7rem; padding:0.2rem 0.4rem;">Asl</button>
                            <button class="btn-secondary-sm delete-single-crit" data-id="${item.id}" style="font-size:0.7rem; padding:0.2rem 0.4rem; color:var(--rose);">O'chur</button>
                        </td>
                    </tr>`;
                });
                tHtml += `</tbody></table>`;
                excelCriteriaTableContainer.innerHTML = tHtml;
            }
        }

        // Render Bonus Tiers Editor
        if (excelBonusTiersEditor) {
            const bonusTiers = getStoredExcelBonusTiers();
            excelBonusTiersEditor.innerHTML = '';
            bonusTiers.forEach((bt, bIdx) => {
                const bRow = document.createElement('div');
                bRow.style.cssText = "display:grid; grid-template-columns: 1.2fr 1.2fr 1fr auto; gap:0.75rem; align-items:center; background:var(--bg-main); padding:0.6rem 0.8rem; border-radius:8px; border:1px solid var(--border-color);";
                bRow.innerHTML = `
                    <div>
                        <label style="font-size:0.7rem; color:var(--text-muted); display:block;">Min odat</label>
                        <input type="number" class="excel-bonus-min" data-id="${bt.id}" value="${bt.min}" style="width:100%; padding:0.3rem 0.5rem; background:var(--bg-card); border:1px solid var(--border-color); border-radius:6px; color:var(--text-main); font-size:0.85rem;">
                    </div>
                    <div>
                        <label style="font-size:0.7rem; color:var(--text-muted); display:block;">Max odat</label>
                        <input type="number" class="excel-bonus-max" data-id="${bt.id}" value="${bt.max}" style="width:100%; padding:0.3rem 0.5rem; background:var(--bg-card); border:1px solid var(--border-color); border-radius:6px; color:var(--text-main); font-size:0.85rem;">
                    </div>
                    <div>
                        <label style="font-size:0.7rem; color:var(--text-muted); display:block;">Bonus XP</label>
                        <input type="number" class="excel-bonus-val" data-id="${bt.id}" value="${bt.bonus}" style="width:100%; padding:0.3rem 0.5rem; background:var(--bg-card); border:1px solid var(--border-color); border-radius:6px; color:var(--text-main); font-size:0.85rem;">
                    </div>
                    <div style="padding-top:1rem; font-size:0.8rem; color:var(--amber); font-weight:600;">
                        Daraja #${bIdx+1}
                    </div>
                `;
                excelBonusTiersEditor.appendChild(bRow);
            });
        }
    }

    // Live auto-save on input change (with validation)
    document.addEventListener('input', (e) => {
        if (!e.target.closest('#excelCriteriaSection')) return;
        const target = e.target;
        const id = target.getAttribute('data-id');
        if (!id) return;

        const criteriaList = getStoredExcelCriteria();
        const item = criteriaList.find(c => c.id === id);
        if (!item) return;

        if (target.classList.contains('excel-crit-name')) {
            item.name = target.value.trim();
        } else if (target.classList.contains('excel-crit-type')) {
            item.type = target.value.trim();
        } else if (target.classList.contains('excel-crit-xp')) {
            const raw = target.value;
            const parsed = parseFloat(raw);
            if (isNaN(parsed) || parsed < 0 || raw.trim() === '') {
                target.style.borderColor = 'var(--rose)';
                target.style.backgroundColor = 'rgba(244,63,94,0.1)';
                target.title = "Xato: Manfiy yoki noto'g'ri son kiritildi!";
                return;
            } else {
                target.style.borderColor = 'var(--border-color)';
                target.style.backgroundColor = 'var(--bg-card)';
                target.title = '';
                item.xp = parsed;
            }
        } else if (target.classList.contains('excel-crit-target')) {
            item.target = target.value.trim();
        } else if (target.classList.contains('excel-crit-max')) {
            item.max = target.value.trim();
        } else if (target.classList.contains('excel-crit-rule')) {
            item.rule = target.value.trim();
        } else if (target.classList.contains('calc-input')) {
            // Simulator calculator
            const val = target.value.trim();
            const badge = document.querySelector(`.calc-result-badge[data-id="${id}"]`);
            if (badge) {
                let calculatedXP = item.xp;
                if (item.type === 'bet' || item.type === "so'z" || item.type === 'pul') {
                    const num = parseFloat(val) || 0;
                    if (item.id === 'c_6') calculatedXP = num * 2; // books: 2 xp per bet
                    else if (item.id === 'c_13') calculatedXP = num * 1; // new words: 1 xp
                    else if (item.id === 'c_17') calculatedXP = num * 0.5; // return words: 0.5 xp
                    else if (item.id === 'c_16') calculatedXP = Math.round((num / 30) * 10) / 10;
                    else calculatedXP = num * (item.xp / (parseFloat(item.target) || 1));
                } else if (item.type === 'daqiqa') {
                    const num = parseFloat(val) || 0;
                    if (item.id === 'c_18') calculatedXP = num * 0.2;
                    else calculatedXP = num * (item.xp / (parseFloat(item.target) || 1));
                }
                badge.textContent = `Natija: ${Math.round(calculatedXP * 10) / 10} XP`;
            }
            return;
        }

        try {
            localStorage.setItem('habitcore_excel_criteria', JSON.stringify(criteriaList));
            if (window.HabitcoreCriteria && window.HabitcoreCriteria.set) {
                window.HabitcoreCriteria.set(criteriaList);
            }
            let total = 0;
            criteriaList.forEach(c => total += (parseFloat(c.xp) || 0));
            if (excelTotalXpBadge) excelTotalXpBadge.textContent = `Jami baza XP: ${Math.round(total)} XP`;
            showToast("Saqlandi ✅", "success");
        } catch(err) {
            console.error(err);
        }
    });

    // Toolbar events for Search, Filter, Sort
    if (excelSearchInput) excelSearchInput.addEventListener('input', () => renderExcelCriteriaAndBonus());
    if (excelCategoryFilter) excelCategoryFilter.addEventListener('change', () => renderExcelCriteriaAndBonus());
    if (excelDifficultyFilter) excelDifficultyFilter.addEventListener('change', () => renderExcelCriteriaAndBonus());
    if (excelSortSelect) excelSortSelect.addEventListener('change', () => renderExcelCriteriaAndBonus());

    // Toggle View Mode
    if (toggleViewModeBtn) {
        toggleViewModeBtn.addEventListener('click', () => {
            excelViewMode = excelViewMode === 'card' ? 'table' : 'card';
            toggleViewModeBtn.innerHTML = excelViewMode === 'card' ? '<i class="fa-solid fa-table"></i> Jadval / Karta' : '<i class="fa-solid fa-id-card"></i> Karta / Jadval';
            renderExcelCriteriaAndBonus();
            showToast(`Ko'rinish rejimi: ${excelViewMode === 'card' ? 'Karta' : 'Jadval'}`, "success");
        });
    }

    // Add New Criterion Button
    if (addNewCriterionBtn) {
        addNewCriterionBtn.addEventListener('click', () => {
            const criteriaList = getStoredExcelCriteria();
            const newId = 'c_new_' + Date.now();
            const newCrit = {
                id: newId,
                name: "Yangi Odat Mezoni",
                category: "Umumiy",
                type: "Ha/Yo'q",
                target: "Ha",
                xp: 10,
                max: 10,
                difficulty: "O'rta",
                rule: "Yangi qo'shilgan odat mezoni sharti."
            };
            criteriaList.push(newCrit);
            localStorage.setItem('habitcore_excel_criteria', JSON.stringify(criteriaList));
            if (window.HabitcoreCriteria && window.HabitcoreCriteria.set) {
                window.HabitcoreCriteria.set(criteriaList);
            }
            renderExcelCriteriaAndBonus();
            showToast("Yangi mezon qo'shildi! ➕", "success");
        });
    }

    // Reset All Criteria (Standartga qaytarish)
    if (resetAllCriteriaBtn) {
        resetAllCriteriaBtn.addEventListener('click', () => {
            if (confirm("Barcha mezonlarni boshlang'ich standart qiymatlarga qaytarishni xohlaysizmi?")) {
                localStorage.removeItem('habitcore_excel_criteria');
                if (window.HabitcoreCriteria && window.HabitcoreCriteria.reset) {
                    window.HabitcoreCriteria.reset();
                }
                renderExcelCriteriaAndBonus();
                showToast("Barcha mezonlar standart holatga qaytarildi!", "success");
            }
        });
    }

    // Export JSON
    if (exportCriteriaJsonBtn) {
        exportCriteriaJsonBtn.addEventListener('click', () => {
            const criteriaList = getStoredExcelCriteria();
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(criteriaList, null, 2));
            const dlAnchor = document.createElement('a');
            dlAnchor.setAttribute("href", dataStr);
            dlAnchor.setAttribute("download", "habitcore_criteria_backup.json");
            document.body.appendChild(dlAnchor);
            dlAnchor.click();
            dlAnchor.remove();
            showToast("Mezonlar JSON formatida yuklab olindi! 📥", "success");
        });
    }

    // Import JSON
    if (importCriteriaJsonFile) {
        importCriteriaJsonFile.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(evt) {
                try {
                    const imported = JSON.parse(evt.target.result);
                    if (Array.isArray(imported)) {
                        localStorage.setItem('habitcore_excel_criteria', JSON.stringify(imported));
                        if (window.HabitcoreCriteria && window.HabitcoreCriteria.set) {
                            window.HabitcoreCriteria.set(imported);
                        }
                        renderExcelCriteriaAndBonus();
                        showToast("Mezonlar JSON dan muvaffaqiyatli import qilindi! 📤", "success");
                    } else {
                        showToast("Xato: Noto'g'ri JSON formati!", "error");
                    }
                } catch(err) {
                    console.error(err);
                    showToast("JSON o'qishda xatolik yuz berdi!", "error");
                }
            };
            reader.readAsText(file);
        });
    }

    // Single item Reset or Delete delegated listener
    document.addEventListener('click', (e) => {
        const resetBtn = e.target.closest('.reset-single-crit');
        if (resetBtn) {
            const id = resetBtn.getAttribute('data-id');
            const originals = getOriginalExcelCriteria();
            const orig = originals.find(o => o.id === id);
            if (orig) {
                let criteriaList = getStoredExcelCriteria();
                criteriaList = criteriaList.map(c => c.id === id ? { ...orig } : c);
                localStorage.setItem('habitcore_excel_criteria', JSON.stringify(criteriaList));
                if (window.HabitcoreCriteria && window.HabitcoreCriteria.set) {
                    window.HabitcoreCriteria.set(criteriaList);
                }
                renderExcelCriteriaAndBonus();
                showToast("Asl qiymatga qaytarildi!", "success");
            }
            return;
        }

        const deleteBtn = e.target.closest('.delete-single-crit');
        if (deleteBtn) {
            const id = deleteBtn.getAttribute('data-id');
            if (confirm("Bu mezonni o'chirishni tasdiqlaysizmi?")) {
                let criteriaList = getStoredExcelCriteria();
                criteriaList = criteriaList.filter(c => c.id !== id);
                localStorage.setItem('habitcore_excel_criteria', JSON.stringify(criteriaList));
                if (window.HabitcoreCriteria && window.HabitcoreCriteria.set) {
                    window.HabitcoreCriteria.set(criteriaList);
                }
                renderExcelCriteriaAndBonus();
                showToast("Mezon o'chirildi!", "success");
            }
            return;
        }
    });

    if (saveExcelBonusBtn) {
        saveExcelBonusBtn.addEventListener('click', () => {
            try {
                const bonusTiers = getStoredExcelBonusTiers();
                const updatedBonus = bonusTiers.map(bt => {
                    const minInput = excelBonusTiersEditor.querySelector(`.excel-bonus-min[data-id="${bt.id}"]`);
                    const maxInput = excelBonusTiersEditor.querySelector(`.excel-bonus-max[data-id="${bt.id}"]`);
                    const valInput = excelBonusTiersEditor.querySelector(`.excel-bonus-val[data-id="${bt.id}"]`);
                    return {
                        ...bt,
                        min: minInput ? parseInt(minInput.value) || bt.min : bt.min,
                        max: maxInput ? parseInt(maxInput.value) || bt.max : bt.max,
                        bonus: valInput ? parseInt(valInput.value) || bt.bonus : bt.bonus
                    };
                });

                localStorage.setItem('habitcore_excel_bonus', JSON.stringify(updatedBonus));
                renderExcelCriteriaAndBonus();
                showToast("Bonus tizimi darajalari saqlandi! 🏆", "success");
            } catch(err) {
                console.error(err);
                showToast("Bonuslarni saqlashda xatolik!", "error");
            }
        });
    }

    renderExcelCriteriaAndBonus();


    if (saveExcelBonusBtn) {
        saveExcelBonusBtn.addEventListener('click', () => {
            try {
                const bonusTiers = getStoredExcelBonusTiers();
                const updatedBonus = bonusTiers.map(bt => {
                    const minInput = excelBonusTiersEditor.querySelector(`.excel-bonus-min[data-id="${bt.id}"]`);
                    const maxInput = excelBonusTiersEditor.querySelector(`.excel-bonus-max[data-id="${bt.id}"]`);
                    const valInput = excelBonusTiersEditor.querySelector(`.excel-bonus-val[data-id="${bt.id}"]`);
                    return {
                        ...bt,
                        min: minInput ? parseInt(minInput.value) || bt.min : bt.min,
                        max: maxInput ? parseInt(maxInput.value) || bt.max : bt.max,
                        bonus: valInput ? parseInt(valInput.value) || bt.bonus : bt.bonus
                    };
                });

                localStorage.setItem('habitcore_excel_bonus', JSON.stringify(updatedBonus));
                renderExcelCriteriaAndBonus();
                showToast("Bonus tizimi darajalari saqlandi! 🏆", "success");
            } catch(err) {
                console.error(err);
                showToast("Bonuslarni saqlashda xatolik!", "error");
            }
        });
    }

    renderExcelCriteriaAndBonus();

});

