(function (global) {
    'use strict';

    const I18N = {
        en: {
            customer_service: "Customer Service",
            hero_title: "Next-Generation Crypto, Forex & Cloud Mining Ecosystem",
            hero_sub: "Deposit crypto assets, trade high-yield fixed-duration contracts, earn daily ASIC mining rewards, and access instant loans.",
            act_deposit: "Deposit", act_withdraw: "Withdraw", act_convert: "Convert", act_mining: "Cloud Mining", act_loan: "Instant Loan", act_kyc: "KYC Verify",
            mining_hub: "Cloud Mining Center", loan_hub: "Instant Crypto Loan", hot_markets: "Quick Market Movers",
            market_overview: "Global Live Cryptocurrency & Forex Markets", history_title: "Transaction & Trading History",
            my_assets: "My Assets (Live Market Holdings)", menu_settings: "Settings", menu_security_terms: "Security & Terms", menu_customer_service: "Customer Service",
            nav_home: "Home", nav_market: "Market", nav_trade: "Trade", nav_history: "History", nav_account: "Account"
        },
        zh: {
            customer_service: "在线客服",
            hero_title: "新一代加密货币、外汇与云端挖矿交易平台",
            hero_sub: "新用户初始余额为 $0.00，充值确认后即可开始固定时间合约交易与云挖矿。",
            act_deposit: "充值", act_withdraw: "提现", act_convert: "闪兑", act_mining: "云挖矿", act_loan: "即时借贷", act_kyc: "身份认证",
            mining_hub: "云端矿机中心", loan_hub: "即时加密借贷", hot_markets: "热门实时行情",
            market_overview: "全球实时加密货币与外汇行情", history_title: "资金与交易历史记录",
            my_assets: "我的资产 (实时行情持仓)", menu_settings: "系统设置", menu_security_terms: "安全与服务条款", menu_customer_service: "官方客服",
            nav_home: "首页", nav_market: "行情", nav_trade: "交易", nav_history: "历史", nav_account: "账户"
        },
        ja: {
            customer_service: "カスタマーサービス",
            hero_title: "次世代の暗号資産・FX・クラウドマイニング取引所",
            hero_sub: "新規アカウントの初期残高は$0.00です。入金確認後、固定時間取引やクラウドマイニングをご利用いただけます。",
            act_deposit: "入金", act_withdraw: "出金", act_convert: "コンバート", act_mining: "マイニング", act_loan: "即時ローン", act_kyc: "本人確認",
            mining_hub: "クラウドマイニング", loan_hub: "即時暗号資産ローン", hot_markets: "注目マーケット",
            market_overview: "グローバル暗号資産・FXリアルタイム市場", history_title: "取引・入出金履歴",
            my_assets: "マイ資産 (リアルタイム評価額)", menu_settings: "設定", menu_security_terms: "セキュリティと利用規約", menu_customer_service: "カスタマーサービス",
            nav_home: "ホーム", nav_market: "市場", nav_trade: "取引", nav_history: "履歴", nav_account: "アカウント"
        },
        ko: {
            customer_service: "고객센터",
            hero_title: "차세대 암호화폐, 외환 및 클라우드 마이닝 플랫폼",
            hero_sub: "신규 계정의 초기 잔액은 $0.00이며 입금 확인 후 고정 시간 계약 거래 및 마이닝을 시작할 수 있습니다.",
            act_deposit: "입금", act_withdraw: "출금", act_convert: "코인전환", act_mining: "마이닝", act_loan: "즉시대출", act_kyc: "KYC 인증",
            mining_hub: "클라우드 마이닝 센터", loan_hub: "즉시 암호화폐 대출", hot_markets: "실시간 인기 시세",
            market_overview: "글로벌 실시간 암호화폐 및 외환 시세", history_title: "입출금 및 거래 내역",
            my_assets: "내 자산 (실시간 시세 연동)", menu_settings: "설정", menu_security_terms: "보안 및 이용약관", menu_customer_service: "고객 서비스",
            nav_home: "홈", nav_market: "마켓", nav_trade: "거래", nav_history: "내역", nav_account: "계정"
        },
        es: {
            customer_service: "Servicio al Cliente",
            hero_title: "Ecosistema de Cripto, Forex y Minería en la Nube",
            hero_sub: "Las cuentas nuevas comienzan en $0.00. Deposite fondos para operar contratos de tiempo fijo y minería.",
            act_deposit: "Depositar", act_withdraw: "Retirar", act_convert: "Convertir", act_mining: "Minería", act_loan: "Préstamo", act_kyc: "Verificar KYC",
            mining_hub: "Centro de Minería", loan_hub: "Préstamo Instantáneo", hot_markets: "Mercados en Vivo",
            market_overview: "Mercados Globales de Cripto y Forex", history_title: "Historial de Transacciones",
            my_assets: "Mis Activos (En Vivo)", menu_settings: "Configuración", menu_security_terms: "Seguridad y Términos", menu_customer_service: "Servicio al Cliente",
            nav_home: "Inicio", nav_market: "Mercado", nav_trade: "Operar", nav_history: "Historial", nav_account: "Cuenta"
        },
        fr: {
            customer_service: "Service Client",
            hero_title: "Écosystème Crypto, Forex & Cloud Mining",
            hero_sub: "Les nouveaux comptes démarrent à 0,00 $. Déposez des fonds pour commencer à trader.",
            act_deposit: "Dépôt", act_withdraw: "Retrait", act_convert: "Convertir", act_mining: "Minage", act_loan: "Prêt Instantané", act_kyc: "Vérification KYC",
            mining_hub: "Centre Cloud Mining", loan_hub: "Prêt Crypto Instantané", hot_markets: "Marchés en Direct",
            market_overview: "Marchés Mondiaux Crypto & Forex", history_title: "Historique des Opérations",
            my_assets: "Mes Actifs (Temps Réel)", menu_settings: "Paramètres", menu_security_terms: "Sécurité et Conditions", menu_customer_service: "Service Client",
            nav_home: "Accueil", nav_market: "Marché", nav_trade: "Trader", nav_history: "Historique", nav_account: "Compte"
        },
        de: {
            customer_service: "Kundenservice",
            hero_title: "Krypto-, Forex- & Cloud-Mining-Plattform",
            hero_sub: "Neue Konten starten mit 0,00 $. Zahlen Sie Guthaben ein, um mit dem Handel zu beginnen.",
            act_deposit: "Einzahlen", act_withdraw: "Auszahlen", act_convert: "Tauschen", act_mining: "Mining", act_loan: "Sofortkredit", act_kyc: "KYC-Prüfung",
            mining_hub: "Cloud-Mining-Zentrum", loan_hub: "Krypto-Sofortkredit", hot_markets: "Live-Marktbewegungen",
            market_overview: "Globale Krypto- & Forex-Märkte", history_title: "Transaktionsverlauf",
            my_assets: "Meine Assets (Live-Kurse)", menu_settings: "Einstellungen", menu_security_terms: "Sicherheit & AGB", menu_customer_service: "Kundenservice",
            nav_home: "Start", nav_market: "Markt", nav_trade: "Handel", nav_history: "Verlauf", nav_account: "Konto"
        },
        vi: {
            customer_service: "Chăm sóc khách hàng",
            hero_title: "Hệ sinh thái Crypto, Forex & Cloud Mining",
            hero_sub: "Tài khoản mới bắt đầu với $0.00. Nạp tiền để bắt đầu giao dịch hợp đồng thời gian cố định và đào coin.",
            act_deposit: "Nạp tiền", act_withdraw: "Rút tiền", act_convert: "Quy đổi", act_mining: "Đào Coin", act_loan: "Vay nhanh", act_kyc: "Xác minh KYC",
            mining_hub: "Trung tâm Cloud Mining", loan_hub: "Vay Crypto Tức Thì", hot_markets: "Thị trường sôi động",
            market_overview: "Thị trường Crypto & Forex Trực tiếp", history_title: "Lịch sử Giao dịch",
            my_assets: "Tài sản của tôi (Biến động trực tiếp)", menu_settings: "Cài đặt", menu_security_terms: "Bảo mật & Điều khoản", menu_customer_service: "Chăm sóc khách hàng",
            nav_home: "Trang chủ", nav_market: "Thị trường", nav_trade: "Giao dịch", nav_history: "Lịch sử", nav_account: "Tài khoản"
        },
        ar: {
            customer_service: "خدمة العملاء",
            hero_title: "منصة تداول العملات الرقمية والفوركس والتعدين السحابي",
            hero_sub: "تبدأ الحسابات الجديدة برصيد 0.00 دولار. قم بالإيداع لبدء التداول والتعدين.",
            act_deposit: "إيداع", act_withdraw: "سحب", act_convert: "تحويل", act_mining: "تعدين", act_loan: "قرض فوري", act_kyc: "توثيق KYC",
            mining_hub: "مركز التعدين السحابي", loan_hub: "قرض رقمي فوري", hot_markets: "الأسواق المباشرة",
            market_overview: "أسواق العملات الرقمية والفوركس العالمية", history_title: "سجل المعاملات والتداول",
            my_assets: "أصولي (تحديث مباشر)", menu_settings: "الإعدادات", menu_security_terms: "الأمان والشروط", menu_customer_service: "خدمة العملاء",
            nav_home: "الرئيسية", nav_market: "الأسواق", nav_trade: "تداول", nav_history: "السجل", nav_account: "الحساب"
        }
    };

    const LANG_LABELS = {
        en: 'English', zh: '简体中文', ja: '日本語', ko: '한국어',
        es: 'Español', fr: 'Français', de: 'Deutsch', vi: 'Tiếng Việt', ar: 'العربية'
    };

    const US_WINNERS_FEED = [
        { name: "Tyler Brooks", city: "Chicago, IL", amount: "+$5,910.25", pair: "BTC/USDT" },
        { name: "Ava Johnson", city: "New York, NY", amount: "+$7,450.80", pair: "ETH/USDT" },
        { name: "Liam Carter", city: "Austin, TX", amount: "+$4,820.50", pair: "SOL/USDT" },
        { name: "Sophia Martinez", city: "Miami, FL", amount: "+$2,190.00", pair: "BTC/USDT" },
        { name: "Noah Bennett", city: "Seattle, WA", amount: "+$3,120.40", pair: "XAU/USD" },
        { name: "Olivia Davis", city: "Los Angeles, CA", amount: "+$1,840.00", pair: "XRP/USDT" }
    ];

    const TRADE_DURATION_TIERS = [
        { seconds: 60,  label: '60 seconds',  short: '60s',  minAmount: 100,    profitPct: 40 },
        { seconds: 120, label: '120 seconds', short: '120s', minAmount: 20000,  profitPct: 50 },
        { seconds: 180, label: '180 seconds', short: '180s', minAmount: 50000,  profitPct: 70 },
        { seconds: 300, label: '300 seconds', short: '300s', minAmount: 100000, profitPct: 100 }
    ];

    const DEPOSIT_CATALOG = {
        ETH: {
            networks: [
                { id: 'ERC20', name: 'Ethereum (ERC-20)', address: '0x1A956F8D95A2F1798C235c2574E15b6886Db8706' },
                { id: 'ARBITRUM', name: 'Arbitrum One (ERC-20)', address: '0x1A956F8D95A2F1798C235c2574E15b6886Db8706' }
            ]
        },
        BTC: {
            networks: [
                { id: 'SEGWIT', name: 'Bitcoin Native SegWit', address: 'bc1qm4j670y603dckzuc3za7zt5c5e6tmfafvt7rnr' },
                { id: 'BTCMAIN', name: 'Bitcoin Mainnet (BTC)', address: 'bc1qm4j670y603dckzuc3za7zt5c5e6tmfafvt7rnr' }
            ]
        },
        SOL: {
            networks: [
                { id: 'SOLANA', name: 'Solana Mainnet (SOL)', address: '2Tup4qa6VEZSECS6Wf7cNnX3MFPrwrCckdBY8CcKnWJW' },
                { id: 'SPL', name: 'Solana SPL High-Speed', address: '2Tup4qa6VEZSECS6Wf7cNnX3MFPrwrCckdBY8CcKnWJW' }
            ]
        },
        USDT: {
            networks: [
                { id: 'USDT-ERC20', name: 'USDT (Ethereum ERC-20)', address: '0x1A956F8D95A2F1798C235c2574E15b6886Db8706' },
                { id: 'USDT-TRC20', name: 'USDT (TRON TRC-20)', address: '0x1A956F8D95A2F1798C235c2574E15b6886Db8706' }
            ]
        }
    };

    const CURRENCY_RATES = {
        USD: { symbol: '$', rate: 1.00, name: 'US Dollar' },
        EUR: { symbol: '€', rate: 0.92, name: 'Euro' },
        GBP: { symbol: '£', rate: 0.79, name: 'British Pound' },
        JPY: { symbol: '¥', rate: 152.40, name: 'Japanese Yen' },
        SGD: { symbol: 'S$', rate: 1.34, name: 'Singapore Dollar' },
        THB: { symbol: '฿', rate: 34.50, name: 'Thai Baht' },
        KRW: { symbol: '₩', rate: 1385.00, name: 'South Korean Won' },
        AED: { symbol: 'AED ', rate: 3.67, name: 'UAE Dirham' }
    };

    const appState = {
        currentTab: 'home',
        marketCat: 'ALL',
        selectedPair: 'BTC/USDT',
        timeframe: '1m',
        selectedDurationIdx: 0,
        pendingOrderSide: null,
        markets: {
            'BTC/USDT':  { name: 'Bitcoin',         cat: 'CRYPTO', base: 41850.00, price: 41850.00, dec: 2, vol: 24.0,   chg: 2.64,  vol24: '$38.4B', candles: [] },
            'ETH/USDT':  { name: 'Ethereum',        cat: 'CRYPTO', base: 2485.40,  price: 2485.40,  dec: 2, vol: 2.1,    chg: 3.12,  vol24: '$19.1B', candles: [] },
            'SOL/USDT':  { name: 'Solana',          cat: 'CRYPTO', base: 148.65,   price: 148.65,   dec: 2, vol: 0.30,   chg: 4.85,  vol24: '$6.8B',  candles: [] },
            'XRP/USDT':  { name: 'Ripple',          cat: 'CRYPTO', base: 0.6240,   price: 0.6240,   dec: 4, vol: 0.0018, chg: 5.40,  vol24: '$4.2B',  candles: [] },
            'BNB/USDT':  { name: 'BNB Chain',       cat: 'CRYPTO', base: 582.30,   price: 582.30,   dec: 2, vol: 0.70,   chg: 1.88,  vol24: '$1.9B',  candles: [] },
            'ADA/USDT':  { name: 'Cardano',         cat: 'CRYPTO', base: 0.4820,   price: 0.4820,   dec: 4, vol: 0.0014, chg: 3.25,  vol24: '$1.3B',  candles: [] },
            'AVAX/USDT': { name: 'Avalanche',       cat: 'CRYPTO', base: 36.90,    price: 36.90,    dec: 2, vol: 0.09,   chg: -1.18, vol24: '$820M',  candles: [] },
            'DOGE/USDT': { name: 'Dogecoin',        cat: 'CRYPTO', base: 0.1540,   price: 0.1540,   dec: 4, vol: 0.0006, chg: 4.92,  vol24: '$2.7B',  candles: [] },
            'LINK/USDT': { name: 'Chainlink',       cat: 'CRYPTO', base: 18.45,    price: 18.45,    dec: 2, vol: 0.06,   chg: 2.18,  vol24: '$640M',  candles: [] },
            'XAU/USD':   { name: 'Gold Spot',       cat: 'FOREX',  base: 2642.50,  price: 2642.50,  dec: 2, vol: 0.85,   chg: 0.86,  vol24: '$14.1B', candles: [] },
            'EUR/USD':   { name: 'Euro / US Dollar',cat: 'FOREX',  base: 1.0845,   price: 1.0845,   dec: 5, vol: 0.0002, chg: -0.22, vol24: '$29.5B', candles: [] }
        },
        holdings: {
            USDT: { name: 'Tether USD', amount: 0.00,   avgCost: 1.00,     icon: 'fa-solid fa-dollar-sign', style: 'bg-emeraldBull/15 text-emeraldBull' },
            BTC:  { name: 'Bitcoin',    amount: 0.0000, avgCost: 41850.00, icon: 'fa-brands fa-bitcoin',    style: 'bg-gold/15 text-gold' },
            ETH:  { name: 'Ethereum',   amount: 0.0000, avgCost: 2485.40,  icon: 'fa-brands fa-ethereum',   style: 'bg-violet-500/15 text-violet-300' },
            SOL:  { name: 'Solana',     amount: 0.0000, avgCost: 148.65,   icon: 'fa-solid fa-sun',           style: 'bg-cyanPulse/15 text-cyanPulse' },
            XRP:  { name: 'Ripple',     amount: 0.0000, avgCost: 0.6240,   icon: 'fa-solid fa-bolt',          style: 'bg-blue-500/15 text-blue-400' },
            BNB:  { name: 'BNB',        amount: 0.0000, avgCost: 582.30,   icon: 'fa-solid fa-gem',           style: 'bg-amber-500/15 text-amber-400' }
        },
        positions: [],
        accruedYield: 0.0000,
        dailyYieldRate: 0.00,
        totalHashrate: 0,
        loanCollateral: 'BTC',
        loanLtv: 50,
        loanDays: 7,
        loanApr: 0.8,
        kycPhotos: { front: null, back: null, selfie: null },
        historyFilter: 'ALL',
        transactions: []
    };

    Object.keys(appState.markets).forEach(pair => {
        const m = appState.markets[pair];
        let p = m.base;
        for (let i = 0; i < 54; i++) {
            const open = p + (Math.random() - 0.5) * m.vol * 1.5;
            const close = open + (Math.random() - 0.49) * m.vol * 1.6;
            const high = Math.max(open, close) + Math.random() * m.vol * 0.8;
            const low = Math.min(open, close) - Math.random() * m.vol * 0.8;
            const volume = Math.random() * 100 + 25;
            m.candles.push({ open, high, low, close, volume });
            p = close;
        }
        m.price = m.base;
        m.candles[m.candles.length - 1].close = m.base;
    });

    const authState = {
        mode: 'login',
        method: 'email',
        user: null,
        profileName: 'Bitrue Member',
        profileAvatar: ''
    };

    try {
        authState.user = JSON.parse(localStorage.getItem('bitrue_user') || 'null');
        authState.profileName = localStorage.getItem('bitrue_profile_name') || 'Bitrue Member';
        authState.profileAvatar = localStorage.getItem('bitrue_profile_avatar') || '';
    } catch (err) {}

    const settingsState = {
        activeDetail: null,
        notifications: { tradeExec: true, priceAlerts: true, depositWithdraw: true, miningPayouts: true, securityAlerts: true },
        currency: 'USD',
        payCurrency: 'USD',
        aiMode: 'Balanced',
        aiFeatures: { smartSignals: true, autoRiskGuard: true },
        shortcuts: { deposit: true, withdraw: true, convert: true, mining: true, loan: true, kyc: true },
        homepageDisplay: { winnersTicker: true, orbitingCoins: true, hotMovers: true },
        theme: 'Dark Vivid Classic',
        colorStandard: 'global',
        chartTimezone: 'Last 24 hours',
        p2pAutoAccept: true,
        p2pTimer: '15m',
        p2pOrderAlert: true,
        payDailyLimit: 10000,
        payBiometric: true,
        btrDiscount: true,
        cacheSizeMb: 386.47,
        antiPhishingCode: 'BITRUE-SAFE-88',
        savedAddresses: [
            { id: 1, coin: 'ETH', label: 'Primary Ethereum Vault', address: '0x1A956F8D95A2F1798C235c2574E15b6886Db8706' },
            { id: 2, coin: 'BTC', label: 'Bitcoin Cold SegWit', address: 'bc1qm4j670y603dckzuc3za7zt5c5e6tmfafvt7rnr' },
            { id: 3, coin: 'SOL', label: 'Solana Mainnet Treasury', address: '2Tup4qa6VEZSECS6Wf7cNnX3MFPrwrCckdBY8CcKnWJW' }
        ]
    };

    global.BitrueState = {
        I18N,
        LANG_LABELS,
        US_WINNERS_FEED,
        TRADE_DURATION_TIERS,
        DEPOSIT_CATALOG,
        CURRENCY_RATES,
        appState,
        authState,
        settingsState
    };
})(window);