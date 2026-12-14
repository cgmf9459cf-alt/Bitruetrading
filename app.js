let platformState = loadState();

const MARKET_PRICES = {
  BTC: 41850.0,
  ETH: 2280.0,
  SOL: 104.5,
  XRP: 0.62
};

const US_WINNERS = [
  "Liam Carter (Austin, TX) won +$2,480 on BTC/USDT",
  "Sophia Bennett (Miami, FL) won +$1,920 on ETH/USDT",
  "Noah Mitchell (Seattle, WA) won +$4,350 on SOL/USDT",
  "Ava Johnson (Chicago, IL) won +$5,910 on BTC/USDT",
  "Mason Parker (Denver, CO) won +$1,140 on XRP/USDT"
];

const ui = {
  tab: "home",
  depositCoin: "ETH",
  selectedSeconds: 60,
  accountSubView: "overview",
  currency: "USD"
};

function getCurrentUser() {
  return (
    platformState.users.find((u) => u.id === platformState.activeUserId) ||
    platformState.users[0]
  );
}

function qrSrc(value) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(value)}`;
}

function renderHeaderBars() {
  document.getElementById("broadcastBar").textContent = `📢 ${platformState.broadcastNotice}`;
  const loopList = [...US_WINNERS, ...US_WINNERS]
    .map((w) => `<span>🏆 ${w}</span>`)
    .join("");
  document.getElementById("usWinnersTrack").innerHTML = loopList;
}

function renderHomeView(user) {
  return `
    <section class="card">
      <div class="orbit-box">
        <div class="orbit-center">
          <span class="coin-chip coin-btc">BTC</span>
          <span class="coin-chip coin-eth">ETH</span>
          <span class="coin-chip coin-sol">SOL</span>
          <span class="coin-chip coin-xrp">XRP</span>
        </div>
        <div class="orbit-hub">BTC<br/>$${MARKET_PRICES.BTC.toFixed(0)}</div>
      </div>

      <div class="grid-2" style="margin-top:14px;">
        <div>
          <p class="muted">Available Balance (${user.id} · ${user.vipLevel})</p>
          <h2 style="font-size:1.7rem;margin-top:4px;">$${Number(user.balanceUsdt).toFixed(2)} USDT</h2>
          <p class="muted">Account Status: <strong>${user.status}</strong> · KYC: <strong>${user.kycStatus}</strong></p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;justify-content:flex-end;flex-wrap:wrap;">
          <button type="button" class="btn btn-cyan" onclick="goAccountSub('deposit')">Deposit</button>
          <button type="button" class="btn btn-dark" onclick="goAccountSub('withdraw')">Withdraw</button>
          <button type="button" class="btn btn-gold" onclick="switchUserTab('trade')">Trade</button>
        </div>
      </div>
    </section>

    <section class="card">
      <h3>Live Market Snapshot</h3>
      ${Object.entries(MARKET_PRICES).map(([sym, px]) => `
        <div class="row-item">
          <div>
            <strong>${sym}/USDT</strong>
            <div class="muted">Synchronized Spot Feed</div>
          </div>
          <div style="text-align:right;">
            <strong>$${px.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
            <div class="up">+2.18%</div>
          </div>
        </div>
      `).join("")}
    </section>
  `;
}

function renderMarketView() {
  return `
    <section class="card">
      <h2>Live Crypto Market</h2>
      <p class="muted">BTC reference price anchored around $41,850</p>
      ${Object.entries(MARKET_PRICES).map(([sym, px]) => `
        <div class="row-item">
          <strong>${sym}/USDT</strong>
          <div>
            <span>$${px.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <button type="button" class="btn btn-dark" style="margin-left:10px;" onclick="switchUserTab('trade')">Trade</button>
          </div>
        </div>
      `).join("")}
    </section>
  `;
}

function renderTradeView(user) {
  const plans = platformState.tradeConfig.cryptoPlans;
  const activePlan = plans.find((p) => p.seconds === ui.selectedSeconds) || plans[0];

  return `
    <section class="card">
      <h2>Fixed-Duration Trade (BTC/USDT)</h2>
      <p class="muted">
        Live BTC: <strong>$${MARKET_PRICES.BTC.toFixed(2)}</strong> ·
        Balance: <strong>$${Number(user.balanceUsdt).toFixed(2)} USDT</strong> ·
        Stock/Forex Profit: <strong>+${platformState.tradeConfig.stockForexProfitPct}%</strong>
      </p>

      <div class="grid-4" style="margin-top:12px;">
        ${plans.map((p) => `
          <button
            type="button"
            class="btn ${p.seconds === activePlan.seconds ? "btn-gold" : "btn-dark"}"
            onclick="selectTradePlan(${p.seconds})"
          >
            ${p.seconds}s<br/>Min $${p.minAmount.toLocaleString()} (+${p.profitPct}%)
          </button>
        `).join("")}
      </div>

      <label style="display:block;margin-top:14px;">
        Trade Amount (USDT) — Minimum $${activePlan.minAmount.toLocaleString()}
        <input id="tradeAmtField" class="field" type="number" min="${activePlan.minAmount}" value="${activePlan.minAmount}" />
      </label>

      <div class="grid-2" style="margin-top:14px;">
        <button type="button" class="btn btn-long" onclick="startTradeOrder('LONG')">
          BUY / LONG (+${activePlan.profitPct}%)
        </button>
        <button type="button" class="btn btn-short" onclick="startTradeOrder('SHORT')">
          SELL / SHORT (+${activePlan.profitPct}%)
        </button>
      </div>
    </section>
  `;
}

function renderHistoryView(user) {
  const myReqs = platformState.requests.filter((r) => r.userId === user.id);
  const myTrades = platformState.trades.filter((t) => t.userId === user.id);

  return `
    <section class="card">
      <h2>Transaction & Trade History (${user.name})</h2>

      <h3 style="margin-top:12px;">Deposit / Withdrawal Requests</h3>
      ${myReqs.length === 0 ? `<p class="muted" style="margin-top:6px;">No requests yet.</p>` : myReqs.map((r) => `
        <div class="row-item">
          <div>
            <strong>${r.type} · ${r.asset} (${r.network})</strong>
            <div class="muted">Ref: ${r.txRef || "N/A"} · Status: <strong>${r.status}</strong></div>
          </div>
          <strong>$${Number(r.amount).toFixed(2)}</strong>
        </div>
      `).join("")}

      <h3 style="margin-top:16px;">Trades</h3>
      ${myTrades.length === 0 ? `<p class="muted" style="margin-top:6px;">No trades yet.</p>` : myTrades.map((t) => `
        <div class="row-item">
          <div>
            <strong>${t.side} ${t.pair} (${t.duration}s)</strong>
            <div class="muted">Entry $${t.entryPrice.toFixed(2)} · Result: <strong>${t.outcome}</strong></div>
          </div>
          <span class="${t.pnl >= 0 ? "up" : "down"}">${t.pnl >= 0 ? "+" : ""}$${t.pnl.toFixed(2)}</span>
        </div>
      `).join("")}
    </section>
  `;
}

function renderAccountView(user) {
  const coinCfg = platformState.depositAddresses[ui.depositCoin];

  return `
    <section class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:12px;">
          ${user.avatar
            ? `<img src="${user.avatar}" alt="Avatar" class="avatar-circle" />`
            : `<div class="avatar-circle">${user.name.slice(0, 2).toUpperCase()}</div>`
          }
          <div>
            <h2>${user.name}</h2>
            <p class="muted">${user.id} · ${user.vipLevel} · Balance: <strong>$${Number(user.balanceUsdt).toFixed(2)} USDT</strong></p>
          </div>
        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn btn-cyan" onclick="goAccountSub('deposit')">Deposit</button>
          <button type="button" class="btn btn-dark" onclick="goAccountSub('withdraw')">Withdraw</button>
          <button type="button" class="btn btn-dark" onclick="goAccountSub('kyc')">KYC (${user.kycStatus})</button>
          <button type="button" class="btn btn-gold" onclick="goAccountSub('settings')">Settings</button>
        </div>
      </div>

      <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;">
        <input id="profileNameInput" class="field" style="max-width:240px;margin-top:0;" value="${user.name}" placeholder="Display Name" />
        <button type="button" class="btn btn-dark" onclick="updateProfileName()">Save Name</button>
        <label class="btn btn-dark" style="display:inline-flex;align-items:center;">
          Upload Photo
          <input type="file" accept="image/*" style="display:none;" onchange="handleAvatarUpload(event)" />
        </label>
      </div>
    </section>

    ${ui.accountSubView === "deposit" ? `
      <section class="card">
        <h3>Deposit Funds (Step-by-Step)</h3>
        <p class="muted">Select coin, scan or copy address, and submit request for Admin review.</p>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
          ${Object.keys(platformState.depositAddresses).map((c) => `
            <button
              type="button"
              class="btn ${ui.depositCoin === c ? "btn-cyan" : "btn-dark"}"
              onclick="selectDepositCoin('${c}')"
            >
              ${c}
            </button>
          `).join("")}
        </div>

        <div class="qr-card">
          <strong>${coinCfg.name} (${coinCfg.network})</strong>
          <img src="${qrSrc(coinCfg.address)}" alt="${ui.depositCoin} QR" />
          <code class="addr-box">${coinCfg.address}</code>
          <button type="button" class="btn btn-dark" onclick="copyDepositAddr('${coinCfg.address}')">Copy Address</button>
        </div>

        <label style="display:block;margin-top:12px;">
          Deposit Amount (USDT Equivalent)
          <input id="depAmtInput" class="field" type="number" min="1" placeholder="e.g. 200" />
        </label>
        <label style="display:block;margin-top:10px;">
          Tx Hash / Reference Note
          <input id="depRefInput" class="field" type="text" placeholder="Enter transaction hash or note" />
        </label>
        <button type="button" class="btn btn-cyan" style="margin-top:12px;width:100%;" onclick="submitDepositReq()">
          Submit Deposit Request
        </button>
      </section>
    ` : ""}

    ${ui.accountSubView === "withdraw" ? `
      <section class="card">
        <h3>Request Withdrawal</h3>
        <label style="display:block;margin-top:10px;">
          Destination Wallet Address
          <input id="wdAddrInput" class="field" type="text" placeholder="Enter receiving address" />
        </label>
        <label style="display:block;margin-top:10px;">
          Amount (USDT) — Available: $${Number(user.balanceUsdt).toFixed(2)}
          <input id="wdAmtInput" class="field" type="number" min="1" placeholder="Enter withdrawal amount" />
        </label>
        <button type="button" class="btn btn-gold" style="margin-top:12px;width:100%;" onclick="submitWithdrawReq()">
          Submit Withdrawal Request
        </button>
      </section>
    ` : ""}

    ${ui.accountSubView === "kyc" ? `
      <section class="card">
        <h3>KYC Identity Verification</h3>
        <p class="muted">Current Status: <strong>${user.kycStatus}</strong></p>
        <label style="display:block;margin-top:10px;">
          ID Front Photo
          <input id="kycFrontInput" class="field" type="file" accept="image/*" />
        </label>
        <label style="display:block;margin-top:10px;">
          ID Back Photo
          <input id="kycBackInput" class="field" type="file" accept="image/*" />
        </label>
        <label style="display:block;margin-top:10px;">
          Selfie with ID
          <input id="kycSelfieInput" class="field" type="file" accept="image/*" />
        </label>
        <button type="button" class="btn btn-cyan" style="margin-top:12px;width:100%;" onclick="submitKycDocs()">
          Submit KYC for Review
        </button>
      </section>
    ` : ""}

    ${ui.accountSubView === "settings" ? `
      <section class="card">
        <h3>Account & Platform Settings</h3>
        <div class="row-item">
          <span>Display Currency</span>
          <select class="select-lang" onchange="ui.currency=this.value;renderUserApp();">
            <option ${ui.currency === "USD" ? "selected" : ""}>USD</option>
            <option ${ui.currency === "EUR" ? "selected" : ""}>EUR</option>
            <option ${ui.currency === "GBP" ? "selected" : ""}>GBP</option>
          </select>
        </div>
        <div class="row-item">
          <span>Switch Demo User Account</span>
          <select class="select-lang" onchange="switchActiveUser(this.value)">
            ${platformState.users.map((u) => `
              <option value="${u.id}" ${u.id === user.id ? "selected" : ""}>${u.id} — ${u.name}</option>
            `).join("")}
          </select>
        </div>
      </section>
    ` : ""}
  `;
}

function renderUserApp() {
  platformState = loadState();
  renderHeaderBars();
  const user = getCurrentUser();

  if (user.status === "Banned") {
    document.getElementById("userAppRoot").innerHTML = `
      <section class="card">
        <h2>Account Suspended</h2>
        <p class="muted" style="margin-top:8px;">This account (${user.id}) has been restricted. Please contact official Customer Service.</p>
      </section>
    `;
    return;
  }

  const views = {
    home: () => renderHomeView(user),
    market: () => renderMarketView(),
    trade: () => renderTradeView(user),
    history: () => renderHistoryView(user),
    account: () => renderAccountView(user)
  };

  document.getElementById("userAppRoot").innerHTML = (views[ui.tab] || views.home)();
  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === ui.tab);
  });
}

function switchUserTab(tab) {
  ui.tab = tab;
  renderUserApp();
}

function goAccountSub(sub) {
  ui.tab = "account";
  ui.accountSubView = sub;
  renderUserApp();
}

function selectDepositCoin(coin) {
  ui.depositCoin = coin;
  renderUserApp();
}

function selectTradePlan(sec) {
  ui.selectedSeconds = sec;
  renderUserApp();
}

function copyDepositAddr(addr) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(addr).catch(() => {});
  }
  alert("Copied address: " + addr);
}

function updateProfileName() {
  const user = getCurrentUser();
  const val = document.getElementById("profileNameInput")?.value.trim();
  if (val) {
    user.name = val;
    saveState(platformState);
  }
}

function handleAvatarUpload(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const user = getCurrentUser();
    user.avatar = String(reader.result || "");
    saveState(platformState);
  };
  reader.readAsDataURL(file);
}

function submitDepositReq() {
  const user = getCurrentUser();
  const amt = parseFloat(document.getElementById("depAmtInput")?.value || "0");
  const ref = document.getElementById("depRefInput")?.value.trim() || "No Ref";
  if (isNaN(amt) || amt <= 0) {
    alert("Please enter a valid deposit amount.");
    return;
  }
  const cfg = platformState.depositAddresses[ui.depositCoin];
  platformState.requests.unshift({
    id: "REQ-" + Date.now(),
    userId: user.id,
    type: "DEPOSIT",
    asset: ui.depositCoin,
    network: cfg.network,
    amount: amt,
    txRef: ref,
    status: "Pending"
  });
  saveState(platformState);
  alert("Deposit request sent. Waiting for Admin approval.");
  switchUserTab("history");
}

function submitWithdrawReq() {
  const user = getCurrentUser();
  const addr = document.getElementById("wdAddrInput")?.value.trim() || "";
  const amt = parseFloat(document.getElementById("wdAmtInput")?.value || "0");
  if (!addr || isNaN(amt) || amt <= 0) {
    alert("Enter valid address and amount.");
    return;
  }
  if (amt > user.balanceUsdt) {
    alert("Insufficient USDT balance.");
    return;
  }
  platformState.requests.unshift({
    id: "REQ-" + Date.now(),
    userId: user.id,
    type: "WITHDRAWAL",
    asset: "USDT",
    network: "TRC20/ERC20",
    amount: amt,
    txRef: addr,
    status: "Pending"
  });
  saveState(platformState);
  alert("Withdrawal request submitted.");
  switchUserTab("history");
}

function submitKycDocs() {
  const user = getCurrentUser();
  const f = document.getElementById("kycFrontInput")?.files?.[0]?.name || "FrontID.jpg";
  const b = document.getElementById("kycBackInput")?.files?.[0]?.name || "BackID.jpg";
  const s = document.getElementById("kycSelfieInput")?.files?.[0]?.name || "Selfie.jpg";
  user.kycDocs = { front: f, back: b, selfie: s };
  user.kycStatus = "Pending";
  saveState(platformState);
  alert("KYC submitted for verification.");
  renderUserApp();
}

function switchActiveUser(userId) {
  platformState.activeUserId = userId;
  saveState(platformState);
}

function startTradeOrder(side) {
  const user = getCurrentUser();
  if (user.status !== "Active") {
    alert("Account is not active for trading.");
    return;
  }
  const plan =
    platformState.tradeConfig.cryptoPlans.find((p) => p.seconds === ui.selectedSeconds) ||
    platformState.tradeConfig.cryptoPlans[0];
  const amt = parseFloat(document.getElementById("tradeAmtField")?.value || "0");

  if (isNaN(amt) || amt < plan.minAmount) {
    alert(`Minimum amount for ${plan.seconds}s is $${plan.minAmount.toLocaleString()}.`);
    return;
  }
  if (amt > user.balanceUsdt) {
    alert(`Insufficient balance ($${user.balanceUsdt.toFixed(2)}).`);
    return;
  }

  const potentialProfit = (amt * plan.profitPct) / 100;
  const confirmed = confirm(
    `Confirm ${side} Trade?\n` +
    `Duration: ${plan.seconds}s\n` +
    `Amount: $${amt.toFixed(2)}\n` +
    `Entry Price: $${MARKET_PRICES.BTC.toFixed(2)}\n` +
    `Est. Win Profit (+${plan.profitPct}%): +$${potentialProfit.toFixed(2)}`
  );
  if (!confirmed) return;

  user.balanceUsdt -= amt;
  saveState(platformState);

  let isWin = Math.random() >= 0.5;
  if (user.winLoseControl === "WIN") isWin = true;
  if (user.winLoseControl === "LOSE") isWin = false;

  setTimeout(() => {
    const latestState = loadState();
    const latestUser = latestState.users.find((u) => u.id === user.id);
    if (!latestUser) return;

    const pnl = isWin ? potentialProfit : -amt;
    if (isWin) {
      latestUser.balanceUsdt += amt + potentialProfit;
    }

    latestState.trades.unshift({
      id: "TRD-" + Date.now(),
      userId: latestUser.id,
      pair: "BTC/USDT",
      side,
      duration: plan.seconds,
      amount: amt,
      entryPrice: MARKET_PRICES.BTC,
      profitPct: plan.profitPct,
      outcome: isWin ? "WIN" : "LOSE",
      pnl,
      status: "Settled"
    });
    saveState(latestState);
  }, 2500);
}

setInterval(() => {
  const step = (Math.random() - 0.49) * 90;
  MARKET_PRICES.BTC = Math.max(38500, MARKET_PRICES.BTC + step);
  MARKET_PRICES.ETH = Math.max(1900, MARKET_PRICES.ETH + step * 0.05);
  MARKET_PRICES.SOL = Math.max(80, MARKET_PRICES.SOL + step * 0.004);
  if (ui.tab === "home" || ui.tab === "market" || ui.tab === "trade") {
    renderUserApp();
  }
}, 2500);

window.addEventListener("bitrueStateUpdated", renderUserApp);
window.addEventListener("storage", renderUserApp);

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchUserTab(btn.dataset.tab));
});

renderUserApp();