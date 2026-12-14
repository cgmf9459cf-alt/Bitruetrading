(function () {
    'use strict';

    const {
        I18N,
        LANG_LABELS,
        US_WINNERS_FEED,
        TRADE_DURATION_TIERS,
        DEPOSIT_CATALOG,
        CURRENCY_RATES,
        appState,
        authState,
        settingsState
    } = window.BitrueState;

    // --- 1. LANGUAGE & TOAST ---
    function changeLanguage(lang) {
        const dict = I18N[lang] || I18N.en;
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (dict[key]) el.innerText = dict[key];
        });
        const sel = document.getElementById('language-selector');
        if (sel) sel.value = lang;
        const setLangEl = document.getElementById('set-val-language');
        if (setLangEl) setLangEl.innerText = LANG_LABELS[lang] || 'English';
        showToast('Language Updated', `Interface switched to ${LANG_LABELS[lang] || lang.toUpperCase()}`, 'info');
    }

    function showToast(title, message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const colors = {
            success: 'border-emeraldBull/50 bg-[#0A1E1C] text-emeraldBull',
            error: 'border-crimsonBear/50 bg-[#230E16] text-crimsonBear',
            info: 'border-gold/50 bg-[#1B170E] text-gold'
        };
        const icons = {
            success: 'fa-circle-check',
            error: 'fa-circle-exclamation',
            info: 'fa-bell'
        };
        const el = document.createElement('div');
        el.className = `pointer-events-auto border ${colors[type] || colors.info} rounded-xl p-3 shadow-2xl flex items-start gap-2.5 transition-all duration-300`;
        el.innerHTML = `
            <i class="fa-solid ${icons[type] || icons.info} mt-0.5 text-sm"></i>
            <div class="flex-1 min-w-0">
                <p class="text-xs font-extrabold text-white">${title}</p>
                <p class="text-[11px] text-slate-300 break-words">${message}</p>
            </div>
        `;
        container.appendChild(el);
        setTimeout(() => {
            el.style.opacity = '0';
            setTimeout(() => el.remove(), 300);
        }, 3400);
    }

    // --- 2. US WINNERS MARQUEE ---
    function initWinnersMarquee() {
        const track = document.getElementById('us-winners-marquee');
        if (!track) return;
        const buildItems = () => US_WINNERS_FEED.map(w => `
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-navySub/80 border border-emeraldBull/25">
                <span class="text-xs">🇺🇸</span>
                <strong class="text-white font-bold">${w.name}</strong>
                <span class="text-slate-400">(${w.city})</span>
                <span class="text-slate-300">won</span>
                <strong class="font-mono font-extrabold text-emeraldBull">${w.amount}</strong>
                <span class="text-[10px] font-mono text-gold">on ${w.pair}</span>
            </span>
        `).join('');
        track.innerHTML = buildItems() + buildItems();
    }

    // --- 3. AUTH & PROFILE ---
    function resetToNewUserZeroBalance() {
        Object.keys(appState.holdings).forEach(sym => {
            appState.holdings[sym].amount = 0;
        });
        appState.positions = [];
        appState.transactions = [];
        appState.accruedYield = 0;
        appState.dailyYieldRate = 0;
        appState.totalHashrate = 0;
        refreshAllBalances();
        renderHistoryTable();
    }

    function openAuthModal(mode = 'login') {
        setAuthMode(mode);
        document.getElementById('auth-modal').classList.remove('hidden');
    }

    function setAuthMode(mode) {
        authState.mode = mode;
        const lTab = document.getElementById('auth-tab-login');
        const rTab = document.getElementById('auth-tab-register');
        const btn = document.getElementById('auth-submit-btn');

        if (mode === 'login') {
            lTab.className = 'py-2 rounded-lg text-xs font-extrabold bg-gold text-navyDeep transition';
            rTab.className = 'py-2 rounded-lg text-xs font-extrabold text-slate-400 hover:text-white transition';
            btn.innerText = 'Log In to Bitrue';
        } else {
            rTab.className = 'py-2 rounded-lg text-xs font-extrabold bg-gold text-navyDeep transition';
            lTab.className = 'py-2 rounded-lg text-xs font-extrabold text-slate-400 hover:text-white transition';
            btn.innerText = 'Create Bitrue Account ($0.00 Initial Balance)';
        }
    }

    function setAuthMethod(method) {
        authState.method = method;
        const eTab = document.getElementById('auth-method-email');
        const pTab = document.getElementById('auth-method-phone');
        const eField = document.getElementById('auth-email-field');
        const pField = document.getElementById('auth-phone-field');

        if (method === 'email') {
            eTab.className = 'text-gold border-b-2 border-gold pb-1';
            pTab.className = 'text-slate-400 hover:text-white pb-1';
            eField.classList.remove('hidden');
            pField.classList.add('hidden');
        } else {
            pTab.className = 'text-gold border-b-2 border-gold pb-1';
            eTab.className = 'text-slate-400 hover:text-white pb-1';
            pField.classList.remove('hidden');
            eField.classList.add('hidden');
        }
    }

    function handleAuthSubmit(e) {
        e.preventDefault();
        let identifier = '';
        if (authState.method === 'email') {
            identifier = document.getElementById('auth-email-input').value.trim();
            if (!identifier) return showToast('Email Required', 'Please enter a valid email address.', 'error');
        } else {
            const code = document.getElementById('auth-country-code').value;
            const phone = document.getElementById('auth-phone-input').value.trim();
            if (!phone) return showToast('Phone Required', 'Please enter your mobile phone number.', 'error');
            identifier = `${code} ${phone}`;
        }

        const pass = document.getElementById('auth-password-input').value;
        if (pass.length < 6) return showToast('Weak Password', 'Password must be at least 6 characters.', 'error');

        const uid = '88' + Math.floor(100000 + Math.random() * 900000);
        authState.user = { identifier, uid, method: authState.method };
        try { localStorage.setItem('bitrue_user', JSON.stringify(authState.user)); } catch (err) {}

        if (authState.mode === 'register') {
            resetToNewUserZeroBalance();
        }

        syncAuthUI();
        closeModal('auth-modal');
        showToast(
            authState.mode === 'register' ? 'New Account Created ($0.00)' : 'Signed In',
            `Account ${identifier} active. Deposit funds to begin trading.`,
            'success'
        );
    }

    function syncProfileCustomization() {
        const nameEl = document.getElementById('account-display-name');
        if (nameEl) nameEl.innerText = authState.profileName;

        const imgEl = document.getElementById('profile-avatar-img');
        const iconEl = document.getElementById('profile-avatar-icon');
        if (authState.profileAvatar && imgEl && iconEl) {
            imgEl.src = authState.profileAvatar;
            imgEl.classList.remove('hidden');
            iconEl.classList.add('hidden');
        }
    }

    function syncAuthUI() {
        syncProfileCustomization();
        const accIdent = document.getElementById('account-user-identifier');
        const accUid = document.getElementById('account-uid-text');
        const accControls = document.getElementById('account-auth-controls');
        const heroCta = document.getElementById('home-auth-cta');

        if (authState.user) {
            accIdent.innerText = authState.user.identifier;
            accUid.innerText = authState.user.uid;
            accControls.innerHTML = `
                <button type="button" id="btn-account-logout" class="px-3.5 py-2 rounded-xl bg-crimsonBear/15 hover:bg-crimsonBear text-crimsonBear hover:text-white border border-crimsonBear/35 font-bold text-xs transition">
                    <i class="fa-solid fa-right-from-bracket mr-1"></i> Log Out
                </button>
            `;
            if (heroCta) {
                heroCta.setAttribute('data-tab', 'account');
                heroCta.removeAttribute('data-action');
                heroCta.innerHTML = `<i class="fa-solid fa-wallet mr-1.5"></i> Manage Portfolio`;
            }
        } else {
            accIdent.innerText = 'New User Account ($0.00 Initial Balance)';
            accUid.innerText = '88492014';
            accControls.innerHTML = `
                <button type="button" data-action="auth" class="px-4 py-2 rounded-xl bg-gold hover:brightness-110 text-navyDeep font-extrabold text-xs transition">
                    Log In / Register
                </button>
            `;
            if (heroCta) {
                heroCta.setAttribute('data-action', 'auth');
                heroCta.removeAttribute('data-tab');
                heroCta.innerHTML = `<i class="fa-solid fa-user-plus mr-1.5"></i> Log In / Register`;
            }
        }
    }

    // --- 4. DEPOSIT SYSTEM ---
    let activeDepositCoin = 'ETH';
    let activeDepositNetIdx = 0;

    function openDepositModal() {
        document.getElementById('deposit-modal').classList.remove('hidden');
        selectDepositCoin(activeDepositCoin);
    }

    function selectDepositCoin(coin) {
        activeDepositCoin = coin;
        activeDepositNetIdx = 0;
        document.querySelectorAll('.dep-coin-btn').forEach(btn => {
            const c = btn.getAttribute('data-depcoin');
            btn.className = c === coin
                ? 'dep-coin-btn py-2 px-1.5 rounded-xl text-xs font-extrabold bg-cyanPulse/20 text-cyanPulse border border-cyanPulse/50 flex flex-col items-center gap-0.5 transition'
                : 'dep-coin-btn py-2 px-1.5 rounded-xl text-xs font-extrabold bg-navyDeep text-slate-400 hover:text-white border border-navyBorder flex flex-col items-center gap-0.5 transition';
        });
        renderDepositNetworks();
    }

    function renderDepositNetworks() {
        const nets = DEPOSIT_CATALOG[activeDepositCoin].networks;
        const wrap = document.getElementById('dep-network-options');
        wrap.innerHTML = nets.map((n, idx) => `
            <button type="button" data-netidx="${idx}" class="dep-net-btn py-2 px-2.5 rounded-xl text-[11px] font-bold border text-left transition ${idx === activeDepositNetIdx ? 'bg-gold/15 border-gold text-gold' : 'bg-navyDeep border-navyBorder text-slate-400 hover:text-white'}">
                ${n.name}
            </button>
        `).join('');
        renderDepositQrAndAddress();
    }

    function renderDepositQrAndAddress() {
        const netObj = DEPOSIT_CATALOG[activeDepositCoin].networks[activeDepositNetIdx];
        document.getElementById('dep-network-label').innerText = `${activeDepositCoin} • ${netObj.name}`;
        document.getElementById('deposit-address-text').innerText = netObj.address;

        const qrEl = document.getElementById('deposit-qr-box');
        qrEl.innerHTML = '';
        if (typeof QRCode !== 'undefined') {
            new QRCode(qrEl, {
                text: netObj.address,
                width: 128,
                height: 128,
                colorDark: '#070B16',
                colorLight: '#FFFFFF',
                correctLevel: QRCode.CorrectLevel.H
            });
        }
    }

    function copyDepositAddress() {
        const netObj = DEPOSIT_CATALOG[activeDepositCoin].networks[activeDepositNetIdx];
        const input = document.createElement('input');
        input.value = netObj.address;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        showToast(`Copied ${activeDepositCoin} Address`, netObj.address, 'success');
    }

    // --- 5. FIXED-TIME TRADE ---
    function renderDurationTiersUI() {
        const grid = document.getElementById('duration-selector-grid');
        const tbody = document.getElementById('duration-schedule-tbody');
        const tier = TRADE_DURATION_TIERS[appState.selectedDurationIdx];

        if (grid) {
            grid.innerHTML = TRADE_DURATION_TIERS.map((t, idx) => {
                const active = idx === appState.selectedDurationIdx;
                return `
                    <button type="button" data-duridx="${idx}" class="dur-tier-btn p-2.5 rounded-xl border text-left transition ${
                        active
                            ? 'bg-gold/15 border-gold text-white shadow-md shadow-gold/10'
                            : 'bg-navyDeep border-navyBorder text-slate-300 hover:border-cyanPulse/40'
                    }">
                        <div class="flex items-center justify-between">
                            <span class="text-xs font-extrabold ${active ? 'text-white' : 'text-slate-200'}">${t.label}</span>
                            <span class="text-xs font-mono font-extrabold text-gold">+${t.profitPct}%</span>
                        </div>
                        <p class="text-[10px] font-mono text-slate-400 mt-0.5">Min: $${t.minAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                    </button>
                `;
            }).join('');
        }

        if (tbody) {
            tbody.innerHTML = TRADE_DURATION_TIERS.map((t, idx) => {
                const active = idx === appState.selectedDurationIdx;
                return `
                    <tr data-duridx="${idx}" class="dur-tier-row cursor-pointer transition ${active ? 'bg-gold/10' : 'hover:bg-navySub'}">
                        <td class="py-3 px-3 font-sans font-bold ${active ? 'text-gold' : 'text-white'}">${t.label}</td>
                        <td class="py-3 px-3 text-slate-200">$${t.minAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td class="py-3 px-3 text-right font-extrabold text-gold">+${t.profitPct}%</td>
                    </tr>
                `;
            }).join('');
        }

        document.getElementById('trade-tier-badge').innerText = `${tier.short} • Win +${tier.profitPct}%`;
        document.getElementById('trade-min-amt-lbl').innerText = '$' + tier.minAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        document.getElementById('trade-est-dur-lbl').innerText = tier.short;
        document.getElementById('trade-est-pct-lbl').innerText = `+${tier.profitPct}%`;
        updateTradeReturnEstimate();
    }

    function selectDurationTier(idx, enforceMinimum = true) {
        appState.selectedDurationIdx = idx;
        const tier = TRADE_DURATION_TIERS[idx];
        const inp = document.getElementById('trade-amount-input');
        inp.min = tier.minAmount;
        if (enforceMinimum) {
            inp.value = tier.minAmount;
        }
        renderDurationTiersUI();
    }

    function updateTradeReturnEstimate() {
        const tier = TRADE_DURATION_TIERS[appState.selectedDurationIdx];
        const amt = parseFloat(document.getElementById('trade-amount-input').value) || 0;
        const profit = amt * (tier.profitPct / 100);
        const total = amt + profit;

        document.getElementById('trade-est-profit-usd').innerText = '$' + profit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        document.getElementById('trade-est-total-usd').innerText = total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function openTradeConfirmModal(side) {
        const tier = TRADE_DURATION_TIERS[appState.selectedDurationIdx];
        const amt = parseFloat(document.getElementById('trade-amount-input').value);

        if (isNaN(amt) || amt < tier.minAmount) {
            return showToast(
                'Minimum Amount Required',
                `${tier.label} requires a minimum trade amount of $${tier.minAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} USDT.`,
                'error'
            );
        }

        if (amt > appState.holdings.USDT.amount) {
            return showToast(
                'Insufficient Balance',
                `Available balance is $${appState.holdings.USDT.amount.toFixed(2)} USDT. Please deposit funds first.`,
                'error'
            );
        }

        appState.pendingOrderSide = side;
        const pair = appState.selectedPair;
        const m = appState.markets[pair];
        const prefix = pair.includes('EUR') ? '' : '$';
        const profit = amt * (tier.profitPct / 100);
        const total = amt + profit;

        const badge = document.getElementById('tc-direction-badge');
        badge.innerText = side === 'BUY' ? 'BUY / LONG' : 'SELL / SHORT';
        badge.className = side === 'BUY'
            ? 'px-2.5 py-1 rounded-lg bg-emeraldBull/20 text-emeraldBull font-extrabold text-xs'
            : 'px-2.5 py-1 rounded-lg bg-crimsonBear/20 text-crimsonBear font-extrabold text-xs';

        document.getElementById('tc-pair-title').innerText = pair;
        document.getElementById('tc-entry-price').innerText = prefix + m.price.toLocaleString('en-US', { minimumFractionDigits: m.dec, maximumFractionDigits: m.dec });
        document.getElementById('tc-duration-val').innerText = tier.label;
        document.getElementById('tc-amount-val').innerText = `$${amt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`;
        document.getElementById('tc-profit-pct').innerText = `+${tier.profitPct}%`;
        document.getElementById('tc-potential-profit').innerText = `+$${profit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`;
        document.getElementById('tc-total-payout').innerText = `$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`;

        document.getElementById('trade-confirm-modal').classList.remove('hidden');
    }

    function confirmAndExecuteTimedTrade() {
        const side = appState.pendingOrderSide;
        if (!side) return;
        const tier = TRADE_DURATION_TIERS[appState.selectedDurationIdx];
        const amt = parseFloat(document.getElementById('trade-amount-input').value);

        if (isNaN(amt) || amt < tier.minAmount || amt > appState.holdings.USDT.amount) {
            closeModal('trade-confirm-modal');
            return showToast('Order Invalid', 'Check minimum amount and available balance.', 'error');
        }

        appState.holdings.USDT.amount -= amt;

        const pair = appState.selectedPair;
        const entry = appState.markets[pair].price;
        const profitAmount = amt * (tier.profitPct / 100);

        appState.positions.unshift({
            id: Date.now(),
            pair,
            side,
            amount: amt,
            durationTotal: tier.seconds,
            remainingSec: tier.seconds,
            profitPct: tier.profitPct,
            profitAmount,
            entry
        });

        closeModal('trade-confirm-modal');
        refreshAllBalances();
        renderActivePositions();
        showToast(
            `Trade Started (${tier.label})`,
            `${pair} ${side} • $${amt.toLocaleString()} USDT • Potential +${tier.profitPct}%`,
            'success'
        );
    }

    function renderActivePositions() {
        const tbody = document.getElementById('active-pos-tbody');
        document.getElementById('active-pos-badge').innerText = appState.positions.length;

        if (appState.positions.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="py-4 text-center text-slate-500">No active timed trades. Select a duration and tap BUY / LONG or SELL / SHORT.</td></tr>`;
            return;
        }

        tbody.innerHTML = appState.positions.map(pos => {
            const m = appState.markets[pos.pair];
            const prefix = pos.pair.includes('EUR') ? '' : '$';
            const isWinning = pos.side === 'BUY' ? m.price >= pos.entry : m.price <= pos.entry;
            const totalPayout = pos.amount + pos.profitAmount;
            return `
                <tr class="hover:bg-navySub">
                    <td class="py-2.5 px-3 font-bold text-white">
                        ${pos.pair}
                        <span class="ml-1 text-[10px] px-1.5 py-0.5 rounded ${pos.side === 'BUY' ? 'bg-emeraldBull/15 text-emeraldBull' : 'bg-crimsonBear/15 text-crimsonBear'}">${pos.side}</span>
                    </td>
                    <td class="py-2.5 px-3 font-mono text-slate-200">$${pos.amount.toLocaleString()} <span class="text-gold">(+${pos.profitPct}%)</span></td>
                    <td class="py-2.5 px-3 font-mono text-slate-400">${prefix}${pos.entry.toFixed(m.dec)}</td>
                    <td class="py-2.5 px-3 font-mono font-bold ${isWinning ? 'text-emeraldBull' : 'text-crimsonBear'}">${prefix}${m.price.toFixed(m.dec)}</td>
                    <td class="py-2.5 px-3 font-mono font-extrabold text-cyanPulse">${pos.remainingSec}s</td>
                    <td class="py-2.5 px-3 text-right font-mono font-extrabold ${isWinning ? 'text-emeraldBull' : 'text-slate-400'}">
                        $${totalPayout.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                </tr>
            `;
        }).join('');
    }

    // --- 6. NAVIGATION & SUB-PAGES ---
    function switchMainTab(tab) {
        if (!document.getElementById(`view-${tab}`)) return;
        appState.currentTab = tab;
        ['home', 'market', 'trade', 'history', 'account'].forEach(t => {
            document.getElementById(`view-${t}`).classList.add('hidden');
            document.getElementById(`bnav-${t}`).classList.remove('active');
        });
        document.getElementById(`view-${tab}`).classList.remove('hidden');
        document.getElementById(`bnav-${tab}`).classList.add('active');

        if (tab === 'market') renderFullMarketTable();
        if (tab === 'trade') {
            renderTradeCoinPillsAndBoard();
            updateTradeHeaderAndOrderBook();
            renderDurationTiersUI();
            setTimeout(drawCandleChart, 30);
        }
        if (tab === 'history') renderHistoryTable();
        if (tab === 'account') refreshAllBalances();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function closeModal(id) {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    }

    function handleQuickAction(action) {
        if (action === 'auth') openAuthModal('login');
        else if (action === 'deposit') openDepositModal();
        else if (action === 'withdraw') {
            document.getElementById('wd-bal-lbl').innerText = '$' + appState.holdings.USDT.amount.toFixed(2);
            document.getElementById('withdraw-modal').classList.remove('hidden');
        }
        else if (action === 'convert') {
            document.getElementById('convert-modal').classList.remove('hidden');
            updateConvertPreview();
        }
        else if (action === 'mining') document.getElementById('mining-subpage').classList.remove('hidden');
        else if (action === 'loan') {
            updateLoanCalc();
            document.getElementById('loan-subpage').classList.remove('hidden');
        }
        else if (action === 'kyc') document.getElementById('kyc-subpage').classList.remove('hidden');
        else if (action === 'settings') openSettingsPage();
        else if (action === 'security') document.getElementById('security-terms-subpage').classList.remove('hidden');
    }

    // --- 7. SETTINGS SUITE ---
    function formatDisplayFiat(usdVal) {
        const cfg = CURRENCY_RATES[settingsState.currency] || CURRENCY_RATES.USD;
        const converted = usdVal * cfg.rate;
        const dec = (settingsState.currency === 'JPY' || settingsState.currency === 'KRW') ? 0 : 2;
        return `${cfg.symbol}${converted.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })}`;
    }

    function openSettingsPage() {
        settingsState.activeDetail = null;
        document.getElementById('settings-header-title').innerText = 'Settings';
        document.getElementById('settings-header-sub').classList.add('hidden');
        document.getElementById('settings-root-view').classList.remove('hidden');
        document.getElementById('settings-detail-view').classList.add('hidden');
        document.getElementById('settings-subpage').classList.remove('hidden');
    }

    function handleSettingsBack() {
        if (settingsState.activeDetail) {
            settingsState.activeDetail = null;
            document.getElementById('settings-header-title').innerText = 'Settings';
            document.getElementById('settings-header-sub').classList.add('hidden');
            document.getElementById('settings-detail-view').classList.add('hidden');
            document.getElementById('settings-root-view').classList.remove('hidden');
        } else {
            document.getElementById('settings-subpage').classList.add('hidden');
        }
    }

    function openSettingDetail(key) {
        settingsState.activeDetail = key;
        document.getElementById('settings-root-view').classList.add('hidden');
        const detailEl = document.getElementById('settings-detail-view');
        detailEl.classList.remove('hidden');
        const titleEl = document.getElementById('settings-header-title');
        const subEl = document.getElementById('settings-header-sub');
        subEl.classList.remove('hidden');

        if (key === 'notifications') {
            titleEl.innerText = 'Notification Preference';
            subEl.innerText = 'Configure instant trading, price, mining & security alerts';
            const items = [
                { id: 'tradeExec', title: 'Trade Execution', desc: 'Instant fills for Timed & Spot orders' },
                { id: 'priceAlerts', title: 'Price Alerts', desc: 'Volatility triggers on BTC, ETH, SOL & Gold' },
                { id: 'depositWithdraw', title: 'Deposit / Withdrawal', desc: 'Blockchain confirmation alerts' },
                { id: 'miningPayouts', title: 'Mining Payouts', desc: 'Daily ASIC hashpower yield alerts' },
                { id: 'securityAlerts', title: 'Security Alerts', desc: 'Login & withdrawal whitelist alerts' }
            ];
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl divide-y divide-navyBorder/60">
                    ${items.map(it => `
                        <div class="p-4 flex items-center justify-between gap-3">
                            <div><p class="text-sm font-bold text-white">${it.title}</p><p class="text-xs text-slate-400 mt-0.5">${it.desc}</p></div>
                            <button type="button" data-notif="${it.id}" class="set-notif-toggle w-12 h-6 rounded-full p-0.5 transition ${settingsState.notifications[it.id] ? 'bg-emeraldBull' : 'bg-navyBorder'}">
                                <div class="w-5 h-5 rounded-full bg-white transition transform ${settingsState.notifications[it.id] ? 'translate-x-6' : 'translate-x-0'}"></div>
                            </button>
                        </div>
                    `).join('')}
                </div>
                <button type="button" id="btn-send-test-alert" class="w-full py-3 rounded-xl bg-cyanPulse text-navyDeep font-extrabold text-xs">Send Test Alert</button>
            `;
        } else if (key === 'currency' || key === 'paymentCurrency') {
            const isPay = key === 'paymentCurrency';
            titleEl.innerText = isPay ? 'Payment Currency' : 'Currency';
            subEl.innerText = isPay ? 'Select fiat currency for P2P & card settlement' : 'Live portfolio valuation display currency';
            const codes = isPay ? ['USD', 'EUR', 'GBP', 'SGD', 'THB', 'AED'] : Object.keys(CURRENCY_RATES);
            const current = isPay ? settingsState.payCurrency : settingsState.currency;
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl divide-y divide-navyBorder/60">
                    ${codes.map(code => {
                        const c = CURRENCY_RATES[code];
                        const active = code === current;
                        return `
                            <button type="button" data-curcode="${code}" data-ispay="${isPay ? '1' : '0'}" class="set-cur-btn w-full p-4 flex items-center justify-between hover:bg-navySub/60 transition text-left">
                                <div><p class="text-sm font-extrabold text-white">${code} <span class="text-xs font-normal text-slate-400">(${c.name})</span></p><p class="text-[11px] font-mono text-slate-400">1 USD = ${c.symbol}${c.rate}</p></div>
                                ${active ? '<i class="fa-solid fa-circle-check text-gold text-base"></i>' : '<span class="w-4 h-4 rounded-full border border-slate-600"></span>'}
                            </button>
                        `;
                    }).join('')}
                </div>
            `;
        } else if (key === 'language') {
            titleEl.innerText = 'Language';
            subEl.innerText = 'International interface languages';
            const currentLang = document.getElementById('language-selector')?.value || 'en';
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl divide-y divide-navyBorder/60">
                    ${Object.keys(LANG_LABELS).map(code => `
                        <button type="button" data-langcode="${code}" class="set-lang-btn w-full p-4 flex items-center justify-between hover:bg-navySub/60 transition text-left">
                            <span class="text-sm font-bold text-white">${LANG_LABELS[code]}</span>
                            ${code === currentLang ? '<i class="fa-solid fa-circle-check text-gold text-base"></i>' : '<span class="w-4 h-4 rounded-full border border-slate-600"></span>'}
                        </button>
                    `).join('')}
                </div>
            `;
        } else if (key === 'ai') {
            titleEl.innerText = 'Bitrue AI Preference';
            subEl.innerText = 'Configure quantitative AI signal engine & Auto-Risk Guard';
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl p-4 space-y-3">
                    <p class="text-xs font-extrabold uppercase text-slate-400">Select AI Signal Profile</p>
                    <div class="grid grid-cols-3 gap-2">
                        ${['Conservative', 'Balanced', 'Aggressive'].map(m => `
                            <button type="button" data-aimode="${m}" class="set-ai-mode-btn py-2.5 rounded-xl text-xs font-extrabold border transition ${settingsState.aiMode === m ? 'bg-violetGlow/20 border-violetGlow text-violet-200' : 'bg-navyDeep border-navyBorder text-slate-400'}">${m}</button>
                        `).join('')}
                    </div>
                </div>
                <div class="glass-card rounded-2xl divide-y divide-navyBorder/60">
                    ${[
                        { id: 'smartSignals', title: 'Real-Time AI Entry & Breakout Signals', desc: 'Scan order flow anomalies on BTC, ETH & SOL' },
                        { id: 'autoRiskGuard', title: 'Auto-Risk Guard Protection', desc: 'Monitor contract exposure limits' }
                    ].map(f => `
                        <div class="p-4 flex items-center justify-between gap-3">
                            <div><p class="text-sm font-bold text-white">${f.title}</p><p class="text-xs text-slate-400">${f.desc}</p></div>
                            <button type="button" data-aifeat="${f.id}" class="set-ai-feat-btn w-12 h-6 rounded-full p-0.5 transition ${settingsState.aiFeatures[f.id] ? 'bg-violetGlow' : 'bg-navyBorder'}">
                                <div class="w-5 h-5 rounded-full bg-white transition transform ${settingsState.aiFeatures[f.id] ? 'translate-x-6' : 'translate-x-0'}"></div>
                            </button>
                        </div>
                    `).join('')}
                </div>
            `;
        } else if (key === 'customTab') {
            titleEl.innerText = 'Custom Tab';
            subEl.innerText = 'Customize quick-access action shortcuts on Home';
            const list = [
                { id: 'deposit', label: 'Deposit Shortcut' }, { id: 'withdraw', label: 'Withdraw Shortcut' },
                { id: 'convert', label: 'Convert Shortcut' }, { id: 'mining', label: 'Cloud Mining Shortcut' },
                { id: 'loan', label: 'Instant Loan Shortcut' }, { id: 'kyc', label: 'KYC Verify Shortcut' }
            ];
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl divide-y divide-navyBorder/60">
                    ${list.map(s => `
                        <div class="p-4 flex items-center justify-between">
                            <span class="text-sm font-bold text-white">${s.label}</span>
                            <button type="button" data-shortcut="${s.id}" class="set-shortcut-btn w-12 h-6 rounded-full p-0.5 transition ${settingsState.shortcuts[s.id] ? 'bg-emeraldBull' : 'bg-navyBorder'}">
                                <div class="w-5 h-5 rounded-full bg-white transition transform ${settingsState.shortcuts[s.id] ? 'translate-x-6' : 'translate-x-0'}"></div>
                            </button>
                        </div>
                    `).join('')}
                </div>
            `;
        } else if (key === 'homepage') {
            titleEl.innerText = 'Homepage Display';
            subEl.innerText = 'Toggle live modules displayed on the Home screen';
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl divide-y divide-navyBorder/60">
                    ${[
                        { id: 'winnersTicker', title: 'US Winners Ticker', desc: 'Top header continuous scrolling profit marquee' },
                        { id: 'orbitingCoins', title: 'Orbiting Coins Visual', desc: 'Animated multi-coin orbit around Total Balance' },
                        { id: 'hotMovers', title: 'Quick Market Movers', desc: '4-card live price board on Home' }
                    ].map(w => `
                        <div class="p-4 flex items-center justify-between gap-3">
                            <div><p class="text-sm font-bold text-white">${w.title}</p><p class="text-xs text-slate-400">${w.desc}</p></div>
                            <button type="button" data-hpwidget="${w.id}" class="set-hp-btn w-12 h-6 rounded-full p-0.5 transition ${settingsState.homepageDisplay[w.id] ? 'bg-cyanPulse' : 'bg-navyBorder'}">
                                <div class="w-5 h-5 rounded-full bg-white transition transform ${settingsState.homepageDisplay[w.id] ? 'translate-x-6' : 'translate-x-0'}"></div>
                            </button>
                        </div>
                    `).join('')}
                </div>
            `;
        } else if (key === 'theme') {
            titleEl.innerText = 'Mode & Theme';
            subEl.innerText = 'Switch institutional dark color themes dynamically';
            const themes = [
                { name: 'Dark Vivid Classic', bg: '#070B16', desc: 'Deep navy sapphire with cyan, violet & gold accents' },
                { name: 'Midnight OLED Black', bg: '#02040A', desc: 'Pure ultra-contrast black for zero-glare night trading' },
                { name: 'Royal Cyber Gold', bg: '#110B22', desc: 'Rich obsidian indigo with amplified gold highlights' }
            ];
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl divide-y divide-navyBorder/60">
                    ${themes.map(th => `
                        <button type="button" data-themename="${th.name}" data-themebg="${th.bg}" class="set-theme-btn w-full p-4 flex items-center justify-between hover:bg-navySub/60 transition text-left">
                            <div class="flex items-center gap-3">
                                <span class="w-8 h-8 rounded-xl border border-gold/50 shrink-0" style="background:${th.bg}"></span>
                                <div><p class="text-sm font-extrabold text-white">${th.name}</p><p class="text-xs text-slate-400">${th.desc}</p></div>
                            </div>
                            ${settingsState.theme === th.name ? '<i class="fa-solid fa-circle-check text-gold text-base"></i>' : '<span class="w-4 h-4 rounded-full border border-slate-600"></span>'}
                        </button>
                    `).join('')}
                </div>
            `;
        } else if (key === 'colorPref') {
            titleEl.innerText = 'Color Preference';
            subEl.innerText = 'Updates candlestick chart & market percentage directional colors';
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl divide-y divide-navyBorder/60">
                    <button type="button" data-colstd="global" class="set-colstd-btn w-full p-4 flex items-center justify-between hover:bg-navySub/60 transition text-left">
                        <div class="flex items-center gap-3">
                            <div class="px-2.5 py-1.5 rounded-xl bg-navyDeep border border-navyBorder font-extrabold text-sm"><i class="fa-solid fa-arrow-up text-[#10B981]"></i><i class="fa-solid fa-arrow-down text-[#F43F5E] ml-1"></i></div>
                            <div><p class="text-sm font-extrabold text-white">Green Up / Red Down</p><p class="text-xs text-slate-400">Global Standard (Emerald gains, Crimson losses)</p></div>
                        </div>
                        ${settingsState.colorStandard === 'global' ? '<i class="fa-solid fa-circle-check text-gold text-base"></i>' : '<span class="w-4 h-4 rounded-full border border-slate-600"></span>'}
                    </button>
                    <button type="button" data-colstd="asia" class="set-colstd-btn w-full p-4 flex items-center justify-between hover:bg-navySub/60 transition text-left">
                        <div class="flex items-center gap-3">
                            <div class="px-2.5 py-1.5 rounded-xl bg-navyDeep border border-navyBorder font-extrabold text-sm"><i class="fa-solid fa-arrow-up text-[#F43F5E]"></i><i class="fa-solid fa-arrow-down text-[#10B981] ml-1"></i></div>
                            <div><p class="text-sm font-extrabold text-white">Red Up / Green Down</p><p class="text-xs text-slate-400">East Asia Standard (Crimson gains, Emerald losses)</p></div>
                        </div>
                        ${settingsState.colorStandard === 'asia' ? '<i class="fa-solid fa-circle-check text-gold text-base"></i>' : '<span class="w-4 h-4 rounded-full border border-slate-600"></span>'}
                    </button>
                </div>
            `;
        } else if (key === 'timezone') {
            titleEl.innerText = 'Change(%) & Chart Timezone';
            subEl.innerText = 'Select 24h rolling or UTC session baseline';
            const opts = ['Last 24 hours', 'UTC+0', 'UTC+8', 'UTC-5'];
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl divide-y divide-navyBorder/60">
                    ${opts.map(o => `
                        <button type="button" data-tz="${o}" class="set-tz-btn w-full p-4 flex items-center justify-between hover:bg-navySub/60 transition text-left">
                            <span class="text-sm font-bold text-white">${o}</span>
                            ${settingsState.chartTimezone === o ? '<i class="fa-solid fa-circle-check text-gold text-base"></i>' : '<span class="w-4 h-4 rounded-full border border-slate-600"></span>'}
                        </button>
                    `).join('')}
                </div>
            `;
        } else if (key === 'p2p') {
            titleEl.innerText = 'P2P Settings';
            subEl.innerText = 'Configure peer-to-peer merchant matching & settlement rules';
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl divide-y divide-navyBorder/60">
                    <div class="p-4 flex items-center justify-between">
                        <div><p class="text-sm font-bold text-white">Auto-Accept Verified Merchants</p><p class="text-xs text-slate-400">Match exclusively with KYC Tier-2 bonded merchants</p></div>
                        <button type="button" id="btn-p2p-auto" class="w-12 h-6 rounded-full p-0.5 transition ${settingsState.p2pAutoAccept ? 'bg-emeraldBull' : 'bg-navyBorder'}"><div class="w-5 h-5 rounded-full bg-white transition transform ${settingsState.p2pAutoAccept ? 'translate-x-6' : 'translate-x-0'}"></div></button>
                    </div>
                    <div class="p-4 flex items-center justify-between">
                        <div><p class="text-sm font-bold text-white">Payment Timer Window</p><p class="text-xs text-slate-400">Escrow release countdown duration</p></div>
                        <div class="flex gap-1.5">
                            ${['15m', '30m'].map(tm => `<button type="button" data-p2ptimer="${tm}" class="set-p2p-timer px-3 py-1 rounded-lg text-xs font-extrabold ${settingsState.p2pTimer === tm ? 'bg-gold text-navyDeep' : 'bg-navyDeep text-slate-400'}">${tm}</button>`).join('')}
                        </div>
                    </div>
                    <div class="p-4 flex items-center justify-between">
                        <div><p class="text-sm font-bold text-white">SMS / Telegram Order Alert</p><p class="text-xs text-slate-400">Instant notification when buyer marks paid</p></div>
                        <button type="button" id="btn-p2p-alert" class="w-12 h-6 rounded-full p-0.5 transition ${settingsState.p2pOrderAlert ? 'bg-cyanPulse' : 'bg-navyBorder'}"><div class="w-5 h-5 rounded-full bg-white transition transform ${settingsState.p2pOrderAlert ? 'translate-x-6' : 'translate-x-0'}"></div></button>
                    </div>
                </div>
            `;
        } else if (key === 'pay') {
            titleEl.innerText = 'Pay Settings';
            subEl.innerText = 'Configure Bitrue Pay daily transfer limits & biometric security';
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl p-4 space-y-4">
                    <div>
                        <div class="flex justify-between text-xs mb-1.5"><span class="font-bold text-slate-300">Daily Transfer Limit</span><span id="pay-limit-lbl" class="font-mono font-extrabold text-gold">$${settingsState.payDailyLimit.toLocaleString()}</span></div>
                        <input type="range" id="set-pay-limit-slider" min="1000" max="100000" step="1000" value="${settingsState.payDailyLimit}" class="w-full">
                    </div>
                    <div class="flex items-center justify-between pt-2 border-t border-navyBorder">
                        <div><p class="text-sm font-bold text-white">Biometric / PIN Pay Verification</p><p class="text-xs text-slate-400">Require security PIN before instant QR payments</p></div>
                        <button type="button" id="btn-pay-bio" class="w-12 h-6 rounded-full p-0.5 transition ${settingsState.payBiometric ? 'bg-emeraldBull' : 'bg-navyBorder'}"><div class="w-5 h-5 rounded-full bg-white transition transform ${settingsState.payBiometric ? 'translate-x-6' : 'translate-x-0'}"></div></button>
                    </div>
                </div>
            `;
        } else if (key === 'addressBook') {
            titleEl.innerText = 'Withdrawal Address';
            subEl.innerText = 'Manage whitelisted ETH, BTC & SOL addresses for Withdraw';
            detailEl.innerHTML = `
                <form id="wl-add-form" class="glass-card rounded-2xl p-4 space-y-3">
                    <p class="text-xs font-extrabold uppercase text-gold">Add Whitelisted Address</p>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <select id="wl-coin-sel" class="bg-navyDeep border border-navyBorder rounded-xl px-3 py-2 text-xs font-bold text-white"><option value="ETH">ETH (ERC-20)</option><option value="BTC">BTC (SegWit)</option><option value="SOL">SOL (Mainnet)</option><option value="USDT">USDT</option></select>
                        <input type="text" id="wl-label-inp" required placeholder="Wallet Label (e.g. Ledger)" class="sm:col-span-2 bg-navyDeep border border-navyBorder rounded-xl px-3 py-2 text-xs text-white">
                    </div>
                    <div class="flex gap-2">
                        <input type="text" id="wl-addr-inp" required placeholder="Paste wallet address..." class="flex-1 bg-navyDeep border border-navyBorder rounded-xl px-3 py-2 text-xs font-mono text-white">
                        <button type="submit" class="px-4 py-2 rounded-xl bg-emeraldBull text-navyDeep font-extrabold text-xs">Save</button>
                    </div>
                </form>
                <div class="glass-card rounded-2xl divide-y divide-navyBorder/60">
                    ${settingsState.savedAddresses.map(item => `
                        <div class="p-4 flex items-center justify-between gap-2">
                            <div class="min-w-0 flex-1">
                                <div class="flex items-center gap-2"><span class="px-2 py-0.5 rounded bg-cyanPulse/15 text-cyanPulse font-mono text-[10px] font-extrabold">${item.coin}</span><span class="text-xs font-extrabold text-white">${item.label}</span></div>
                                <p class="text-[11px] font-mono text-slate-400 truncate mt-1">${item.address}</p>
                            </div>
                            <div class="flex items-center gap-1.5 shrink-0">
                                <button type="button" data-useaddr="${item.address}" class="wl-use-btn px-2.5 py-1.5 rounded-lg bg-gold/15 text-gold hover:bg-gold hover:text-navyDeep font-bold text-[11px] transition">Use</button>
                                <button type="button" data-delid="${item.id}" class="wl-del-btn w-7 h-7 rounded-lg bg-crimsonBear/15 text-crimsonBear hover:bg-crimsonBear hover:text-white flex items-center justify-center text-xs transition"><i class="fa-solid fa-trash"></i></button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        } else if (key === 'feeDiscount') {
            titleEl.innerText = 'Using BTR';
            subEl.innerText = 'Toggle 20% Trading Fee Discount using BTR';
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl p-5 space-y-4">
                    <div class="flex items-center justify-between">
                        <div><p class="text-sm font-extrabold text-white">Using BTR for 20% Fee Discount</p><p class="text-xs text-slate-400 mt-0.5">Automatically deduct Spot & Contract fees in BTR</p></div>
                        <button type="button" id="btn-toggle-btr" class="w-12 h-6 rounded-full p-0.5 transition ${settingsState.btrDiscount ? 'bg-gold' : 'bg-navyBorder'}"><div class="w-5 h-5 rounded-full bg-navyDeep transition transform ${settingsState.btrDiscount ? 'translate-x-6' : 'translate-x-0'}"></div></button>
                    </div>
                    <div class="sub-surface rounded-xl p-3.5 grid grid-cols-2 gap-3 text-xs">
                        <div><p class="text-slate-400">Maker Fee Rate</p><p class="text-base font-mono font-extrabold text-emeraldBull mt-0.5">${settingsState.btrDiscount ? '0.080%' : '0.100%'}</p></div>
                        <div><p class="text-slate-400">Taker Fee Rate</p><p class="text-base font-mono font-extrabold text-gold mt-0.5">${settingsState.btrDiscount ? '0.080%' : '0.100%'}</p></div>
                    </div>
                </div>
            `;
        } else if (key === 'tools') {
            titleEl.innerText = 'Tools';
            subEl.innerText = 'Interactive Timed Contract Payout & ROI Calculator';
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl p-5 space-y-4">
                    <h3 class="text-sm font-extrabold text-white">Fixed-Duration Payout Calculator</h3>
                    <div class="grid grid-cols-2 gap-3 text-xs">
                        <div><label class="block text-slate-400 mb-1">Investment (USDT)</label><input type="number" id="tool-margin" value="100" class="tool-calc-inp w-full bg-navyDeep border border-navyBorder rounded-xl px-3 py-2 font-mono text-white"></div>
                        <div><label class="block text-slate-400 mb-1">Profit Tier (%)</label><input type="number" id="tool-lev" value="40" class="tool-calc-inp w-full bg-navyDeep border border-navyBorder rounded-xl px-3 py-2 font-mono text-white"></div>
                    </div>
                    <div class="sub-surface rounded-xl p-4 grid grid-cols-2 gap-2 text-center">
                        <div><p class="text-[10px] text-slate-400">Est. Win Profit</p><p id="tool-pnl-out" class="text-sm font-mono font-extrabold text-emeraldBull mt-0.5">+$40.00</p></div>
                        <div><p class="text-[10px] text-slate-400">Total Return</p><p id="tool-liq-out" class="text-sm font-mono font-extrabold text-gold mt-0.5">$140.00</p></div>
                    </div>
                </div>
            `;
        } else if (key === 'helpSupport') {
            titleEl.innerText = 'Help & Support';
            subEl.innerText = '24/7 FAQ & Official Telegram Support (@Bitrueofficial01)';
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl p-5 space-y-4">
                    <div class="flex items-center justify-between gap-3">
                        <div><h3 class="text-base font-extrabold text-white">Official Telegram Customer Service</h3><p class="text-xs text-slate-400 mt-0.5">Direct verified support handle: <strong class="text-[#38BDF8]">@Bitrueofficial01</strong></p></div>
                        <a href="https://t.me/Bitrueofficial01" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl bg-[#229ED9] text-white font-extrabold text-xs shrink-0"><i class="fa-brands fa-telegram mr-1"></i> Open Telegram</a>
                    </div>
                </div>
            `;
        } else if (key === 'privacy') {
            titleEl.innerText = 'Privacy Center';
            subEl.innerText = 'Data Encryption, Anti-Phishing Code & Session Device Manager';
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl p-5 space-y-4">
                    <div class="flex items-center justify-between"><div><p class="text-sm font-bold text-white">End-to-End TLS 1.3 & AES-256 Encryption</p><p class="text-xs text-slate-400">Zero-knowledge session key isolation active</p></div><span class="px-2.5 py-1 rounded bg-emeraldBull/15 text-emeraldBull text-[10px] font-bold">ENCRYPTED</span></div>
                    <div class="pt-3 border-t border-navyBorder space-y-2">
                        <label class="block text-xs font-bold text-slate-300">Anti-Phishing Security Code</label>
                        <div class="flex gap-2">
                            <input type="text" id="priv-phish-inp" value="${settingsState.antiPhishingCode}" class="flex-1 bg-navyDeep border border-navyBorder rounded-xl px-3 py-2 text-xs font-mono text-gold">
                            <button type="button" id="btn-save-phish" class="px-4 py-2 rounded-xl bg-gold text-navyDeep font-extrabold text-xs">Update</button>
                        </div>
                    </div>
                </div>
            `;
        } else if (key === 'aboutUs') {
            titleEl.innerText = 'About Us';
            subEl.innerText = 'Bitrue Global Corporate Overview, Licenses & Audit Hash';
            detailEl.innerHTML = `
                <div class="glass-card rounded-2xl p-5 space-y-3 text-xs text-slate-300 leading-relaxed">
                    <h3 class="text-base font-extrabold text-white">Bitrue Global Digital Asset Exchange (Est. 2018)</h3>
                    <p>Serving over 10 million traders across 90+ countries with 100,000+ TPS matching performance, 95% Multi-Sig Cold Storage, and a $50M SAFU Protection Fund.</p>
                    <button type="button" id="btn-about-open-sec" class="w-full py-2.5 rounded-xl bg-gold text-navyDeep font-extrabold text-xs">View Full Security & Terms Dossier</button>
                </div>
            `;
        }
    }

    // --- 8. MARKET, CHART & PORTFOLIO RENDERERS ---
    function renderHomeHotCards() {
        const hotPairs = ['BTC/USDT', 'ETH/USDT', 'SOL/USDT', 'XAU/USD'];
        const container = document.getElementById('home-hot-cards');
        if (!container) return;

        container.innerHTML = hotPairs.map(pair => {
            const m = appState.markets[pair];
            const up = m.chg >= 0;
            const upClass = settingsState.colorStandard === 'asia' ? 'text-crimsonBear' : 'text-emeraldBull';
            const dnClass = settingsState.colorStandard === 'asia' ? 'text-emeraldBull' : 'text-crimsonBear';
            const upBg = settingsState.colorStandard === 'asia' ? 'bg-crimsonBear/15 text-crimsonBear' : 'bg-emeraldBull/15 text-emeraldBull';
            const dnBg = settingsState.colorStandard === 'asia' ? 'bg-emeraldBull/15 text-emeraldBull' : 'bg-crimsonBear/15 text-crimsonBear';

            return `
                <div data-pair-jump="${pair}" class="glass-card rounded-2xl p-3.5 cursor-pointer hover:border-gold/50 transition">
                    <div class="flex items-center justify-between mb-1.5">
                        <span class="text-xs font-extrabold text-white">${pair}</span>
                        <span class="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${up ? upBg : dnBg}">
                            ${up ? '+' : ''}${m.chg.toFixed(2)}%
                        </span>
                    </div>
                    <p class="text-base sm:text-lg font-mono font-extrabold ${up ? upClass : dnClass}">
                        $${m.price.toLocaleString('en-US', { minimumFractionDigits: m.dec, maximumFractionDigits: m.dec })}
                    </p>
                    <p class="text-[10px] text-slate-400 mt-0.5">${m.name}</p>
                </div>
            `;
        }).join('');
    }

    function renderFullMarketTable() {
        const tbody = document.getElementById('full-market-tbody');
        if (!tbody) return;
        const query = (document.getElementById('market-search')?.value || '').toUpperCase();
        const upBg = settingsState.colorStandard === 'asia' ? 'bg-crimsonBear/15 text-crimsonBear' : 'bg-emeraldBull/15 text-emeraldBull';
        const dnBg = settingsState.colorStandard === 'asia' ? 'bg-emeraldBull/15 text-emeraldBull' : 'bg-crimsonBear/15 text-crimsonBear';

        tbody.innerHTML = Object.keys(appState.markets)
            .filter(pair => {
                const m = appState.markets[pair];
                const catOk = appState.marketCat === 'ALL' || m.cat === appState.marketCat;
                const qOk = pair.includes(query) || m.name.toUpperCase().includes(query);
                return catOk && qOk;
            })
            .map(pair => {
                const m = appState.markets[pair];
                const up = m.chg >= 0;
                const prefix = pair.includes('EUR') ? '' : '$';
                const hi = Math.max(...m.candles.map(c => c.high)).toFixed(m.dec);
                const lo = Math.min(...m.candles.map(c => c.low)).toFixed(m.dec);
                return `
                    <tr data-pair-jump="${pair}" class="hover:bg-navySub cursor-pointer transition">
                        <td class="py-3 px-3"><p class="font-extrabold text-white">${pair}</p><p class="text-[10px] text-slate-400">${m.name}</p></td>
                        <td class="py-3 px-3 text-right font-mono font-bold text-white">${prefix}${m.price.toLocaleString('en-US', { minimumFractionDigits: m.dec, maximumFractionDigits: m.dec })}</td>
                        <td class="py-3 px-3 text-right font-mono font-bold"><span class="px-2 py-1 rounded-lg text-xs ${up ? upBg : dnBg}">${up ? '+' : ''}${m.chg.toFixed(2)}%</span></td>
                        <td class="py-3 px-3 text-right font-mono text-slate-300 hidden md:table-cell">${hi}</td>
                        <td class="py-3 px-3 text-right font-mono text-slate-300 hidden md:table-cell">${lo}</td>
                        <td class="py-3 px-3 text-right font-mono text-slate-400 hidden sm:table-cell">${m.vol24}</td>
                        <td class="py-3 px-3 text-right"><span class="px-3 py-1 rounded-lg bg-gold/15 text-gold font-bold text-xs">Trade</span></td>
                    </tr>
                `;
            }).join('');
    }

    function renderTradeCoinPillsAndBoard() {
        const pillsEl = document.getElementById('trade-coin-pills');
        if (!pillsEl) return;
        pillsEl.innerHTML = Object.keys(appState.markets).map(pair => {
            const m = appState.markets[pair];
            const active = pair === appState.selectedPair;
            const up = m.chg >= 0;
            const prefix = pair.includes('EUR') ? '' : '$';
            return `
                <button type="button" data-pair-select="${pair}" class="px-3 py-1.5 rounded-xl text-xs font-mono flex items-center gap-1.5 border transition ${active ? 'bg-gold/15 border-gold text-white font-extrabold' : 'bg-navyDeep border-navyBorder text-slate-300 hover:border-cyanPulse/40'}">
                    <span class="font-sans font-bold ${active ? 'text-gold' : 'text-white'}">${pair.replace('/USDT', '')}</span>
                    <span>${prefix}${m.price.toLocaleString('en-US', { minimumFractionDigits: m.dec, maximumFractionDigits: m.dec })}</span>
                    <span class="text-[10px] ${up ? 'text-emeraldBull' : 'text-crimsonBear'}">${up ? '+' : ''}${m.chg.toFixed(1)}%</span>
                </button>
            `;
        }).join('');
    }

    function selectTradePair(pair) {
        if (!appState.markets[pair]) return;
        appState.selectedPair = pair;
        const sel = document.getElementById('trade-pair-select');
        if (sel) sel.value = pair;
        renderTradeCoinPillsAndBoard();
        updateTradeHeaderAndOrderBook();
        drawCandleChart();
    }

    function updateTradeHeaderAndOrderBook() {
        const m = appState.markets[appState.selectedPair];
        const prefix = appState.selectedPair.includes('EUR') ? '' : '$';
        const up = m.chg >= 0;

        const priceEl = document.getElementById('trade-live-price');
        priceEl.innerText = prefix + m.price.toLocaleString('en-US', { minimumFractionDigits: m.dec, maximumFractionDigits: m.dec });
        priceEl.className = `text-lg sm:text-xl font-mono font-extrabold ${up ? 'text-emeraldBull' : 'text-crimsonBear'}`;

        const chgEl = document.getElementById('trade-pair-chg');
        chgEl.innerText = `${up ? '+' : ''}${m.chg.toFixed(2)}%`;
        chgEl.className = `text-xs font-mono font-bold px-2 py-0.5 rounded ${up ? 'bg-emeraldBull/15 text-emeraldBull' : 'bg-crimsonBear/15 text-crimsonBear'}`;

        document.getElementById('trade-24h-h').innerText = Math.max(...m.candles.map(c => c.high)).toFixed(m.dec);
        document.getElementById('trade-24h-l').innerText = Math.min(...m.candles.map(c => c.low)).toFixed(m.dec);

        const targetCandle = m.candles[m.candles.length - 1];
        document.getElementById('candle-o').innerText = targetCandle.open.toFixed(m.dec);
        document.getElementById('candle-h').innerText = targetCandle.high.toFixed(m.dec);
        document.getElementById('candle-l').innerText = targetCandle.low.toFixed(m.dec);
        document.getElementById('candle-c').innerText = targetCandle.close.toFixed(m.dec);

        let bids = '', asks = '';
        for (let i = 1; i <= 4; i++) {
            bids += `<div class="flex justify-between text-emeraldBull"><span>${(m.price - i * m.vol * 0.25).toFixed(m.dec)}</span><span class="text-slate-400">${(Math.random() * 3 + 0.2).toFixed(3)}</span></div>`;
            asks += `<div class="flex justify-between text-crimsonBear"><span>${(m.price + i * m.vol * 0.25).toFixed(m.dec)}</span><span class="text-slate-400">${(Math.random() * 3 + 0.2).toFixed(3)}</span></div>`;
        }
        document.getElementById('trade-ob-bids').innerHTML = bids;
        document.getElementById('trade-ob-asks').innerHTML = asks;
    }

    function drawCandleChart() {
        const box = document.getElementById('trade-chart-wrapper');
        const canvas = document.getElementById('liveCandleCanvas');
        if (!box || !canvas || box.clientWidth === 0) return;

        canvas.width = box.clientWidth;
        canvas.height = box.clientHeight;
        const ctx = canvas.getContext('2d');
        const w = canvas.width, h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        const m = appState.markets[appState.selectedPair];
        const candles = m.candles;
        const maxP = Math.max(...candles.map(c => c.high));
        const minP = Math.min(...candles.map(c => c.low));
        const range = (maxP - minP) || 0.0001;
        const maxVol = Math.max(...candles.map(c => c.volume));

        const padL = 12, padR = 74, padT = 16, padB = 42;
        const cw = w - padL - padR;
        const ch = h - padT - padB;
        const toY = v => padT + ch - ((v - minP) / range) * ch;

        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.fillStyle = '#94A3B8';
        ctx.font = '10px JetBrains Mono, monospace';
        for (let i = 0; i <= 4; i++) {
            const y = padT + (ch / 4) * i;
            const val = maxP - (range / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padL, y);
            ctx.lineTo(w - padR, y);
            ctx.stroke();
            ctx.fillText(val.toFixed(m.dec), w - padR + 6, y + 3);
        }

        const step = cw / candles.length;
        const bw = Math.max(3.5, step * 0.56);
        const bullColor = settingsState.colorStandard === 'asia' ? '#F43F5E' : '#10B981';
        const bearColor = settingsState.colorStandard === 'asia' ? '#10B981' : '#F43F5E';
        const bullFill = settingsState.colorStandard === 'asia' ? 'rgba(244, 63, 94, 0.24)' : 'rgba(16, 185, 129, 0.24)';
        const bearFill = settingsState.colorStandard === 'asia' ? 'rgba(16, 185, 129, 0.24)' : 'rgba(244, 63, 94, 0.24)';

        candles.forEach((c, idx) => {
            const x = padL + idx * step + step / 2;
            const yO = toY(c.open), yC = toY(c.close), yH = toY(c.high), yL = toY(c.low);
            const bull = c.close >= c.open;
            const col = bull ? bullColor : bearColor;

            const vh = (c.volume / maxVol) * 28;
            ctx.fillStyle = bull ? bullFill : bearFill;
            ctx.fillRect(x - bw / 2, h - 8 - vh, bw, vh);

            ctx.strokeStyle = col;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(x, yH);
            ctx.lineTo(x, yL);
            ctx.stroke();

            ctx.fillStyle = col;
            ctx.fillRect(x - bw / 2, Math.min(yO, yC), bw, Math.max(2, Math.abs(yC - yO)));
        });

        const liveY = toY(m.price);
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = '#F59E0B';
        ctx.beginPath();
        ctx.moveTo(padL, liveY);
        ctx.lineTo(w - padR, liveY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(w - padR + 2, liveY - 9, padR - 4, 18);
        ctx.fillStyle = '#070B16';
        ctx.font = 'bold 10px JetBrains Mono, monospace';
        ctx.fillText(m.price.toFixed(m.dec), w - padR + 5, liveY + 3);
    }

    function getCoinUsdPrice(sym) {
        if (sym === 'USDT') return 1.00;
        return appState.markets[`${sym}/USDT`].price;
    }

    function refreshAllBalances() {
        let totalUsd = 0;
        let totalCost = 0;

        const assetsContainer = document.getElementById('account-assets-list');
        const cardsHtml = Object.keys(appState.holdings).map(sym => {
            const h = appState.holdings[sym];
            const price = getCoinUsdPrice(sym);
            const val = h.amount * price;
            const cost = h.amount * h.avgCost;
            const pnl = val - cost;
            const pct = cost > 0 ? (pnl / cost) * 100 : 0;

            totalUsd += val;
            totalCost += cost;
            const up = pnl >= 0;

            return `
                <div class="sub-surface rounded-xl p-3 flex items-center justify-between gap-3">
                    <div class="flex items-center gap-2.5">
                        <div class="w-9 h-9 rounded-xl ${h.style} flex items-center justify-center text-sm"><i class="${h.icon}"></i></div>
                        <div>
                            <div class="flex items-center gap-1.5">
                                <span class="text-xs sm:text-sm font-extrabold text-white">${sym}</span>
                                <span class="text-[10px] text-slate-400">${h.name}</span>
                            </div>
                            <p class="text-[11px] font-mono text-slate-300">
                                ${h.amount.toFixed(sym === 'USDT' ? 2 : 5)} ${sym}
                                <span class="text-slate-500">@ $${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</span>
                            </p>
                        </div>
                    </div>
                    <div class="text-right font-mono">
                        <p class="text-xs sm:text-sm font-extrabold text-white">$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        ${sym === 'USDT'
                            ? `<span class="text-[10px] font-sans text-slate-400">Stablecoin</span>`
                            : h.amount === 0
                                ? `<span class="text-[10px] font-sans text-slate-500">0.00 Held</span>`
                                : `<span class="text-[10px] font-bold ${up ? 'text-emeraldBull' : 'text-crimsonBear'}">${up ? '▲ +' : '▼ '}$${Math.abs(pnl).toFixed(2)} (${up ? '+' : ''}${pct.toFixed(2)}%)</span>`
                        }
                    </div>
                </div>
            `;
        }).join('');

        if (assetsContainer) assetsContainer.innerHTML = cardsHtml;

        const fmtUsd = formatDisplayFiat(totalUsd);
        const netPnl = totalUsd - totalCost;
        const netPct = totalCost > 0 ? (netPnl / totalCost) * 100 : 0;

        document.getElementById('home-total-balance').innerText = fmtUsd;
        document.getElementById('account-total-usd').innerText = fmtUsd;
        document.getElementById('account-total-btc').innerText = `≈ ${(totalUsd / getCoinUsdPrice('BTC')).toFixed(6)} BTC`;
        document.getElementById('trade-avail-usdt').innerText = '$' + appState.holdings.USDT.amount.toFixed(2);

        const statusPill = document.getElementById('home-balance-status-pill');
        const homePnl = document.getElementById('home-total-pnl');
        const accPnl = document.getElementById('account-total-pnl');

        if (totalUsd === 0) {
            if (statusPill) {
                statusPill.innerText = 'UNFUNDED';
                statusPill.className = 'text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-700/60 text-slate-300 font-bold';
            }
            homePnl.innerText = 'Deposit funds to start trading';
            homePnl.className = 'text-[11px] font-mono font-semibold text-slate-400 mt-0.5';
            accPnl.innerText = '$0.00 (0.00%)';
            accPnl.className = 'text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg bg-slate-800 text-slate-400';
        } else {
            if (statusPill) {
                statusPill.innerText = 'ACTIVE';
                statusPill.className = 'text-[9px] font-mono px-1.5 py-0.5 rounded bg-emeraldBull/15 text-emeraldBull font-bold';
            }
            const pnlStr = `${netPnl >= 0 ? '+' : ''}${formatDisplayFiat(Math.abs(netPnl))} (${netPnl >= 0 ? '+' : ''}${netPct.toFixed(2)}%)`;
            homePnl.innerText = pnlStr;
            homePnl.className = `text-xs font-mono font-bold mt-0.5 ${netPnl >= 0 ? 'text-emeraldBull' : 'text-crimsonBear'}`;
            accPnl.innerText = pnlStr;
            accPnl.className = `text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg ${netPnl >= 0 ? 'bg-emeraldBull/15 text-emeraldBull' : 'bg-crimsonBear/15 text-crimsonBear'}`;
        }
    }

    function updateConvertPreview() {
        const from = document.getElementById('conv-from-sel').value;
        const to = document.getElementById('conv-to-sel').value;
        const amt = parseFloat(document.getElementById('conv-input-amt').value) || 0;

        document.getElementById('conv-avail-lbl').innerText = `${appState.holdings[from].amount.toFixed(from === 'USDT' ? 2 : 5)} ${from}`;
        const rate = getCoinUsdPrice(from) / getCoinUsdPrice(to);
        document.getElementById('conv-output-amt').value = (amt * rate).toFixed(to === 'USDT' ? 2 : 6);
        document.getElementById('conv-rate-txt').innerText = `1 ${from} ≈ ${rate.toFixed(to === 'USDT' ? 2 : 6)} ${to}`;
    }

    function renderHistoryTable() {
        const tbody = document.getElementById('history-table-body');
        if (!tbody) return;
        const list = appState.transactions.filter(t => appState.historyFilter === 'ALL' || t.category === appState.historyFilter);

        if (list.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="py-6 text-center text-slate-500">No transaction records found in this category.</td></tr>`;
            return;
        }

        tbody.innerHTML = list.map(t => {
            const status = t.status || 'Completed';
            const statusBadge = status === 'Pending Verification'
                ? `<span class="px-2 py-0.5 rounded bg-amber-500/20 text-gold text-[10px] font-bold">Pending Verification</span>`
                : `<span class="px-2 py-0.5 rounded bg-emeraldBull/15 text-emeraldBull text-[10px] font-bold">${status}</span>`;

            return `
                <tr class="hover:bg-navySub transition">
                    <td class="py-3 px-3 font-extrabold text-white">${t.category}</td>
                    <td class="py-3 px-3 text-slate-300">${t.details}</td>
                    <td class="py-3 px-3 font-mono font-bold ${t.positive ? 'text-emeraldBull' : 'text-crimsonBear'}">${t.amount}</td>
                    <td class="py-3 px-3 font-mono text-[11px] text-slate-400">${t.refId}</td>
                    <td class="py-3 px-3 text-right">${statusBadge}</td>
                </tr>
            `;
        }).join('');
    }

    function updateLoanCalc() {
        const amt = parseFloat(document.getElementById('loan-range').value);
        const ltv = parseFloat(document.getElementById('loan-ltv-range').value) / 100;
        const fee = amt * (appState.loanApr / 100);
        const colCoin = appState.loanCollateral || 'BTC';
        const colPrice = getCoinUsdPrice(colCoin);
        const colQty = (amt / ltv) / colPrice;
        const userAvail = appState.holdings[colCoin].amount;

        document.getElementById('loan-val-text').innerText = '$' + amt.toLocaleString();
        document.getElementById('loan-ltv-text').innerText = `${Math.round(ltv * 100)}% LTV`;
        document.getElementById('loan-req-col').innerText = `${colQty.toFixed(colCoin === 'BTC' ? 4 : 3)} ${colCoin}`;
        document.getElementById('loan-avail-col').innerText = `${userAvail.toFixed(colCoin === 'BTC' ? 4 : 3)} ${colCoin}`;
        document.getElementById('loan-credit-out').innerText = '$' + amt.toFixed(2) + ' USDT';
        document.getElementById('loan-total-out').innerText = '$' + (amt + fee).toFixed(2) + ' USDT';
    }

    // --- 9. EVENT DELEGATION & LIVE ENGINE ---
    function bindAllEvents() {
        document.body.addEventListener('click', e => {
            const tabBtn = e.target.closest('[data-tab]');
            if (tabBtn) { e.preventDefault(); switchMainTab(tabBtn.getAttribute('data-tab')); return; }

            const actionBtn = e.target.closest('[data-action]');
            if (actionBtn) { e.preventDefault(); handleQuickAction(actionBtn.getAttribute('data-action')); return; }

            const closeBtn = e.target.closest('[data-close]');
            if (closeBtn) { e.preventDefault(); closeModal(closeBtn.getAttribute('data-close')); return; }

            const jumpEl = e.target.closest('[data-pair-jump]');
            if (jumpEl) { e.preventDefault(); selectTradePair(jumpEl.getAttribute('data-pair-jump')); switchMainTab('trade'); return; }

            const selPairEl = e.target.closest('[data-pair-select]');
            if (selPairEl) { e.preventDefault(); selectTradePair(selPairEl.getAttribute('data-pair-select')); return; }

            const durBtn = e.target.closest('[data-duridx]');
            if (durBtn) { e.preventDefault(); selectDurationTier(parseInt(durBtn.getAttribute('data-duridx')), true); return; }

            const multBtn = e.target.closest('.trade-mult-btn');
            if (multBtn) {
                e.preventDefault();
                const mult = parseInt(multBtn.getAttribute('data-mult'));
                const tier = TRADE_DURATION_TIERS[appState.selectedDurationIdx];
                document.getElementById('trade-amount-input').value = tier.minAmount * mult;
                updateTradeReturnEstimate();
                return;
            }

            if (e.target.closest('#btn-set-min-amt')) {
                const tier = TRADE_DURATION_TIERS[appState.selectedDurationIdx];
                document.getElementById('trade-amount-input').value = tier.minAmount;
                updateTradeReturnEstimate();
                return;
            }

            if (e.target.closest('#btn-set-max-amt')) {
                const tier = TRADE_DURATION_TIERS[appState.selectedDurationIdx];
                const maxVal = Math.max(tier.minAmount, Math.floor(appState.holdings.USDT.amount));
                document.getElementById('trade-amount-input').value = maxVal;
                updateTradeReturnEstimate();
                return;
            }

            if (e.target.closest('#btn-trade-buy')) { openTradeConfirmModal('BUY'); return; }
            if (e.target.closest('#btn-trade-sell')) { openTradeConfirmModal('SELL'); return; }
            if (e.target.closest('#btn-tc-confirm')) { confirmAndExecuteTimedTrade(); return; }

            const depCoinBtn = e.target.closest('.dep-coin-btn');
            if (depCoinBtn) { selectDepositCoin(depCoinBtn.getAttribute('data-depcoin')); return; }

            const depNetBtn = e.target.closest('.dep-net-btn');
            if (depNetBtn) { activeDepositNetIdx = parseInt(depNetBtn.getAttribute('data-netidx')); renderDepositNetworks(); return; }

            if (e.target.closest('#btn-copy-deposit')) { copyDepositAddress(); return; }

            if (e.target.closest('#btn-submit-deposit-request')) {
                const amt = parseFloat(document.getElementById('dep-credit-amt').value);
                if (isNaN(amt) || amt <= 0) return showToast('Invalid Amount', 'Please enter a valid deposit amount.', 'error');

                const netObj = DEPOSIT_CATALOG[activeDepositCoin].networks[activeDepositNetIdx];
                const txid = document.getElementById('dep-txid-input').value.trim() || ('0x' + Math.random().toString(16).slice(2, 14));
                const refId = 'DEP-' + Math.floor(100000 + Math.random() * 900000);

                appState.transactions.unshift({
                    category: 'Deposit',
                    details: `${activeDepositCoin} (${netObj.name}) • Tx: ${txid}`,
                    amount: `+$${amt.toFixed(2)} USDT`,
                    positive: true,
                    refId,
                    status: 'Pending Verification'
                });

                renderHistoryTable();
                closeModal('deposit-modal');
                showToast('Deposit Submitted (Pending Verification)', `Your $${amt.toFixed(2)} USDT deposit is queued for blockchain verification.`, 'info');
                return;
            }

            const mktCatBtn = e.target.closest('.mkt-cat-btn');
            if (mktCatBtn) {
                appState.marketCat = mktCatBtn.getAttribute('data-cat');
                document.querySelectorAll('.mkt-cat-btn').forEach(b => {
                    b.className = b === mktCatBtn ? 'mkt-cat-btn px-3 py-1 rounded-lg bg-gold text-navyDeep' : 'mkt-cat-btn px-3 py-1 rounded-lg text-slate-400 hover:text-white';
                });
                renderFullMarketTable();
                return;
            }

            const histFilterBtn = e.target.closest('.hist-filter-pill');
            if (histFilterBtn) {
                appState.historyFilter = histFilterBtn.getAttribute('data-filter');
                document.querySelectorAll('.hist-filter-pill').forEach(b => {
                    b.className = b === histFilterBtn ? 'hist-filter-pill px-3 py-1.5 rounded-xl text-xs font-bold bg-gold text-navyDeep' : 'hist-filter-pill px-3 py-1.5 rounded-xl text-xs font-bold bg-navyDeep text-slate-400 hover:text-white';
                });
                renderHistoryTable();
                return;
            }

            const tfBtn = e.target.closest('.tf-pill');
            if (tfBtn) {
                appState.timeframe = tfBtn.getAttribute('data-tf');
                document.querySelectorAll('.tf-pill').forEach(b => {
                    b.className = b === tfBtn ? 'tf-pill px-2.5 py-1 rounded-lg text-[11px] font-bold bg-gold text-navyDeep' : 'tf-pill px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-400 hover:text-white';
                });
                drawCandleChart();
                return;
            }

            if (e.target.closest('#profile-avatar-btn') || e.target.closest('#profile-cam-badge')) { document.getElementById('profile-avatar-input').click(); return; }
            if (e.target.closest('#btn-edit-name')) {
                document.getElementById('profile-name-view').classList.add('hidden');
                document.getElementById('profile-name-edit-box').classList.remove('hidden');
                const inp = document.getElementById('profile-name-input');
                inp.value = authState.profileName;
                inp.focus();
                return;
            }
            if (e.target.closest('#btn-cancel-name')) {
                document.getElementById('profile-name-edit-box').classList.add('hidden');
                document.getElementById('profile-name-view').classList.remove('hidden');
                return;
            }
            if (e.target.closest('#btn-save-name')) {
                const val = document.getElementById('profile-name-input').value.trim();
                if (!val) return;
                authState.profileName = val;
                try { localStorage.setItem('bitrue_profile_name', val); } catch (err) {}
                syncProfileCustomization();
                document.getElementById('profile-name-edit-box').classList.add('hidden');
                document.getElementById('profile-name-view').classList.remove('hidden');
                showToast('Name Updated', `Profile display name updated to "${val}".`, 'success');
                return;
            }
            if (e.target.closest('#btn-account-logout')) {
                authState.user = null;
                try { localStorage.removeItem('bitrue_user'); } catch (err) {}
                resetToNewUserZeroBalance();
                syncAuthUI();
                showToast('Signed Out', 'Session ended. Balance reset to $0.00.', 'info');
                return;
            }

            if (e.target.closest('#auth-tab-login')) { setAuthMode('login'); return; }
            if (e.target.closest('#auth-tab-register')) { setAuthMode('register'); return; }
            if (e.target.closest('#auth-method-email')) { setAuthMethod('email'); return; }
            if (e.target.closest('#auth-method-phone')) { setAuthMethod('phone'); return; }
            if (e.target.closest('#btn-toggle-auth-pass')) {
                const inp = document.getElementById('auth-password-input');
                inp.type = inp.type === 'password' ? 'text' : 'password';
                return;
            }

            if (e.target.closest('#btn-swap-convert')) {
                const f = document.getElementById('conv-from-sel');
                const t = document.getElementById('conv-to-sel');
                const tmp = f.value; f.value = t.value; t.value = tmp;
                updateConvertPreview();
                return;
            }
            if (e.target.closest('#btn-confirm-convert')) {
                const from = document.getElementById('conv-from-sel').value;
                const to = document.getElementById('conv-to-sel').value;
                const amt = parseFloat(document.getElementById('conv-input-amt').value);
                if (from === to) return showToast('Invalid Pair', 'Select two different assets.', 'error');
                if (isNaN(amt) || amt <= 0 || amt > appState.holdings[from].amount) return showToast('Insufficient Balance', `Not enough ${from}.`, 'error');

                const rate = getCoinUsdPrice(from) / getCoinUsdPrice(to);
                const received = amt * rate;
                const destPrice = getCoinUsdPrice(to);

                appState.holdings[from].amount -= amt;
                const oldQty = appState.holdings[to].amount;
                const oldCost = oldQty * appState.holdings[to].avgCost;
                appState.holdings[to].amount = oldQty + received;
                appState.holdings[to].avgCost = (oldCost + (received * destPrice)) / appState.holdings[to].amount;

                appState.transactions.unshift({
                    category: 'Convert',
                    details: `${amt} ${from} → ${received.toFixed(6)} ${to}`,
                    amount: `+${received.toFixed(6)} ${to}`,
                    positive: true,
                    refId: 'CNV-' + Math.floor(100000 + Math.random() * 900000),
                    status: 'Completed'
                });
                refreshAllBalances();
                renderHistoryTable();
                closeModal('convert-modal');
                showToast('Conversion Completed', `Converted ${amt} ${from} into ${received.toFixed(6)} ${to}.`, 'success');
                return;
            }
            if (e.target.closest('#btn-wd-select-saved')) {
                closeModal('withdraw-modal');
                openSettingsPage();
                openSettingDetail('addressBook');
                return;
            }
            if (e.target.closest('#btn-confirm-withdraw')) {
                const addr = document.getElementById('wd-addr-inp').value.trim();
                const amt = parseFloat(document.getElementById('wd-amt-inp').value);
                const net = document.getElementById('wd-net-sel').value;
                if (!addr) return showToast('Address Required', 'Enter destination wallet address.', 'error');
                if (isNaN(amt) || amt < 10 || amt > appState.holdings.USDT.amount) return showToast('Invalid Amount', 'Check available balance & $10 minimum.', 'error');

                appState.holdings.USDT.amount -= amt;
                appState.transactions.unshift({
                    category: 'Withdraw',
                    details: `${net} (${addr.slice(0, 8)}...)`,
                    amount: `-$${amt.toFixed(2)} USDT`,
                    positive: false,
                    refId: 'WDR-' + Math.floor(100000 + Math.random() * 900000),
                    status: 'Completed'
                });
                refreshAllBalances();
                renderHistoryTable();
                closeModal('withdraw-modal');
                showToast('Withdrawal Submitted', `$${amt.toFixed(2)} USDT queued on ${net}.`, 'success');
                return;
            }

            if (e.target.closest('#btn-claim-mining')) {
                if (appState.accruedYield < 0.0001) return showToast('Nothing to Claim', 'Rent an ASIC rig first to generate mining rewards.', 'info');
                const claimed = appState.accruedYield;
                appState.accruedYield = 0;
                appState.holdings.USDT.amount += claimed;
                appState.transactions.unshift({
                    category: 'Deposit',
                    details: `Cloud Mining Payout (${appState.totalHashrate} TH/s)`,
                    amount: `+$${claimed.toFixed(4)} USDT`,
                    positive: true,
                    refId: 'MIN-' + Math.floor(100000 + Math.random() * 900000),
                    status: 'Completed'
                });
                refreshAllBalances();
                renderHistoryTable();
                showToast('Mining Yield Claimed', `+$${claimed.toFixed(4)} USDT added to wallet.`, 'success');
                return;
            }

            const minerBtn = e.target.closest('.buy-miner-btn');
            if (minerBtn) {
                const name = minerBtn.getAttribute('data-name');
                const cost = parseFloat(minerBtn.getAttribute('data-cost'));
                const hash = parseInt(minerBtn.getAttribute('data-hash'));
                const daily = parseFloat(minerBtn.getAttribute('data-daily'));

                if (appState.holdings.USDT.amount < cost) {
                    return showToast('Insufficient USDT', `Need $${cost} USDT balance to rent ${name}.`, 'error');
                }

                appState.holdings.USDT.amount -= cost;
                appState.totalHashrate += hash;
                appState.dailyYieldRate += daily;
                document.getElementById('mining-hash-badge').innerText = `${appState.totalHashrate} TH/s`;
                document.getElementById('mining-daily-rate-display').innerText = `$${appState.dailyYieldRate.toFixed(2)}/day`;
                appState.transactions.unshift({
                    category: 'Trade',
                    details: `Cloud Miner Rental: ${name} (+${hash} TH/s)`,
                    amount: `-$${cost.toFixed(2)} USDT`,
                    positive: false,
                    refId: 'RIG-' + Math.floor(100000 + Math.random() * 900000),
                    status: 'Completed'
                });
                refreshAllBalances();
                renderHistoryTable();
                showToast('Miner Activated', `${name} added +${hash} TH/s to your farm.`, 'success');
                return;
            }

            const loanColBtn = e.target.closest('.loan-col-btn');
            if (loanColBtn) {
                appState.loanCollateral = loanColBtn.getAttribute('data-col');
                document.querySelectorAll('.loan-col-btn').forEach(b => {
                    b.className = b === loanColBtn
                        ? 'loan-col-btn py-2.5 rounded-xl bg-gold/15 border border-gold text-gold font-extrabold text-xs transition'
                        : 'loan-col-btn py-2.5 rounded-xl bg-navyDeep border border-navyBorder text-slate-400 hover:text-white font-extrabold text-xs transition';
                });
                updateLoanCalc();
                return;
            }

            const loanTermBtn = e.target.closest('.loan-term-pill');
            if (loanTermBtn) {
                appState.loanDays = parseInt(loanTermBtn.getAttribute('data-days'));
                appState.loanApr = parseFloat(loanTermBtn.getAttribute('data-apr'));
                document.querySelectorAll('.loan-term-pill').forEach(b => {
                    b.className = b === loanTermBtn
                        ? 'loan-term-pill py-2 rounded-xl bg-gold/15 border border-gold/50 text-gold text-xs font-bold'
                        : 'loan-term-pill py-2 rounded-xl bg-navyDeep border border-navyBorder text-slate-400 text-xs font-bold';
                });
                updateLoanCalc();
                return;
            }

            if (e.target.closest('#btn-apply-loan')) {
                const amt = parseFloat(document.getElementById('loan-range').value);
                const ltv = parseFloat(document.getElementById('loan-ltv-range').value) / 100;
                const colCoin = appState.loanCollateral;
                const reqQty = (amt / ltv) / getCoinUsdPrice(colCoin);

                if (appState.holdings[colCoin].amount < reqQty) {
                    return showToast('Insufficient Collateral', `You need ${reqQty.toFixed(4)} ${colCoin} in My Assets. Available: ${appState.holdings[colCoin].amount.toFixed(4)} ${colCoin}.`, 'error');
                }

                appState.holdings[colCoin].amount -= reqQty;
                appState.holdings.USDT.amount += amt;
                appState.transactions.unshift({
                    category: 'Deposit',
                    details: `Instant Loan (${appState.loanDays}d, ${reqQty.toFixed(4)} ${colCoin} locked)`,
                    amount: `+$${amt.toFixed(2)} USDT`,
                    positive: true,
                    refId: 'LON-' + Math.floor(100000 + Math.random() * 900000),
                    status: 'Completed'
                });
                refreshAllBalances();
                renderHistoryTable();
                updateLoanCalc();
                showToast('Loan Disbursed', `+$${amt.toFixed(2)} USDT credited to your balance.`, 'success');
                return;
            }

            const kycClearBtn = e.target.closest('.kyc-clear-btn');
            if (kycClearBtn) {
                const slot = kycClearBtn.getAttribute('data-slot');
                appState.kycPhotos[slot] = null;
                document.getElementById(`kyc-file-${slot}`).value = '';
                document.getElementById(`kyc-preview-${slot}`).src = '';
                document.getElementById(`kyc-preview-${slot}`).classList.add('hidden');
                document.getElementById(`kyc-placeholder-${slot}`).classList.remove('hidden');
                document.getElementById(`kyc-meta-${slot}`).innerText = 'No file selected';
                kycClearBtn.classList.add('hidden');
                return;
            }

            if (e.target.closest('#settings-back-btn')) { handleSettingsBack(); return; }
            const settingRow = e.target.closest('.setting-row-btn');
            if (settingRow) { openSettingDetail(settingRow.getAttribute('data-setting')); return; }

            if (e.target.closest('#btn-clear-cache')) {
                settingsState.cacheSizeMb = 0.00;
                document.getElementById('set-val-cache').innerText = '0.00 MB';
                showToast('Cache Cleared', 'Local temporary cache freed.', 'success');
                return;
            }
            if (e.target.closest('#btn-check-updates')) {
                document.getElementById('set-val-updateSub').innerText = '3.23.4 — Checked just now. Up to date.';
                showToast('Up to Date', 'Bitrue Web v3.23.4 is on the latest release.', 'success');
                return;
            }

            const notifBtn = e.target.closest('.set-notif-toggle');
            if (notifBtn) {
                const k = notifBtn.getAttribute('data-notif');
                settingsState.notifications[k] = !settingsState.notifications[k];
                const activeCount = Object.values(settingsState.notifications).filter(Boolean).length;
                document.getElementById('set-val-notif').innerText = activeCount === 5 ? 'All Active' : `${activeCount}/5 Active`;
                openSettingDetail('notifications');
                return;
            }
            if (e.target.closest('#btn-send-test-alert')) { showToast('Test Alert Dispatched', 'Instant alert channel verified.', 'success'); return; }

            const curBtn = e.target.closest('.set-cur-btn');
            if (curBtn) {
                const code = curBtn.getAttribute('data-curcode');
                const isPay = curBtn.getAttribute('data-ispay') === '1';
                if (isPay) {
                    settingsState.payCurrency = code;
                    document.getElementById('set-val-payCurrency').innerText = code;
                    openSettingDetail('paymentCurrency');
                } else {
                    settingsState.currency = code;
                    document.getElementById('set-val-currency').innerText = code;
                    refreshAllBalances();
                    openSettingDetail('currency');
                }
                showToast('Currency Updated', `Set to ${code}.`, 'success');
                return;
            }

            const langBtn = e.target.closest('.set-lang-btn');
            if (langBtn) { changeLanguage(langBtn.getAttribute('data-langcode')); openSettingDetail('language'); return; }

            const aiModeBtn = e.target.closest('.set-ai-mode-btn');
            if (aiModeBtn) { settingsState.aiMode = aiModeBtn.getAttribute('data-aimode'); document.getElementById('set-val-ai').innerText = settingsState.aiMode; openSettingDetail('ai'); return; }
            const aiFeatBtn = e.target.closest('.set-ai-feat-btn');
            if (aiFeatBtn) { const f = aiFeatBtn.getAttribute('data-aifeat'); settingsState.aiFeatures[f] = !settingsState.aiFeatures[f]; openSettingDetail('ai'); return; }

            const scBtn = e.target.closest('.set-shortcut-btn');
            if (scBtn) {
                const id = scBtn.getAttribute('data-shortcut');
                settingsState.shortcuts[id] = !settingsState.shortcuts[id];
                const qaEl = document.getElementById(`qa-${id}`);
                if (qaEl) qaEl.classList.toggle('hidden', !settingsState.shortcuts[id]);
                const cnt = Object.values(settingsState.shortcuts).filter(Boolean).length;
                document.getElementById('set-val-customTab').innerText = `${cnt} Shortcuts`;
                openSettingDetail('customTab');
                return;
            }

            const hpBtn = e.target.closest('.set-hp-btn');
            if (hpBtn) {
                const w = hpBtn.getAttribute('data-hpwidget');
                settingsState.homepageDisplay[w] = !settingsState.homepageDisplay[w];
                if (w === 'winnersTicker') document.getElementById('winners-ticker-bar').classList.toggle('hidden', !settingsState.homepageDisplay[w]);
                if (w === 'orbitingCoins') document.getElementById('orbiting-coins-layer').classList.toggle('hidden', !settingsState.homepageDisplay[w]);
                if (w === 'hotMovers') document.getElementById('home-hot-movers-section').classList.toggle('hidden', !settingsState.homepageDisplay[w]);
                openSettingDetail('homepage');
                return;
            }

            const thBtn = e.target.closest('.set-theme-btn');
            if (thBtn) {
                settingsState.theme = thBtn.getAttribute('data-themename');
                document.documentElement.style.setProperty('--bg-main', thBtn.getAttribute('data-themebg'));
                document.getElementById('set-val-theme').innerText = settingsState.theme;
                openSettingDetail('theme');
                return;
            }

            const colStdBtn = e.target.closest('.set-colstd-btn');
            if (colStdBtn) {
                settingsState.colorStandard = colStdBtn.getAttribute('data-colstd');
                document.getElementById('set-val-colorIcon').innerHTML = settingsState.colorStandard === 'asia'
                    ? '<i class="fa-solid fa-arrow-up text-[#F43F5E]"></i><i class="fa-solid fa-arrow-down text-[#10B981] ml-1"></i>'
                    : '<i class="fa-solid fa-arrow-up text-[#10B981]"></i><i class="fa-solid fa-arrow-down text-[#F43F5E] ml-1"></i>';
                renderHomeHotCards();
                renderFullMarketTable();
                drawCandleChart();
                openSettingDetail('colorPref');
                return;
            }

            const tzBtn = e.target.closest('.set-tz-btn');
            if (tzBtn) { settingsState.chartTimezone = tzBtn.getAttribute('data-tz'); document.getElementById('set-val-timezone').innerText = settingsState.chartTimezone; openSettingDetail('timezone'); return; }

            if (e.target.closest('#btn-p2p-auto')) { settingsState.p2pAutoAccept = !settingsState.p2pAutoAccept; openSettingDetail('p2p'); return; }
            const p2pTimerBtn = e.target.closest('.set-p2p-timer');
            if (p2pTimerBtn) { settingsState.p2pTimer = p2pTimerBtn.getAttribute('data-p2ptimer'); document.getElementById('set-val-p2p').innerText = `${settingsState.p2pTimer} Timer`; openSettingDetail('p2p'); return; }
            if (e.target.closest('#btn-p2p-alert')) { settingsState.p2pOrderAlert = !settingsState.p2pOrderAlert; openSettingDetail('p2p'); return; }
            if (e.target.closest('#btn-pay-bio')) { settingsState.payBiometric = !settingsState.payBiometric; openSettingDetail('pay'); return; }

            const wlUseBtn = e.target.closest('.wl-use-btn');
            if (wlUseBtn) {
                document.getElementById('wd-addr-inp').value = wlUseBtn.getAttribute('data-useaddr');
                document.getElementById('settings-subpage').classList.add('hidden');
                document.getElementById('wd-bal-lbl').innerText = '$' + appState.holdings.USDT.amount.toFixed(2);
                document.getElementById('withdraw-modal').classList.remove('hidden');
                return;
            }

            const wlDelBtn = e.target.closest('.wl-del-btn');
            if (wlDelBtn) {
                const id = parseInt(wlDelBtn.getAttribute('data-delid'));
                settingsState.savedAddresses = settingsState.savedAddresses.filter(a => a.id !== id);
                document.getElementById('set-val-addrCount').innerText = `${settingsState.savedAddresses.length} Whitelisted`;
                openSettingDetail('addressBook');
                return;
            }

            if (e.target.closest('#btn-toggle-btr')) { settingsState.btrDiscount = !settingsState.btrDiscount; document.getElementById('set-val-btrDiscount').innerText = settingsState.btrDiscount ? '20% Off Active' : 'Standard'; openSettingDetail('feeDiscount'); return; }

            if (e.target.closest('#btn-save-phish')) {
                const code = document.getElementById('priv-phish-inp').value.trim();
                if (code) { settingsState.antiPhishingCode = code; showToast('Anti-Phishing Updated', `Security code set to ${code}.`, 'success'); }
                return;
            }

            if (e.target.closest('#btn-about-open-sec')) {
                document.getElementById('settings-subpage').classList.add('hidden');
                document.getElementById('security-terms-subpage').classList.remove('hidden');
                return;
            }
        });

        document.body.addEventListener('change', e => {
            if (e.target.id === 'language-selector') changeLanguage(e.target.value);
            if (e.target.id === 'trade-pair-select') selectTradePair(e.target.value);
            if (e.target.id === 'conv-from-sel' || e.target.id === 'conv-to-sel') updateConvertPreview();

            if (e.target.id === 'profile-avatar-input' && e.target.files && e.target.files[0]) {
                const file = e.target.files[0];
                if (!file.type.startsWith('image/')) return showToast('Invalid File', 'Select an image file.', 'error');
                const reader = new FileReader();
                reader.onload = ev => {
                    authState.profileAvatar = ev.target.result;
                    try { localStorage.setItem('bitrue_profile_avatar', authState.profileAvatar); } catch (err) {}
                    syncProfileCustomization();
                    showToast('Profile Photo Updated', 'Avatar saved to your profile.', 'success');
                };
                reader.readAsDataURL(file);
            }

            if (e.target.classList.contains('kyc-file-input') && e.target.files && e.target.files[0]) {
                const slot = e.target.getAttribute('data-slot');
                const file = e.target.files[0];
                if (!file.type.startsWith('image/')) return showToast('Invalid File', 'Upload JPG, PNG, or WEBP.', 'error');
                const reader = new FileReader();
                reader.onload = ev => {
                    appState.kycPhotos[slot] = { name: file.name, dataUrl: ev.target.result };
                    const img = document.getElementById(`kyc-preview-${slot}`);
                    img.src = ev.target.result;
                    img.classList.remove('hidden');
                    document.getElementById(`kyc-placeholder-${slot}`).classList.add('hidden');
                    document.getElementById(`kyc-meta-${slot}`).innerText = file.name;
                    document.getElementById(`kyc-clear-${slot}`).classList.remove('hidden');
                };
                reader.readAsDataURL(file);
            }
        });

        document.body.addEventListener('input', e => {
            if (e.target.id === 'market-search') renderFullMarketTable();
            if (e.target.id === 'conv-input-amt') updateConvertPreview();
            if (e.target.id === 'trade-amount-input') updateTradeReturnEstimate();
            if (e.target.id === 'loan-range' || e.target.id === 'loan-ltv-range') updateLoanCalc();
            if (e.target.id === 'set-pay-limit-slider') {
                settingsState.payDailyLimit = parseInt(e.target.value);
                document.getElementById('pay-limit-lbl').innerText = '$' + settingsState.payDailyLimit.toLocaleString();
                document.getElementById('set-val-pay').innerText = `$${settingsState.payDailyLimit.toLocaleString()} Limit`;
            }
            if (e.target.classList.contains('tool-calc-inp')) {
                const m = parseFloat(document.getElementById('tool-margin')?.value) || 0;
                const p = parseFloat(document.getElementById('tool-lev')?.value) || 0;
                const prof = m * (p / 100);
                document.getElementById('tool-pnl-out').innerText = `+$${prof.toFixed(2)}`;
                document.getElementById('tool-liq-out').innerText = `$${(m + prof).toFixed(2)}`;
            }
        });

        document.getElementById('auth-submit-form').addEventListener('submit', handleAuthSubmit);

        document.getElementById('kyc-verify-form').addEventListener('submit', e => {
            e.preventDefault();
            if (!appState.kycPhotos.front || !appState.kycPhotos.back || !appState.kycPhotos.selfie) {
                return showToast('Photos Required', 'Upload Front of ID, Back of ID, and Selfie with ID.', 'error');
            }
            const fullName = document.getElementById('kyc-full-name').value.trim();
            const docType = document.getElementById('kyc-doc-type').value;
            const docNum = document.getElementById('kyc-doc-num').value.trim();

            document.getElementById('account-kyc-tag').innerText = 'Tier 2 Verified';
            document.getElementById('account-kyc-tag').className = 'text-[10px] font-bold px-2 py-0.5 rounded bg-emeraldBull/15 text-emeraldBull border border-emeraldBull/30';
            document.getElementById('kyc-page-status-badge').innerText = 'TIER 2 VERIFIED';
            document.getElementById('kyc-page-status-badge').className = 'px-2.5 py-1 rounded-lg bg-emeraldBull/15 text-emeraldBull text-[10px] font-bold border border-emeraldBull/30';

            appState.transactions.unshift({
                category: 'Deposit',
                details: `KYC Tier-2 Verified (${fullName} • ${docType} #${docNum})`,
                amount: 'Tier 2 Unlocked',
                positive: true,
                refId: 'KYC-' + Math.floor(100000 + Math.random() * 900000),
                status: 'Completed'
            });
            renderHistoryTable();
            closeModal('kyc-subpage');
            showToast('KYC Tier-2 Verified', `Identity verified for ${fullName}.`, 'success');
        });

        document.body.addEventListener('submit', e => {
            if (e.target.id === 'wl-add-form') {
                e.preventDefault();
                const coin = document.getElementById('wl-coin-sel').value;
                const label = document.getElementById('wl-label-inp').value.trim();
                const address = document.getElementById('wl-addr-inp').value.trim();
                if (!label || !address) return;
                settingsState.savedAddresses.unshift({ id: Date.now(), coin, label, address });
                document.getElementById('set-val-addrCount').innerText = `${settingsState.savedAddresses.length} Whitelisted`;
                openSettingDetail('addressBook');
                showToast('Address Saved', `${label} (${coin}) added to whitelist.`, 'success');
            }
        });
    }

    function startLiveEngine() {
        setInterval(() => {
            Object.keys(appState.markets).forEach(pair => {
                const m = appState.markets[pair];
                const delta = (Math.random() - 0.495) * m.vol * 0.45;
                m.price = Math.max(m.base * 0.65, m.price + delta);
                m.chg = ((m.price - m.base) / m.base) * 100 + (m.chg >= 0 ? 1.8 : -0.4);

                const last = m.candles[m.candles.length - 1];
                last.close = m.price;
                last.high = Math.max(last.high, m.price);
                last.low = Math.min(last.low, m.price);
                last.volume += Math.random() * 4;
            });

            const btc = appState.markets['BTC/USDT'];
            document.getElementById('header-btc-price').innerText = '$' + btc.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            const hChg = document.getElementById('header-btc-chg');
            hChg.innerText = `${btc.chg >= 0 ? '+' : ''}${btc.chg.toFixed(2)}%`;
            hChg.className = `text-[10px] font-mono font-bold ${btc.chg >= 0 ? 'text-emeraldBull' : 'text-crimsonBear'}`;

            if (appState.currentTab === 'home') renderHomeHotCards();
            if (appState.currentTab === 'market') renderFullMarketTable();
            if (appState.currentTab === 'trade') {
                renderTradeCoinPillsAndBoard();
                updateTradeHeaderAndOrderBook();
                drawCandleChart();
            }
            refreshAllBalances();
        }, 2200);

        setInterval(() => {
            if (appState.dailyYieldRate > 0) {
                appState.accruedYield += appState.dailyYieldRate / 86400;
                const yEl = document.getElementById('mining-yield-display');
                if (yEl) yEl.innerText = '$' + appState.accruedYield.toFixed(4);
            }

            if (appState.positions.length > 0) {
                const stillActive = [];
                appState.positions.forEach(pos => {
                    pos.remainingSec -= 1;
                    if (pos.remainingSec <= 0) {
                        const curr = appState.markets[pos.pair].price;
                        const won = pos.side === 'BUY' ? curr >= pos.entry : curr <= pos.entry;
                        const payout = won ? (pos.amount + pos.profitAmount) : 0;

                        if (payout > 0) {
                            appState.holdings.USDT.amount += payout;
                        }

                        appState.transactions.unshift({
                            category: 'Trade',
                            details: `${pos.pair} ${pos.side} (${pos.durationTotal}s, +${pos.profitPct}%)`,
                            amount: won ? `+$${(payout - pos.amount).toFixed(2)} Win` : `-$${pos.amount.toFixed(2)}`,
                            positive: won,
                            refId: 'TRD-' + Math.floor(100000 + Math.random() * 900000),
                            status: 'Completed'
                        });
                        showToast(
                            won ? 'Timed Trade Won!' : 'Timed Trade Settled',
                            `${pos.pair} ${pos.side} • Payout: $${payout.toFixed(2)} USDT`,
                            won ? 'success' : 'info'
                        );
                    } else {
                        stillActive.push(pos);
                    }
                });
                appState.positions = stillActive;
                renderActivePositions();
                refreshAllBalances();
            }
        }, 1000);
    }

    function initApp() {
        const sel = document.getElementById('trade-pair-select');
        sel.innerHTML = Object.keys(appState.markets).map(p => `<option value="${p}">${p}</option>`).join('');
        sel.value = appState.selectedPair;

        initWinnersMarquee();
        syncAuthUI();
        renderHomeHotCards();
        renderDurationTiersUI();
        refreshAllBalances();
        bindAllEvents();
        startLiveEngine();
        window.addEventListener('resize', () => {
            if (appState.currentTab === 'trade') drawCandleChart();
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }
})();