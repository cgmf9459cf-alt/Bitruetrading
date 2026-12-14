const STORAGE_KEY = "bitrue_full_platform_state_v2";

const DEFAULT_PLATFORM_STATE = {
  broadcastNotice: "Welcome to Bitrue Global Trading & DeFi Platform — Zero initial balance for new accounts.",
  depositAddresses: {
    ETH: { name: "Ethereum", network: "ERC-20", address: "0x1A956F8D95A2F1798C235c2574E15b6886Db8706" },
    BTC: { name: "Bitcoin", network: "Bitcoin Mainnet", address: "bc1qm4j670y603dckzuc3za7zt5c5e6tmfafvt7rnr" },
    SOL: { name: "Solana", network: "Solana Mainnet", address: "2Tup4qa6VEZSECS6Wf7cNnX3MFPrwrCckdBY8CcKnWJW" }
  },
  tradeConfig: {
    cryptoPlans: [
      { seconds: 60, minAmount: 100, profitPct: 40 },
      { seconds: 120, minAmount: 20000, profitPct: 50 },
      { seconds: 180, minAmount: 50000, profitPct: 70 },
      { seconds: 300, minAmount: 100000, profitPct: 100 }
    ],
    stockForexProfitPct: 65
  },
  activeUserId: "USR-001",
  users: [
    {
      id: "USR-001",
      name: "New Trader",
      email: "trader01@bitrue-demo.local",
      vipLevel: "VIP 0",
      status: "Active",
      kycStatus: "Unverified",
      kycDocs: { front: "", back: "", selfie: "" },
      winLoseControl: "AUTO",
      balanceUsdt: 0.0,
      holdings: { BTC: 0, ETH: 0, SOL: 0 },
      miningPlans: ["Free Trial Node (0.00 USDT/d)"],
      avatar: ""
    },
    {
      id: "USR-002",
      name: "Olivia Brooks",
      email: "olivia.b@bitrue-demo.local",
      vipLevel: "VIP 2",
      status: "Active",
      kycStatus: "Pending",
      kycDocs: { front: "ID_Front_Uploaded.jpg", back: "ID_Back_Uploaded.jpg", selfie: "Selfie_Uploaded.jpg" },
      winLoseControl: "AUTO",
      balanceUsdt: 1200.0,
      holdings: { BTC: 0.02, ETH: 0.25, SOL: 3.0 },
      miningPlans: ["Cloud ASIC Miner (14 Days)"],
      avatar: ""
    }
  ],
  requests: [],
  trades: [],
  supportChats: [
    { id: "CHAT-1", userId: "USR-001", sender: "System", text: "Official Support (@Bitrueofficial01) ready to assist." }
  ]
};

function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = cloneData(DEFAULT_PLATFORM_STATE);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw);
    return {
      ...cloneData(DEFAULT_PLATFORM_STATE),
      ...parsed,
      depositAddresses: {
        ...cloneData(DEFAULT_PLATFORM_STATE.depositAddresses),
        ...(parsed.depositAddresses || {})
      },
      tradeConfig: {
        ...cloneData(DEFAULT_PLATFORM_STATE.tradeConfig),
        ...(parsed.tradeConfig || {})
      }
    };
  } catch {
    return cloneData(DEFAULT_PLATFORM_STATE);
  }
}

function saveState(nextState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  window.dispatchEvent(new Event("bitrueStateUpdated"));
}

function resetPlatformDemoState() {
  const fresh = cloneData(DEFAULT_PLATFORM_STATE);
  saveState(fresh);
  return fresh;
}