const sampleFunds = [
  {
    name: "台灣核心成長示範基金",
    company: "範例投信",
    type: "台股",
    region: "台灣",
    risk: 4,
    return3y: 10.8,
    fee: 1.28,
    volatility: 18.6,
    sharpe: 0.66,
    aum: 428,
    dividend: "累積型",
    minRsp: 3000,
    tags: ["大型股", "電子", "成長"]
  },
  {
    name: "台灣高股息收益示範基金",
    company: "範例資產管理",
    type: "台股",
    region: "台灣",
    risk: 4,
    return3y: 7.4,
    fee: 1.05,
    volatility: 14.2,
    sharpe: 0.58,
    aum: 980,
    dividend: "月配",
    minRsp: 1000,
    tags: ["高股息", "價值", "收益"]
  },
  {
    name: "台灣中小精選示範基金",
    company: "示範投信",
    type: "台股",
    region: "台灣",
    risk: 5,
    return3y: 13.2,
    fee: 1.62,
    volatility: 24.5,
    sharpe: 0.54,
    aum: 156,
    dividend: "累積型",
    minRsp: 3000,
    tags: ["中小型", "主動", "高波動"]
  },
  {
    name: "台灣平衡配置示範基金",
    company: "範例投信",
    type: "平衡",
    region: "台灣",
    risk: 3,
    return3y: 5.6,
    fee: 0.92,
    volatility: 8.1,
    sharpe: 0.61,
    aum: 342,
    dividend: "季配",
    minRsp: 1000,
    tags: ["股債平衡", "穩健", "配置"]
  },
  {
    name: "投資級債券示範基金",
    company: "示範投信",
    type: "債券",
    region: "全球",
    risk: 2,
    return3y: 3.1,
    fee: 0.68,
    volatility: 5.2,
    sharpe: 0.42,
    aum: 760,
    dividend: "月配",
    minRsp: 1000,
    tags: ["投資級", "低波動", "收益"]
  },
  {
    name: "美國科技連結示範基金",
    company: "範例資產管理",
    type: "ETF連結",
    region: "美國",
    risk: 5,
    return3y: 15.4,
    fee: 0.78,
    volatility: 22.4,
    sharpe: 0.71,
    aum: 512,
    dividend: "累積型",
    minRsp: 3000,
    tags: ["科技", "ETF", "成長"]
  },
  {
    name: "全球永續股票示範基金",
    company: "示範投信",
    type: "全球股票",
    region: "全球",
    risk: 4,
    return3y: 8.9,
    fee: 1.16,
    volatility: 16.3,
    sharpe: 0.63,
    aum: 298,
    dividend: "累積型",
    minRsp: 3000,
    tags: ["ESG", "全球", "成長"]
  },
  {
    name: "亞洲收益平衡示範基金",
    company: "範例投信",
    type: "平衡",
    region: "亞洲",
    risk: 3,
    return3y: 4.8,
    fee: 1.08,
    volatility: 9.5,
    sharpe: 0.49,
    aum: 226,
    dividend: "季配",
    minRsp: 1000,
    tags: ["亞洲", "收益", "配置"]
  }
];

let funds = [...sampleFunds];
let sourceMeta = {
  source: "示範資料",
  updatedAt: null
};
let fundDataLoaded = false;
let marketMeta = {
  source: "市場資料未載入",
  updatedAt: null,
  markets: [],
  benchmarks: {}
};
let marginMeta = {
  source: "籌碼資料未載入",
  updatedAt: null,
  items: [],
  activeWindow: 66
};
const TWII_TREND_MONTHS = [2, 6, 12];
const TWII_CRISIS_EVENTS = [
  { date: "1990-02-12", name: "台股泡沫", milestone: "台股當時高點" },
  { date: "1997-07-02", name: "亞洲金融風暴", milestone: "泰銖改採浮動匯率" },
  { date: "2000-03-10", name: "網路泡沫", milestone: "Nasdaq 泡沫高點" },
  { date: "2008-09-15", name: "金融海嘯", milestone: "雷曼破產" },
  { date: "2020-03-11", name: "疫情股災", milestone: "WHO 宣布全球大流行" }
];
let twiiTrendMeta = {
  source: "台股均線資料未載入",
  updatedAt: null,
  items: [],
  activeMonths: 2,
  endIndex: null,
  visibleCount: 44
};
let twiiTrendDrag = null;
const twiiScaleState = { span: readTwiiScalePercent(), minimum: null, base: null };
let showTwiiCapital = true;
let twiiCompareFundId = localStorage.getItem("twiiCompareFundId") || "";
let twiiCompareFund = null;
let twiiCompareLoadToken = 0;
let twiiCompareBaselineRows = null;
let twiiCompareInitialWindow = null;
let twiiPortfolioBaselineRow = null;
let twiiPortfolioInitialWindow = null;
const twiiCompareHistoryCache = new Map();
let twiiCompareCacheUserId = null;
let monthlyNavMeta = {
  source: "月底淨值未載入",
  updatedAt: null,
  items: {}
};
let monthlyNavIndex = null;
let monthlyNavIndexPromise = null;
let monthlyNavLoadPromise = null;
let monthlyNavLoadedIds = new Set();
let monthlyNavLoadFailed = false;

const DISPLAY_LIMIT = 50;
const PERIOD_DISPLAY_LIMIT = 6;
const ANNUAL_PERIOD_DISPLAY_LIMIT = 3;
const DAILY_PERIOD_DISPLAY_LIMIT = 6;
const MAX_FUND_NAV_AGE_DAYS = 14;
const MARKET_DISPLAY_IDS = ["twii", "txf", "sp500", "sox", "nasdaq", "nasdaqFuture", "nikkei", "kospi"];
const MARKET_DISPLAY_LABELS = {
  twii: "台股",
  txf: "台指期",
  sp500: "S&P 500",
  sox: "費半",
  nasdaq: "Nasdaq",
  nasdaqFuture: "Nasdaq 期貨",
  nikkei: "日股",
  kospi: "韓股"
};
const SUPABASE_URL = "https://yobdglsovihychcfszbi.supabase.co";
const SUPABASE_KEY = "sb_publishable_EeqYDx4CWa5l-DyPbz3I5g_PlSVCukK";
const NAV_REFRESH_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/refresh-nav`;
const MARKET_QUOTES_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/market-quotes`;
const SITE_URL = "https://mengtahsu.github.io/taiwan-fund-radar/";
const LOCAL_NAV_OVERRIDES_KEY = "taiwanFundRadar.latestNavOverrides.v1";
const LOCAL_NAV_OVERRIDE_MAX_AGE_DAYS = 7;
const db = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const isPortfolioView = new URLSearchParams(window.location.search).get("view") === "portfolio";

if (isPortfolioView) {
  document.body.classList.add("portfolio-view");
}

let currentUser = null;
let purchases = [];
let recurringPlans = [];
let recurringEvents = [];
let cashAdjustments = [];
let recurringPlansSupported = true;
let recurringAutoSupported = true;
let recurringSyncPromise = null;
let recordChoiceFund = null;
let pendingRecurringFund = null;
let selectedRecurringFund = null;
let purchaseSortMode = "profit";
let purchaseDetailGroupKey = null;
let purchaseDetailOpener = null;
let purchaseDetailUserId = null;
let portfolioPeriodSnapshots = {
  loaded: false,
  supported: true,
  sourceUpdatedAt: null,
  years: new Map(),
  months: new Map(),
  weeks: new Map(),
  days: new Map()
};
let portfolioSnapshotsDirty = false;
let portfolioSnapshotsSaving = false;
let portfolioSnapshotsSaveQueued = false;
let periodDetailStore = new Map();
let periodHistoryStore = new Map();
let fundBoxStore = new Map();
let fundTrailingBoxes = new Map();
let fundTrailingBoxesSupported = true;
let fundDisplayLimit = DISPLAY_LIMIT;
let portfolioPeriodsLoading = false;

const SNAPSHOT_SELECT =
  "period_type,period_key,period_date,invested,value,profit,valued,missing,details,source_updated_at";
const DAILY_CAPITAL_SELECT = "period_key,period_date,invested,value,missing,source_updated_at";
const DAILY_CAPITAL_CHART_LIMIT = 370;

let portfolioDailyCapital = {
  loaded: false,
  sourceUpdatedAt: null,
  rows: []
};

const els = {
  query: document.querySelector("#queryInput"),
  type: document.querySelector("#typeSelect"),
  region: document.querySelector("#regionSelect"),
  risk: document.querySelector("#riskInput"),
  return: document.querySelector("#returnInput"),
  beatBenchmark: document.querySelector("#beatBenchmarkInput"),
  riskValue: document.querySelector("#riskValue"),
  returnValue: document.querySelector("#returnValue"),
  sort: document.querySelector("#sortSelect"),
  scoreExplain: document.querySelector("#scoreExplain"),
  grid: document.querySelector("#fundGrid"),
  count: document.querySelector("#resultCount"),
  metricTotal: document.querySelector("#metricTotal"),
  metricReturn: document.querySelector("#metricReturn"),
  dataStatus: document.querySelector("#dataStatus"),
  marketList: document.querySelector("#marketList"),
  marginChart: document.querySelector("#marginChart"),
  marginStatus: document.querySelector("#marginStatus"),
  twiiTrendChart: document.querySelector("#twiiTrendChart"),
  twiiTrendStatus: document.querySelector("#twiiTrendStatus"),
  twiiCapitalToggle: document.querySelector("#twiiCapitalToggle"),
  twiiCompareFund: document.querySelector("#twiiCompareFund"),
  twiiRebase: document.querySelector("#twiiRebase"),
  twiiScale: document.querySelector("#twiiScale"),
  twiiScaleValue: document.querySelector("#twiiScaleValue"),
  reset: document.querySelector("#resetBtn"),
  authStatus: document.querySelector("#authStatus"),
  authForm: document.querySelector("#authForm"),
  accountPanel: document.querySelector("#accountPanel"),
  accountEmail: document.querySelector("#accountEmail"),
  authEmail: document.querySelector("#authEmail"),
  authPassword: document.querySelector("#authPassword"),
  signIn: document.querySelector("#signInBtn"),
  signUp: document.querySelector("#signUpBtn"),
  signOut: document.querySelector("#signOutBtn"),
  authMessage: document.querySelector("#authMessage"),
  purchaseForm: document.querySelector("#purchaseForm"),
  purchaseFundId: document.querySelector("#purchaseFundId"),
  purchaseRecurringPlanId: document.querySelector("#purchaseRecurringPlanId"),
  purchaseRecurringContext: document.querySelector("#purchaseRecurringContext"),
  purchaseFundName: document.querySelector("#purchaseFundName"),
  purchaseDate: document.querySelector("#purchaseDate"),
  purchaseAmount: document.querySelector("#purchaseAmount"),
  purchaseNav: document.querySelector("#purchaseNav"),
  purchaseNote: document.querySelector("#purchaseNote"),
  purchaseMessage: document.querySelector("#purchaseMessage"),
  recurringPlanForm: document.querySelector("#recurringPlanForm"),
  recurringPlanId: document.querySelector("#recurringPlanId"),
  recurringFundName: document.querySelector("#recurringFundName"),
  recurringFundOptions: document.querySelector("#recurringFundOptions"),
  recurringCashSource: document.querySelector("#recurringCashSource"),
  recurringSourceHint: document.querySelector("#recurringSourceHint"),
  recurringAmount: document.querySelector("#recurringAmount"),
  recurringDay: document.querySelector("#recurringDay"),
  recurringStartDate: document.querySelector("#recurringStartDate"),
  recurringMessage: document.querySelector("#recurringMessage"),
  recurringPlanList: document.querySelector("#recurringPlanList"),
  addRecurringPlan: document.querySelector("#addRecurringPlanBtn"),
  cancelRecurringPlan: document.querySelector("#cancelRecurringPlanBtn"),
  portfolioStats: document.querySelector("#portfolioStats"),
  purchaseSort: document.querySelector("#purchaseSort"),
  purchaseList: document.querySelector("#purchaseList"),
  purchaseRefreshStatus: document.querySelector("#purchaseRefreshStatus"),
  refreshPurchases: document.querySelector("#refreshPurchasesBtn")
};

function goal() {
  return document.querySelector("input[name='goal']:checked").value;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function benchmarkForFund(fund) {
  return marketMeta.benchmarks.twii || null;
}

function excessReturn(fund, returnKey) {
  if (typeof fund[returnKey] !== "number") {
    return null;
  }
  const benchmark = benchmarkForFund(fund);
  if (!benchmark || typeof benchmark[returnKey] !== "number") {
    return null;
  }
  return fund[returnKey] - benchmark[returnKey];
}

function excessReturn2w(fund) {
  return excessReturn(fund, "return2w");
}

function excessReturn1m(fund) {
  return excessReturn(fund, "return1m");
}

function sourceDateForNavAge() {
  const date = new Date(sourceMeta.updatedAt || Date.now());
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function parseShortNavDate(value) {
  const match = String(value || "").match(/^(\d{1,2})\/(\d{1,2})$/);
  if (!match) {
    return null;
  }
  const sourceDate = sourceDateForNavAge();
  const year = sourceDate.getFullYear();
  const date = new Date(year, Number(match[1]) - 1, Number(match[2]));
  if (date.getTime() - sourceDate.getTime() > 31 * 86400000) {
    date.setFullYear(year - 1);
  }
  return Number.isNaN(date.getTime()) ? null : date;
}

function navDateComparableValue(value) {
  const fullDate = String(value || "");
  if (/^\d{4}-\d{2}-\d{2}$/.test(fullDate)) {
    return new Date(`${fullDate}T00:00:00`).getTime();
  }
  const shortDate = parseShortNavDate(fullDate);
  return shortDate ? shortDate.getTime() : null;
}

function isOverrideFresh(record) {
  const fetchedAt = new Date(record?.fetchedAt || 0);
  if (Number.isNaN(fetchedAt.getTime())) {
    return false;
  }
  return Date.now() - fetchedAt.getTime() <= LOCAL_NAV_OVERRIDE_MAX_AGE_DAYS * 86400000;
}

function loadLocalNavOverrides() {
  try {
    const payload = JSON.parse(window.localStorage.getItem(LOCAL_NAV_OVERRIDES_KEY) || "{}");
    return payload && typeof payload === "object" ? payload : {};
  } catch (_error) {
    return {};
  }
}

function saveLocalNavOverrides(records) {
  try {
    const freshRecords = Object.fromEntries(
      Object.entries(records || {}).filter(([, record]) => isOverrideFresh(record))
    );
    window.localStorage.setItem(LOCAL_NAV_OVERRIDES_KEY, JSON.stringify(freshRecords));
  } catch (_error) {
    // Local persistence is an optimization; the page should keep working without it.
  }
}

function persistLatestNavItems(items) {
  if (!Array.isArray(items) || !items.length) {
    return;
  }
  const records = loadLocalNavOverrides();
  items.forEach((item) => {
    const fundId = String(item?.fundId || "");
    const nav = Number(item?.nav);
    const navDate = String(item?.navDate || "");
    if (!fundId || !Number.isFinite(nav) || nav <= 0 || !navDate) {
      return;
    }
    const previous = records[fundId];
    const incoming = {
      fundId,
      nav,
      navDate,
      navFullDate: item.navFullDate || "",
      navSource: item.navSource || "MoneyDJ mobile",
      fetchedAt: new Date().toISOString()
    };
    const latest = String(previous?.navFullDate || "") > incoming.navFullDate ? previous : incoming;
    records[fundId] = {
      ...latest,
      fetchedAt: incoming.fetchedAt,
      history: navHistoryRows({
        ...incoming,
        history: [...navHistoryRows(previous), ...navHistoryRows(item)]
      }).slice(-190)
    };
  });
  saveLocalNavOverrides(records);
}

function navAgeDays(fund) {
  const date = parseShortNavDate(fund.navDate);
  if (!date) {
    return Infinity;
  }
  return Math.floor((sourceDateForNavAge() - date) / 86400000);
}

function hasFreshNav(fund) {
  return navAgeDays(fund) <= MAX_FUND_NAV_AGE_DAYS;
}

function shouldApplyNavOverride(fund, record) {
  if (!isOverrideFresh(record)) {
    return false;
  }
  const recordDate = navDateComparableValue(record.navFullDate || record.navDate);
  const fundDate = navDateComparableValue(fund.navDate);
  if (recordDate === null) {
    return false;
  }
  return fundDate === null || recordDate >= fundDate;
}

function applyLocalNavOverridesToFunds() {
  const records = loadLocalNavOverrides();
  const fundById = new Map(funds.map((fund) => [String(fund.fundId || ""), fund]));
  let applied = 0;
  let periodUpdated = false;
  Object.entries(records).forEach(([fundId, record]) => {
    const fund = fundById.get(fundId);
    const nav = Number(record?.nav);
    if (!fund || !isOverrideFresh(record)) {
      return;
    }
    periodUpdated = applyLatestNavToPeriodData(record, fund) || periodUpdated;
    if (Number.isFinite(nav) && nav > 0 && record.navDate && shouldApplyNavOverride(fund, record)) {
      fund.nav = nav;
      fund.navDate = String(record.navDate);
      fund.navSource = record.navSource || "MoneyDJ mobile";
      applied += 1;
    }
  });
  saveLocalNavOverrides(records);
  if (periodUpdated) {
    markPortfolioSnapshotsDirty();
  }
  return applied;
}

function normalCdfForScore(value) {
  const sign = value < 0 ? -1 : 1;
  const absolute = Math.abs(value) / Math.sqrt(2);
  const t = 1 / (1 + 0.3275911 * absolute);
  const polynomial = 1 - (
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t
  ) * Math.exp(-absolute * absolute);
  return 0.5 * (1 + sign * polynomial);
}

function oneMonthForecastScore(fund) {
  const nav = Number(fund.nav);
  const volatility = Number(fund.volatility);
  const periods = [
    { key: "return1m", months: 1, weight: 0.4 },
    { key: "return3m", months: 3, weight: 0.3 },
    { key: "return6m", months: 6, weight: 0.2 },
    { key: "return1y", months: 12, weight: 0.1 }
  ].filter((period) => {
    const value = Number(fund[period.key]);
    return Number.isFinite(value) && value > -100;
  });

  if (!Number.isFinite(nav) || nav <= 0 || !Number.isFinite(volatility) || volatility < 0 || periods.length < 2) {
    return null;
  }

  const weightTotal = periods.reduce((sum, period) => sum + period.weight, 0);
  const monthlyLogReturn = periods.reduce((sum, period) => {
    const returnRate = Number(fund[period.key]) / 100;
    return sum + (Math.log1p(returnRate) / period.months) * period.weight;
  }, 0) / weightTotal;
  const monthlyVolatility = (volatility / 100) / Math.sqrt(12);
  return {
    expectedReturn: (Math.exp(monthlyLogReturn) - 1) * 100,
    downProbability: monthlyVolatility > 0
      ? normalCdfForScore(-monthlyLogReturn / monthlyVolatility) * 100
      : (monthlyLogReturn < 0 ? 100 : 0)
  };
}

function performanceScoreParts(fund) {
  const forecast = oneMonthForecastScore(fund);
  const forecastReturn = forecast?.expectedReturn ?? null;
  const downProbability = forecast?.downProbability ?? null;
  return [
    { label: "近 1 月績效", detail: scorePercentValue(fund.return1m), score: Number(fund.return1m) || 0, factor: 2, factorLabel: "2" },
    { label: "估算 1 個月後漲跌幅", detail: scorePercentValue(forecastReturn), score: forecastReturn || 0, factor: 2, factorLabel: "2" },
    { label: "跌低於目前機率", detail: scorePercentValue(downProbability), score: downProbability || 0, factor: -1, factorLabel: "-1" },
    { label: "近 3 月績效", detail: scorePercentValue(fund.return3m), score: Number(fund.return3m) || 0, factor: 2, factorLabel: "2" },
    { label: "近 6 月績效", detail: scorePercentValue(fund.return6m), score: Number(fund.return6m) || 0, factor: 0.4, factorLabel: "0.4" },
    { label: "近 1 年績效", detail: scorePercentValue(fund.return1y), score: Number(fund.return1y) || 0, factor: 0.1, factorLabel: "0.1" }
  ];
}

function scoreBreakdown(fund) {
  const currentGoal = goal();
  const riskFit = (1 - Math.max(0, fund.risk - Number(els.risk.value)) / 4) * 100;
  const stabilityScore = (1 - clamp(fund.volatility / 28, 0, 1)) * 100;
  const incomeScore = fund.dividend.includes("配") ? 100 : 35;
  const sharpeScore = clamp(fund.sharpe / 2, 0, 1) * 100;
  const performanceParts = performanceScoreParts(fund);

  const scoreParts = {
    growth: [
      ...performanceParts,
      { label: "Sharpe", detail: Number(fund.sharpe).toFixed(2), score: sharpeScore, factor: 0.2, factorLabel: "20%" },
      { label: "風險符合度", detail: `RR ${fund.risk} / 上限 RR ${els.risk.value}`, score: riskFit, factor: 0.1, factorLabel: "10%" }
    ],
    income: [
      ...performanceParts,
      { label: "配息型態", detail: fund.dividend, score: incomeScore, factor: 0.35, factorLabel: "35%" },
      { label: "低波動", detail: `波動度 ${fund.volatility.toFixed(1)}%`, score: stabilityScore, factor: 0.3, factorLabel: "30%" },
      { label: "風險符合度", detail: `RR ${fund.risk} / 上限 RR ${els.risk.value}`, score: riskFit, factor: 0.2, factorLabel: "20%" }
    ],
    stability: [
      ...performanceParts,
      { label: "低波動", detail: `波動度 ${fund.volatility.toFixed(1)}%`, score: stabilityScore, factor: 0.35, factorLabel: "35%" },
      { label: "風險符合度", detail: `RR ${fund.risk} / 上限 RR ${els.risk.value}`, score: riskFit, factor: 0.3, factorLabel: "30%" },
      { label: "Sharpe", detail: Number(fund.sharpe).toFixed(2), score: sharpeScore, factor: 0.2, factorLabel: "20%" }
    ]
  }[currentGoal];

  const total = scoreParts.reduce((sum, part) => sum + part.score * part.factor, 0);
  return {
    goal: currentGoal,
    goalLabel: { growth: "成長目標", income: "配息目標", stability: "穩健目標" }[currentGoal],
    parts: scoreParts,
    total,
    score: Math.round(total)
  };
}

function scoreFund(fund) {
  return scoreBreakdown(fund).score;
}

function scoreTitle() {
  return {
    growth: "自訂綜合分數：近 1 月績效 × 2、估算一個月後漲跌幅 × 2、跌低於目前機率 × -1、近 3 月績效 × 2、近 6 月績效 × 0.4、近 1 年績效 × 0.1，再加 Sharpe 20% 與風險符合度 10%。各期績效直接作為分數，沒有上限，缺資料為 0 分",
    income: "自訂綜合分數：近 1 月績效 × 2、估算一個月後漲跌幅 × 2、跌低於目前機率 × -1、近 3 月績效 × 2、近 6 月績效 × 0.4、近 1 年績效 × 0.1，再加配息型態 35%、低波動 30% 與風險符合度 20%。各期績效直接作為分數，沒有上限，缺資料為 0 分",
    stability: "自訂綜合分數：近 1 月績效 × 2、估算一個月後漲跌幅 × 2、跌低於目前機率 × -1、近 3 月績效 × 2、近 6 月績效 × 0.4、近 1 年績效 × 0.1，再加低波動 35%、風險符合度 30% 與 Sharpe 20%。各期績效直接作為分數，沒有上限，缺資料為 0 分"
  }[goal()];
}

function renderScoreExplain() {
  if (!els.scoreExplain) {
    return;
  }
  const label = {
    growth: "成長目標",
    income: "配息目標",
    stability: "穩健目標"
  }[goal()];
  els.scoreExplain.textContent = `${label}的綜合分數算法：${scoreTitle().replace("自訂綜合分數：", "")}。Sharpe = 報酬 / 波動。分數只用來排序，不代表買賣建議。`;
}

function scorePercentValue(value) {
  return value !== null && value !== undefined && Number.isFinite(Number(value)) ? `${Number(value).toFixed(1)}%` : "無資料";
}

function renderScoreDetail(fund) {
  const breakdown = scoreBreakdown(fund);
  const detailUrl = fundDetailUrl(fund);
  const partRows = breakdown.parts
    .map((part) => {
      const points = part.score * part.factor;
      const displayPoints = points === 0 ? 0 : points;
      return `
        <div class="score-detail-row">
          <div><strong>${escapeHtml(part.label)}</strong><small>${escapeHtml(part.detail)}</small></div>
          <span>${part.score.toFixed(1)} × ${part.factorLabel}</span>
          <strong>${displayPoints.toFixed(1)}</strong>
        </div>
      `;
    })
    .join("");
  const sumText = breakdown.parts.map((part) => {
    const points = part.score * part.factor;
    return (points === 0 ? 0 : points).toFixed(1);
  }).join(" + ");
  return `
    <div class="score-modal-summary">
      <div><span>綜合分數</span><strong>${breakdown.score}</strong></div>
      <small>${breakdown.goalLabel}</small>
    </div>
    <div class="score-detail-head"><span>項目</span><span>分數 × 倍率</span><span>得分</span></div>
    <div class="score-detail-list">${partRows}</div>
    <p class="score-total">${sumText} = ${breakdown.total.toFixed(1)} → ${breakdown.score}</p>
    <p class="score-modal-note">近 1 月績效、估算一個月後漲跌幅與近 3 月績效各乘 2；跌低於目前機率乘 -1，也就是機率 20% 扣 20 分；近 6 月乘 0.4；近 1 年乘 0.1。估算沿用詳情頁模型，漲幾 % 就是幾分，跌幾 % 就是負幾分，缺資料為 0 分，不另作換算或限制。Sharpe = 報酬 / 波動。分數只用來排序，不代表買賣建議。</p>
    ${detailUrl ? `<a class="score-detail-link" href="${detailUrl}">查看基金詳情與一個月後估算</a>` : ""}
  `;
}

function ensureScoreModal() {
  let modal = document.querySelector("#scoreDetailModal");
  if (modal) {
    return modal;
  }
  modal = document.createElement("div");
  modal.id = "scoreDetailModal";
  modal.className = "period-modal score-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="period-modal-panel score-modal-panel" role="dialog" aria-modal="true" aria-labelledby="scoreDetailTitle">
      <button class="period-modal-close" type="button" aria-label="關閉">×</button>
      <h3 id="scoreDetailTitle"></h3>
      <div class="period-modal-body score-modal-body"></div>
    </div>
  `;
  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.closest(".period-modal-close")) {
      modal.hidden = true;
    }
  });
  document.body.appendChild(modal);
  return modal;
}

function showScoreModal(fundKey) {
  const fund = funds.find((item) => fundLookupKey(item) === fundKey);
  if (!fund) {
    return;
  }
  const modal = ensureScoreModal();
  modal.querySelector("#scoreDetailTitle").textContent = displayFundName(fund.name);
  modal.querySelector(".score-modal-body").innerHTML = renderScoreDetail(fund);
  modal.hidden = false;
  modal.querySelector(".period-modal-close").focus();
}

function hideScoreModal() {
  const modal = document.querySelector("#scoreDetailModal");
  if (modal) {
    modal.hidden = true;
  }
}

function filteredFunds() {
  const q = els.query.value.trim().toLowerCase();
  const maxRisk = Number(els.risk.value);
  const minReturn = Number(els.return.value);
  const beatOnly = els.beatBenchmark.checked;
  const typeValue = els.type.value;

  return funds
    .filter((fund) => {
      const haystack = [fund.name, fund.company, fund.ticker || "", fund.fundId || "", fund.type, fund.region, ...fund.tags].join(" ").toLowerCase();
      const excess2w = excessReturn2w(fund);
      const typeMatched =
        typeValue === "all" ||
        (typeValue === "non-etf" ? fund.type !== "ETF" : typeValue === "fubon-buyable" ? Boolean(fund.fubonBuyUrl) : fund.type === typeValue);
      return (
        (!q || haystack.includes(q)) &&
        hasFreshNav(fund) &&
        typeMatched &&
        (els.region.value === "all" || fund.region === els.region.value) &&
        fund.risk <= maxRisk &&
        fund.return3y >= minReturn &&
        (!beatOnly || (excess2w !== null && excess2w > 0))
      );
    })
    .map((fund) => ({ ...fund, score: scoreFund(fund), excess2w: excessReturn2w(fund) ?? -999 }))
    .sort((a, b) => {
      if (els.sort.value === "volatility") {
        return a[els.sort.value] - b[els.sort.value];
      }
      return b[els.sort.value] - a[els.sort.value];
    });
}

function formatMoney(value) {
  return `${value.toLocaleString("zh-TW")} 億`;
}

function formatPercent(value) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

function formatCompactPercent(value) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toLocaleString("zh-TW", { maximumFractionDigits: 1 })}%`;
}

function formatMarketPrice(value) {
  return Number(value).toLocaleString("zh-TW", { maximumFractionDigits: 2 });
}

function formatTaiwanDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value || "");
  }
  return date
    .toLocaleString("zh-TW", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    })
    .replace(/\//g, "/");
}

function formatShortDate(value) {
  if (!value) {
    return "";
  }
  const parts = String(value).split("-");
  if (parts.length !== 3) {
    return String(value);
  }
  const [, month, day] = parts;
  return `${month}/${day}`;
}

function fundReturnDate(fund, period) {
  return formatShortDate(fund[`return${period}EndDate`]);
}

function formatPrice(fund) {
  if (typeof fund.nav === "number" && fund.nav > 0) {
    return `${fund.nav.toLocaleString("zh-TW", { maximumFractionDigits: 4 })}`;
  }
  if (typeof fund.price === "number" && fund.price > 0) {
    return `NT$ ${fund.price.toLocaleString("zh-TW", { maximumFractionDigits: 2 })}`;
  }
  return formatMoney(fund.aum);
}

function liquidityLabel(fund) {
  if (fund.navDate) {
    return fund.navDate;
  }
  if (typeof fund.averageVolume === "number" && fund.averageVolume > 0) {
    return `${fund.averageVolume.toLocaleString("zh-TW")} 股`;
  }
  return formatMoney(fund.aum);
}

function riskClass(risk) {
  return risk >= 4 ? "risk-high" : "risk-low";
}

function fundDetailUrl(fund) {
  const detailId = String(fund?.fundId || fund?.name || "").trim();
  return detailId ? `detail.html?id=${encodeURIComponent(detailId)}` : "";
}

function renderFundName(fund) {
  const name = escapeHtml(displayFundName(fund.name));
  const url = moneyDjFundUrl(fund.fundId);
  if (!url) {
    return name;
  }
  return `<a class="fund-name-link" href="${url}">${name}</a>`;
}

function moneyDjFundUrl(fundId) {
  const moneyDjId = String(fundId || "").split("-", 1)[0].trim();
  if (!moneyDjId) {
    return "";
  }
  return `https://m.moneydj.com/a1.aspx?a=${encodeURIComponent(moneyDjId)}`;
}

function displayFundName(name) {
  return String(name || "")
    .replace(/[\(（][^()（）]*[\)）]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function renderPurchaseFundName(item, matchedFund) {
  const name = escapeHtml(item.fund_name || "");
  const url = isCashSource(item) ? "" : moneyDjFundUrl(matchedFund?.fundId || item.fund_id);
  if (!url) {
    return name;
  }
  return `<a class="fund-name-link" href="${url}">${name}</a>`;
}

function renderPurchaseScore(matchedFund) {
  if (!matchedFund) {
    return "";
  }
  return `<span class="purchase-score" role="button" tabindex="0" data-score-fund="${escapeHtml(fundLookupKey(matchedFund))}" title="查看綜合分數算法">${scoreFund(matchedFund)}</span>`;
}

function renderBuyLink(fund) {
  if (fund.fubonBuyUrl) {
    const navHint = typeof fund.nav === "number" && Number.isFinite(fund.nav) ? `，先核對淨值 ${moneyNumber(fund.nav)}${fund.navDate ? ` / ${fund.navDate}` : ""}` : "";
    return `<a class="buy-link" href="${escapeHtml(fund.fubonBuyUrl)}" title="請在富邦確認基金名稱與淨值${escapeHtml(navHint)}">富邦 App 申購</a>`;
  }
  if (fund.fundrichAppUrl) {
    const label = fund.fundrichSource === "MoneyDJ 申購清單" ? "基富通申購" : "基富通 App 申購";
    return `<a class="buy-link secondary" href="${escapeHtml(fund.fundrichAppUrl)}">${label}</a>`;
  }
  return "";
}

function fundLookupKey(fund) {
  return String(fund.fundId || fund.name);
}

function moneyDjFundId(value) {
  if (String(value || "").startsWith("manual:")) {
    return "";
  }
  const text = String(value || "").trim().toUpperCase();
  const match = text.match(/[A-Z]{2,}\d{2,}/);
  return match ? match[0] : "";
}

function normalizedFundName(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(/[\(（][^()（）]*(?:本金|配息來源|收益平準金|保證收益)[^()（）]*[\)）]/g, "")
    .replace(/證券投資信託基金|投資信託基金|基金|新台幣|新臺幣|台幣|臺幣/g, "")
    .replace(/[\s　\-_－—/／、:：.．]+/g, "")
    .toLowerCase();
}

function setMessage(element, text, isError = false) {
  if (!element) {
    return;
  }
  element.textContent = text || "";
  element.classList.toggle("error", Boolean(isError));
}

function todayInputValue() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function moneyNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return "-";
  }
  return number.toLocaleString("zh-TW", { maximumFractionDigits: 4 });
}

function wholeMoneyNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return "-";
  }
  return Math.round(number).toLocaleString("zh-TW");
}

function compactDate(value) {
  const text = String(value || "").trim();
  const match = text.match(/^(?:\d{4}[-/])?(\d{1,2})[-/](\d{1,2})$/);
  if (!match) {
    return text;
  }
  return `${match[1].padStart(2, "0")}-${match[2].padStart(2, "0")}`;
}

function twd(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return "-";
  }
  return number.toLocaleString("zh-TW", {
    style: "currency",
    currency: "TWD",
    maximumFractionDigits: 0
  });
}

function compactTwdWan(value) {
  const wan = (Number(value) || 0) / 10000;
  const maximumFractionDigits = Math.abs(wan) >= 100 ? 0 : 1;
  return `${wan.toLocaleString("zh-TW", { maximumFractionDigits })}萬`;
}

function currentFundForPurchase(item) {
  const itemFundId = moneyDjFundId(item.fund_id);
  if (itemFundId) {
    const idMatch = funds.find((fund) => moneyDjFundId(fund.fundId || fundLookupKey(fund)) === itemFundId);
    if (idMatch) {
      return idMatch;
    }
  }
  const nameKey = normalizedFundName(item.fund_name);
  if (!nameKey) {
    return null;
  }
  const exactMatches = funds.filter((fund) => normalizedFundName(fund.name) === nameKey);
  if (exactMatches.length === 1) {
    return exactMatches[0];
  }
  if (nameKey.length < 8) {
    return null;
  }
  const looseMatches = funds.filter((fund) => {
    const fundName = normalizedFundName(fund.name);
    return fundName && (fundName.includes(nameKey) || nameKey.includes(fundName));
  });
  return looseMatches.length === 1 ? looseMatches[0] : null;
}

function monthlyNavForPurchase(item) {
  const items = monthlyNavMeta.items || {};
  const direct = items[item.fund_id];
  if (direct) {
    return direct;
  }
  const fund = currentFundForPurchase(item);
  const fundId = fund?.fundId || "";
  return fundId ? items[fundId] || null : null;
}

function fundBoxKeyForPurchase(item) {
  const purchaseId = String(item?.id || "").trim();
  if (purchaseId) {
    return `purchase:${purchaseId}`;
  }
  return `purchase:${moneyDjFundId(item?.fund_id) || String(item?.fund_id || "manual")}:${item?.buy_date || "undated"}:${item?.created_at || ""}`;
}

function exactMonthlyNavForPurchase(item) {
  const items = monthlyNavMeta.items || {};
  const fundId = moneyDjFundId(item.fund_id);
  if (fundId && items[fundId]) {
    return items[fundId];
  }
  return items[item.fund_id] || null;
}

function isDistributingFund(fund, item) {
  const name = displayFundName(item?.fund_name || fund?.name || "");
  if (/(不配息|累積型|累積)/.test(name)) {
    return false;
  }
  if (/(月配息?|季配息?|年配息?|配息)/.test(name)) {
    return true;
  }
  const dividend = String(fund?.dividend || "").trim();
  if (dividend) {
    return dividend.includes("配") && !dividend.includes("不配") && !dividend.includes("累積");
  }
  return false;
}

function fundBoxPercent(value, digits = 1) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return "-";
  }
  const percent = Math.abs(number) < 0.0005 ? 0 : number * 100;
  return `${percent > 0 ? "+" : ""}${percent.toFixed(digits)}%`;
}

function fundBoxStatusText(analysis) {
  const position = Number.isFinite(analysis.position) ? `${Math.round(analysis.position * 100)}%` : "-";
  switch (analysis.status) {
    case "inside":
      return `箱內${position}｜頂${moneyNumber(analysis.top)}｜底${moneyNumber(analysis.bottom)}`;
    case "trailing_breakdown":
      return `跌破箱底${fundBoxPercent(analysis.difference)}｜頂${moneyNumber(analysis.top)}｜底${moneyNumber(analysis.bottom)}`;
    case "distribution_unadjusted":
      return "配息未還原｜暫不判斷";
    case "stale":
      return `箱型待更新｜資料${compactDate(analysis.latest?.date)}`;
    case "insufficient":
      return "箱型資料不足";
    default:
      return "新箱形成中";
  }
}

function fundBoxToneClass(analysis) {
  if (analysis.tone === "danger") {
    return "danger";
  }
  if (analysis.tone === "positive") {
    return "positive";
  }
  if (["distribution_unadjusted", "stale", "insufficient"].includes(analysis.status)) {
    return "muted";
  }
  return "normal";
}

async function loadFundTrailingBoxes() {
  if (!db || !currentUser || !fundTrailingBoxesSupported) {
    fundTrailingBoxes = new Map();
    return;
  }
  const { data, error } = await db
    .from("fund_trailing_boxes")
    .select("fund_id,tracking_start_date,peak_nav,peak_date,updated_at")
    .eq("user_id", currentUser.id);
  if (error) {
    fundTrailingBoxesSupported = false;
    fundTrailingBoxes = new Map();
    return;
  }
  fundTrailingBoxes = new Map((data || []).map((row) => [String(row.fund_id), row]));
}

function persistFundTrailingBox(entry) {
  if (!currentUser || !entry?.key || !(Number(entry.analysis?.top) > 0) ||
      entry.analysis.status === "distribution_unadjusted") {
    return;
  }
  const existing = fundTrailingBoxes.get(entry.key);
  const trackingStartDate = entry.trackingStartDate;
  const peakNav = Number(entry.analysis.rawPeakNav ?? entry.analysis.top);
  const peakDate = String(entry.analysis.peakDate || entry.analysis.latest?.date || trackingStartDate);
  const unchanged =
    existing &&
    Number(existing.peak_nav) === peakNav &&
    String(existing.peak_date) === peakDate &&
    String(existing.tracking_start_date) === trackingStartDate;
  if (unchanged) {
    return;
  }
  const row = {
    user_id: currentUser.id,
    fund_id: entry.key,
    tracking_start_date: trackingStartDate,
    peak_nav: peakNav,
    peak_date: peakDate,
    updated_at: new Date().toISOString()
  };
  fundTrailingBoxes.set(entry.key, row);
  if (!db || !fundTrailingBoxesSupported) {
    return;
  }
  void db
    .from("fund_trailing_boxes")
    .upsert(row, { onConflict: "user_id,fund_id" })
    .then(({ error }) => {
      if (error) {
        fundTrailingBoxesSupported = false;
      }
    });
}

function cleanupInactiveFundTrailingBoxes(activePurchases) {
  const activeIds = new Set(activePurchases.map(fundBoxKeyForPurchase));
  [...fundTrailingBoxes.keys()].forEach((fundId) => {
    if (activeIds.has(fundId)) {
      return;
    }
    fundTrailingBoxes.delete(fundId);
    if (db && currentUser && fundTrailingBoxesSupported) {
      void db
        .from("fund_trailing_boxes")
        .delete()
        .eq("user_id", currentUser.id)
        .eq("fund_id", fundId);
    }
  });
}

function isoDateFromShortNavDate(value) {
  const date = parseShortNavDate(value);
  if (!date) {
    return "";
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createFundBoxEntry(items, key, grouped = false) {
  const item = [...items].sort(purchaseDateCompare).at(-1);
  const fund = currentFundForPurchase(item);
  const navItem = exactMonthlyNavForPurchase(item);
  const distributing = isDistributingFund(fund, item);
  const adjusted = navItem?.adjusted === true || navItem?.navType === "adjusted";
  const trackingStartDate = String(item.buy_date || "");
  // Daily rows are exact for the trailing high. Older weekly/monthly rows give
  // existing holdings a conservative bootstrap until future highs are saved.
  const navRows = [
    ...(navItem?.months || []),
    ...(navItem?.weeks || []),
    ...(navItem?.days || [])
  ];
  const exactHistoryStartDate = [...(navItem?.days || [])]
    .filter((row) => /^\d{4}-\d{2}-\d{2}$/.test(String(row?.date || "")) && Number(row?.nav) > 0)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)))[0]?.date || "";
  const latestFundDate = isoDateFromShortNavDate(fund?.navDate);
  if (latestFundDate && Number.isFinite(Number(fund?.nav)) && Number(fund.nav) > 0) {
    navRows.push({ date: latestFundDate, nav: Number(fund.nav) });
  }
  const peakSeeds = items.flatMap((purchase) => {
    const seeds = [{ date: purchase.buy_date, nav: purchase.nav }];
    const saved = fundTrailingBoxes.get(fundBoxKeyForPurchase(purchase));
    if (saved?.tracking_start_date === purchase.buy_date && saved.peak_nav && saved.peak_date) {
      seeds.push({ date: saved.peak_date, nav: saved.peak_nav });
    }
    return seeds;
  });
  const analysis = window.FundBox
    ? window.FundBox.analyzeFundBox(navRows, {
        distributing,
        adjusted,
        fundId: moneyDjFundId(item.fund_id),
        distributions: navItem?.distributions,
        trackingStartDate,
        peakSeeds
      })
    : {
        version: "-",
        rows: [],
        segments: [],
        events: [],
        status: "insufficient",
        tone: "muted",
        latest: null
      };
  return {
    key,
    fund,
    fundId: moneyDjFundId(item.fund_id),
    name: item.fund_name || fund?.name || key,
    navItem,
    distributing,
    adjusted: analysis.distributionAdjusted || adjusted,
    trackingStartDate,
    exactHistoryStartDate,
    bootstrapLimited: Boolean(
      trackingStartDate && exactHistoryStartDate && trackingStartDate < exactHistoryStartDate
    ),
    analysis,
    purchases: items,
    grouped
  };
}

function buildFundBoxStore(activePurchases) {
  const nextStore = new Map();
  activePurchases.forEach((item) => {
    const key = fundBoxKeyForPurchase(item);
    const entry = createFundBoxEntry([item], key);
    nextStore.set(key, entry);
    persistFundTrailingBox(entry);
  });
  groupActivePurchases(activePurchases).forEach((group) => {
    if (!group._purchaseItems) return;
    const key = `group:${group._purchaseGroupKey}`;
    // Group peaks are reconstructed from the retained per-purchase peak records.
    nextStore.set(key, createFundBoxEntry(group._purchaseItems, key, true));
  });
  fundBoxStore = nextStore;
}

function renderFundBoxTrigger(item) {
  const key = item._purchaseItems ? `group:${item._purchaseGroupKey}` : fundBoxKeyForPurchase(item);
  const entry = fundBoxStore.get(key);
  if (!entry) {
    return "";
  }
  const text = fundBoxStatusText(entry.analysis);
  return `
    <button class="fund-box-trigger ${fundBoxToneClass(entry.analysis)}" type="button" data-fund-box="${escapeHtml(key)}" aria-label="查看${escapeHtml(item.fund_name || "基金")}箱型詳細資料">
      ${escapeHtml(text)}
    </button>
  `;
}

function purchaseDateCompare(a, b) {
  const buyDateCompare = String(b.buy_date || "").localeCompare(String(a.buy_date || ""));
  if (buyDateCompare !== 0) {
    return buyDateCompare;
  }
  return String(b.created_at || "").localeCompare(String(a.created_at || ""));
}

function purchaseGroupKey(item) {
  const id = String(item.fund_id || "").trim();
  if (!id || id.startsWith("manual:")) return null;
  return JSON.stringify([id, item.recurring_plan_id ? "recurring" : "single"]);
}

function groupActivePurchases(items) {
  const byFund = new Map();
  items.forEach((item) => {
    if (item.sell_date) return;
    const key = purchaseGroupKey(item);
    if (!key) return;
    const group = byFund.get(key) || [];
    group.push(item);
    byFund.set(key, group);
  });
  const seen = new Set();
  return items.flatMap((item) => {
    if (item.sell_date) return [];
    const key = purchaseGroupKey(item);
    if (!key) return [item];
    if (seen.has(key)) return [];
    seen.add(key);
    const sorted = [...byFund.get(key)].sort(purchaseDateCompare);
    return [{ ...sorted[0], _purchaseItems: sorted, _purchaseGroupKey: key }];
  });
}

function purchaseGroupValuation(items) {
  const invested = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const values = items.map((item) => purchaseValuation(item).currentValue);
  const currentValue = values.some((value) => value === null)
    ? null
    : values.reduce((sum, value) => sum + value, 0);
  return {
    invested,
    currentValue,
    profitPercent: currentValue === null || invested <= 0 ? null : ((currentValue - invested) / invested) * 100,
    pendingCount: items.filter((item) => !(Number(item.nav) > 0)).length
  };
}

function purchaseProfitCompare(a, b) {
  const aProfit = a._purchaseItems ? purchaseGroupValuation(a._purchaseItems).profitPercent : purchaseValuation(a).profitPercent;
  const bProfit = b._purchaseItems ? purchaseGroupValuation(b._purchaseItems).profitPercent : purchaseValuation(b).profitPercent;
  if (aProfit === null && bProfit === null) {
    return purchaseDateCompare(a, b);
  }
  if (aProfit === null) {
    return 1;
  }
  if (bProfit === null) {
    return -1;
  }
  const profitCompare = bProfit - aProfit;
  return profitCompare || purchaseDateCompare(a, b);
}

function purchaseBoxSortValue(item) {
  const key = item._purchaseItems ? `group:${item._purchaseGroupKey}` : fundBoxKeyForPurchase(item);
  const analysis = fundBoxStore.get(key)?.analysis;
  if (!analysis) {
    return null;
  }
  if (
    analysis.status === "trailing_breakdown" &&
    analysis.difference !== null &&
    analysis.difference !== undefined &&
    Number.isFinite(Number(analysis.difference))
  ) {
    return Number(analysis.difference);
  }
  return analysis.position !== null && analysis.position !== undefined && Number.isFinite(Number(analysis.position))
    ? Number(analysis.position)
    : null;
}

function purchaseBoxCompare(a, b) {
  const aPosition = purchaseBoxSortValue(a);
  const bPosition = purchaseBoxSortValue(b);
  if (aPosition === null && bPosition === null) {
    return purchaseDateCompare(a, b);
  }
  if (aPosition === null) {
    return 1;
  }
  if (bPosition === null) {
    return -1;
  }
  const positionCompare = aPosition - bPosition;
  return positionCompare || purchaseDateCompare(a, b);
}

function sortActivePurchases(items) {
  const compare = purchaseSortMode === "date"
    ? purchaseDateCompare
    : purchaseSortMode === "box"
      ? purchaseBoxCompare
      : purchaseProfitCompare;
  return [...items].sort(compare);
}

function updatePurchaseSortControl(activeCount) {
  if (!els.purchaseSort) {
    return;
  }
  els.purchaseSort.hidden = activeCount === 0;
  els.purchaseSort.querySelectorAll("[data-purchase-sort]").forEach((button) => {
    const active = button.dataset.purchaseSort === purchaseSortMode;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function upsertPeriodNav(rows, keyName, keyValue, date, nav) {
  const list = Array.isArray(rows) ? [...rows] : [];
  const existingIndex = list.findIndex((row) => row?.[keyName] === keyValue);
  if (existingIndex >= 0 && list[existingIndex].date > date) {
    return list;
  }
  const nextRow = {
    ...(existingIndex >= 0 ? list[existingIndex] : {}),
    [keyName]: keyValue,
    date,
    nav
  };
  if (existingIndex >= 0) {
    list[existingIndex] = nextRow;
  } else {
    list.push(nextRow);
  }
  return list.sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));
}

function navHistoryRows(item) {
  const rows = new Map();
  [...(Array.isArray(item?.history) ? item.history : []), { date: item?.navFullDate, nav: item?.nav }]
    .forEach((row) => {
      const date = String(row?.date || "");
      const nav = Number(row?.nav);
      const parsed = new Date(`${date}T00:00:00Z`);
      if (/^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(parsed.getTime()) &&
          parsed.toISOString().slice(0, 10) === date && Number.isFinite(nav) && nav > 0) {
        rows.set(date, { date, nav });
      }
    });
  return [...rows.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function applyLatestNavToPeriodData(item, fund) {
  const fundId = String(item?.fundId || "");
  const rows = navHistoryRows(item);
  if (!fundId || !rows.length) {
    return false;
  }
  monthlyNavMeta.items = monthlyNavMeta.items || {};
  const existing = monthlyNavMeta.items[fundId] || {
    fundId,
    name: fund?.name || fundId,
    months: [],
    weeks: [],
    days: []
  };
  existing.fundId = fundId;
  existing.name = existing.name || fund?.name || fundId;
  let changed = false;
  rows.forEach(({ date, nav }) => {
    const previous = (existing.days || []).find((row) => row.date === date);
    changed = changed || !previous || Number(previous.nav) !== nav;
    existing.months = upsertPeriodNav(existing.months, "month", monthKeyFromDate(date), date, nav);
    existing.weeks = upsertPeriodNav(existing.weeks, "week", weekKeyFromDate(date), date, nav);
    existing.days = upsertPeriodNav(existing.days, "day", date, date, nav);
  });
  monthlyNavMeta.items[fundId] = existing;
  return changed;
}

function monthKeyFromDate(value) {
  return String(value || "").slice(0, 7) || "未填日期";
}

function weekKeyFromDate(value) {
  if (!value) {
    return "未填日期";
  }
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    return "未填日期";
  }
  const target = new Date(date.valueOf());
  const day = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((target - yearStart) / 86400000 + 1) / 7);
  return `${target.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

function dayKeyFromDate(value) {
  return String(value || "").slice(0, 10) || "未填日期";
}

function periodKeyFromDate(value, periodType) {
  if (periodType === "day") {
    return dayKeyFromDate(value);
  }
  return periodType === "week" ? weekKeyFromDate(value) : monthKeyFromDate(value);
}

function cashAdjustmentCarryDates(periodType) {
  const dates = [...new Set(cashAdjustments.map((row) => row.effective_date))];
  if (periodType !== "day") return dates;
  return [...new Set(dates.flatMap((date) => [
    new Date(Date.parse(`${date}T00:00:00Z`) - 86400000).toISOString().slice(0, 10),
    date
  ]))];
}

function portfolioPeriodCalendar(periodType) {
  const adjustmentDates = periodType === "day" ? cashAdjustmentCarryDates("day") : [];
  const withAdjustmentDates = (rows) => {
    if (!adjustmentDates.length) return rows;
    const byDate = new Map(rows.map((row) => [row.date, row]));
    adjustmentDates.forEach((date) => byDate.set(date, { period: date, date }));
    return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  };
  const sourceKey = periodType === "day" ? "days" : periodType === "week" ? "weeks" : "months";
  const rowsByPeriod = new Map();
  const addDate = (row) => {
    const date = String(row?.date || "").slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    const period = periodKeyFromDate(date, periodType);
    const existing = rowsByPeriod.get(period);
    if (!existing || date > existing.date) rowsByPeriod.set(period, { period, date });
  };
  if (monthlyNavIndex?.updatedAt === monthlyNavMeta.updatedAt && Array.isArray(monthlyNavIndex.calendar?.[periodType])) {
    monthlyNavIndex.calendar[periodType].forEach(addDate);
  }
  // Single-fund refreshes can be newer than the published history index.
  Object.values(monthlyNavMeta.items || {}).forEach((navItem) => {
    (navItem?.[sourceKey] || []).forEach(addDate);
  });
  purchases.filter((item) => !item.sell_date && !String(item.fund_id || "").startsWith("manual:")).forEach((item) => {
    const fund = valuationFundForPurchase(item);
    const date = fund?.navFullDate || isoDateFromShortNavDate(fund?.navDate);
    if (date && date <= todayInputValue() && Number(fund?.nav) > 0) addDate({ date });
  });
  return withAdjustmentDates([...rowsByPeriod.values()].sort((a, b) => a.date.localeCompare(b.date)));
}

function cashDeductionsForSource(item) {
  return purchases.filter((purchase) => purchase.cash_source_id === item.id);
}

function cashDeductionDate(item) {
  return String(item.scheduled_date || item.buy_date || "").slice(0, 10);
}

function cashBalanceAt(item, date = todayInputValue()) {
  const spent = cashDeductionsForSource(item)
    .filter((purchase) => cashDeductionDate(purchase) <= date)
    .reduce((sum, purchase) => sum + (Number(purchase.amount) || 0), 0);
  const changed = cashAdjustments
    .filter((row) => row.cash_purchase_id === item.id && row.effective_date <= date)
    .reduce((sum, row) => sum + (Number(row.delta) || 0), 0);
  return Math.max(0, (Number(item.amount) || 0) + changed - spent);
}

function isCashSource(item) {
  return String(item.fund_id || "").startsWith("manual:") && /^資金/.test(String(item.fund_name || ""));
}

function manualProfitRowsForPurchase(item, periodType, calendarRows) {
  const amount = Number(item.amount) || 0;
  const isCash = isCashSource(item);
  const buyNav = Number(item.nav) || (isCash ? 100 : 0);
  const buyDate = String(item.buy_date || "").slice(0, 10);
  if (amount <= 0 || buyNav <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(buyDate)) {
    return { rows: [], missing: true };
  }

  const sellDate = String(item.sell_date || "").slice(0, 10);
  const isSold = /^\d{4}-\d{2}-\d{2}$/.test(sellDate);
  const rowsByPeriod = new Map();
  const transferDates = isCash ? [
    ...cashDeductionsForSource(item).map(cashDeductionDate),
    ...cashAdjustments.filter((row) => row.cash_purchase_id === item.id).map((row) => row.effective_date)
  ] : [];
  const transferPoints = transferDates.map((date) => ({ period: periodKeyFromDate(date, periodType), date }));
  [...(calendarRows || []), ...transferPoints]
    .filter((point) => point.date >= buyDate && (!isSold || point.date < sellDate))
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((point) => {
      const balance = isCash ? cashBalanceAt(item, point.date) : amount;
      const previous = rowsByPeriod.get(point.period);
      if (previous && previous.date >= point.date) {
        return;
      }
      rowsByPeriod.set(point.period, {
        period: point.period,
        date: point.date,
        profit: 0,
        invested: balance,
        value: balance,
        startNav: buyNav,
        endNav: buyNav,
        valued: 1
      });
    });
  const buyPeriod = periodKeyFromDate(buyDate, periodType);
  if (!rowsByPeriod.has(buyPeriod)) {
    const balance = isCash ? cashBalanceAt(item, buyDate) : amount;
    rowsByPeriod.set(buyPeriod, {
      period: buyPeriod,
      date: buyDate,
      profit: 0,
      invested: balance,
      value: balance,
      startNav: buyNav,
      endNav: buyNav,
      valued: 1
    });
  }

  let missingSale = false;
  if (isSold) {
    const sellNav = Number(item.sell_nav) || 0;
    const sellAmount = Number(item.sell_amount) || 0;
    const proceeds = sellAmount > 0 ? sellAmount : sellNav > 0 ? (amount / buyNav) * sellNav : null;
    const sellPeriod = periodKeyFromDate(sellDate, periodType);
    const row = rowsByPeriod.get(sellPeriod) || {
      period: sellPeriod,
      date: sellDate,
      profit: 0,
      invested: 0,
      value: 0,
      startNav: buyNav,
      endNav: sellNav || buyNav,
      valued: proceeds === null ? 0 : 1
    };
    row.date = sellDate;
    row.invested = 0;
    row.value = 0;
    row.endNav = sellNav || buyNav;
    row.profit = proceeds === null ? 0 : proceeds - amount;
    row.valued = proceeds === null ? 0 : 1;
    rowsByPeriod.set(sellPeriod, row);
    missingSale = proceeds === null;
  }

  const rows = [...rowsByPeriod.values()].sort((a, b) => a.date.localeCompare(b.date));
  return { rows, missing: rows.length === 0 || missingSale };
}

function periodIndex(period, periodType) {
  if (periodType === "day") {
    const time = Date.parse(`${period}T00:00:00Z`);
    return Number.isFinite(time) ? Math.floor(time / 86400000) : null;
  }
  if (periodType === "week") {
    const match = String(period || "").match(/^(\d{4})-W(\d{2})$/);
    if (!match) {
      return null;
    }
    return Number(match[1]) * 60 + Number(match[2]);
  }
  const match = String(period || "").match(/^(\d{4})-(\d{2})$/);
  if (!match) {
    return null;
  }
  return Number(match[1]) * 12 + Number(match[2]);
}

function periodsAreContinuous(previousPeriod, currentPeriod, periodType) {
  if (previousPeriod === currentPeriod) {
    return true;
  }
  if (periodType === "day") {
    return periodIndex(previousPeriod, "day") !== null && periodIndex(currentPeriod, "day") !== null;
  }
  const previous = periodIndex(previousPeriod, periodType);
  const current = periodIndex(currentPeriod, periodType);
  return previous !== null && current !== null && current - previous === 1;
}

function periodProfitRowsForPurchase(item, periodType, calendarRows = []) {
  if (String(item.fund_id || "").startsWith("manual:")) {
    return manualProfitRowsForPurchase(item, periodType, calendarRows);
  }
  const amount = Number(item.amount) || 0;
  const buyNav = Number(item.nav) || 0;
  const scheduledDate = item.cash_source_id ? String(item.scheduled_date || "").slice(0, 10) : "";
  if (scheduledDate && buyNav <= 0) {
    return manualProfitRowsForPurchase({
      ...item, fund_id: "manual:pending", buy_date: scheduledDate, nav: 1
    }, periodType, calendarRows);
  }
  const units = amount > 0 && buyNav > 0 ? amount / buyNav : 0;
  if (units <= 0) {
    return { rows: [], missing: true };
  }
  const sellNav = Number(item.sell_nav) || 0;
  const isSold = Boolean(item.sell_date);
  const hasSellNav = sellNav > 0;
  const navItem = monthlyNavForPurchase(item);
  const buyDate = String(item.buy_date || "");
  const sellDate = String(item.sell_date || "");
  const periodKey = periodType === "day" ? "day" : periodType === "week" ? "week" : "month";
  const periodFromDate = periodType === "day" ? dayKeyFromDate : periodType === "week" ? weekKeyFromDate : monthKeyFromDate;
  const sellPeriod = isSold ? periodFromDate(sellDate) : "";
  let sourceRows = periodType === "day" ? navItem?.days || [] : periodType === "week" ? navItem?.weeks || [] : navItem?.months || [];
  if (!isSold) {
    const fund = valuationFundForPurchase(item);
    const date = fund?.navFullDate || isoDateFromShortNavDate(fund?.navDate);
    if (date >= buyDate && date <= todayInputValue() && Number(fund?.nav) > 0) {
      sourceRows = upsertPeriodNav(sourceRows, periodKey, periodFromDate(date), date, Number(fund.nav));
    }
  }
  let points = sourceRows
    .filter((row) => row?.date && Number(row.nav) > 0)
    .filter((row) => row.date >= buyDate && (!isSold || row.date < sellDate))
    .map((row) => ({
      period: row[periodKey] || periodFromDate(row.date),
      date: row.date,
      nav: Number(row.nav)
    }));

  if (cashAdjustments.length) {
    const navDays = [...(navItem?.days || []), ...sourceRows]
      .filter((row) => Number(row.nav) > 0 && row.date >= buyDate)
      .sort((a, b) => a.date.localeCompare(b.date));
    const adjustmentDates = cashAdjustmentCarryDates(periodType);
    adjustmentDates.forEach((date) => {
      const period = periodFromDate(date);
      if (date < buyDate || (isSold && date >= sellDate) ||
          points.some((point) => periodType === "day" ? point.date === date : point.period === period)) return;
      const priorNav = navDays.filter((day) => day.date <= date).at(-1);
      points.push({ period, date, nav: Number(priorNav?.nav) || buyNav });
    });
  }

  if (isSold && hasSellNav) {
    points.push({
      period: sellPeriod,
      date: sellDate,
      nav: sellNav
    });
  }

  if (periodType === "day") {
    const pointsByDate = new Map(points.map((point) => [point.date, point]));
    const navByDate = new Map();
    [navItem?.days, navItem?.weeks, navItem?.months].forEach((historyRows) => {
      (historyRows || []).forEach((row) => {
        const date = String(row?.date || "").slice(0, 10);
        const nav = Number(row?.nav);
        if (date >= buyDate && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(nav) && nav > 0) {
          const existing = navByDate.get(date);
          if (!existing || date >= existing.date) navByDate.set(date, { date, nav });
        }
      });
    });
    const navHistory = [...navByDate.values()].sort((a, b) => a.date.localeCompare(b.date));
    const dates = [...new Set([
      ...(calendarRows || []).map((row) => String(row?.date || "").slice(0, 10)),
      ...points.map((point) => point.date),
      buyDate,
      ...(isSold && hasSellNav ? [sellDate] : [])
    ])]
      .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= buyDate &&
        (!isSold || date < sellDate || (date === sellDate && hasSellNav)))
      .sort();
    let historyIndex = 0;
    let carriedNav = buyNav;
    let carriedNavDate = buyDate;
    const carriedPoints = dates.map((date) => {
      while (historyIndex < navHistory.length && navHistory[historyIndex].date <= date) {
        carriedNav = navHistory[historyIndex].nav;
        carriedNavDate = navHistory[historyIndex].date;
        historyIndex += 1;
      }
      const exactPoint = pointsByDate.get(date);
      if (exactPoint) {
        carriedNav = exactPoint.nav;
        carriedNavDate = exactPoint.date;
      }
      return {
        period: dayKeyFromDate(date),
        date,
        nav: carriedNav,
        navDate: carriedNavDate
      };
    });
    points = carriedPoints;
  }

  let previousNav = buyNav;
  let previousNavDate = buyDate;
  let previousDate = buyDate;
  let previousPeriod = periodFromDate(buyDate);
  let hasGap = false;
  const rowsByPeriod = new Map();
  if (periodType === "day" && !points.some((point) => point.date === buyDate)) {
    rowsByPeriod.set(buyDate, {
      period: buyDate,
      date: buyDate,
      profit: 0,
      invested: amount,
      value: amount,
      startNav: buyNav,
      endNav: buyNav,
      valued: 1
    });
  }
  points
    .sort((a, b) => String(a.date).localeCompare(String(b.date)))
    .forEach((point) => {
      const isSalePoint = isSold && point.period === sellPeriod && point.date === sellDate;
      if (!periodsAreContinuous(previousPeriod, point.period, periodType)) {
        hasGap = true;
        if (!isSalePoint) {
          previousNav = point.nav;
          previousPeriod = point.period;
          return;
        }
      }
      const profit = units * (point.nav - previousNav);
      const missingDailyNav = periodType === "day" &&
        ((point.navDate || point.date) < point.date || previousNavDate < previousDate);
      const periodValue = isSold && point.period === sellPeriod ? 0 : units * point.nav;
      const row = rowsByPeriod.get(point.period) || {
        period: point.period,
        date: point.date,
        profit: 0,
        invested: isSold && point.period === sellPeriod ? 0 : amount,
        value: periodValue,
        startNav: previousNav,
        endNav: point.nav,
        navDate: point.navDate || point.date,
        valued: 1
      };
      row.missing = missingDailyNav;
      row.profit += profit;
      row.value = periodValue;
      row.endNav = point.nav;
      row.navDate = point.navDate || point.date;
      if (isSold && point.period === sellPeriod) {
        row.invested = 0;
        row.value = 0;
      }
      if (!row.date || point.date > row.date) {
        row.date = point.date;
      }
      rowsByPeriod.set(point.period, row);
      previousNav = point.nav;
      previousNavDate = point.navDate || point.date;
      previousDate = point.date;
      previousPeriod = point.period;
    });

  const rows = [...rowsByPeriod.values()];
  if (scheduledDate && scheduledDate < buyDate) {
    const pending = manualProfitRowsForPurchase({
      ...item,
      fund_id: "manual:pending",
      buy_date: scheduledDate,
      nav: 1,
      sell_date: buyDate,
      sell_nav: 1,
      sell_amount: amount
    }, periodType, calendarRows).rows.filter((row) =>
      row.date < buyDate && !rows.some((existing) => existing.period === row.period)
    );
    rows.push(...pending);
    rows.sort((a, b) => a.date.localeCompare(b.date));
  }
  return { rows, missing: rows.length === 0 || hasGap || (isSold && !hasSellNav) };
}

function monthlyProfitRowsForPurchase(item, calendarRows) {
  return periodProfitRowsForPurchase(item, "month", calendarRows);
}

function weeklyProfitRowsForPurchase(item, calendarRows) {
  return periodProfitRowsForPurchase(item, "week", calendarRows);
}

function dailyProfitRowsForPurchase(item, calendarRows) {
  return periodProfitRowsForPurchase(item, "day", calendarRows);
}

function annualProfitMapFromMonths(months) {
  const years = new Map();
  const detailMaps = new Map();
  [...months.values()]
    .filter((month) => /^\d{4}-\d{2}$/.test(String(month.key || "")))
    .sort((a, b) => a.key.localeCompare(b.key))
    .forEach((month) => {
      const yearKey = month.key.slice(0, 4);
      const monthDetails = Array.isArray(month.details) ? month.details : [];
      const monthDate = month.date || monthDetails.reduce((latest, detail) => {
        const date = String(detail.date || "");
        return date > latest ? date : latest;
      }, "") || null;
      const year = years.get(yearKey) || {
        key: yearKey,
        date: null,
        invested: 0,
        value: 0,
        profit: 0,
        valued: 0,
        missing: 0,
        details: [],
        latestPeriod: ""
      };
      year.profit += Number(month.profit) || 0;
      year.missing += Number(month.missing) || 0;
      if (!year.latestPeriod || month.key >= year.latestPeriod) {
        year.latestPeriod = month.key;
        year.date = monthDate;
        year.invested = Number(month.invested) || 0;
        year.value = Number(month.value) || 0;
        year.valued = Number(month.valued) || 0;
      }

      const details = detailMaps.get(yearKey) || new Map();
      monthDetails.forEach((detail) => {
        const name = String(detail.name || "未命名基金");
        const existing = details.get(name) || {
          name,
          invested: 0,
          value: null,
          profit: 0,
          hasProfit: false,
          startNav: null,
          endNav: null,
          date: null,
          missing: false,
          latestPeriod: ""
        };
        const detailProfit = Number(detail.profit);
        if (detail.profit !== null && detail.profit !== undefined && Number.isFinite(detailProfit)) {
          existing.profit += detailProfit;
          existing.hasProfit = true;
        }
        if (existing.startNav === null && Number(detail.startNav) > 0) {
          existing.startNav = Number(detail.startNav);
        }
        if (!existing.latestPeriod || month.key > existing.latestPeriod) {
          existing.latestPeriod = month.key;
          existing.invested = 0;
          existing.value = null;
          existing.endNav = null;
          existing.date = null;
        }
        if (month.key === existing.latestPeriod) {
          existing.invested += Number(detail.invested) || 0;
          if (detail.value !== null && detail.value !== undefined && Number.isFinite(Number(detail.value))) {
            existing.value = (existing.value || 0) + Number(detail.value);
          }
          if (Number(detail.endNav) > 0) {
            existing.endNav = Number(detail.endNav);
          }
          if (detail.date && (!existing.date || detail.date > existing.date)) {
            existing.date = detail.date;
          }
        }
        existing.missing = existing.missing || Boolean(detail.missing);
        details.set(name, existing);
      });
      detailMaps.set(yearKey, details);
      years.set(yearKey, year);
    });

  years.forEach((year, yearKey) => {
    year.details = [...(detailMaps.get(yearKey)?.values() || [])].map((detail) => ({
      name: detail.name,
      invested: detail.invested,
      value: detail.value,
      profit: detail.hasProfit ? detail.profit : null,
      startNav: detail.startNav,
      endNav: detail.endNav,
      date: detail.date,
      missing: detail.missing
    }));
    delete year.latestPeriod;
  });
  return years;
}

function valuationFundForPurchase(item) {
  const fund = currentFundForPurchase(item);
  if (String(item.fund_id || "").startsWith("manual:")) return fund;
  const days = monthlyNavForPurchase(item)?.days || [];
  const today = todayInputValue();
  const latest = days.reduce((best, row) => /^\d{4}-\d{2}-\d{2}$/.test(row.date || "") &&
    row.date <= today && row.date > (best?.date || "") && Number.isFinite(Number(row.nav)) && Number(row.nav) > 0 ? row : best, null);
  if (latest && navDateComparableValue(latest.date) >=
      (navDateComparableValue(fund?.navFullDate || fund?.navDate) ?? -Infinity)) {
    return {
      ...fund,
      nav: Number(latest.nav),
      navDate: latest.date.slice(5).replace("-", "/"),
      navFullDate: latest.date
    };
  }
  return fund;
}

function purchaseValuation(item) {
  const amount = Number(item.amount) || 0;
  const buyNav = Number(item.nav) || 0;
  if (item.cash_source_id && item.recurring_plan_id && buyNav <= 0 && !item.sell_date) {
    return {
      fund: currentFundForPurchase(item),
      currentNav: 0,
      units: 0,
      isSold: false,
      currentValue: amount,
      costBasis: amount,
      profit: 0,
      profitPercent: 0
    };
  }
  let fund = valuationFundForPurchase(item);
  if (item.cash_source_id && item.recurring_plan_id) {
    if (!fund && buyNav > 0) {
      fund = { nav: buyNav, navDate: String(item.buy_date || "").slice(5).replace("-", "/") };
    }
  }
  const isManualFund = String(item.fund_id || "").startsWith("manual:");
  if (isCashSource(item) && !item.sell_date) {
    const balance = cashBalanceAt(item);
    return {
      fund,
      currentNav: buyNav || 100,
      units: balance / (buyNav || 100),
      isSold: false,
      currentValue: balance,
      costBasis: balance,
      profit: 0,
      profitPercent: 0
    };
  }
  const currentNav = Number(fund?.nav) || (isManualFund ? buyNav : 0);
  const sellNav = Number(item.sell_nav) || 0;
  const sellAmount = Number(item.sell_amount) || 0;
  const isSold = Boolean(item.sell_date);
  const valueNav = isSold ? sellNav : currentNav;
  const units = amount > 0 && buyNav > 0 ? amount / buyNav : 0;
  if (units <= 0 || (sellAmount <= 0 && valueNav <= 0)) {
    return {
      fund,
      currentNav: valueNav,
      units,
      isSold,
      currentValue: null,
      costBasis: amount,
      profit: null,
      profitPercent: null
    };
  }
  const currentValue = isSold && sellAmount > 0 ? sellAmount : units * valueNav;
  const profit = currentValue - amount;
  return {
    fund,
    currentNav: valueNav,
    units,
    isSold,
    currentValue,
    costBasis: amount,
    profit,
    profitPercent: amount > 0 ? (profit / amount) * 100 : null
  };
}

function portfolioSummary(options = {}) {
  const includePeriods = options.includePeriods !== false;
  const periodCalendars = includePeriods
    ? {
        month: portfolioPeriodCalendar("month"),
        week: portfolioPeriodCalendar("week"),
        day: portfolioPeriodCalendar("day")
      }
    : null;
  const summary = {
    invested: 0,
    valuedCostBasis: 0,
    currentValue: 0,
    realizedProfit: 0,
    unrealizedProfit: 0,
    valuedCount: 0,
    holdings: new Map(),
    years: new Map(),
    months: new Map(),
    weeks: new Map(),
    days: new Map()
  };
  purchases.forEach((item) => {
    const amount = Number(item.amount) || 0;
    const valuation = purchaseValuation(item);
    const costBasis = valuation.costBasis;
    const isActive = !valuation.isSold;
    if (isActive) {
      summary.invested += costBasis;
    }
    if (valuation.profit !== null) {
      summary.valuedCostBasis += costBasis;
      summary.valuedCount += 1;
      if (isActive) {
        summary.currentValue += valuation.currentValue;
        summary.unrealizedProfit += valuation.profit;
      } else {
        summary.realizedProfit += valuation.profit;
      }
    }
    if (isActive) {
      const key = item.fund_id || item.fund_name;
      const existing = summary.holdings.get(key) || {
        name: item.fund_name,
        invested: 0,
        currentValue: 0,
        valued: 0
      };
      existing.invested += costBasis;
      if (valuation.currentValue !== null) {
        existing.currentValue += valuation.currentValue;
        existing.valued += 1;
      }
      summary.holdings.set(key, existing);
    }

    if (!includePeriods) {
      return;
    }

    const monthly = monthlyProfitRowsForPurchase(item, periodCalendars.month);
    if (monthly.missing && !monthly.rows.length) {
      const isActive = !item.sell_date;
      const fallbackValue = isActive && valuation.currentValue !== null ? valuation.currentValue : null;
      const fallbackProfit = fallbackValue !== null ? fallbackValue - amount : null;
      const fallbackDate = fallbackValue !== null ? valuation.fund?.navDate || item.buy_date : item.buy_date;
      const monthKey = monthKeyFromDate(item.buy_date);
      const month = summary.months.get(monthKey) || {
        key: monthKey,
        invested: 0,
        value: 0,
        profit: 0,
        valued: 0,
        missing: 0,
        details: []
      };
      if (isActive) {
        month.invested += amount;
      }
      if (fallbackValue !== null) {
        month.value += fallbackValue;
        month.profit += fallbackProfit;
        month.valued += 1;
      }
      month.missing += 1;
      month.details.push({
        name: item.fund_name,
        invested: isActive ? amount : 0,
        value: fallbackValue,
        profit: fallbackProfit,
        startNav: Number(item.nav) || null,
        endNav: fallbackValue !== null ? valuation.currentNav : null,
        date: fallbackDate,
        missing: true
      });
      summary.months.set(monthKey, month);
    }
    monthly.rows.forEach((row) => {
      const month = summary.months.get(row.period) || {
        key: row.period,
        invested: 0,
        value: 0,
        profit: 0,
        valued: 0,
        missing: 0,
        details: []
      };
      month.invested += row.invested;
      month.value += row.value;
      month.profit += row.profit;
      month.valued += row.valued;
      month.details.push({
        name: item.fund_name,
        invested: row.invested,
        value: row.value,
        profit: row.profit,
        startNav: row.startNav,
        endNav: row.endNav,
        date: row.date,
        missing: false
      });
      summary.months.set(row.period, month);
    });
    const buyMonthKey = monthKeyFromDate(item.buy_date);
    if (monthly.rows.length && !monthly.rows.some((row) => row.period === buyMonthKey)) {
      const month = summary.months.get(buyMonthKey) || {
        key: buyMonthKey,
        invested: 0,
        value: 0,
        profit: 0,
        valued: 0,
        missing: 0,
        details: []
      };
      month.invested += amount;
      month.value += amount;
      month.valued += 1;
      month.details.push({
        name: item.fund_name,
        invested: amount,
        value: amount,
        profit: 0,
        startNav: Number(item.nav) || null,
        endNav: Number(item.nav) || null,
        date: item.buy_date,
        missing: false
      });
      summary.months.set(buyMonthKey, month);
    }

    const weekly = weeklyProfitRowsForPurchase(item, periodCalendars.week);
    if (weekly.missing && !weekly.rows.length) {
      const isActive = !item.sell_date;
      const fallbackValue = isActive && valuation.currentValue !== null ? valuation.currentValue : null;
      const fallbackProfit = fallbackValue !== null ? fallbackValue - amount : null;
      const fallbackDate = fallbackValue !== null ? valuation.fund?.navDate || item.buy_date : item.buy_date;
      const weekKey = weekKeyFromDate(item.buy_date);
      const week = summary.weeks.get(weekKey) || {
        key: weekKey,
        date: fallbackDate,
        invested: 0,
        value: 0,
        profit: 0,
        valued: 0,
        missing: 0,
        details: []
      };
      if (isActive) {
        week.invested += amount;
      }
      if (fallbackValue !== null) {
        week.value += fallbackValue;
        week.profit += fallbackProfit;
        week.valued += 1;
        if (!week.date || fallbackDate > week.date) {
          week.date = fallbackDate;
        }
      }
      week.missing += 1;
      week.details.push({
        name: item.fund_name,
        invested: isActive ? amount : 0,
        value: fallbackValue,
        profit: fallbackProfit,
        startNav: Number(item.nav) || null,
        endNav: fallbackValue !== null ? valuation.currentNav : null,
        date: fallbackDate,
        missing: true
      });
      summary.weeks.set(weekKey, week);
    }
    weekly.rows.forEach((row) => {
      const week = summary.weeks.get(row.period) || {
        key: row.period,
        date: row.date,
        invested: 0,
        value: 0,
        profit: 0,
        valued: 0,
        missing: 0,
        details: []
      };
      if (!week.date || row.date > week.date) {
        week.date = row.date;
      }
      week.invested += row.invested;
      week.value += row.value;
      week.profit += row.profit;
      week.valued += row.valued;
      week.details.push({
        name: item.fund_name,
        invested: row.invested,
        value: row.value,
        profit: row.profit,
        startNav: row.startNav,
        endNav: row.endNav,
        date: row.date,
        missing: false
      });
      summary.weeks.set(row.period, week);
    });
    const buyWeekKey = weekKeyFromDate(item.buy_date);
    if (weekly.rows.length && !weekly.rows.some((row) => row.period === buyWeekKey)) {
      const week = summary.weeks.get(buyWeekKey) || {
        key: buyWeekKey,
        date: item.buy_date,
        invested: 0,
        value: 0,
        profit: 0,
        valued: 0,
        missing: 0,
        details: []
      };
      week.invested += amount;
      week.value += amount;
      week.valued += 1;
      week.details.push({
        name: item.fund_name,
        invested: amount,
        value: amount,
        profit: 0,
        startNav: Number(item.nav) || null,
        endNav: Number(item.nav) || null,
        date: item.buy_date,
        missing: false
      });
      summary.weeks.set(buyWeekKey, week);
    }

    const daily = dailyProfitRowsForPurchase(item, periodCalendars.day);
    daily.rows.forEach((row) => {
      const day = summary.days.get(row.period) || {
        key: row.period,
        date: row.date,
        invested: 0,
        value: 0,
        profit: 0,
        valued: 0,
        missing: 0,
        details: []
      };
      if (!day.date || row.date > day.date) {
        day.date = row.date;
      }
      day.invested += row.invested;
      day.value += row.value;
      day.profit += row.profit;
      day.valued += row.valued;
      day.missing += row.missing ? 1 : 0;
      day.details.push({
        name: item.fund_name,
        invested: row.invested,
        value: row.value,
        profit: row.profit,
        startNav: row.startNav,
        endNav: row.endNav,
        date: row.date,
        navDate: row.navDate,
        missing: Boolean(row.missing)
      });
      summary.days.set(row.period, day);
    });
  });
  summary.years = annualProfitMapFromMonths(summary.months);
  return summary;
}

function portfolioPurchaseFingerprint() {
  const fields = ["id", "fund_id", "buy_date", "amount", "nav", "sell_date", "sell_nav", "sell_amount", "cash_source_id", "scheduled_date"];
  const purchaseSource = [...purchases]
    .sort((a, b) => String(a.id || "").localeCompare(String(b.id || "")))
    .map((item) => fields.map((field) => String(item?.[field] ?? "")).join("\u001f"))
    .join("\u001e");
  const adjustmentSource = [...cashAdjustments]
    .sort((a, b) => String(a.id).localeCompare(String(b.id)))
    .map((row) => [row.id, row.cash_purchase_id, row.effective_date, row.delta].join("\u001f"))
    .join("\u001e");
  const source = `${purchaseSource}\u001d${adjustmentSource}`;
  let hash = 2166136261;
  for (let index = 0; index < source.length; index += 1) {
    hash ^= source.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function portfolioNavFingerprint() {
  const ids = [...new Set(purchases.map((item) => moneyDjFundId(item.fund_id)).filter(Boolean))].sort();
  let hash = 2166136261;
  ids.forEach((id) => {
    const rows = monthlyNavMeta.items?.[id]?.days || [];
    const source = `${id}:${rows.map((row) => `${row.date}:${row.nav}`).join(",")};`;
    for (let index = 0; index < source.length; index += 1) {
      hash ^= source.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
  });
  // A fund quote can advance before the separately published history does.
  const activeFunds = new Map(purchases.filter((item) => !item.sell_date && moneyDjFundId(item.fund_id))
    .map((item) => [moneyDjFundId(item.fund_id), item]));
  [...activeFunds.entries()].sort(([a], [b]) => a.localeCompare(b)).forEach(([id, item]) => {
    const fund = valuationFundForPurchase(item);
    const source = `${id}:${fund?.navFullDate || fund?.navDate || ""}:${fund?.nav ?? ""};`;
    for (let index = 0; index < source.length; index += 1) {
      hash ^= source.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
  });
  return (hash >>> 0).toString(36);
}

function portfolioSnapshotSource() {
  const dataSource = monthlyNavMeta.updatedAt || monthlyNavIndex?.updatedAt || sourceMeta.updatedAt || "no-source-time";
  const manualVersion = purchases.some((item) => String(item.fund_id || "").startsWith("manual:"))
    ? "|manual-buy:v5"
    : "";
  return `${dataSource}|portfolio:${portfolioPurchaseFingerprint()}${manualVersion}|daily-nav:v3|valuation:v2|nav:${portfolioNavFingerprint()}`;
}

function resetPortfolioSnapshots() {
  twiiPortfolioBaselineRow = null;
  twiiPortfolioInitialWindow = null;
  portfolioPeriodSnapshots = {
    loaded: false,
    supported: true,
    sourceUpdatedAt: null,
    years: new Map(),
    months: new Map(),
    weeks: new Map(),
    days: new Map()
  };
  portfolioDailyCapital = {
    loaded: false,
    sourceUpdatedAt: null,
    rows: []
  };
}

function periodMapFromSnapshotRows(rows, periodType) {
  return new Map(
    rows
      .filter((row) => row.period_type === periodType)
      .map((row) => [
        row.period_key,
        {
          key: row.period_key,
          date: row.period_date || null,
          invested: Number(row.invested) || 0,
          value: Number(row.value) || 0,
          profit: Number(row.profit) || 0,
          valued: Number(row.valued) || 0,
          missing: Number(row.missing) || 0,
          details: Array.isArray(row.details) ? row.details : []
        }
      ])
  );
}

function recentPeriodMapFromSummaryMap(map, limit) {
  return new Map([...map.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, limit));
}

async function fetchPortfolioSnapshotRows(periodType, limit) {
  let query = db
    .from("portfolio_period_snapshots")
    .select(SNAPSHOT_SELECT)
    .eq("user_id", currentUser.id)
    .eq("period_type", periodType)
    .order("period_key", { ascending: false });
  if (limit) {
    query = query.limit(limit);
  }
  const { data, error } = await query;
  if (error) {
    throw error;
  }
  return data || [];
}

async function fetchPortfolioDailyCapitalRows() {
  const { data, error } = await db
    .from("portfolio_period_snapshots")
    .select(DAILY_CAPITAL_SELECT)
    .eq("user_id", currentUser.id)
    .eq("period_type", "day")
    .order("period_key", { ascending: false })
    .limit(DAILY_CAPITAL_CHART_LIMIT);
  if (error) {
    throw error;
  }
  return data || [];
}

function setPortfolioDailyCapital(rows, sourceUpdatedAt) {
  const normalizedRows = rows
    .map((row) => ({
      date: String(row.period_date || row.date || row.period_key || row.key || "").slice(0, 10),
      invested: Number(row.invested) || 0,
      value: row.value !== null && row.value !== undefined && row.value !== "" && Number.isFinite(Number(row.value))
        ? Number(row.value) : null,
      missing: Number(row.missing) || 0
    }))
    .filter((row) => /^\d{4}-\d{2}-\d{2}$/.test(row.date))
    .sort((a, b) => a.date.localeCompare(b.date));
  portfolioDailyCapital = {
    loaded: normalizedRows.length > 0,
    sourceUpdatedAt: sourceUpdatedAt || null,
    rows: normalizedRows
  };
}

async function loadPortfolioPeriodSnapshots() {
  if (!db || !currentUser) {
    resetPortfolioSnapshots();
    return;
  }
  try {
    const [yearRows, monthRows, weekRows, dayRows, dailyCapitalRows] = await Promise.all([
      fetchPortfolioSnapshotRows("year", ANNUAL_PERIOD_DISPLAY_LIMIT),
      fetchPortfolioSnapshotRows("month", PERIOD_DISPLAY_LIMIT),
      fetchPortfolioSnapshotRows("week", PERIOD_DISPLAY_LIMIT),
      fetchPortfolioSnapshotRows("day", DAILY_PERIOD_DISPLAY_LIMIT),
      fetchPortfolioDailyCapitalRows()
    ]);
    const rows = [...yearRows, ...monthRows, ...weekRows, ...dayRows];
    const hasLegacySnapshots = yearRows.length === 0 && (monthRows.length > 0 || weekRows.length > 0 || dayRows.length > 0);
    portfolioPeriodSnapshots = {
      loaded: !hasLegacySnapshots,
      supported: true,
      sourceUpdatedAt: rows[0]?.source_updated_at || null,
      years: periodMapFromSnapshotRows(yearRows, "year"),
      months: periodMapFromSnapshotRows(monthRows, "month"),
      weeks: periodMapFromSnapshotRows(weekRows, "week"),
      days: periodMapFromSnapshotRows(dayRows, "day")
    };
    setPortfolioDailyCapital(dailyCapitalRows, dailyCapitalRows[0]?.source_updated_at || null);
  } catch (_error) {
    portfolioPeriodSnapshots = {
      loaded: false,
      supported: false,
      sourceUpdatedAt: null,
      years: new Map(),
      months: new Map(),
      weeks: new Map(),
      days: new Map()
    };
    portfolioDailyCapital = {
      loaded: false,
      sourceUpdatedAt: null,
      rows: []
    };
  }
}

function snapshotRowsFromSummary(summary, sourceUpdatedAt = portfolioSnapshotSource()) {
  const rows = [];
  const pushRows = (periodType, periods) => {
    periods.forEach((item) => {
      rows.push({
        user_id: currentUser.id,
        period_type: periodType,
        period_key: item.key,
        period_date: item.date || null,
        invested: item.invested || 0,
        value: item.value || 0,
        profit: item.profit || 0,
        valued: item.valued || 0,
        missing: item.missing || 0,
        details: item.details || [],
        source_updated_at: sourceUpdatedAt
      });
    });
  };
  pushRows("year", summary.years);
  pushRows("month", summary.months);
  pushRows("week", summary.weeks);
  pushRows("day", summary.days);
  return rows;
}

async function savePortfolioPeriodSnapshots(summary) {
  if (!db || !currentUser || !portfolioPeriodSnapshots.supported) {
    return;
  }
  if (portfolioSnapshotsSaving) {
    portfolioSnapshotsSaveQueued = true;
    return;
  }
  portfolioSnapshotsSaving = true;
  const sourceUpdatedAt = portfolioSnapshotSource();
  const rows = snapshotRowsFromSummary(summary, sourceUpdatedAt);
  try {
    const deleteResult = await db.from("portfolio_period_snapshots").delete().eq("user_id", currentUser.id);
    if (deleteResult.error) {
      throw deleteResult.error;
    }
    for (let index = 0; index < rows.length; index += 500) {
      const { error } = await db.from("portfolio_period_snapshots").insert(rows.slice(index, index + 500));
      if (error) {
        throw error;
      }
    }
    if (portfolioSnapshotSource() === sourceUpdatedAt) {
      portfolioPeriodSnapshots = {
        loaded: true,
        supported: true,
        sourceUpdatedAt,
        years: recentPeriodMapFromSummaryMap(summary.years, ANNUAL_PERIOD_DISPLAY_LIMIT),
        months: recentPeriodMapFromSummaryMap(summary.months, PERIOD_DISPLAY_LIMIT),
        weeks: recentPeriodMapFromSummaryMap(summary.weeks, PERIOD_DISPLAY_LIMIT),
        days: recentPeriodMapFromSummaryMap(summary.days, DAILY_PERIOD_DISPLAY_LIMIT)
      };
      portfolioSnapshotsDirty = false;
      renderTwiiTrendChart();
    } else {
      portfolioSnapshotsDirty = true;
    }
  } catch (_error) {
    portfolioPeriodSnapshots.supported = false;
  } finally {
    portfolioSnapshotsSaving = false;
    if (portfolioSnapshotsSaveQueued && portfolioPeriodSnapshots.supported) {
      portfolioSnapshotsSaveQueued = false;
      void rebuildPortfolioSnapshots();
    }
  }
}

async function rebuildPortfolioSnapshots() {
  if (!db || !currentUser || !portfolioPeriodSnapshots.supported || !purchases.length) {
    return;
  }
  if (!(await loadMonthlyNavData())) {
    return;
  }
  const summary = portfolioSummary({ includePeriods: true });
  setPortfolioDailyCapital([...summary.days.values()], portfolioSnapshotSource());
  await savePortfolioPeriodSnapshots(summary);
  if (!portfolioPeriodsLoading) {
    renderPurchases({ includePeriods: true });
  }
}

function markPortfolioSnapshotsDirty() {
  portfolioSnapshotsDirty = true;
  portfolioDailyCapital = {
    loaded: false,
    sourceUpdatedAt: null,
    rows: []
  };
  renderTwiiTrendChart();
}

function renderPeriodDetailsContent(details) {
  if (!details?.length) {
    return "";
  }
  const rows = [...details].sort((a, b) => Math.abs(Number(b.profit) || 0) - Math.abs(Number(a.profit) || 0));
  return rows
    .map((detail) => {
      const profit = Number(detail.profit);
      const hasProfit = detail.profit !== null && detail.profit !== undefined && Number.isFinite(profit);
      const profitClass = hasProfit ? (profit >= 0 ? "up" : "down") : "";
      const navText =
        detail.startNav && detail.endNav ? `${moneyNumber(detail.startNav)} -> ${moneyNumber(detail.endNav)}` : "缺淨值";
      const navDateText = detail.navDate && detail.navDate !== detail.date
        ? ` / 淨值截至 ${escapeHtml(detail.navDate)}`
        : "";
      return `
        <div class="period-detail-row">
          <span>${escapeHtml(detail.name || "未命名基金")}</span>
          <small>本${compactTwdWan(detail.invested)} / 現${detail.value === null ? "缺" : compactTwdWan(detail.value)} / ${navText}${detail.date ? ` / ${escapeHtml(detail.date)}` : ""}${navDateText}</small>
          <strong class="${profitClass}">${hasProfit ? twd(profit) : "缺資料"}</strong>
        </div>
      `;
    })
    .join("");
}

function periodDetailButton(key, label, className) {
  return `<button class="period-profit-button ${className}" type="button" data-period-detail="${escapeHtml(key)}">${label}</button>`;
}

function periodDisplayLabel(item, periodType) {
  if (periodType === "year") {
    return item.key;
  }
  if (periodType === "week" || periodType === "day") {
    return item.date ? item.date.slice(5).replace("-", "/") : item.key;
  }
  return item.key === "未填日期" ? item.key : item.key.slice(5);
}

function periodDetailTitleLabel(item, periodType) {
  if (periodType === "year") {
    return `${item.key} 年`;
  }
  if (periodType === "week" || periodType === "day") {
    return item.date || item.key;
  }
  return item.key === "未填日期" ? item.key : item.key.replace("-", "/");
}

function periodHistoryYear(item, periodType) {
  if (periodType === "week" || periodType === "day") {
    return String(item.date || item.key || "").slice(0, 4) || "未填日期";
  }
  return String(item.key || "").slice(0, 4) || "未填日期";
}

function periodHistoryTitle(periodType) {
  if (periodType === "year") {
    return "每年歷史";
  }
  if (periodType === "day") {
    return "每天歷史";
  }
  return periodType === "month" ? "每月歷史" : "每週歷史";
}

function renderPeriodRow(item, periodType) {
  const profit = item.profit || 0;
  const percent = item.invested > 0 && item.valued > 0 ? (profit / item.invested) * 100 : null;
  const profitClass = profit >= 0 ? "up" : "down";
  const label = periodDisplayLabel(item, periodType);
  const investedText = compactTwdWan(item.invested);
  const valueText = item.valued ? compactTwdWan(item.value) : "缺";
  const detailKey = `${periodType}:${item.key}`;
  const profitLabel = item.valued ? `${twd(profit)} ${percent === null ? "" : `(${formatPercent(percent)})`}` : "-";
  periodDetailStore.set(detailKey, {
    title: `${periodDetailTitleLabel(item, periodType)} 明細`,
    details: item.details || []
  });
  return `
    <div class="period-row">
      <p>
        <span class="period-text">
          <span class="period-prefix">${escapeHtml(label)}：</span>
          <span class="period-amounts">
            <span>本${escapeHtml(investedText)} /</span>
            <span>現${escapeHtml(valueText)}</span>
          </span>
        </span>
        ${periodDetailButton(detailKey, profitLabel, profitClass)}
      </p>
      ${periodType === "day" && item.missing ? `<small>缺 ${item.missing} 筆當日淨值</small>` : ""}
    </div>
  `;
}

function renderPeriodHistoryContent(rows, periodType) {
  if (periodType === "year") {
    return rows.map((item) => renderPeriodRow(item, periodType)).join("");
  }
  const groups = new Map();
  rows.forEach((item) => {
    const year = periodHistoryYear(item, periodType);
    const items = groups.get(year) || [];
    items.push(item);
    groups.set(year, items);
  });
  return [...groups.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([year, items], index) => `
      <details class="period-year" ${index === 0 ? "open" : ""}>
        <summary>${escapeHtml(year)} 年（${items.length} 筆）</summary>
        ${items.map((item) => renderPeriodRow(item, periodType)).join("")}
      </details>
    `)
    .join("");
}

async function loadPortfolioPeriodHistory(periodType) {
  if (!db || !currentUser) {
    return null;
  }
  try {
    const sourceUpdatedAt = portfolioSnapshotSource();
    const rows = await fetchPortfolioSnapshotRows(periodType);
    const currentRows = rows.filter((row) => row.source_updated_at === sourceUpdatedAt);
    const periodRows = [...periodMapFromSnapshotRows(currentRows, periodType).values()].sort((a, b) =>
      b.key.localeCompare(a.key)
    );
    const data = {
      loaded: true,
      title: periodHistoryTitle(periodType),
      html: periodRows.length ? renderPeriodHistoryContent(periodRows, periodType) : "<p>目前沒有可用的歷史明細。</p>",
      count: periodRows.length
    };
    periodHistoryStore.set(periodType, data);
    return data;
  } catch (_error) {
    return {
      loaded: true,
      title: periodHistoryTitle(periodType),
      html: "<p>讀取歷史明細失敗，請稍後再試。</p>",
      count: 0
    };
  }
}

function ensurePeriodDetailModal() {
  let modal = document.querySelector("#periodDetailModal");
  if (modal) {
    return modal;
  }
  modal = document.createElement("div");
  modal.id = "periodDetailModal";
  modal.className = "period-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="period-modal-panel" role="dialog" aria-modal="true" aria-labelledby="periodDetailTitle">
      <button class="period-modal-close" type="button" aria-label="關閉">×</button>
      <h3 id="periodDetailTitle"></h3>
      <div class="period-modal-body"></div>
    </div>
  `;
  modal.addEventListener("click", (event) => {
    const detailButton = event.target.closest("[data-period-detail]");
    if (detailButton) {
      showPeriodDetailModal(detailButton.dataset.periodDetail);
      return;
    }
    if (event.target === modal || event.target.closest(".period-modal-close")) {
      hidePeriodDetailModal();
    }
  });
  document.body.appendChild(modal);
  return modal;
}

function showPeriodDetailModal(key) {
  const data = periodDetailStore.get(key);
  if (!data) {
    return;
  }
  const modal = ensurePeriodDetailModal();
  modal.querySelector("#periodDetailTitle").textContent = data.title;
  modal.querySelector(".period-modal-body").innerHTML = renderPeriodDetailsContent(data.details);
  modal.hidden = false;
}

async function showPeriodHistoryModal(key) {
  let data = periodHistoryStore.get(key);
  if (!data || !data.loaded) {
    const title = periodHistoryTitle(key);
    const modal = ensurePeriodDetailModal();
    modal.querySelector("#periodDetailTitle").textContent = title;
    modal.querySelector(".period-modal-body").innerHTML = "<p>讀取歷史明細中...</p>";
    modal.hidden = false;
    data = await loadPortfolioPeriodHistory(key);
  }
  if (!data) {
    return;
  }
  const modal = ensurePeriodDetailModal();
  modal.querySelector("#periodDetailTitle").textContent = data.title;
  modal.querySelector(".period-modal-body").innerHTML = data.html;
  modal.hidden = false;
}

function hidePeriodDetailModal() {
  const modal = document.querySelector("#periodDetailModal");
  if (modal) {
    modal.hidden = true;
  }
}

function fundBoxEventLabel(type) {
  const labels = {
    trailing_breakdown: "跌破"
  };
  return labels[type] || "";
}

function fundBoxVisibleWindow(rows, months, requestedEndIndex) {
  const endIndex = Math.min(rows.length - 1, Math.max(0, Number.isFinite(requestedEndIndex) ? requestedEndIndex : rows.length - 1));
  const endDate = new Date(`${rows[endIndex]?.date || ""}T00:00:00Z`);
  const cutoff = new Date(endDate);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - months);
  const cutoffValue = cutoff.toISOString().slice(0, 10);
  let startIndex = 0;
  for (let index = endIndex; index >= 0; index -= 1) {
    if (rows[index].date < cutoffValue) {
      startIndex = index + 1;
      break;
    }
  }
  return {
    startIndex,
    endIndex,
    rows: rows.slice(startIndex, endIndex + 1)
  };
}

function fundBoxChart(entry, options = {}) {
  const { analysis } = entry;
  const holdingDecision = window.FundBox?.holdingDecision?.(analysis);
  const rows = analysis.rows || [];
  if (!rows.length) {
    return '<div class="fund-box-chart-empty">每日淨值資料不足，暫時無法繪圖。</div>';
  }
  const months = Number(options.months) === 4 ? 4 : 2;
  const windowData = fundBoxVisibleWindow(rows, months, options.endIndex);
  const visibleRows = windowData.rows;
  const atStart = windowData.startIndex === 0;
  const atEnd = windowData.endIndex === rows.length - 1;
  const width = Math.max(290, Math.floor(Number(options.width) || 360));
  const height = width < 440 ? 268 : 300;
  const padding = { top: 28, right: 14, bottom: 38, left: width < 440 ? 56 : 58 };
  const intersectingSegments = (analysis.segments || []).filter(
    (segment) => segment.endIndex >= windowData.startIndex && segment.startIndex <= windowData.endIndex
  );
  const values = visibleRows.map((row) => row.nav);
  intersectingSegments.forEach((segment) => values.push(segment.top, segment.bottom));
  if (atEnd && Number(holdingDecision?.bottom) > 0) {
    values.push(Number(holdingDecision.bottom));
  }
  const minimumValue = Math.min(...values);
  const maximumValue = Math.max(...values);
  const domainPadding = Math.max((maximumValue - minimumValue) * 0.08, maximumValue * 0.01);
  const minimum = Math.max(0, minimumValue - domainPadding);
  const maximum = maximumValue + domainPadding;
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const x = (index) => padding.left + ((index - windowData.startIndex) / Math.max(1, visibleRows.length - 1)) * plotWidth;
  const y = (value) => padding.top + (1 - (value - minimum) / Math.max(0.0001, maximum - minimum)) * plotHeight;
  const navPath = visibleRows
    .map((row, index) => `${index ? "L" : "M"}${x(windowData.startIndex + index).toFixed(1)} ${y(row.nav).toFixed(1)}`)
    .join(" ");
  const trailingPoints = visibleRows.map((_row, localIndex) => {
    const rowIndex = windowData.startIndex + localIndex;
    const segment = [...(analysis.segments || [])]
      .reverse()
      .find((item) => item.startIndex <= rowIndex && item.endIndex >= rowIndex);
    return segment
      ? { x: x(rowIndex), top: y(segment.top), bottom: y(segment.bottom) }
      : null;
  }).filter(Boolean);
  const trailingTopPath = trailingPoints
    .map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(1)} ${point.top.toFixed(1)}`)
    .join(" ");
  const trailingBottomPath = trailingPoints
    .map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(1)} ${point.bottom.toFixed(1)}`)
    .join(" ");
  const trailingBandPath = trailingPoints.length
    ? `${trailingTopPath} ${[...trailingPoints]
        .reverse()
        .map((point) => `L${point.x.toFixed(1)} ${point.bottom.toFixed(1)}`)
        .join(" ")} Z`
    : "";
  const segments = intersectingSegments
    .map((segment) => {
      const visibleStart = Math.max(segment.startIndex, windowData.startIndex);
      const visibleEnd = Math.min(Math.max(segment.startIndex, segment.endIndex), windowData.endIndex);
      const left = x(visibleStart);
      const right = visibleRows.length === 1 ? width - padding.right : x(visibleEnd);
      const top = y(segment.top);
      const bottom = y(segment.bottom);
      const segmentKey = `${segment.startIndex}-${segment.kind}`;
      const selected = options.selectedSegmentKey === segmentKey;
      const className = `fund-box-rect ${segment.kind}${segment.current ? " current" : " historical"}${selected ? " selected" : ""}`;
      const kindLabel = `${segment.current ? "目前" : "先前"}20%移動箱`;
      const detailLabel = `${kindLabel}，箱頂 ${moneyNumber(segment.top)}，箱底 ${moneyNumber(segment.bottom)}`;
      return `
        <rect class="${className}" data-fund-box-segment="${escapeHtml(segmentKey)}" tabindex="0" role="button" aria-label="${escapeHtml(detailLabel)}" x="${left.toFixed(1)}" y="${top.toFixed(1)}" width="${Math.max(3, right - left).toFixed(1)}" height="${Math.max(2, bottom - top).toFixed(1)}"></rect>
      `;
    })
    .join("");
  const selectedSegment = intersectingSegments.find(
    (segment) => `${segment.startIndex}-${segment.kind}` === options.selectedSegmentKey
  );
  const selectedSegmentPopover = selectedSegment
    ? `
      <div class="fund-box-segment-popover" role="status">
        <button type="button" data-fund-box-segment-close aria-label="關閉箱子資料" title="關閉">×</button>
        <strong>${selectedSegment.current ? "目前" : "先前"}20%移動箱</strong>
        <span>箱頂 ${escapeHtml(moneyNumber(selectedSegment.top))}</span>
        <span>箱底 ${escapeHtml(moneyNumber(selectedSegment.bottom))}</span>
      </div>
    `
    : "";
  const visibleEventTypes = new Set(["trailing_breakdown"]);
  const events = (analysis.events || [])
    .filter(
      (event) => visibleEventTypes.has(event.type) && event.index >= windowData.startIndex && event.index <= windowData.endIndex
    )
    .map((event) => {
      const label = fundBoxEventLabel(event.type);
      const eventX = x(event.index);
      const eventY = y(event.nav);
      return `
        <circle class="fund-box-event ${escapeHtml(event.type)}" cx="${eventX.toFixed(1)}" cy="${eventY.toFixed(1)}" r="4"></circle>
        <text class="fund-box-event-label" x="${eventX.toFixed(1)}" y="${Math.max(12, eventY - 8).toFixed(1)}" text-anchor="middle">${escapeHtml(label)}</text>
      `;
    })
    .join("");
  const purchaseMarkers = entry.purchases
    .map((purchase, markerIndex) => {
      const index = rows.findIndex((row) => row.date >= purchase.buy_date);
      if (index < windowData.startIndex || index > windowData.endIndex) {
        return "";
      }
      const markerX = x(index);
      return `
        <line class="fund-box-buy-line" x1="${markerX.toFixed(1)}" y1="${padding.top}" x2="${markerX.toFixed(1)}" y2="${height - padding.bottom}"></line>
        <text class="fund-box-buy-label" x="${markerX.toFixed(1)}" y="${height - padding.bottom + 14 + (markerIndex % 2) * 12}" text-anchor="middle">買</text>
      `;
    })
    .join("");
  const stopBottom = atEnd ? Number(holdingDecision?.bottom) : 0;
  const currentTrailingSegment = (analysis.segments || []).find((segment) => segment.current);
  const stopStartIndex = currentTrailingSegment
    ? Math.max(windowData.startIndex, currentTrailingSegment.startIndex)
    : windowData.startIndex;
  const stopLine = stopBottom > 0
    ? `
      <line class="fund-box-stop-line" x1="${x(stopStartIndex).toFixed(1)}" y1="${y(stopBottom).toFixed(1)}" x2="${width - padding.right}" y2="${y(stopBottom).toFixed(1)}"></line>
      <text class="fund-box-stop-label" x="${width - padding.right}" y="${Math.max(14, y(stopBottom) - 6).toFixed(1)}" text-anchor="end">20%箱底 ${escapeHtml(moneyNumber(stopBottom))}</text>
    `
    : "";
  const dateLabel = (value) => String(value || "").slice(5).replace("-", "/");
  return `
    <div class="fund-box-chart-toolbar">
      <div class="fund-box-range-tabs" aria-label="圖表顯示期間">
        <button type="button" data-fund-box-months="2" class="${months === 2 ? "active" : ""}">2月</button>
        <button type="button" data-fund-box-months="4" class="${months === 4 ? "active" : ""}">4月</button>
      </div>
      <div class="fund-box-chart-nav">
        <button type="button" data-fund-box-shift="older" aria-label="查看更早區間" title="查看更早區間" ${atStart ? "disabled" : ""}>‹</button>
        <button type="button" data-fund-box-shift="newer" aria-label="查看較新區間" title="查看較新區間" ${atEnd ? "disabled" : ""}>›</button>
      </div>
    </div>
    <div class="fund-box-chart-wrap" data-visible-count="${visibleRows.length}">
      <svg class="fund-box-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(entry.name)} ${escapeHtml(visibleRows[0].date)} 至 ${escapeHtml(visibleRows.at(-1).date)}淨值與箱型">
        <line class="fund-box-grid" x1="${padding.left}" y1="${y(maximumValue).toFixed(1)}" x2="${width - padding.right}" y2="${y(maximumValue).toFixed(1)}"></line>
        <line class="fund-box-grid" x1="${padding.left}" y1="${y(minimumValue).toFixed(1)}" x2="${width - padding.right}" y2="${y(minimumValue).toFixed(1)}"></line>
        ${trailingBandPath ? `<path class="fund-box-trailing-band" d="${trailingBandPath}"></path>` : ""}
        ${trailingTopPath ? `<path class="fund-box-trailing-bound" d="${trailingTopPath}"></path>` : ""}
        ${trailingBottomPath ? `<path class="fund-box-trailing-bound bottom" d="${trailingBottomPath}"></path>` : ""}
        ${segments}
        ${stopLine}
        ${purchaseMarkers}
        <path class="fund-box-nav-line" d="${navPath}"></path>
        ${events}
        <text class="fund-box-axis-label" x="${padding.left}" y="${height - 8}" text-anchor="start">${escapeHtml(dateLabel(visibleRows[0].date))}</text>
        <text class="fund-box-axis-label" x="${width - padding.right}" y="${height - 8}" text-anchor="end">${escapeHtml(dateLabel(visibleRows.at(-1).date))}</text>
        <text class="fund-box-axis-label" x="${padding.left - 6}" y="${y(maximumValue).toFixed(1)}" text-anchor="end">${escapeHtml(moneyNumber(maximumValue))}</text>
        <text class="fund-box-axis-label" x="${padding.left - 6}" y="${y(minimumValue).toFixed(1)}" text-anchor="end">${escapeHtml(moneyNumber(minimumValue))}</text>
      </svg>
      ${selectedSegmentPopover}
    </div>
    <div class="fund-box-legend" aria-label="箱型圖例">
      <span><i class="nav"></i>${entry.distributing && entry.adjusted ? "還原淨值" : "淨值"}</span>
      <span><i class="trailing"></i>20%移動箱</span>
      ${stopBottom > 0 ? '<span><i class="stop"></i>目前箱底</span>' : ""}
    </div>
  `;
}

function renderFundBoxChartSection(section, entry, state) {
  const width = Math.max(290, Math.floor(section.clientWidth || 360));
  section.innerHTML = fundBoxChart(entry, { ...state, width });
}

function setupFundBoxChart(section, entry) {
  const rows = entry.analysis.rows || [];
  const state = { months: 2, endIndex: Math.max(0, rows.length - 1), selectedSegmentKey: null };
  let pointerDrag = null;
  let renderFrame = 0;
  let suppressSegmentClickUntil = 0;
  const render = () => {
    renderFundBoxChartSection(section, entry, state);
    if (pointerDrag) {
      section.querySelector(".fund-box-chart-wrap")?.classList.add("dragging");
    }
  };
  const scheduleRender = () => {
    if (renderFrame) {
      return;
    }
    renderFrame = requestAnimationFrame(() => {
      renderFrame = 0;
      render();
    });
  };
  const shiftWindow = (direction, amount = null) => {
    const windowData = fundBoxVisibleWindow(rows, state.months, state.endIndex);
    const pageSize = amount || Math.max(5, windowData.rows.length - 5);
    state.endIndex = Math.min(rows.length - 1, Math.max(0, state.endIndex + direction * pageSize));
    render();
  };

  section.addEventListener("click", (event) => {
    const closeSegmentButton = event.target.closest("[data-fund-box-segment-close]");
    if (closeSegmentButton) {
      state.selectedSegmentKey = null;
      render();
      return;
    }
    const rangeButton = event.target.closest("[data-fund-box-months]");
    if (rangeButton) {
      state.months = Number(rangeButton.dataset.fundBoxMonths) === 4 ? 4 : 2;
      render();
      return;
    }
    const shiftButton = event.target.closest("[data-fund-box-shift]");
    if (shiftButton && !shiftButton.disabled) {
      shiftWindow(shiftButton.dataset.fundBoxShift === "older" ? -1 : 1);
      return;
    }
    const segment = event.target.closest("[data-fund-box-segment]");
    if (segment && Date.now() >= suppressSegmentClickUntil) {
      state.selectedSegmentKey = segment.dataset.fundBoxSegment;
      render();
    }
  });

  section.addEventListener("keydown", (event) => {
    const segment = event.target.closest("[data-fund-box-segment]");
    if (segment && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      state.selectedSegmentKey = segment.dataset.fundBoxSegment;
      render();
    }
  });

  section.addEventListener("pointerdown", (event) => {
    const wrap = event.target.closest(".fund-box-chart-wrap");
    if (!wrap || event.target.closest(".fund-box-segment-popover") || event.button > 0) {
      return;
    }
    pointerDrag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      width: Math.max(1, wrap.clientWidth),
      visibleCount: Math.max(2, Number(wrap.dataset.visibleCount) || 20),
      endIndex: state.endIndex,
      moved: false
    };
    section.setPointerCapture(event.pointerId);
    wrap.classList.add("dragging");
  });

  section.addEventListener("pointermove", (event) => {
    if (!pointerDrag || event.pointerId !== pointerDrag.pointerId) {
      return;
    }
    const dayWidth = pointerDrag.width / Math.max(1, pointerDrag.visibleCount - 1);
    if (Math.abs(event.clientX - pointerDrag.startX) > 6) {
      pointerDrag.moved = true;
    }
    const dayDelta = Math.round((event.clientX - pointerDrag.startX) / dayWidth);
    const nextEndIndex = Math.min(rows.length - 1, Math.max(0, pointerDrag.endIndex - dayDelta));
    if (nextEndIndex !== state.endIndex) {
      event.preventDefault();
      state.endIndex = nextEndIndex;
      scheduleRender();
    }
  });

  const endPointer = (event) => {
    if (!pointerDrag || event.pointerId !== pointerDrag.pointerId) {
      return;
    }
    if (section.hasPointerCapture(event.pointerId)) {
      section.releasePointerCapture(event.pointerId);
    }
    if (pointerDrag.moved) {
      suppressSegmentClickUntil = Date.now() + 400;
    }
    const needsFinalRender = Boolean(renderFrame);
    if (renderFrame) {
      cancelAnimationFrame(renderFrame);
      renderFrame = 0;
    }
    pointerDrag = null;
    if (needsFinalRender) {
      render();
    } else {
      section.querySelector(".fund-box-chart-wrap")?.classList.remove("dragging");
    }
  };
  section.addEventListener("pointerup", endPointer);
  section.addEventListener("pointercancel", endPointer);

  if (typeof ResizeObserver === "function") {
    const resizeObserver = new ResizeObserver(() => scheduleRender());
    resizeObserver.observe(section);
    section._fundBoxResizeObserver = resizeObserver;
  }
  render();
}

function fundBoxCurrentCalculation(entry) {
  const { analysis } = entry;
  const lines = [];
  if (analysis.top && analysis.bottom) {
    lines.push(`追蹤起點：${analysis.trackingStartDate || entry.trackingStartDate || "-"}；${entry.grouped ? "這組目前持有的買入紀錄使用一套整體箱子。" : "這筆買入紀錄使用自己的箱子。"}`);
    lines.push(`箱頂採持有期間最高${entry.distributing && entry.adjusted ? "還原" : ""}淨值 ${moneyNumber(analysis.top)}（${analysis.peakDate || "-"}）。`);
    lines.push(`20%箱底：${moneyNumber(analysis.top)} × 80% = ${moneyNumber(analysis.bottom)}。`);
    if (analysis.liveStatus === "trailing_breakdown") {
      lines.push(`最新淨值相對箱底：${moneyNumber(analysis.latest.nav)} ÷ ${moneyNumber(analysis.bottom)} - 1 = ${fundBoxPercent(analysis.difference)}；網站只提醒，由你判斷是否贖回。`);
    } else {
      lines.push(`最新淨值仍高於箱底 ${fundBoxPercent(analysis.difference)}；箱子不因下跌而往下移。`);
    }
  }
  return lines.length
    ? `<ol class="fund-box-calculation">${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ol>`
    : '<p class="fund-box-muted">目前沒有可用的持有淨值，暫時無法建立20%移動箱。</p>';
}

function renderFundBoxDetail(entry) {
  const { analysis } = entry;
  const entryDecision = window.FundBox?.buyDecision?.(analysis) || {
    label: "低點無法判斷",
    detail: "箱型判斷尚未載入。",
    tone: "muted"
  };
  const holdingDecision = window.FundBox?.holdingDecision?.(analysis) || {
    label: "持有無法判斷",
    detail: "箱型判斷尚未載入。",
    tone: "muted"
  };
  const latestDate = analysis.latest?.date || "-";
  const latestNav = analysis.latest ? moneyNumber(analysis.latest.nav) : "-";
  const statusText = fundBoxStatusText(analysis);
  const dividendStatus = entry.distributing ? (entry.adjusted ? "已使用還原淨值" : "配息未還原") : "不配息／累積型";
  const persistenceStatus = currentUser && fundTrailingBoxesSupported
    ? "最高淨值會保存至你的帳號"
    : "最高淨值目前未寫入帳號；請勿把本頁當成持久紀錄";
  const blockedNotice =
    analysis.status === "distribution_unadjusted"
      ? `<p class="fund-box-notice danger">${escapeHtml(analysis.distributionReason || "配息資料尚未取得")}。暫停箱型判斷，避免把除息誤判成跌破；下次雲端更新取得完整資料後會自動恢復。</p>`
      : analysis.status === "stale"
        ? `<p class="fund-box-notice danger">最新歷史淨值停在 ${escapeHtml(latestDate)}，已超過 7 天，因此暫停產生新訊號。</p>`
        : analysis.status === "insufficient"
          ? `<p class="fund-box-notice">目前沒有足夠的有效淨值，暫時無法建立20%移動箱。</p>`
          : "";
  const bootstrapNotice = entry.bootstrapLimited
    ? `<p class="fund-box-notice">完整每日淨值從 ${escapeHtml(entry.exactHistoryStartDate)} 起可取得；更早區間以買入淨值、週底與月底淨值補足，可能漏掉週中高點。從現在起抓到的新高會保存在你的帳號。</p>`
    : "";
  return `
    <div class="fund-box-current">
      <div class="fund-box-action ${escapeHtml(entryDecision.tone)}">
        <span>買點判斷</span>
        <strong>${escapeHtml(entryDecision.label)}</strong>
        <small>${escapeHtml(entryDecision.detail)}</small>
      </div>
      <div class="fund-box-action ${escapeHtml(holdingDecision.tone)}">
        <span>賣點判斷</span>
        <strong>${escapeHtml(holdingDecision.label)}</strong>
        <small>${escapeHtml(holdingDecision.detail)}</small>
      </div>
      <small class="fund-box-technical-status">技術狀態：${escapeHtml(statusText)}</small>
      <small>最新淨值 ${escapeHtml(latestNav)}｜${escapeHtml(latestDate)}</small>
    </div>
    ${blockedNotice}
    ${bootstrapNotice}
    ${entry.distributing && entry.adjusted ? '<p class="fund-box-notice">箱型圖使用配息還原淨值，已換算至最新淨值基準；箱頂、箱底可直接對照最新淨值。除息會調整歷史刻度，不代表虧損，也不會改動你的單位數或損益紀錄。</p>' : ""}
    <section class="fund-box-chart-section" aria-label="箱型圖"></section>
    <section class="fund-box-method">
      <h4>${entry.grouped ? "整體箱怎麼算" : "這檔基金怎麼算"}</h4>
      ${fundBoxCurrentCalculation(entry)}
    </section>
    <section class="fund-box-method">
      <h4>完整邏輯與算法</h4>
      <ol>
        <li>進場仍採「幾個月低點」參考：使用現有每日淨值尋找區間最低點。</li>
        <li>目前淨值回到期間低點上方 5% 內，而且低點後連續 3 個交易日不再破底，才顯示「低點區可分批」。</li>
        <li>${entry.grouped ? "整體箱從這組目前仍持有的最早買入日開始，採期間最高淨值建立20%移動箱；單筆與定期定額分開計算。買入明細仍保留各筆自己的箱子。" : "每筆買入紀錄各自使用一套20%移動箱；即使基金相同，也從各自的買入日期與買入淨值開始計算。"}</li>
        <li>箱頂是這次持有週期開始後曾出現的最高淨值；淨值創新高時，箱頂立即上移，不等待三日確認。</li>
        <li>箱底永遠等於箱頂 × 80%，因此箱寬固定20%；同一還原基準下箱頂與箱底只能上升。除息換算刻度不是降低停損標準。</li>
        <li>基金上漲時不顯示停利，也不自動賣出再買回，讓資金持續留在原基金。</li>
        <li>最新淨值第一次等於或低於箱底就顯示「跌破箱底」；這只是醒目提醒，不會自動贖回或新增賣出紀錄。</li>
        <li>最高淨值與日期保存在你的帳號資料庫；重新整理或圖表只載入近期資料時，既有箱頂不會因此消失。</li>
        <li>${entry.grouped ? "賣出後整體箱只納入仍持有的批次；最早買入批次改變時，改從剩餘最早買入日追蹤。各筆買入自己的箱子不受影響。" : "某筆紀錄賣出後只清除該筆箱子，不影響同基金的其他持有紀錄；日後新增買入會建立新箱子。"}</li>
        <li>資料超過7天未更新時暫停新的跌破判斷，但保留最後箱頂與箱底供查看。</li>
        <li>圖表可選2個月或4個月並左右移動；這些操作只改變畫面，不會重設最高淨值。</li>
        <li>配息型依確切基金代碼取得除息日與每單位息值；對除息日前的淨值乘以「除息日淨值 ÷（除息日淨值＋每單位配息）」，多次配息連乘。這是配息再投入的報酬比較基準，不表示你實際再投入。</li>
        <li>只調整買入日之後、最新淨值日以前（含當日）的除息；除息日買入不加回當次配息。保存的是高點當日原始淨值，重新整理再換算，不會重複扣息。</li>
        <li>配息紀錄未涵蓋買入日、缺除息日淨值，或最新淨值超過配息查核日期時，暫停箱型訊號，不猜測未取得的配息。</li>
        <li>所有箱型與跌破狀態只供你判斷，不構成買賣建議，也不會代替你操作交易。</li>
      </ol>
    </section>
    <section class="fund-box-data">
      <h4>資料說明</h4>
      <p>算法：基金箱型 v${escapeHtml(analysis.version || window.FundBox?.VERSION || "-")}</p>
      <p>資料：${escapeHtml(monthlyNavMeta.source || "MoneyDJ 每日淨值")}</p>
      <p>區間：${escapeHtml(analysis.rows[0]?.date || "-")} 至 ${escapeHtml(latestDate)}｜${analysis.rows.length} 筆</p>
      <p>每日淨值精確涵蓋：${escapeHtml(entry.exactHistoryStartDate || "尚未取得")}起；更早資料僅作補足</p>
      <p>追蹤起點：${escapeHtml(analysis.trackingStartDate || entry.trackingStartDate || "-")}｜${escapeHtml(persistenceStatus)}</p>
      <p>配息處理：${escapeHtml(dividendStatus)}</p>
    </section>
  `;
}

function ensureFundBoxModal() {
  let modal = document.querySelector("#fundBoxModal");
  if (modal) {
    return modal;
  }
  modal = document.createElement("div");
  modal.id = "fundBoxModal";
  modal.className = "period-modal fund-box-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="period-modal-panel fund-box-modal-panel" role="dialog" aria-modal="true" aria-labelledby="fundBoxTitle">
      <button class="period-modal-close" type="button" aria-label="關閉">×</button>
      <h3 id="fundBoxTitle"></h3>
      <div class="period-modal-body fund-box-modal-body"></div>
    </div>
  `;
  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.closest(".period-modal-close")) {
      hideFundBoxModal();
    }
  });
  document.body.appendChild(modal);
  return modal;
}

function showFundBoxModal(key) {
  const entry = fundBoxStore.get(key);
  if (!entry) {
    return;
  }
  const modal = ensureFundBoxModal();
  modal.querySelector("#fundBoxTitle").textContent = displayFundName(entry.name) || entry.name;
  modal.querySelector(".fund-box-chart-section")?._fundBoxResizeObserver?.disconnect();
  modal.querySelector(".fund-box-modal-body").innerHTML = renderFundBoxDetail(entry);
  modal.hidden = false;
  const chartSection = modal.querySelector(".fund-box-chart-section");
  if (chartSection) {
    setupFundBoxChart(chartSection, entry);
  }
  modal.querySelector(".period-modal-close").focus();
}

function hideFundBoxModal() {
  const modal = document.querySelector("#fundBoxModal");
  if (modal) {
    modal.hidden = true;
  }
}

function ensureSellModal() {
  let modal = document.querySelector("#sellModal");
  if (modal) {
    return modal;
  }
  modal = document.createElement("div");
  modal.id = "sellModal";
  modal.className = "period-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <form class="sell-modal-panel" role="dialog" aria-modal="true" aria-labelledby="sellModalTitle">
      <button class="period-modal-close" type="button" aria-label="關閉">×</button>
      <h3 id="sellModalTitle">記錄賣出</h3>
      <p class="sell-modal-fund"></p>
      <label>
        賣出日期
        <input class="sell-date-input" type="date" required>
      </label>
      <label>
        賣出淨值
        <input class="sell-nav-input" type="number" min="0" step="0.0001" inputmode="decimal" required>
      </label>
      <div class="button-row">
        <button class="primary" type="submit">儲存賣出</button>
        <button class="sell-modal-cancel" type="button">取消</button>
      </div>
    </form>
  `;
  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.closest(".period-modal-close") || event.target.closest(".sell-modal-cancel")) {
      hideSellModal();
    }
  });
  modal.querySelector("form").addEventListener("submit", submitSellModal);
  document.body.appendChild(modal);
  return modal;
}

function showSellModal(item) {
  const valuation = purchaseValuation(item);
  const modal = ensureSellModal();
  modal.dataset.purchaseId = item.id;
  modal.querySelector(".sell-modal-fund").textContent = item.fund_name || "";
  modal.querySelector(".sell-date-input").value = item.sell_date || todayInputValue();
  modal.querySelector(".sell-nav-input").value = item.sell_nav || valuation.currentNav || "";
  modal.hidden = false;
  modal.querySelector(".sell-date-input").focus();
}

function hideSellModal() {
  const modal = document.querySelector("#sellModal");
  if (modal) {
    modal.hidden = true;
  }
}

function cashLedgerRows(item) {
  const rows = [{ id: `opening:${item.id}`, date: item.buy_date, delta: Number(item.amount) || 0, note: "期初餘額" }];
  cashAdjustments.filter((row) => row.cash_purchase_id === item.id).forEach((row) => {
    rows.push({ id: row.id, date: row.effective_date, delta: Number(row.delta), note: row.note || (Number(row.delta) > 0 ? "存入" : "支出") });
  });
  cashDeductionsForSource(item).forEach((purchase) => {
    rows.push({ id: purchase.id, date: cashDeductionDate(purchase), delta: -(Number(purchase.amount) || 0), note: `定期定額：${purchase.fund_name}` });
  });
  return rows.map((row) => ({ ...row, balance: cashBalanceAt(item, row.date) }))
    .sort((a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id)));
}

function hideCashLedgerModal() {
  const modal = document.querySelector("#cashLedgerModal");
  if (modal) {
    modal.hidden = true;
    if (modal._opener?.isConnected) modal._opener.focus();
    modal._opener = null;
  }
}

function renderCashLedger() {
  const modal = document.querySelector("#cashLedgerModal");
  if (!modal || modal.hidden) return;
  const item = currentUser?.id === modal.dataset.userId
    ? purchases.find((purchase) => purchase.id === modal.dataset.purchaseId && isCashSource(purchase)) : null;
  if (!item) { hideCashLedgerModal(); return; }
  modal.querySelector("#cashLedgerTitle").textContent = item.fund_name;
  modal.querySelector(".cash-ledger-balance").textContent = `餘額 ${wholeMoneyNumber(cashBalanceAt(item))}`;
  const rows = cashLedgerRows(item);
  const limit = Number(modal.dataset.limit) || 20;
  modal.querySelector(".cash-ledger-list").innerHTML = rows.slice(0, limit).map((row) => `
    <div class="cash-ledger-row">
      <div><time>${escapeHtml(row.date)}</time><span>${escapeHtml(row.note)}</span></div>
      <div><strong class="${row.delta >= 0 ? "up" : "down"}">${row.delta > 0 ? "+" : ""}${wholeMoneyNumber(row.delta)}</strong><span>日終 ${wholeMoneyNumber(row.balance)}</span></div>
    </div>
  `).join("");
  modal.querySelector(".cash-ledger-more").hidden = rows.length <= limit;
}

function ensureCashLedgerModal() {
  let modal = document.querySelector("#cashLedgerModal");
  if (modal) return modal;
  modal = document.createElement("div");
  modal.id = "cashLedgerModal";
  modal.className = "period-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="period-modal-panel cash-ledger-panel" role="dialog" aria-modal="true" aria-labelledby="cashLedgerTitle">
      <button class="period-modal-close" type="button" aria-label="關閉">×</button>
      <h3 id="cashLedgerTitle"></h3><p class="cash-ledger-balance"></p>
      <form class="cash-flow-form">
        <label>日期<input class="cash-flow-date" type="date" required></label>
        <div class="cash-flow-direction" role="group" aria-label="收支方向">
          <button type="button" data-cash-direction="1" aria-pressed="true">存入</button>
          <button type="button" data-cash-direction="-1" aria-pressed="false">支出</button>
        </div>
        <label>金額<input class="cash-flow-amount" type="number" min="1" step="1" inputmode="numeric" required></label>
        <label>備註<input class="cash-flow-note" type="text" maxlength="300"></label>
        <button class="primary" type="submit">記錄收支</button>
        <p class="cash-flow-message form-message" role="status"></p>
      </form>
      <div class="cash-ledger-list"></div>
      <button class="cash-ledger-more" type="button">再顯示20筆</button>
    </div>
  `;
  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.closest(".period-modal-close")) { hideCashLedgerModal(); return; }
    const direction = event.target.closest("[data-cash-direction]");
    if (direction) {
      modal.dataset.direction = direction.dataset.cashDirection;
      modal.querySelectorAll("[data-cash-direction]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button === direction));
      });
    }
    if (event.target.closest(".cash-ledger-more")) {
      modal.dataset.limit = String((Number(modal.dataset.limit) || 20) + 20);
      renderCashLedger();
    }
  });
  modal.querySelector("form").addEventListener("submit", submitCashFlow);
  modal.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const fields = [...modal.querySelectorAll("button, input")].filter((node) => !node.disabled && node.getClientRects().length);
    if (event.shiftKey && event.target === fields[0]) { event.preventDefault(); fields.at(-1).focus(); }
    if (!event.shiftKey && event.target === fields.at(-1)) { event.preventDefault(); fields[0].focus(); }
  });
  document.body.appendChild(modal);
  return modal;
}

function showCashLedgerModal(id) {
  if (!currentUser) return;
  const item = purchases.find((purchase) => purchase.id === id && isCashSource(purchase) && !purchase.sell_date);
  if (!item) return;
  const modal = ensureCashLedgerModal();
  modal._opener = document.activeElement;
  modal.dataset.purchaseId = id;
  modal.dataset.userId = currentUser.id;
  modal.dataset.limit = "20";
  modal.dataset.direction = "1";
  modal.querySelectorAll("[data-cash-direction]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.cashDirection === "1"));
  });
  const date = modal.querySelector(".cash-flow-date");
  date.value = todayInputValue(); date.min = item.buy_date; date.max = todayInputValue();
  modal.querySelector(".cash-flow-amount").value = "";
  modal.querySelector(".cash-flow-note").value = "";
  modal.querySelector(".cash-flow-message").textContent = "";
  modal.hidden = false;
  renderCashLedger();
  modal.querySelector(".period-modal-close").focus();
}

async function submitCashFlow(event) {
  event.preventDefault();
  const modal = document.querySelector("#cashLedgerModal");
  if (!db || !currentUser || modal?.dataset.userId !== currentUser.id) return;
  const userId = currentUser.id;
  const item = purchases.find((purchase) => purchase.id === modal.dataset.purchaseId && isCashSource(purchase));
  if (!item || item.sell_date) return;
  const amount = Number(modal.querySelector(".cash-flow-amount").value);
  const date = modal.querySelector(".cash-flow-date").value;
  const direction = Number(modal.dataset.direction);
  const note = modal.querySelector(".cash-flow-note").value.trim();
  const message = modal.querySelector(".cash-flow-message");
  if (!Number.isSafeInteger(amount) || amount <= 0 || ![1, -1].includes(direction) || note.length > 300 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < item.buy_date || date > todayInputValue()) {
    setMessage(message, "請確認日期及正整數金額；日期需介於期初日期與今天。", true); return;
  }
  const payload = { p_cash_purchase_id: item.id, p_effective_date: date, p_delta: amount * direction, p_note: note };
  const fingerprint = JSON.stringify(payload);
  if (modal.dataset.requestFingerprint !== fingerprint) {
    modal.dataset.requestFingerprint = fingerprint;
    modal.dataset.requestId = crypto.randomUUID();
  }
  const requestId = modal.dataset.requestId;
  const button = modal.querySelector('button[type="submit"]');
  if (button.disabled) return;
  button.disabled = true;
  let recorded = false;
  setMessage(message, "儲存中…");
  try {
    const { error } = await db.rpc("record_cash_flow", { ...payload, p_request_id: requestId });
    if (currentUser?.id !== userId) return;
    if (error) {
      setMessage(message, /Insufficient recorded cash balance/.test(error.message || "")
        ? "這筆支出會使某一天的餘額不足，請核對日期與金額。" : `儲存失敗：${error.message}`, true);
      return;
    }
    recorded = true;
    if (modal.dataset.requestId === requestId) {
      delete modal.dataset.requestFingerprint;
      delete modal.dataset.requestId;
    }
    const status = `已記錄 ${date} ${direction > 0 ? "存入" : "支出"} ${wholeMoneyNumber(amount)}。`;
    if (modal.dataset.purchaseId === item.id) {
      modal.querySelector(".cash-flow-amount").value = "";
      modal.querySelector(".cash-flow-note").value = "";
      setMessage(message, status);
    }
    setMessage(els.purchaseMessage, status);
    markPortfolioSnapshotsDirty();
    await loadPurchases({ requestNavHistory: false });
    if (currentUser?.id !== userId) return;
    renderCashLedger();
    await rebuildPortfolioSnapshots();
  } catch (_error) {
    if (currentUser?.id === userId) setMessage(modal.dataset.purchaseId === item.id ? message : els.purchaseMessage,
      recorded ? "收支已儲存，但畫面更新失敗，請重新整理。" : "連線失敗，重試同一筆不會重複記錄。", true);
  } finally {
    button.disabled = false;
  }
}

function ensureCashAdjustmentModal() {
  let modal = document.querySelector("#cashAdjustmentModal");
  if (modal) return modal;
  modal = document.createElement("div");
  modal.id = "cashAdjustmentModal";
  modal.className = "period-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <form class="sell-modal-panel" role="dialog" aria-modal="true" aria-labelledby="cashAdjustmentTitle">
      <button class="period-modal-close" type="button" aria-label="關閉">×</button>
      <h3 id="cashAdjustmentTitle">調整資金</h3>
      <p class="sell-modal-fund"></p>
      <p class="cash-adjustment-date"></p>
      <label>今天的餘額
        <input class="cash-adjustment-balance" type="number" min="0" step="1" inputmode="decimal" required>
      </label>
      <p class="cash-adjustment-difference"></p>
      <div class="button-row">
        <button class="primary" type="submit">儲存餘額</button>
        <button class="cash-adjustment-cancel" type="button">取消</button>
      </div>
      <p class="cash-adjustment-message form-message" role="status"></p>
    </form>
  `;
  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.closest(".period-modal-close") || event.target.closest(".cash-adjustment-cancel")) {
      modal.hidden = true;
    }
  });
  modal.querySelector(".cash-adjustment-balance").addEventListener("input", () => {
    const next = Number(modal.querySelector(".cash-adjustment-balance").value);
    const difference = next - Number(modal.dataset.previousBalance);
    modal.querySelector(".cash-adjustment-difference").textContent =
      Number.isFinite(next) && next >= 0 ? `${difference < 0 ? "支出" : difference > 0 ? "存入" : "沒有變動"}${difference ? ` ${wholeMoneyNumber(Math.abs(difference))}` : ""}` : "";
  });
  modal.querySelector("form").addEventListener("submit", submitCashAdjustment);
  document.body.appendChild(modal);
  return modal;
}

function showCashAdjustmentModal(id) {
  const item = purchases.find((purchase) => purchase.id === id);
  if (!item || !isCashSource(item) || item.sell_date) return;
  const modal = ensureCashAdjustmentModal();
  const balance = cashBalanceAt(item);
  modal.dataset.purchaseId = id;
  modal.dataset.previousBalance = String(balance);
  modal.querySelector(".sell-modal-fund").textContent = item.fund_name;
  modal.querySelector(".cash-adjustment-date").textContent = `${todayInputValue()} 台灣時間；不會改動過去日期的餘額`;
  modal.querySelector(".cash-adjustment-balance").value = String(balance);
  modal.querySelector(".cash-adjustment-difference").textContent = "沒有變動";
  modal.querySelector(".cash-adjustment-message").textContent = "";
  modal.hidden = false;
  modal.querySelector(".cash-adjustment-balance").focus();
}

async function submitCashAdjustment(event) {
  event.preventDefault();
  const modal = ensureCashAdjustmentModal();
  const balance = Number(modal.querySelector(".cash-adjustment-balance").value);
  const message = modal.querySelector(".cash-adjustment-message");
  if (!Number.isSafeInteger(balance) || balance < 0) {
    setMessage(message, "請輸入不小於 0 的整數餘額。", true);
    return;
  }
  const button = modal.querySelector('button[type="submit"]');
  button.disabled = true;
  const { error } = await db.rpc("set_cash_balance", {
    p_cash_purchase_id: modal.dataset.purchaseId,
    p_target_balance: balance
  });
  button.disabled = false;
  if (error) {
    setMessage(message, `儲存失敗：${error.message}`, true);
    return;
  }
  modal.hidden = true;
  setMessage(els.purchaseMessage, `資金餘額已記錄為 ${wholeMoneyNumber(balance)}；過去的本金不變。`);
  markPortfolioSnapshotsDirty();
  await loadPurchases();
  await rebuildPortfolioSnapshots();
}

async function submitSellModal(event) {
  event.preventDefault();
  const modal = ensureSellModal();
  const id = modal.dataset.purchaseId;
  const sellDate = modal.querySelector(".sell-date-input").value;
  const sellNav = Number(modal.querySelector(".sell-nav-input").value);
  if (!id || !/^\d{4}-\d{2}-\d{2}$/.test(sellDate) || !Number.isFinite(sellNav) || sellNav <= 0) {
    setMessage(els.purchaseMessage, "賣出日期或賣出淨值格式不正確。", true);
    return;
  }
  const { error } = await db
    .from("fund_purchases")
    .update({
      sell_date: sellDate,
      sell_nav: sellNav,
      sell_amount: null
    })
    .eq("id", id);
  if (error) {
    setMessage(els.purchaseMessage, `賣出紀錄失敗：${error.message}`, true);
    return;
  }
  hideSellModal();
  setMessage(els.purchaseMessage, "已記錄賣出。");
  markPortfolioSnapshotsDirty();
  await loadPurchases();
  await rebuildPortfolioSnapshots();
}

function renderPortfolioPeriodSections(summary, canUseSnapshots) {
  const annualAllRows = [...summary.years.values()].sort((a, b) => b.key.localeCompare(a.key));
  const monthlyAllRows = [...summary.months.values()].sort((a, b) => b.key.localeCompare(a.key));
  const weeklyAllRows = [...summary.weeks.values()].sort((a, b) => b.key.localeCompare(a.key));
  const dailyAllRows = [...summary.days.values()].sort((a, b) => b.key.localeCompare(a.key));
  const annualRows = annualAllRows.slice(0, ANNUAL_PERIOD_DISPLAY_LIMIT);
  const monthlyRows = monthlyAllRows.slice(0, PERIOD_DISPLAY_LIMIT);
  const weeklyRows = weeklyAllRows.slice(0, PERIOD_DISPLAY_LIMIT);
  const dailyRows = dailyAllRows.slice(0, DAILY_PERIOD_DISPLAY_LIMIT);
  const annualHasHistory = canUseSnapshots
    ? annualRows.length >= ANNUAL_PERIOD_DISPLAY_LIMIT
    : annualAllRows.length > ANNUAL_PERIOD_DISPLAY_LIMIT;
  const monthlyHasHistory = canUseSnapshots
    ? monthlyRows.length >= PERIOD_DISPLAY_LIMIT
    : monthlyAllRows.length > PERIOD_DISPLAY_LIMIT;
  const weeklyHasHistory = canUseSnapshots
    ? weeklyRows.length >= PERIOD_DISPLAY_LIMIT
    : weeklyAllRows.length > PERIOD_DISPLAY_LIMIT;
  const dailyHasHistory = canUseSnapshots
    ? dailyRows.length >= DAILY_PERIOD_DISPLAY_LIMIT
    : dailyAllRows.length > DAILY_PERIOD_DISPLAY_LIMIT;
  periodDetailStore = new Map();
  periodHistoryStore = new Map();
  if (annualHasHistory) {
    periodHistoryStore.set("year", {
      loaded: !canUseSnapshots,
      title: periodHistoryTitle("year"),
      html: canUseSnapshots ? "" : renderPeriodHistoryContent(annualAllRows, "year")
    });
  }
  if (monthlyHasHistory) {
    periodHistoryStore.set("month", {
      loaded: !canUseSnapshots,
      title: periodHistoryTitle("month"),
      html: canUseSnapshots ? "" : renderPeriodHistoryContent(monthlyAllRows, "month")
    });
  }
  if (weeklyHasHistory) {
    periodHistoryStore.set("week", {
      loaded: !canUseSnapshots,
      title: periodHistoryTitle("week"),
      html: canUseSnapshots ? "" : renderPeriodHistoryContent(weeklyAllRows, "week")
    });
  }
  if (dailyHasHistory) {
    periodHistoryStore.set("day", {
      loaded: !canUseSnapshots,
      title: periodHistoryTitle("day"),
      html: canUseSnapshots ? "" : renderPeriodHistoryContent(dailyAllRows, "day")
    });
  }
  return `
    <div class="yearly-breakdown">
      <h4>每年賺賠</h4>
      ${annualRows.length ? annualRows.map((item) => renderPeriodRow(item, "year")).join("") : "<p>尚無資料</p>"}
      ${annualHasHistory ? `<button class="period-history-button" type="button" data-period-history="year">看全部每年歷史</button>` : ""}
    </div>
    <div class="monthly-breakdown">
      <h4>每月賺賠</h4>
      ${
        monthlyRows.length
          ? monthlyRows.map((item) => renderPeriodRow(item, "month")).join("")
          : "<p>尚無資料</p>"
      }
      ${monthlyHasHistory ? `<button class="period-history-button" type="button" data-period-history="month">看全部每月歷史</button>` : ""}
    </div>
    <div class="weekly-breakdown">
      <h4>每週賺賠</h4>
      ${
        weeklyRows.length
          ? weeklyRows.map((item) => renderPeriodRow(item, "week")).join("")
          : "<p>尚無資料</p>"
      }
      ${weeklyHasHistory ? `<button class="period-history-button" type="button" data-period-history="week">看全部每週歷史</button>` : ""}
    </div>
    <div class="daily-breakdown">
      <h4>每天賺賠</h4>
      ${
        dailyRows.length
          ? dailyRows.map((item) => renderPeriodRow(item, "day")).join("")
          : "<p>尚無資料</p>"
      }
      ${dailyHasHistory ? `<button class="period-history-button" type="button" data-period-history="day">看全部每天歷史</button>` : ""}
    </div>
  `;
}

function bindPortfolioPeriodButtons() {
  document.querySelectorAll("[data-period-detail]").forEach((button) => {
    button.addEventListener("click", () => showPeriodDetailModal(button.dataset.periodDetail));
  });
  document.querySelectorAll("[data-period-history]").forEach((button) => {
    button.addEventListener("click", () => {
      void showPeriodHistoryModal(button.dataset.periodHistory);
    });
  });
}

function renderPortfolioPeriodPlaceholder() {
  const status = monthlyNavLoadFailed ? "歷史淨值暫時無法載入，原有快照未更動。" : "讀取中...";
  return `
    <div class="yearly-breakdown period-loading">
      <h4>每年賺賠</h4>
      <p>${status}</p>
    </div>
    <div class="monthly-breakdown period-loading">
      <h4>每月賺賠</h4>
      <p>${status}</p>
    </div>
    <div class="weekly-breakdown period-loading">
      <h4>每週賺賠</h4>
      <p>${status}</p>
    </div>
    <div class="daily-breakdown period-loading">
      <h4>每天賺賠</h4>
      <p>${status}</p>
    </div>
  `;
}

function renderPortfolioStats(options = {}) {
  if (!els.portfolioStats) {
    return;
  }
  if (!currentUser || !purchases.length) {
    els.portfolioStats.innerHTML = "";
    return;
  }
  const includePeriods = options.includePeriods !== false;
  const currentSnapshotSource = portfolioSnapshotSource();
  const canUseSnapshots =
    portfolioPeriodSnapshots.loaded &&
    portfolioPeriodSnapshots.sourceUpdatedAt === currentSnapshotSource &&
    !portfolioSnapshotsDirty &&
    (portfolioPeriodSnapshots.years.size > 0 || portfolioPeriodSnapshots.months.size > 0 || portfolioPeriodSnapshots.weeks.size > 0 || portfolioPeriodSnapshots.days.size > 0);
  const summary = portfolioSummary({ includePeriods: includePeriods && !canUseSnapshots });
  if (includePeriods) {
    if (canUseSnapshots) {
      summary.years = new Map(portfolioPeriodSnapshots.years);
      summary.months = new Map(portfolioPeriodSnapshots.months);
      summary.weeks = new Map(portfolioPeriodSnapshots.weeks);
      summary.days = new Map(portfolioPeriodSnapshots.days);
      if (!portfolioDailyCapital.loaded || portfolioDailyCapital.sourceUpdatedAt !== currentSnapshotSource) {
        setPortfolioDailyCapital([...summary.days.values()], currentSnapshotSource);
      }
    } else {
      setPortfolioDailyCapital([...summary.days.values()], currentSnapshotSource);
      void savePortfolioPeriodSnapshots(summary);
    }
    renderTwiiTrendChart();
  }
  const profit = summary.realizedProfit + summary.unrealizedProfit;
  const profitPercent =
    summary.valuedCostBasis > 0 && summary.valuedCount > 0 ? (profit / summary.valuedCostBasis) * 100 : null;
  const profitClass = profit >= 0 ? "up" : "down";
  const topHoldings = [...summary.holdings.values()]
    .sort((a, b) => b.invested - a.invested)
    .slice(0, 3);
  const periodHtml = includePeriods ? renderPortfolioPeriodSections(summary, canUseSnapshots) : renderPortfolioPeriodPlaceholder();
  els.portfolioStats.innerHTML = `
    <div class="portfolio-stat">
      <span>投入金額</span>
      <strong>${twd(summary.invested)}</strong>
    </div>
    <div class="portfolio-stat">
      <span>估算現值</span>
      <strong>${summary.valuedCount ? twd(summary.currentValue) : "-"}</strong>
    </div>
    <div class="portfolio-stat">
      <span>總賺賠</span>
      <strong class="${profitClass}">${summary.valuedCount ? `${twd(profit)} ${profitPercent === null ? "" : `(${formatPercent(profitPercent)})`}` : "-"}</strong>
    </div>
    <div class="portfolio-stat">
      <span>可估算筆數</span>
      <strong>${summary.valuedCount} / ${purchases.length}</strong>
    </div>
    <div class="holding-breakdown">
      <h4>前三大投入</h4>
      ${
        topHoldings.length
          ? topHoldings.map((item) => `<p>${escapeHtml(item.name)}：${twd(item.invested)}</p>`).join("")
          : "<p>尚無資料</p>"
      }
    </div>
    ${periodHtml}
  `;
  if (includePeriods) {
    bindPortfolioPeriodButtons();
  }
}

function renderAuthState() {
  if (!els.authStatus) {
    return;
  }
  if (!db) {
    els.authStatus.textContent = "登入服務未載入";
    setMessage(els.authMessage, "Supabase 載入失敗，請重新整理。", true);
    return;
  }
  const loggedIn = Boolean(currentUser);
  els.authStatus.textContent = loggedIn ? "已登入" : "尚未登入";
  if (els.authForm) {
    els.authForm.hidden = loggedIn;
  }
  if (els.accountPanel) {
    els.accountPanel.hidden = !loggedIn;
  }
  if (els.accountEmail) {
    els.accountEmail.textContent = currentUser?.email || "";
  }
}

function requireLogin() {
  if (currentUser) {
    return true;
  }
  setMessage(els.authMessage, "請先登入，再記錄買入基金。", true);
  document.querySelector("#portfolio")?.scrollIntoView({ behavior: "smooth", block: "start" });
  return false;
}

function navigateToRecordFund(fund, mode) {
  window.sessionStorage.setItem(
    "pendingPurchaseFund",
    JSON.stringify({
      mode,
      fundId: fundLookupKey(fund),
      name: fund.name,
      nav: typeof fund.nav === "number" && fund.nav > 0 ? fund.nav : null
    })
  );
  window.location.href = "?view=portfolio";
}

function setPurchaseFund(fund) {
  if (!isPortfolioView) {
    navigateToRecordFund(fund, "single");
    return;
  }
  if (!requireLogin()) {
    return;
  }
  clearRecurringPurchaseSelection();
  els.purchaseFundId.value = fundLookupKey(fund);
  els.purchaseFundName.value = fund.name;
  els.purchaseDate.value = els.purchaseDate.value || todayInputValue();
  if (typeof fund.nav === "number" && fund.nav > 0) {
    els.purchaseNav.value = fund.nav;
  }
  setMessage(els.purchaseMessage, "");
  els.purchaseAmount.focus();
}

function setRecurringFund(fund) {
  if (!isPortfolioView) {
    navigateToRecordFund(fund, "recurring");
    return;
  }
  const selected = { fundId: fundLookupKey(fund), name: fund.name };
  if (!currentUser) {
    pendingRecurringFund = selected;
    window.sessionStorage.setItem("pendingPurchaseFund", JSON.stringify({ mode: "recurring", ...selected }));
    requireLogin();
    return;
  }
  openRecurringPlanForm("", selected);
  document.querySelector(".recurring-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function ensureRecordChoiceModal() {
  let modal = document.querySelector("#recordChoiceModal");
  if (modal) return modal;
  modal = document.createElement("div");
  modal.id = "recordChoiceModal";
  modal.className = "period-modal record-choice-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="period-modal-panel record-choice-panel" role="dialog" aria-modal="true" aria-labelledby="recordChoiceTitle">
      <button class="period-modal-close" type="button" aria-label="關閉">×</button>
      <h3 id="recordChoiceTitle">記錄方式</h3>
      <p class="record-choice-fund"></p>
      <div class="record-choice-actions">
        <button type="button" data-record-mode="single">單筆買入</button>
        <button class="primary" type="button" data-record-mode="recurring">定期定額</button>
      </div>
    </div>
  `;
  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.closest(".period-modal-close")) {
      hideRecordChoiceModal();
      return;
    }
    const mode = event.target.closest("[data-record-mode]")?.dataset.recordMode;
    if (!mode || !recordChoiceFund) return;
    const fund = recordChoiceFund;
    hideRecordChoiceModal();
    if (mode === "recurring") setRecurringFund(fund);
    else setPurchaseFund(fund);
  });
  document.body.appendChild(modal);
  return modal;
}

function showRecordChoiceModal(fund) {
  recordChoiceFund = fund;
  const modal = ensureRecordChoiceModal();
  modal.querySelector(".record-choice-fund").textContent = displayFundName(fund.name) || fund.name;
  modal.hidden = false;
  modal.querySelector("[data-record-mode='single']").focus();
}

function hideRecordChoiceModal() {
  const modal = document.querySelector("#recordChoiceModal");
  if (modal) modal.hidden = true;
  recordChoiceFund = null;
}

function applyPendingPurchaseFund() {
  if (!isPortfolioView || !els.purchaseFundId || !els.purchaseFundName) {
    return;
  }
  const raw = window.sessionStorage.getItem("pendingPurchaseFund");
  if (!raw) {
    return;
  }
  try {
    const fund = JSON.parse(raw);
    if (fund.mode === "recurring" && fund.fundId && fund.name) {
      pendingRecurringFund = { fundId: fund.fundId, name: fund.name };
      setMessage(els.authMessage, `登入後會帶入 ${displayFundName(fund.name) || fund.name} 的定期定額計畫。`);
      return;
    }
    window.sessionStorage.removeItem("pendingPurchaseFund");
    clearRecurringPurchaseSelection();
    els.purchaseFundId.value = fund.fundId || "";
    els.purchaseFundName.value = fund.name || "";
    els.purchaseDate.value = els.purchaseDate.value || todayInputValue();
    if (fund.nav) {
      els.purchaseNav.value = fund.nav;
    }
    setMessage(els.purchaseMessage, "");
    els.purchaseAmount.focus();
  } catch (_error) {
    window.sessionStorage.removeItem("pendingPurchaseFund");
  }
}

function openPendingRecurringFund() {
  if (!currentUser || !pendingRecurringFund) return;
  const fund = pendingRecurringFund;
  pendingRecurringFund = null;
  window.sessionStorage.removeItem("pendingPurchaseFund");
  setMessage(els.authMessage, "");
  setRecurringFund(fund);
}

function portfolioPeriodsReady() {
  return monthlyNavHistoryReady() && !portfolioPeriodsLoading;
}

async function loadPortfolioPeriodsInBackground(options = {}) {
  if (!db || !currentUser) {
    resetPortfolioSnapshots();
    return;
  }
  portfolioPeriodsLoading = true;
  try {
    await loadPortfolioPeriodSnapshots();
  } finally {
    portfolioPeriodsLoading = false;
  }
  if (options.render !== false) {
    renderPurchases({ includePeriods: portfolioPeriodsReady() });
  }
}

function renderPurchaseItem(item, showTitle = true) {
  const valuation = purchaseValuation(item);
  const isPending = Boolean(item.cash_source_id && item.recurring_plan_id && !(Number(item.nav) > 0));
  const profitClass = (valuation.profit || 0) >= 0 ? "up" : "down";
  const matchedFund = valuation.fund;
  const currentDate = valuation.isSold ? item.sell_date : isPending ? item.scheduled_date : isCashSource(item) ? todayInputValue() : matchedFund?.navDate;
  const currentNavText = valuation.currentNav ? moneyNumber(valuation.currentNav) : "-";
  const currentAmountText = valuation.currentValue === null ? "-" : wholeMoneyNumber(valuation.currentValue);
  const valueLine = isPending
    ? `${escapeHtml(compactDate(currentDate))} / 金額 ${currentAmountText} / 待淨值 / 損益`
    : valuation.isSold
    ? `${escapeHtml(compactDate(currentDate))} / 金額 ${currentAmountText} / 淨值 ${currentNavText} / 賺賠`
    : `${escapeHtml(compactDate(currentDate))} / 金額 ${currentAmountText} / 淨值 ${currentNavText} / 損益`;
  return `
    <article class="purchase-item${valuation.isSold ? " sold" : ""}">
      <div>
        ${showTitle ? `<div class="purchase-title">
          <h4>${renderPurchaseFundName(item, matchedFund)}</h4>
          ${renderPurchaseScore(matchedFund)}
        </div>` : ""}
        ${isCashSource(item) ? `<p>餘額 ${wholeMoneyNumber(cashBalanceAt(item))}</p>` : `
        ${item.recurring_plan_id ? `<span class="purchase-plan-tag">${isPending ? "定期定額待淨值" : item.cash_source_id ? "定期定額估算" : "定期定額"}</span>` : ""}
        <p title="${escapeHtml(item.buy_date)}">${escapeHtml(compactDate(item.buy_date))} / 金額 ${wholeMoneyNumber(item.amount)} / 淨值 ${isPending ? "待公布" : moneyNumber(item.nav)}</p>
        <p>${valueLine} <strong class="${profitClass}">${valuation.profitPercent === null ? "-" : formatPercent(valuation.profitPercent)}</strong></p>
        ${valuation.isSold || isPending ? "" : renderFundBoxTrigger(item)}`}
        ${item.note ? `<p>${escapeHtml(item.note)}</p>` : ""}
      </div>
      <div class="purchase-actions">
        ${isCashSource(item) && !valuation.isSold ? `<button class="primary" type="button" data-cash-ledger="${escapeHtml(item.id)}">收支明細</button>` : ""}
        ${isCashSource(item) && !valuation.isSold ? `<button type="button" data-rename-cash="${escapeHtml(item.id)}">改名稱</button>` : ""}
        <button type="button" data-edit-purchase="${escapeHtml(item.id)}">${isCashSource(item) ? "備註" : "編輯"}</button>
        ${isPending || isCashSource(item) ? "" : `<button type="button" data-sell-purchase="${escapeHtml(item.id)}">${valuation.isSold ? "改賣出" : "賣出"}</button>`}
        ${valuation.isSold ? `<button type="button" data-clear-sale="${escapeHtml(item.id)}">取消賣出</button>` : ""}
        ${isCashSource(item) ? "" : `<button class="delete-purchase" type="button" data-delete-purchase="${escapeHtml(item.id)}">刪除</button>`}
      </div>
    </article>
  `;
}

function renderPurchaseGroup(groupItem) {
  const items = groupItem._purchaseItems;
  const valuation = purchaseGroupValuation(items);
  const matchedFund = purchaseValuation(groupItem).fund;
  const profitClass = valuation.profitPercent === null || valuation.profitPercent >= 0 ? "up" : "down";
  return `
    <article class="purchase-item purchase-group">
      <div>
        <div class="purchase-title">
          <h4>${renderPurchaseFundName(groupItem, matchedFund)}</h4>
          ${renderPurchaseScore(matchedFund)}
        </div>
        <p>${escapeHtml(compactDate(items.at(-1).buy_date))}${items.length > 1 ? `～${escapeHtml(compactDate(items[0].buy_date))}` : ""} / 本金 ${wholeMoneyNumber(valuation.invested)}</p>
        <p>現值 ${valuation.currentValue === null ? "-" : wholeMoneyNumber(valuation.currentValue)} / 損益 <strong class="${profitClass}">${valuation.profitPercent === null ? "-" : formatPercent(valuation.profitPercent)}</strong></p>
        <p>淨值 ${Number(matchedFund?.nav) > 0 ? moneyNumber(matchedFund.nav) : "-"}${matchedFund?.navDate ? ` / ${escapeHtml(compactDate(matchedFund.navDate))}` : ""}</p>
        ${valuation.pendingCount ? `<p>${valuation.pendingCount} 筆待淨值</p>` : ""}
        ${renderFundBoxTrigger(groupItem)}
      </div>
      <div class="purchase-actions">
        <button type="button" data-purchase-group="${escapeHtml(groupItem._purchaseGroupKey)}" aria-haspopup="dialog">${groupItem.recurring_plan_id ? "定期定額明細" : "買入明細"}</button>
      </div>
    </article>
  `;
}

function bindPurchaseItemActions(container) {
  const actions = {
    "delete-purchase": deletePurchase,
    "edit-purchase": editPurchase,
    "adjust-cash": showCashAdjustmentModal,
    "rename-cash": renameCashSource,
    "cash-ledger": showCashLedgerModal,
    "sell-purchase": (id) => { hidePurchaseDetailModal(); markPurchaseSold(id); },
    "clear-sale": clearPurchaseSale,
    "fund-box": (id) => { hidePurchaseDetailModal(); showFundBoxModal(id); }
  };
  Object.entries(actions).forEach(([attribute, action]) => {
    container.querySelectorAll(`[data-${attribute}]`).forEach((button) => {
      button.addEventListener("click", () => action(button.getAttribute(`data-${attribute}`)));
    });
  });
}

function hidePurchaseDetailModal() {
  const modal = document.querySelector("#purchaseDetailModal");
  if (modal) modal.hidden = true;
  purchaseDetailGroupKey = null;
  purchaseDetailUserId = null;
  if (purchaseDetailOpener?.isConnected) purchaseDetailOpener.focus();
  purchaseDetailOpener = null;
}

function refreshPurchaseDetailModal() {
  const modal = document.querySelector("#purchaseDetailModal");
  if (!modal || modal.hidden || !purchaseDetailGroupKey) return;
  if (currentUser?.id !== purchaseDetailUserId) {
    hidePurchaseDetailModal();
    return;
  }
  const items = currentUser ? purchases.filter((item) => !item.sell_date && purchaseGroupKey(item) === purchaseDetailGroupKey).sort(purchaseDateCompare) : [];
  if (!items.length || !fundDataLoaded) {
    hidePurchaseDetailModal();
    return;
  }
  modal.querySelector("#purchaseDetailTitle").textContent = items[0].fund_name;
  modal.querySelector(".purchase-detail-caption").textContent = `${items[0].recurring_plan_id ? "定期定額" : "單筆"} · ${items.length} 筆買入`;
  const body = modal.querySelector(".period-modal-body");
  body.innerHTML = items.map((item) => renderPurchaseItem(item, false)).join("");
  bindPurchaseItemActions(body);
}

function showPurchaseDetailModal(key, opener) {
  if (!currentUser || !purchases.some((item) => !item.sell_date && purchaseGroupKey(item) === key)) return;
  let modal = document.querySelector("#purchaseDetailModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "purchaseDetailModal";
    modal.className = "period-modal purchase-detail-modal";
    modal.hidden = true;
    modal.innerHTML = `
      <div class="period-modal-panel" role="dialog" aria-modal="true" aria-labelledby="purchaseDetailTitle">
        <button class="period-modal-close" type="button" aria-label="關閉">×</button>
        <h3 id="purchaseDetailTitle"></h3>
        <p class="purchase-detail-caption"></p>
        <div class="period-modal-body"></div>
      </div>
    `;
    modal.addEventListener("click", (event) => {
      if (event.target === modal || event.target.closest(".period-modal-close")) hidePurchaseDetailModal();
    });
    modal.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const buttons = [...modal.querySelectorAll("button, a[href], [tabindex='0']")];
      const first = buttons[0], last = buttons.at(-1);
      if (event.shiftKey && event.target === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && event.target === last) { event.preventDefault(); first.focus(); }
    });
    document.body.appendChild(modal);
  }
  purchaseDetailGroupKey = key;
  purchaseDetailUserId = currentUser.id;
  purchaseDetailOpener = opener || document.activeElement;
  modal.hidden = false;
  refreshPurchaseDetailModal();
  modal.querySelector(".period-modal-close").focus();
}

function renderPurchases(options = {}) {
  if (!els.purchaseList) {
    return;
  }
  if (!currentUser || !purchases.length || !fundDataLoaded) hidePurchaseDetailModal();
  if (!currentUser) {
    updatePurchaseSortControl(0);
    if (els.portfolioStats) {
      els.portfolioStats.innerHTML = "";
    }
    els.purchaseList.innerHTML = '<div class="empty">登入後會顯示你的買入紀錄。</div>';
    return;
  }
  if (!purchases.length) {
    updatePurchaseSortControl(0);
    if (els.portfolioStats) {
      els.portfolioStats.innerHTML = "";
    }
    els.purchaseList.innerHTML = '<div class="empty">還沒有買入紀錄。</div>';
    return;
  }
  if (!fundDataLoaded) {
    updatePurchaseSortControl(0);
    if (els.portfolioStats) {
      els.portfolioStats.innerHTML = "";
    }
    els.purchaseList.innerHTML = '<div class="empty">基金資料尚未載入，暫不估算現值。</div>';
    return;
  }
  const includePeriods = options.includePeriods ?? portfolioPeriodsReady();
  if (options.includeStats !== false) {
    renderPortfolioStats({ includePeriods });
  }
  const sortSoldByDate = (items) => [...items].sort((a, b) => {
    const dateCompare = String(b.sell_date || "").localeCompare(String(a.sell_date || ""));
    if (dateCompare !== 0) {
      return dateCompare;
    }
    return String(b.buy_date || "").localeCompare(String(a.buy_date || ""));
  });
  const activePurchaseItems = purchases.filter((item) => !item.sell_date);
  buildFundBoxStore(activePurchaseItems.filter((item) => !item.cash_source_id || Number(item.nav) > 0));
  const activePurchases = sortActivePurchases(groupActivePurchases(activePurchaseItems));
  const soldPurchases = sortSoldByDate(purchases.filter((item) => item.sell_date));
  updatePurchaseSortControl(activePurchases.length);
  els.purchaseList.innerHTML = `
    ${activePurchases.length ? activePurchases.map((item) => item._purchaseItems ? renderPurchaseGroup(item) : renderPurchaseItem(item)).join("") : '<div class="empty">目前沒有持有中的基金。</div>'}
    ${
      soldPurchases.length
        ? `
          <details class="sold-purchases">
            <summary>已賣出 ${soldPurchases.length} 筆</summary>
            ${soldPurchases.map((item) => renderPurchaseItem(item)).join("")}
          </details>
        `
        : ""
    }
  `;
  bindPurchaseItemActions(els.purchaseList);
  els.purchaseList.querySelectorAll("[data-purchase-group]").forEach((button) => {
    button.addEventListener("click", () => showPurchaseDetailModal(button.dataset.purchaseGroup, button));
  });
  refreshPurchaseDetailModal();
}

async function loadPurchases(options = {}) {
  if (!db || !currentUser) {
    hideCashLedgerModal();
    purchases = [];
    cashAdjustments = [];
    recurringPlans = [];
    fundTrailingBoxes = new Map();
    resetPortfolioSnapshots();
    renderTwiiCompareOptions();
    renderTwiiTrendChart();
    renderRecurringPlans();
    if (options.render !== false) {
      renderPurchases();
    }
    return;
  }
  const trailingBoxesPromise = loadFundTrailingBoxes();
  let fields = "id,fund_id,fund_name,buy_date,amount,nav,sell_date,sell_nav,sell_amount,recurring_plan_id,cash_source_id,scheduled_date,note,created_at";
  let data;
  let error;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    ({ data, error } = await db
      .from("fund_purchases")
      .select(fields)
      .order("buy_date", { ascending: false })
      .order("created_at", { ascending: false }));
    if (!error) {
      break;
    }
    if (/cash_source_id|scheduled_date/i.test(error.message || "") && fields.includes("cash_source_id")) {
      recurringAutoSupported = false;
      fields = fields.replace(",cash_source_id,scheduled_date", "");
    } else if (/recurring_plan_id/i.test(error.message || "") && fields.includes("recurring_plan_id")) {
      recurringPlansSupported = false;
      fields = fields.replace(",recurring_plan_id", "");
    } else if (/sell_/i.test(error.message || "") && fields.includes("sell_date")) {
      fields = fields.replace(",sell_date,sell_nav,sell_amount", "");
    } else {
      break;
    }
  }
  if (error) {
    await trailingBoxesPromise;
    purchases = [];
    renderTwiiCompareOptions();
    renderTwiiTrendChart();
    if (options.render !== false) {
      renderPurchases();
    }
    setMessage(els.purchaseMessage, `讀取失敗：${error.message}`, true);
    return;
  }
  await trailingBoxesPromise;
  const adjustments = [];
  for (let offset = 0; ; offset += 1000) {
    const result = await db.from("cash_balance_adjustments")
      .select("id,cash_purchase_id,effective_date,delta,note,created_at")
      .eq("user_id", currentUser.id)
      .order("effective_date", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + 999);
    if (result.error) {
      hideCashLedgerModal();
      purchases = [];
      cashAdjustments = [];
      renderTwiiCompareOptions();
      renderTwiiTrendChart();
      setMessage(els.purchaseMessage, `資金調整紀錄讀取失敗：${result.error.message}`, true);
      if (options.render !== false) {
        els.portfolioStats.innerHTML = "";
        els.purchaseList.innerHTML = '<div class="empty">資金紀錄讀取失敗，請稍後重試。</div>';
      }
      return;
    }
    adjustments.push(...(result.data || []));
    if ((result.data || []).length < 1000) break;
  }
  cashAdjustments = adjustments;
  purchases = data || [];
  renderCashLedger();
  renderTwiiCompareOptions();
  renderRecurringFundOptions();
  renderRecurringCashSources();
  renderRecurringPlans();
  cleanupInactiveFundTrailingBoxes(purchases.filter((item) => !item.sell_date));
  renderTwiiTrendChart();
  portfolioPeriodsLoading = true;
  if (options.requestNavHistory !== false) {
    requestOwnedFundNavHistory();
  }
  if (options.render !== false) {
    renderPurchases({ includePeriods: false });
  }
  void loadPortfolioPeriodsInBackground({ render: options.render });
  if (isPortfolioView && options.requestNavHistory !== false) {
    void loadMonthlyNavData();
  }
}

async function requestOwnedFundNavHistory() {
  if (!db || (!purchases.length && !recurringPlans.length)) {
    return 0;
  }
  const requests = [...new Map(
    [...purchases, ...recurringPlans.filter((plan) => !plan.paused).map((plan) => ({
      fund_id: plan.fund_id,
      fund_name: plan.fund_name
    }))]
      .filter((item) => item.fund_id && !String(item.fund_id).startsWith("manual:"))
      .map((item) => [
        item.fund_id,
        {
          fund_id: item.fund_id,
          fund_name: item.fund_name,
          requested_at: new Date().toISOString()
        }
      ])
  ).values()];
  if (!requests.length) {
    return 0;
  }
  try {
    await db.from("fund_nav_requests").upsert(requests, { onConflict: "fund_id" });
    return requests.length;
  } catch (_error) {
    // The request table is optional; purchases must keep working if the migration has not been run.
    return 0;
  }
}

function purchaseNavSnapshot() {
  return new Map(
    purchases.map((item) => {
      const valuation = purchaseValuation(item);
      return [
        item.id,
        {
          nav: valuation.currentNav,
          value: valuation.currentValue,
          navDate: valuation.fund?.navDate || item.sell_date || ""
        }
      ];
    })
  );
}

function changedPurchaseNavCount(beforeSnapshot) {
  return purchases.reduce((count, item) => {
    const before = beforeSnapshot.get(item.id);
    if (!before) {
      return count;
    }
    const valuation = purchaseValuation(item);
    const next = {
      nav: valuation.currentNav,
      value: valuation.currentValue,
      navDate: valuation.fund?.navDate || item.sell_date || ""
    };
    return count + (before.nav !== next.nav || before.value !== next.value || before.navDate !== next.navDate ? 1 : 0);
  }, 0);
}

async function fetchLatestFundValues() {
  const response = await fetch("data/funds.json", { cache: "no-store" });
  if (!response.ok) {
    throw new Error("找不到更新資料。");
  }
  const parsed = normalizePayload(await response.json());
  if (!parsed.funds.every(validateFund)) {
    throw new Error("更新資料格式不符合欄位需求。");
  }
  sourceMeta = parsed.meta;
  funds = parsed.funds;
  applyLocalNavOverridesToFunds();
  fundDataLoaded = true;
  if (twiiCompareFund && !twiiCompareFund.unavailable) {
    const selectedFund = funds.find((item) => moneyDjFundId(item.fundId || item.ticker) === twiiCompareFundId);
    if (selectedFund) twiiCompareFund.name = selectedFund.name;
  }
  renderTwiiCompareOptions();
}

function applyLatestNavItems(items) {
  if (!Array.isArray(items) || !items.length) {
    return 0;
  }
  persistLatestNavItems(items);
  const fundById = new Map(funds.map((fund) => [String(fund.fundId || ""), fund]));
  let updated = 0;
  let periodUpdated = false;
  items.forEach((item) => {
    const fundId = String(item?.fundId || "");
    const nav = Number(item?.nav);
    const navDate = String(item?.navDate || "");
    const fund = fundById.get(fundId);
    if (!fund || !Number.isFinite(nav) || nav <= 0 || !navDate) {
      return;
    }
    if ((navDateComparableValue(item.navFullDate || navDate) ?? -Infinity) >=
        (navDateComparableValue(fund.navDate) ?? -Infinity)) {
      if (fund.nav !== nav || fund.navDate !== navDate) updated += 1;
      fund.nav = nav;
      fund.navDate = navDate;
      fund.navSource = item.navSource || "MoneyDJ mobile";
    }
    periodUpdated = applyLatestNavToPeriodData(item, fund) || periodUpdated;
  });
  if (periodUpdated) {
    markPortfolioSnapshotsDirty();
  }
  return updated;
}

async function refreshOwnedFundNavFromFunction() {
  if (!db || !purchases.length) {
    return { updated: 0, unavailable: true };
  }
  const fundIds = [...new Set(
    purchases
      .filter((item) => !item.sell_date)
      .map((item) => String(item.fund_id || "").trim())
      .filter((fundId) => fundId && !fundId.startsWith("manual:"))
  )];
  if (!fundIds.length) {
    return { updated: 0, unavailable: false };
  }
  const { data } = await db.auth.getSession();
  const token = data.session?.access_token || SUPABASE_KEY;
  try {
    const response = await fetch(NAV_REFRESH_FUNCTION_URL, {
      method: "POST",
      signal: AbortSignal.timeout(60000),
      headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ fundIds, includeHistory: true })
    });
    if (!response.ok) {
      return { updated: 0, unavailable: true, error: `HTTP ${response.status}` };
    }
    const payload = await response.json();
    if (!Array.isArray(payload.items) || !Array.isArray(payload.errors)) {
      return { updated: 0, unavailable: true, error: "服務回應格式不正確" };
    }
    const updated = applyLatestNavItems(payload.items);
    return {
      updated,
      unavailable: false,
      fetched: Array.isArray(payload.items) ? payload.items.length : 0,
      failed: Array.isArray(payload.errors) ? payload.errors.length : 0,
      historyFailed: Array.isArray(payload.items) ? payload.items.filter((item) => item.historyError).length : 0
    };
  } catch (error) {
    return { updated: 0, unavailable: true, error: error.name === "TimeoutError" ? "查詢逾時，請稍後重試" : "無法連線到更新服務" };
  }
}

function monthlyNavHistoryIds() {
  const ids = new Set();
  purchases.forEach((item) => {
    if (String(item.fund_id || "").startsWith("manual:")) {
      return;
    }
    for (const id of [moneyDjFundId(item.fund_id), moneyDjFundId(currentFundForPurchase(item)?.fundId)]) {
      if (id) {
        ids.add(id);
      }
    }
  });
  recurringPlans.forEach((plan) => {
    const id = moneyDjFundId(plan.fund_id);
    if (id && plan.cash_source_id && !plan.paused) {
      ids.add(id);
    }
  });
  return [...ids];
}

function monthlyNavHistoryReady() {
  if (monthlyNavLoadFailed || !monthlyNavMeta.updatedAt ||
      (monthlyNavIndex && monthlyNavMeta.updatedAt !== monthlyNavIndex.updatedAt)) {
    return false;
  }
  const available = new Set(monthlyNavIndex?.ids || Object.keys(monthlyNavMeta.items || {}));
  return monthlyNavHistoryIds().every((id) => !available.has(id) || monthlyNavLoadedIds.has(id));
}

async function loadMonthlyNavIndex(force = false) {
  if (!force && monthlyNavIndex) {
    return monthlyNavIndex;
  }
  if (monthlyNavIndexPromise) {
    const pending = await monthlyNavIndexPromise;
    if (!force) {
      return pending;
    }
  }
  const request = (async () => {
    try {
      const response = await fetch("data/nav_history/index.json", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("找不到淨值索引。");
      }
      const payload = await response.json();
      if (!payload.updatedAt || !Array.isArray(payload.ids) || !["month", "week", "day"].every(
        (period) => Array.isArray(payload.calendar?.[period])
      )) {
        throw new Error("淨值索引格式不正確。");
      }
      monthlyNavIndex = payload;
      renderTwiiCompareOptions();
      renderTwiiTrendChart();
      return payload;
    } catch (_error) {
      return null;
    }
  })();
  monthlyNavIndexPromise = request;
  try {
    return await request;
  } finally {
    if (monthlyNavIndexPromise === request) {
      monthlyNavIndexPromise = null;
    }
  }
}

async function fetchMonthlyNavData(force) {
  const index = await loadMonthlyNavIndex(force);
  let payload;
  if (index) {
    try {
      const available = new Set(index.ids);
      const ids = monthlyNavHistoryIds().filter((id) => available.has(id));
      const reuse = !force && !monthlyNavLoadFailed && monthlyNavMeta.updatedAt === index.updatedAt;
      const items = reuse ? { ...monthlyNavMeta.items } : {};
      const missingIds = ids.filter((id) => !reuse || !monthlyNavLoadedIds.has(id));
      const fetched = await Promise.all(missingIds.map(async (id) => {
        const response = await fetch(`data/nav_history/${id}.json?v=${encodeURIComponent(index.updatedAt)}`, {
          cache: force ? "no-store" : "default"
        });
        if (!response.ok) {
          throw new Error(`找不到 ${id} 的歷史淨值。`);
        }
        const item = await response.json();
        if (String(item?.fundId || "") !== id) {
          throw new Error(`${id} 的歷史淨值資料不相符。`);
        }
        return [id, item];
      }));
      fetched.forEach(([id, item]) => { items[id] = item; });
      payload = { source: index.source, updatedAt: index.updatedAt, items };
      monthlyNavLoadedIds = new Set(ids);
    } catch (_error) {
      payload = null;
    }
  }
  if (!payload) {
    const response = await fetch("data/monthly_nav.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("找不到歷史淨值資料。");
    }
    payload = await response.json();
    if (!payload.updatedAt || !payload.items || (index && payload.updatedAt !== index.updatedAt)) {
      throw new Error("歷史淨值資料版本不一致。");
    }
    monthlyNavLoadedIds = new Set(Object.keys(payload.items));
  }
  monthlyNavMeta = {
    source: payload.source || "歷史淨值資料",
    updatedAt: payload.updatedAt,
    items: payload.items
  };
  monthlyNavLoadFailed = false;
  if (fundDataLoaded) {
    applyLocalNavOverridesToFunds();
  }
  renderPurchases();
  return true;
}

async function loadMonthlyNavData(options = {}) {
  const force = options.force === true;
  while (monthlyNavLoadPromise) {
    await monthlyNavLoadPromise;
  }
  if (!force && monthlyNavHistoryReady()) {
    return true;
  }
  const request = fetchMonthlyNavData(force).catch(() => {
    monthlyNavLoadFailed = true;
    renderPurchases({ includePeriods: false });
    return false;
  });
  monthlyNavLoadPromise = request;
  try {
    return await request;
  } finally {
    if (monthlyNavLoadPromise === request) {
      monthlyNavLoadPromise = null;
    }
  }
}

async function refreshPurchaseValues() {
  if (!requireLogin()) {
    return;
  }
  const originalText = els.refreshPurchases?.textContent || "更新淨值";
  if (els.refreshPurchases) {
    els.refreshPurchases.disabled = true;
    els.refreshPurchases.textContent = "更新中...";
  }
  setMessage(els.purchaseRefreshStatus, "正在讀取你的持有紀錄...");
  setMessage(els.purchaseMessage, "");
  try {
    await loadPurchases({ requestNavHistory: false, render: false });
    if (!purchases.length) {
      renderPurchases();
      setMessage(els.purchaseRefreshStatus, "目前沒有買入紀錄可更新。");
      return;
    }
    const requestedCount = await requestOwnedFundNavHistory();
    const beforeSnapshot = purchaseNavSnapshot();
    setMessage(els.purchaseRefreshStatus, "正在讀取已發布的基金資料...");
    await fetchLatestFundValues();
    setMessage(els.purchaseRefreshStatus, "正在讀取歷史淨值...");
    await loadMonthlyNavData({ force: true });
    setMessage(els.purchaseRefreshStatus, "正在逐檔查詢 MoneyDJ 最新淨值...");
    const instantRefresh = await refreshOwnedFundNavFromFunction();
    renderPurchases();
    const changedCount = changedPurchaseNavCount(beforeSnapshot);
    const dataTime = sourceMeta.updatedAt ? formatTaiwanDateTime(sourceMeta.updatedAt) : "最新資料";
    const instantText = instantRefresh.unavailable
      ? `，單檔查詢失敗：${instantRefresh.error || "服務無法使用"}，保留原淨值`
      : `，單檔查詢成功 ${instantRefresh.fetched || 0} 檔${instantRefresh.failed ? `、失敗 ${instantRefresh.failed} 檔` : ""}`;
    const requestText = requestedCount ? `，已排入 ${requestedCount} 檔後端更新` : "";
    const queryFailed = instantRefresh.unavailable || instantRefresh.failed > 0;
    const changeText = changedCount ? `，${changedCount} 筆有新淨值` : queryFailed ? "，未取得可更新的淨值" : "，已查詢，淨值與目前相同";
    const historyText = instantRefresh.historyFailed ? `，${instantRefresh.historyFailed} 檔歷史淨值未補齊，請稍後重試` : "";
    setMessage(els.purchaseRefreshStatus, `資料 ${dataTime}${changeText}${instantText}${requestText}${historyText}`, Boolean(queryFailed));
  } catch (error) {
    setMessage(els.purchaseRefreshStatus, `更新失敗：${error.message}`, true);
  } finally {
    if (els.refreshPurchases) {
      els.refreshPurchases.disabled = false;
      els.refreshPurchases.textContent = originalText;
    }
  }
}

function recurringFundLabel(fund) {
  return `${fund.name}｜${fund.fundId}`;
}

function recurringFundChoices() {
  const choices = new Map();
  [...funds, ...purchases.map((item) => ({ fundId: item.fund_id, name: item.fund_name }))].forEach((fund) => {
    const fundId = String(fund.fundId || "").trim();
    if (fundId && !fundId.startsWith("manual:") && fund.name && !choices.has(fundId)) {
      choices.set(fundId, { fundId, name: fund.name });
    }
  });
  return [...choices.values()].sort((a, b) => a.name.localeCompare(b.name, "zh-Hant"));
}

function renderRecurringCashSources(selectedId = els.recurringCashSource?.value || "") {
  if (!els.recurringCashSource) {
    return;
  }
  const sources = purchases.filter((item) => isCashSource(item) && !item.sell_date);
  els.recurringCashSource.innerHTML = `<option value="">${sources.length ? "選擇資金紀錄" : "請先新增「資金」買入紀錄"}</option>${sources.map((item) =>
    `<option value="${escapeHtml(item.id)}">${escapeHtml(item.fund_name)} · ${escapeHtml(compactDate(item.buy_date))} · 餘額 ${wholeMoneyNumber(cashBalanceAt(item))}</option>`
  ).join("")}`;
  els.recurringCashSource.value = selectedId;
}

function recurringDueDates(plan, today = todayInputValue()) {
  const start = [plan.start_date, plan.auto_start_date].sort().at(-1);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || start > today) {
    return [];
  }
  const dates = [];
  const firstMonth = Number(start.slice(0, 4)) * 12 + Number(start.slice(5, 7)) - 1;
  const lastMonth = Number(today.slice(0, 4)) * 12 + Number(today.slice(5, 7)) - 1;
  for (let monthIndex = firstMonth; monthIndex <= lastMonth; monthIndex += 1) {
    const year = Math.floor(monthIndex / 12);
    const month = monthIndex % 12;
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(Math.min(Number(plan.debit_day), lastDay)).padStart(2, "0")}`;
    if (date >= start && date <= today) {
      dates.push(date);
    }
  }
  return dates;
}

function firstPublishedNavForDebit(plan, scheduledDate, today = todayInputValue()) {
  const lastAllowed = new Date(`${scheduledDate}T00:00:00Z`);
  lastAllowed.setUTCDate(lastAllowed.getUTCDate() + 7);
  const cutoff = Math.min(Date.parse(`${today}T00:00:00Z`), lastAllowed.getTime());
  const rows = monthlyNavMeta.items?.[moneyDjFundId(plan.fund_id)]?.days || [];
  return rows
    .filter((row) => row.date >= scheduledDate && Date.parse(`${row.date}T00:00:00Z`) <= cutoff && Number(row.nav) > 0)
    .sort((a, b) => a.date.localeCompare(b.date))[0] || null;
}

function recurringRecordCoversDue(item, scheduledDate) {
  if (item.scheduled_date) return String(item.scheduled_date).slice(0, 7) === scheduledDate.slice(0, 7);
  const lastAllowed = new Date(`${scheduledDate}T00:00:00Z`);
  lastAllowed.setUTCDate(lastAllowed.getUTCDate() + 7);
  const date = String(item.buy_date || "");
  return date.slice(0, 7) === scheduledDate.slice(0, 7) ||
    (date >= scheduledDate && date <= lastAllowed.toISOString().slice(0, 10));
}

function nextRecurringDebitDate(plan, today = todayInputValue()) {
  const firstDate = String(plan.start_date || "").slice(0, 10);
  const base = firstDate > today ? firstDate : today;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(base) || !Number.isInteger(Number(plan.debit_day))) {
    return null;
  }
  const year = Number(base.slice(0, 4));
  const month = Number(base.slice(5, 7)) - 1;
  for (let offset = 0; offset < 2; offset += 1) {
    const firstOfMonth = new Date(Date.UTC(year, month + offset, 1));
    const candidateYear = firstOfMonth.getUTCFullYear();
    const candidateMonth = firstOfMonth.getUTCMonth();
    const lastDay = new Date(Date.UTC(candidateYear, candidateMonth + 1, 0)).getUTCDate();
    const day = Math.min(Number(plan.debit_day), lastDay);
    const date = `${candidateYear}-${String(candidateMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (date >= base) {
      return date;
    }
  }
  return null;
}

function renderRecurringPlans() {
  if (!els.recurringPlanList) {
    return;
  }
  els.addRecurringPlan.disabled = !currentUser || !recurringPlansSupported || !recurringAutoSupported;
  if (!currentUser) {
    els.recurringPlanList.innerHTML = '<p class="recurring-note">登入後可查看定期定額計畫。</p>';
    return;
  }
  if (!recurringPlansSupported) {
    els.recurringPlanList.innerHTML = '<p class="recurring-note">定期定額資料表尚未啟用，原有買入紀錄不受影響。</p>';
    return;
  }
  if (!recurringAutoSupported) {
    els.recurringPlanList.innerHTML = '<p class="recurring-note">自動扣款資料表尚未啟用；原有紀錄不受影響。</p>';
    return;
  }
  if (!recurringPlans.length) {
    els.recurringPlanList.innerHTML = '<p class="recurring-note">尚未建立計畫。</p>';
    return;
  }
  const ordered = [...recurringPlans].sort((a, b) => Number(a.paused) - Number(b.paused) || Number(a.debit_day) - Number(b.debit_day));
  els.recurringPlanList.innerHTML = ordered.map((plan) => {
    const records = purchases.filter((item) => item.recurring_plan_id === plan.id);
    const latestRecord = records.reduce((latest, item) => item.buy_date > latest ? item.buy_date : latest, "");
    const today = todayInputValue();
    const todayRecorded = recurringEvents.some((event) => event.plan_id === plan.id && event.scheduled_date === today) ||
      records.some((item) => item.buy_date === today);
    const nextDate = plan.paused ? null : nextRecurringDebitDate(plan, todayRecorded
      ? new Date(Date.parse(`${today}T00:00:00Z`) + 86400000).toISOString().slice(0, 10) : today);
    const cashSource = purchases.find((item) => item.id === plan.cash_source_id);
    const automatic = recurringAutoSupported && Boolean(plan.cash_source_id && plan.auto_start_date);
    const pending = automatic && !plan.paused ? recurringDueDates(plan).filter((date) =>
      !recurringEvents.some((event) => event.plan_id === plan.id && event.scheduled_date === date) &&
      !records.some((item) => recurringRecordCoversDue(item, date))
    ).length : 0;
    const awaitingNav = records.filter((item) => item.cash_source_id && !(Number(item.nav) > 0)).length;
    return `
      <div class="recurring-plan-item${plan.paused ? " paused" : ""}">
        <div>
          <strong>${escapeHtml(plan.fund_name)}</strong>
          <p>每月 ${escapeHtml(String(plan.debit_day))} 日 · ${twd(plan.monthly_amount)}${plan.paused ? " · 已暫停" : nextDate ? ` · 下次預定 ${escapeHtml(compactDate(nextDate))}` : ""}</p>
          <p>${automatic ? `${plan.cash_source_effective_date > today ? `${escapeHtml(plan.cash_source_effective_date)}起從` : "自動從"} ${escapeHtml(cashSource?.fund_name || "資金")} 扣 · 餘額 ${wholeMoneyNumber(cashSource ? cashBalanceAt(cashSource) : 0)}` : "尚未設定自動扣款資金"}${awaitingNav ? ` · ${awaitingNav} 筆待淨值` : ""}${pending ? ` · ${pending} 期待扣款` : ""}</p>
          <p>已記錄 ${records.length} 筆${latestRecord ? ` · 最近 ${escapeHtml(compactDate(latestRecord))}` : ""}</p>
        </div>
        <div class="recurring-plan-actions">
          <button class="primary" type="button" data-${automatic ? "sync" : "record"}-plan="${escapeHtml(plan.id)}">${automatic ? "檢查扣款" : "記錄扣款"}</button>
          <button type="button" data-edit-plan="${escapeHtml(plan.id)}">編輯</button>
          <button type="button" data-toggle-plan="${escapeHtml(plan.id)}">${plan.paused ? "恢復" : "暫停"}</button>
          <button class="delete-plan" type="button" data-delete-plan="${escapeHtml(plan.id)}">刪除</button>
        </div>
      </div>
    `;
  }).join("");
}

function renderRecurringFundOptions() {
  if (els.recurringFundOptions) {
    els.recurringFundOptions.innerHTML = recurringFundChoices()
      .map((fund) => `<option value="${escapeHtml(recurringFundLabel(fund))}"></option>`)
      .join("");
  }
}

async function loadRecurringPlans(options = {}) {
  if (!db || !currentUser || !recurringPlansSupported) {
    recurringPlans = [];
    recurringEvents = [];
    renderRecurringPlans();
    return;
  }
  const userId = currentUser.id;
  let { data, error } = await db.from("recurring_investment_plans")
    .select("id,user_id,fund_id,fund_name,monthly_amount,debit_day,start_date,paused,cash_source_id,auto_start_date,cash_source_effective_date")
    .eq("user_id", userId);
  if (error && /cash_source_|auto_start_date/i.test(error.message || "")) {
    recurringAutoSupported = false;
    ({ data, error } = await db.from("recurring_investment_plans")
      .select("id,user_id,fund_id,fund_name,monthly_amount,debit_day,start_date,paused")
      .eq("user_id", userId));
  }
  if (currentUser?.id !== userId) {
    return;
  }
  if (error) {
    recurringPlans = [];
    recurringPlansSupported = false;
    renderRecurringPlans();
    setMessage(els.recurringMessage, "定期定額資料暫時無法讀取，請確認資料表已啟用。", true);
    return;
  }
  recurringPlans = data || [];
  if (recurringPlans.some((plan) => !plan.paused)) {
    void requestOwnedFundNavHistory();
  }
  if (recurringAutoSupported) {
    const eventsResult = await db.from("recurring_deduction_events")
      .select("plan_id,scheduled_date,purchase_id")
      .eq("user_id", userId);
    if (eventsResult.error) {
      recurringAutoSupported = false;
      recurringEvents = [];
    } else {
      recurringEvents = eventsResult.data || [];
    }
  }
  renderRecurringPlans();
  if (options.sync !== false) {
    void syncRecurringPlans();
  }
}

async function syncRecurringPlans(manual = false) {
  if (recurringSyncPromise) {
    return recurringSyncPromise;
  }
  if (!db || !currentUser || !recurringAutoSupported || !recurringPlans.some((plan) =>
    plan.cash_source_id && plan.auto_start_date && (!plan.paused || purchases.some((item) =>
      item.recurring_plan_id === plan.id && item.cash_source_id && !(Number(item.nav) > 0)
    ))
  )) {
    return;
  }
  const userId = currentUser.id;
  if (manual) {
    setMessage(els.recurringMessage, "正在檢查已到期扣款與公開淨值…");
  }
  const request = (async () => {
    await loadMonthlyNavData({ force: manual });
    if (currentUser?.id !== userId) {
      return;
    }
    let started = 0;
    let settled = 0;
    const errors = [];
    const today = todayInputValue();
    for (const plan of recurringPlans.filter((item) => item.cash_source_id && item.auto_start_date)) {
      if (currentUser?.id !== userId) {
        return;
      }
      const records = purchases.filter((item) => item.recurring_plan_id === plan.id);
      const pendingDates = recurringEvents.filter((event) => event.plan_id === plan.id && records.some((item) =>
        item.id === event.purchase_id && item.cash_source_id && !(Number(item.nav) > 0)
      )).map((event) => event.scheduled_date);
      const dates = [...new Set([...recurringDueDates(plan, today), ...pendingDates])].sort();
      for (const date of dates) {
        let debitEvent = recurringEvents.find((event) => event.plan_id === plan.id && event.scheduled_date === date);
        if (plan.paused && !debitEvent) {
          continue;
        }
        if (!debitEvent && records.some((item) => recurringRecordCoversDue(item, date))) {
          continue;
        }
        if (currentUser?.id !== userId) {
          return;
        }
        let newPending = false;
        if (!debitEvent) {
          const { data, error } = await db.rpc("start_recurring_deduction", {
            p_plan_id: plan.id,
            p_scheduled_date: date
          });
          if (currentUser?.id !== userId) {
            return;
          }
          if (error) {
            const reason = /Insufficient recorded cash balance/i.test(error.message || "") ? "資金餘額不足" : error.message;
            errors.push(`${plan.fund_name} ${compactDate(date)}：${reason}`);
            break;
          }
          debitEvent = { plan_id: plan.id, scheduled_date: date, purchase_id: data || null };
          recurringEvents.push(debitEvent);
          if (data) {
            started += 1;
            newPending = true;
          }
        }
        const pendingRecord = records.find((item) => item.id === debitEvent.purchase_id);
        if (!debitEvent.purchase_id || (!newPending && (!pendingRecord || Number(pendingRecord.nav) > 0))) {
          continue;
        }
        const navPoint = firstPublishedNavForDebit(plan, date, today);
        if (!navPoint) {
          continue;
        }
        const { data, error } = await db.rpc("settle_recurring_deduction", {
          p_plan_id: plan.id,
          p_scheduled_date: date,
          p_nav_date: navPoint.date,
          p_nav: Number(navPoint.nav)
        });
        if (currentUser?.id !== userId) {
          return;
        }
        if (error) {
          errors.push(`${plan.fund_name} ${compactDate(date)} 淨值回填：${error.message}`);
        } else if (data) {
          settled += 1;
        }
      }
    }
    if (started || settled) {
      markPortfolioSnapshotsDirty();
      await loadPurchases();
      await rebuildPortfolioSnapshots();
    }
    await loadRecurringPlans({ sync: false });
    if (errors.length) {
      setMessage(els.recurringMessage, `自動扣款未完成：${errors.join("；")}`, true);
    } else if (started || settled) {
      setMessage(els.recurringMessage, `已記帳 ${started} 筆扣款、回填 ${settled} 筆淨值；資金與本金快照已更新。`);
    } else if (manual) {
      const waiting = purchases.filter((item) => item.cash_source_id && item.recurring_plan_id && !(Number(item.nav) > 0)).length;
      setMessage(els.recurringMessage, waiting ? `已檢查；${waiting} 筆扣款正在等待公開淨值。` : "已檢查，目前沒有待處理扣款。");
    }
  })();
  recurringSyncPromise = request;
  try {
    return await request;
  } catch (error) {
    if (currentUser?.id === userId) {
      setMessage(els.recurringMessage, `自動扣款檢查失敗：${error.message}`, true);
    }
  } finally {
    if (recurringSyncPromise === request) {
      recurringSyncPromise = null;
    }
  }
}

function closeRecurringPlanForm() {
  els.recurringPlanForm.hidden = true;
  els.recurringPlanForm.reset();
  els.recurringPlanId.value = "";
  els.recurringFundName.disabled = false;
  els.recurringFundName.readOnly = false;
  els.recurringCashSource.disabled = false;
  els.recurringStartDate.value = todayInputValue();
  selectedRecurringFund = null;
}

function openRecurringPlanForm(planId = "", selectedFund = null) {
  if (!currentUser || !recurringPlansSupported) {
    return;
  }
  const plan = recurringPlans.find((item) => item.id === planId);
  selectedRecurringFund = !plan && selectedFund ? {
    fundId: String(selectedFund.fundId || ""),
    name: String(selectedFund.name || "")
  } : null;
  els.recurringPlanForm.hidden = false;
  els.recurringPlanId.value = plan?.id || "";
  els.recurringFundName.value = plan
    ? recurringFundLabel({ name: plan.fund_name, fundId: plan.fund_id })
    : selectedRecurringFund ? recurringFundLabel(selectedRecurringFund) : "";
  els.recurringFundName.disabled = Boolean(plan && purchases.some((item) => item.recurring_plan_id === plan.id));
  els.recurringFundName.readOnly = Boolean(selectedRecurringFund);
  const availableCash = purchases.filter((item) => isCashSource(item) && !item.sell_date && cashBalanceAt(item) > 0);
  renderRecurringCashSources(plan?.cash_source_id || (availableCash.length === 1 ? availableCash[0].id : ""));
  els.recurringCashSource.disabled = false;
  els.recurringAmount.value = plan?.monthly_amount || "";
  els.recurringDay.value = plan?.debit_day || "";
  els.recurringStartDate.value = plan?.start_date || todayInputValue();
  syncRecurringSourceHint();
  setMessage(els.recurringMessage, "");
  els.recurringFundName.disabled || selectedRecurringFund ? els.recurringAmount.focus() : els.recurringFundName.focus();
}

function recurringCashSourceEffectiveDate(startDate, cashDate, today = todayInputValue()) {
  const tomorrow = new Date(Date.parse(`${today}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
  return [startDate, cashDate, tomorrow].filter(Boolean).sort().at(-1);
}

function syncRecurringSourceHint() {
  if (!els.recurringSourceHint) return;
  const plan = recurringPlans.find((item) => item.id === els.recurringPlanId.value);
  const source = purchases.find((item) => item.id === els.recurringCashSource.value && isCashSource(item) && !item.sell_date);
  const changed = plan?.cash_source_id && source && plan.cash_source_id !== source.id;
  const effectiveDate = changed
    ? recurringCashSourceEffectiveDate(els.recurringStartDate.value, source.buy_date)
    : plan?.cash_source_effective_date;
  els.recurringSourceHint.hidden = !changed && !(effectiveDate > todayInputValue());
  els.recurringSourceHint.textContent = els.recurringSourceHint.hidden ? ""
    : `${effectiveDate} 起使用此資金；已扣款及待淨值紀錄保留原來源。`;
}

async function saveRecurringPlan(event) {
  event.preventDefault();
  if (!requireLogin() || !recurringPlansSupported || !recurringAutoSupported) {
    return;
  }
  const existing = recurringPlans.find((item) => item.id === els.recurringPlanId.value);
  const enteredFund = els.recurringFundName.value.trim();
  const selectedFund = recurringFundChoices().find((fund) => recurringFundLabel(fund) === enteredFund);
  const fund = existing && enteredFund === recurringFundLabel({ name: existing.fund_name, fundId: existing.fund_id })
    ? { fundId: existing.fund_id, name: existing.fund_name }
    : selectedRecurringFund && enteredFund === recurringFundLabel(selectedRecurringFund)
      ? selectedRecurringFund : selectedFund;
  const amount = Number(els.recurringAmount.value);
  const amountChanged = Boolean(existing && Number(existing.monthly_amount) !== amount);
  const day = Number(els.recurringDay.value);
  const startDate = els.recurringStartDate.value;
  const cashSourceId = els.recurringCashSource.value;
  const cashSource = purchases.find((item) => item.id === cashSourceId && isCashSource(item) && !item.sell_date);
  const sourceChanged = Boolean(existing?.cash_source_id && existing.cash_source_id !== cashSourceId);
  if (!fund || !moneyDjFundId(fund.fundId)) {
    setMessage(els.recurringMessage, "請從基金候選清單選擇正確的基金。", true);
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0 || !Number.isInteger(day) || day < 1 || day > 31 || !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
    setMessage(els.recurringMessage, "請確認每月金額、扣款日及開始日期。", true);
    return;
  }
  if (!cashSource) {
    setMessage(els.recurringMessage, "請選擇要扣款的「資金」紀錄；沒有資金時請先新增一筆。", true);
    return;
  }
  if (existing && purchases.some((item) => item.recurring_plan_id === existing.id) && fund.fundId !== existing.fund_id) {
    setMessage(els.recurringMessage, "已有扣款紀錄的計畫不能更換基金，請另建計畫。", true);
    return;
  }
  if (recurringPlans.some((item) => item.id !== existing?.id && item.fund_id === fund.fundId && Number(item.debit_day) === day)) {
    setMessage(els.recurringMessage, "同一基金與扣款日已有計畫。", true);
    return;
  }
  const values = {
    fund_id: fund.fundId,
    fund_name: fund.name,
    monthly_amount: amount,
    debit_day: day,
    start_date: startDate,
    cash_source_id: cashSourceId,
    auto_start_date: existing?.cash_source_id && existing.auto_start_date ? existing.auto_start_date : todayInputValue(),
    updated_at: new Date().toISOString()
  };
  const userId = currentUser.id;
  const query = existing
    ? db.from("recurring_investment_plans").update(values).eq("id", existing.id).eq("user_id", userId)
    : db.from("recurring_investment_plans").insert({ ...values, user_id: userId });
  const { data: saved, error } = sourceChanged
    ? await query.select("cash_source_effective_date").single()
    : await query;
  if (currentUser?.id !== userId) return;
  if (error) {
    setMessage(els.recurringMessage, `儲存失敗：${error.message}`, true);
    return;
  }
  closeRecurringPlanForm();
  setMessage(els.recurringMessage, existing
    ? sourceChanged
      ? saved?.cash_source_effective_date
        ? `計畫已更新；${saved.cash_source_effective_date} 起使用新資金，舊扣款及待淨值紀錄不變。${amountChanged ? `新金額自 ${recurringCashSourceEffectiveDate(startDate, "")} 起生效。` : ""}`
        : "計畫已儲存，但無法確認資金生效日，請重新整理。"
      : amountChanged
      ? "計畫已更新；新金額適用於台灣時間明天起的扣款，過去扣款金額不變。"
      : "計畫已更新；到期且淨值公布後會自動入帳。"
    : "計畫已建立；從今天起到期且淨值公布後自動入帳。");
  await loadRecurringPlans();
}

function recordRecurringPurchase(planId) {
  const plan = recurringPlans.find((item) => item.id === planId);
  if (!plan || !requireLogin()) {
    return;
  }
  els.purchaseRecurringPlanId.value = plan.id;
  els.purchaseFundId.value = plan.fund_id;
  els.purchaseFundName.value = plan.fund_name;
  els.purchaseDate.value = todayInputValue();
  els.purchaseAmount.value = plan.monthly_amount;
  els.purchaseNav.value = "";
  els.purchaseNote.value = "";
  els.purchaseRecurringContext.textContent = `定期定額：${plan.fund_name}。請填實際扣款日期與買入淨值。`;
  els.purchaseRecurringContext.hidden = false;
  setMessage(els.purchaseMessage, "");
  document.querySelector(".purchase-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
  els.purchaseDate.focus({ preventScroll: true });
}

async function toggleRecurringPlan(planId) {
  const plan = recurringPlans.find((item) => item.id === planId);
  if (!plan || !db || !currentUser) {
    return;
  }
  const { error } = await db.from("recurring_investment_plans")
    .update({
      paused: !plan.paused,
      auto_start_date: plan.paused ? todayInputValue() : plan.auto_start_date,
      updated_at: new Date().toISOString()
    })
    .eq("id", plan.id).eq("user_id", currentUser.id);
  if (error) {
    setMessage(els.recurringMessage, `更新失敗：${error.message}`, true);
    return;
  }
  setMessage(els.recurringMessage, plan.paused ? "已恢復計畫。" : "已暫停計畫；既有買入不受影響。");
  await loadRecurringPlans();
}

async function deleteRecurringPlan(planId) {
  const plan = recurringPlans.find((item) => item.id === planId);
  if (!plan || !db || !currentUser) {
    return;
  }
  if (purchases.some((item) => item.recurring_plan_id === plan.id && item.cash_source_id)) {
    setMessage(els.recurringMessage, "已有自動扣款紀錄的計畫不能刪除，請改用暫停；歷史資金流動必須保留。", true);
    return;
  }
  if (!window.confirm(`確定刪除「${plan.fund_name}」定期定額計畫？已記錄的買入會保留。`)) {
    return;
  }
  const { error } = await db.from("recurring_investment_plans").delete()
    .eq("id", plan.id).eq("user_id", currentUser.id);
  if (error) {
    setMessage(els.recurringMessage, `刪除失敗：${error.message}`, true);
    return;
  }
  if (els.purchaseRecurringPlanId.value === plan.id) {
    clearRecurringPurchaseSelection();
  }
  setMessage(els.recurringMessage, "已刪除計畫，歷史買入紀錄保留。");
  await loadPurchases({ requestNavHistory: false });
  await loadRecurringPlans();
}

function clearRecurringPurchaseSelection() {
  els.purchaseRecurringPlanId.value = "";
  els.purchaseRecurringContext.hidden = true;
  els.purchaseRecurringContext.textContent = "";
}

async function savePurchase(event) {
  event.preventDefault();
  if (!requireLogin()) {
    return;
  }
  const typedFundName = els.purchaseFundName.value.trim();
  const fundId = els.purchaseFundId.value.trim() || (typedFundName ? `manual:${typedFundName}` : "");
  const fundName = typedFundName;
  const amount = Number(els.purchaseAmount.value);
  const nav = els.purchaseNav.value ? Number(els.purchaseNav.value) : null;
  const recurringPlanId = els.purchaseRecurringPlanId.value;
  const recurringPlan = recurringPlans.find((plan) => plan.id === recurringPlanId);
  if (!fundId || !fundName) {
    setMessage(els.purchaseMessage, "請先選基金，或直接輸入基金名稱。", true);
    return;
  }
  if (!els.purchaseDate.value || !Number.isFinite(amount) || amount <= 0) {
    setMessage(els.purchaseMessage, "請填買入日期和買入金額。", true);
    return;
  }
  if (recurringPlanId && (!recurringPlan || recurringPlan.fund_id !== fundId)) {
    setMessage(els.purchaseMessage, "定期定額計畫與基金不符，請重新選擇計畫。", true);
    return;
  }
  if (recurringPlanId && (!Number.isFinite(nav) || nav <= 0 || els.purchaseDate.value > todayInputValue())) {
    setMessage(els.purchaseMessage, "定期定額請填實際扣款日期（不可晚於今天）與買入淨值。", true);
    return;
  }
  const values = {
    user_id: currentUser.id,
    fund_id: fundId,
    fund_name: fundName,
    buy_date: els.purchaseDate.value,
    amount,
    nav,
    note: els.purchaseNote.value.trim() || null
  };
  if (recurringPlanId) {
    values.recurring_plan_id = recurringPlanId;
  }
  const { error } = await db.from("fund_purchases").insert(values);
  if (error) {
    setMessage(els.purchaseMessage, `儲存失敗：${error.message}`, true);
    return;
  }
  els.purchaseAmount.value = "";
  els.purchaseNote.value = "";
  clearRecurringPurchaseSelection();
  setMessage(els.purchaseMessage, "已儲存。");
  markPortfolioSnapshotsDirty();
  await loadPurchases();
  await rebuildPortfolioSnapshots();
}

async function deletePurchase(id) {
  if (!db || !currentUser || !id) {
    return;
  }
  if (!window.confirm("確定要刪除這筆買入紀錄？")) {
    return;
  }
  const { error } = await db.from("fund_purchases").delete().eq("id", id);
  if (error) {
    setMessage(els.purchaseMessage, `刪除失敗：${error.message}`, true);
    return;
  }
  setMessage(els.purchaseMessage, "已刪除。");
  markPortfolioSnapshotsDirty();
  await loadPurchases();
  await rebuildPortfolioSnapshots();
}

async function renameCashSource(id) {
  if (!db || !currentUser) return;
  const item = purchases.find((purchase) => purchase.id === id && isCashSource(purchase) && !purchase.sell_date);
  if (!item) return;
  const entered = window.prompt("資金名稱", item.fund_name);
  if (entered === null) return;
  const name = entered.trim();
  if (!/^資金/.test(name) || [...name].length > 120) {
    setMessage(els.purchaseMessage, "名稱需以「資金」開頭，最多120字。", true);
    return;
  }
  if (name === item.fund_name) return;
  const userId = currentUser.id;
  try {
    const { data, error } = await db.rpc("rename_cash_source", { p_cash_purchase_id: id, p_name: name });
    if (currentUser?.id !== userId) return;
    if (error || data !== id) {
      setMessage(els.purchaseMessage, `改名失敗：${error?.message || "請重新整理後再試。"}`, true);
      return;
    }
    const current = purchases.find((purchase) => purchase.id === id);
    if (!current) return;
    current.fund_name = name;
    renderPurchases({ includeStats: false });
    renderRecurringCashSources();
    renderRecurringPlans();
    renderCashLedger();
    setMessage(els.purchaseMessage, "名稱已更新；餘額、歷史本金及扣款紀錄不變。");
  } catch (_error) {
    if (currentUser?.id === userId) setMessage(els.purchaseMessage, "改名失敗，請稍後再試。", true);
  }
}

async function editPurchase(id) {
  if (!db || !currentUser || !id) {
    return;
  }
  const item = purchases.find((purchase) => purchase.id === id);
  if (!item) {
    return;
  }
  if (isCashSource(item)) {
    const note = window.prompt("備註，可留空", item.note || "");
    if (note === null) return;
    const { error } = await db.from("fund_purchases").update({ note: note.trim() || null }).eq("id", id);
    if (error) {
      setMessage(els.purchaseMessage, `更新失敗：${error.message}`, true);
      return;
    }
    await loadPurchases();
    return;
  }
  const isManualFund = String(item.fund_id || "").startsWith("manual:");
  const fundName = isManualFund ? window.prompt("基金名稱", item.fund_name || "") : item.fund_name;
  if (!fundName || !String(fundName).trim()) {
    return;
  }
  const buyDate = window.prompt("買入日期 YYYY-MM-DD", item.buy_date || todayInputValue());
  if (!buyDate) {
    return;
  }
  const amountText = window.prompt("買入金額", String(item.amount || ""));
  if (!amountText) {
    return;
  }
  const navText = window.prompt("買入淨值", item.nav ? String(item.nav) : "");
  const note = window.prompt("備註，可留空", item.note || "");
  const amount = Number(amountText);
  const nav = navText ? Number(navText) : null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(buyDate) || !Number.isFinite(amount) || amount <= 0 || (nav !== null && (!Number.isFinite(nav) || nav < 0))) {
    setMessage(els.purchaseMessage, "買入日期、金額或淨值格式不正確。", true);
    return;
  }
  if (item.sell_date && buyDate > item.sell_date) {
    setMessage(els.purchaseMessage, "買入日期不能晚於賣出日期。", true);
    return;
  }
  const nextFundId = isManualFund ? `manual:${fundName.trim()}` : item.fund_id;
  const { error } = await db
    .from("fund_purchases")
    .update({
      fund_id: nextFundId,
      fund_name: fundName.trim(),
      buy_date: buyDate,
      amount,
      nav,
      note: note?.trim() || null
    })
    .eq("id", id);
  if (error) {
    setMessage(els.purchaseMessage, `更新失敗：${error.message}`, true);
    return;
  }
  setMessage(els.purchaseMessage, "已更新買入紀錄。");
  markPortfolioSnapshotsDirty();
  await loadPurchases();
  await rebuildPortfolioSnapshots();
}

function markPurchaseSold(id) {
  if (!db || !currentUser || !id) {
    return;
  }
  const item = purchases.find((purchase) => purchase.id === id);
  if (!item) {
    return;
  }
  showSellModal(item);
}

async function clearPurchaseSale(id) {
  if (!db || !currentUser || !id) {
    return;
  }
  if (!window.confirm("確定要取消這筆賣出紀錄？")) {
    return;
  }
  const { error } = await db
    .from("fund_purchases")
    .update({
      sell_date: null,
      sell_nav: null,
      sell_amount: null
    })
    .eq("id", id);
  if (error) {
    setMessage(els.purchaseMessage, `取消賣出失敗：${error.message}`, true);
    return;
  }
  setMessage(els.purchaseMessage, "已取消賣出。");
  markPortfolioSnapshotsDirty();
  await loadPurchases();
  await rebuildPortfolioSnapshots();
}

async function signIn() {
  if (!db) {
    return;
  }
  const email = els.authEmail.value.trim();
  const password = els.authPassword.value;
  const { error } = await db.auth.signInWithPassword({ email, password });
  setMessage(els.authMessage, error ? `登入失敗：${error.message}` : "已登入。", Boolean(error));
}

async function signUp() {
  if (!db) {
    return;
  }
  const email = els.authEmail.value.trim();
  const password = els.authPassword.value;
  const { error } = await db.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${SITE_URL}?view=portfolio`
    }
  });
  setMessage(els.authMessage, error ? `註冊失敗：${error.message}` : "註冊完成，請依 Supabase 設定確認 email 後登入。", Boolean(error));
}

async function signOut() {
  if (!db) {
    return;
  }
  await db.auth.signOut();
}

async function initAuth() {
  renderAuthState();
  renderPurchases();
  if (!db) {
    return;
  }
  const { data } = await db.auth.getSession();
  currentUser = data.session?.user || null;
  fundTrailingBoxesSupported = true;
  renderAuthState();
  await loadPurchases();
  await loadRecurringPlans();
  openPendingRecurringFund();
  db.auth.onAuthStateChange(async (event, session) => {
    if (event === "INITIAL_SESSION" && (session?.user?.id || null) === (currentUser?.id || null)) {
      return;
    }
    const changedUser = (currentUser?.id || null) !== (session?.user?.id || null);
    currentUser = session?.user || null;
    if (changedUser) {
      purchases = [];
      renderTwiiCompareOptions();
      renderTwiiTrendChart();
    }
    recurringPlans = [];
    recurringEvents = [];
    recurringSyncPromise = null;
    recurringPlansSupported = true;
    recurringAutoSupported = true;
    closeRecurringPlanForm();
    clearRecurringPurchaseSelection();
    fundTrailingBoxesSupported = true;
    fundTrailingBoxes = new Map();
    renderAuthState();
    renderFunds();
    await loadPurchases();
    await loadRecurringPlans();
    openPendingRecurringFund();
  });
}

function visibleTags(tags) {
  return (tags || []).filter((tag) => {
    const text = String(tag).trim();
    return text && !/^RR\s*\d+$/i.test(text) && !["富邦銀行可買", "基富通可買"].includes(text);
  });
}

function compactTag(tag) {
  const text = String(tag || "").trim();
  if (text === "國內股票開放型一般股票型") {
    return "國內股票";
  }
  if (text.startsWith("國內股票開放型")) {
    return text.replace("國內股票開放型", "國內").slice(0, 8);
  }
  return text;
}

function navTag(fund) {
  if (typeof fund.nav !== "number" || !Number.isFinite(fund.nav) || fund.nav <= 0) {
    return "";
  }
  return `<span class="pill nav-pill">淨值 ${moneyNumber(fund.nav)}</span>`;
}

function performanceTag(label, value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "";
  }
  return `<span class="pill">${escapeHtml(label)} ${value.toLocaleString("zh-TW", { maximumFractionDigits: 1 })}%</span>`;
}

function performanceMetric(label, value, options = {}) {
  const hasValue = typeof value === "number" && Number.isFinite(value);
  const colorize = options.colorize !== false;
  const signed = options.signed !== false;
  const valueClass = !hasValue || !colorize ? "" : value >= 0 ? "up" : "down";
  const valueText = !hasValue
    ? "—"
    : signed
      ? formatCompactPercent(value)
      : `${value.toLocaleString("zh-TW", { maximumFractionDigits: 1 })}%`;
  return `<span><small>${escapeHtml(label)}</small><strong class="${valueClass}">${valueText}</strong></span>`;
}

function renderCompactBuyLink(fund) {
  if (fund.fubonBuyUrl) {
    const navHint = typeof fund.nav === "number" && Number.isFinite(fund.nav) ? `，先核對淨值 ${moneyNumber(fund.nav)}${fund.navDate ? ` / ${fund.navDate}` : ""}` : "";
    return `<a class="buy-link" href="${escapeHtml(fund.fubonBuyUrl)}" title="請在富邦確認基金名稱與淨值${escapeHtml(navHint)}">富邦</a>`;
  }
  if (fund.fundrichAppUrl) {
    return `<a class="buy-link secondary" href="${escapeHtml(fund.fundrichAppUrl)}">基富通</a>`;
  }
  return "";
}

function renderMetrics(list) {
  const total = list.length;
  const avgReturn = total ? list.reduce((sum, fund) => sum + fund.return3y, 0) / total : 0;

  els.metricTotal.textContent = total;
  els.metricReturn.textContent = `${avgReturn.toFixed(1)}%`;
}

function renderDataStatus() {
  if (!marketMeta.updatedAt) {
    els.dataStatus.textContent = marketMeta.source;
    return;
  }

  els.dataStatus.textContent = `${formatTaiwanDateTime(marketMeta.updatedAt)} 台灣時間，市場非即時`;
}

function renderMarkets() {
  if (!els.marketList) {
    return;
  }
  const marketsById = new Map(marketMeta.markets.map((market) => [market.id, market]));
  const visibleMarkets = MARKET_DISPLAY_IDS.map((id) => marketsById.get(id)).filter(Boolean);
  if (!visibleMarkets.length) {
    els.marketList.innerHTML = '<div class="market-empty">市場資料暫無法更新</div>';
    return;
  }
  els.marketList.innerHTML = visibleMarkets
    .map((market) => {
      const displayLabel = MARKET_DISPLAY_LABELS[market.id] || market.label;
      const moveClass = market.changePercent >= 0 ? "up" : "down";
      const url = market.url || marketUrl(market);
      const label = url
        ? `<a class="quote-link" href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(displayLabel)}</a>`
        : `<span>${escapeHtml(displayLabel)}</span>`;
      return `
        <div class="quote-row">
          <div>
            ${label}
          </div>
          <strong>${formatMarketPrice(market.price)}</strong>
          <em class="${moveClass}">${formatPercent(market.changePercent)}</em>
        </div>
      `;
    })
    .join("");
}

function relativeChangeSeries(points, getValue) {
  const first = Number(getValue(points[0]));
  if (!Number.isFinite(first) || first === 0) {
    return [];
  }
  return points.map((point) => ((Number(getValue(point)) / first) - 1) * 100);
}

function chartY(value, height, padding, minimum, maximum) {
  const span = maximum - minimum || 1;
  return padding + (1 - (value - minimum) / span) * (height - padding * 2);
}

function chartPath(values, width, height, padding, minimum, maximum) {
  if (values.length < 2) {
    return "";
  }
  return values
    .map((value, index) => {
      const x = padding + (index / Math.max(1, values.length - 1)) * (width - padding * 2);
      const y = chartY(value, height, padding, minimum, maximum);
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

function marginWindowChange(items, key) {
  if (items.length < 2) {
    return null;
  }
  const first = Number(items[0][key]);
  const last = Number(items.at(-1)[key]);
  if (!Number.isFinite(first) || !Number.isFinite(last) || first === 0) {
    return null;
  }
  return ((last / first) - 1) * 100;
}

function marginValueText(value) {
  if (!Number.isFinite(Number(value))) {
    return "-";
  }
  return `${(Number(value) / 100).toLocaleString("zh-TW", { maximumFractionDigits: 0 })} 億`;
}

function marginToTwiiRatio(item) {
  const marginBalanceMillion = Number(item?.marginBalanceMillion);
  const twiiClose = Number(item?.twiiClose);
  if (!Number.isFinite(marginBalanceMillion) || !Number.isFinite(twiiClose) || twiiClose <= 0) {
    return null;
  }
  return (marginBalanceMillion / 100) / twiiClose;
}

function marginRatioText(item) {
  const ratio = marginToTwiiRatio(item);
  if (!Number.isFinite(ratio)) {
    return "-";
  }
  return `${ratio.toLocaleString("zh-TW", { minimumFractionDigits: 3, maximumFractionDigits: 3 })} 億/點`;
}

function renderMarginChart() {
  if (!els.marginChart) {
    return;
  }
  const rows = (marginMeta.items || [])
    .filter((item) => Number(item.marginBalanceMillion) > 0 && Number(item.twiiClose) > 0)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const activeWindow = Number(marginMeta.activeWindow) || 66;
  const visibleRows = rows.slice(-activeWindow);
  if (visibleRows.length < 2) {
    els.marginChart.innerHTML = '<div class="market-empty">融資餘額資料不足</div>';
    if (els.marginStatus) {
      els.marginStatus.textContent = marginMeta.source;
    }
    return;
  }
  document.querySelectorAll("[data-margin-window]").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.marginWindow) === activeWindow);
  });
  const width = 680;
  const height = 220;
  const padding = 22;
  const twiiSeries = relativeChangeSeries(visibleRows, (item) => item.twiiClose);
  const marginSeries = relativeChangeSeries(visibleRows, (item) => item.marginBalanceMillion);
  const ratioSeries = relativeChangeSeries(visibleRows, marginToTwiiRatio);
  const combinedSeries = [...twiiSeries, ...marginSeries, ...ratioSeries, 0];
  const seriesMinimum = Math.min(...combinedSeries);
  const seriesMaximum = Math.max(...combinedSeries);
  const seriesSpan = seriesMaximum - seriesMinimum || 1;
  const domainPadding = Math.max(seriesSpan * 0.08, 1);
  const chartMinimum = seriesMinimum - domainPadding;
  const chartMaximum = seriesMaximum + domainPadding;
  const zeroY = chartY(0, height, padding, chartMinimum, chartMaximum);
  const twiiPath = chartPath(twiiSeries, width, height, padding, chartMinimum, chartMaximum);
  const marginPath = chartPath(marginSeries, width, height, padding, chartMinimum, chartMaximum);
  const ratioPath = chartPath(ratioSeries, width, height, padding, chartMinimum, chartMaximum);
  const latest = visibleRows.at(-1);
  const marginChange = marginWindowChange(visibleRows, "marginBalanceMillion");
  const twiiChange = marginWindowChange(visibleRows, "twiiClose");
  const ratioChange = Number.isFinite(ratioSeries.at(-1)) ? ratioSeries.at(-1) : null;
  const marginClass = (marginChange || 0) >= 0 ? "up" : "down";
  const twiiClass = (twiiChange || 0) >= 0 ? "up" : "down";
  const ratioClass = (ratioChange || 0) >= 0 ? "up" : "down";
  els.marginChart.innerHTML = `
    <svg class="margin-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="台股指數、融資餘額與融資相對台股趨勢">
      <path class="grid-line" d="M${padding} ${zeroY.toFixed(1)} H${width - padding}"></path>
      <path class="margin-line twii-line" d="${twiiPath}"></path>
      <path class="margin-line balance-line" d="${marginPath}"></path>
      <path class="margin-line ratio-line" d="${ratioPath}"></path>
    </svg>
    <div class="margin-legend">
      <span><i class="twii-dot"></i>台股 ${formatMarketPrice(latest.twiiClose)} <strong class="${twiiClass}">${twiiChange === null ? "" : formatPercent(twiiChange)}</strong></span>
      <span><i class="balance-dot"></i>融資 ${marginValueText(latest.marginBalanceMillion)} <strong class="${marginClass}">${marginChange === null ? "" : formatPercent(marginChange)}</strong></span>
      <span><i class="ratio-dot"></i>融資／台股 ${marginRatioText(latest)} <strong class="${ratioClass}">${ratioChange === null ? "" : formatPercent(ratioChange)}</strong></span>
    </div>
  `;
  if (els.marginStatus) {
    const first = visibleRows[0];
    const marginWindowLabels = {
      22: "1個月",
      66: "3個月",
      126: "半年"
    };
    const windowLabel = marginWindowLabels[activeWindow] || `${activeWindow}日`;
    els.marginStatus.textContent = `資料 ${first.date} 到 ${latest.date}，${windowLabel}視窗；融資／台股＝融資餘額÷台股指數，三者皆以起點 0% 比較`;
  }
}

function twiiTrendPath(rows, key, width, height, padding, minimum, maximum) {
  let drawing = false;
  return rows
    .map((row, index) => {
      const value = Number(row[key]);
      if (!Number.isFinite(value)) {
        drawing = false;
        return "";
      }
      const x = padding.left + (index / Math.max(1, rows.length - 1)) * (width - padding.left - padding.right);
      const plotHeight = height - padding.top - padding.bottom;
      const y = padding.top + (1 - (value - minimum) / (maximum - minimum || 1)) * plotHeight;
      const command = drawing ? "L" : "M";
      drawing = true;
      return `${command}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .filter(Boolean)
    .join(" ");
}

function twiiFundComparisonRows(fund) {
  return Array.isArray(fund?.history) ? fund.history : [];
}

function twiiFundComparisonBaseline(rows, fundRows, visibleRows) {
  if (twiiCompareBaselineRows) return twiiCompareBaselineRows;
  const dates = new Set(fundRows.map((row) => row.date));
  const initial = twiiCompareInitialWindow;
  const first = (initial && rows.find((row) => row.date >= initial.startDate && row.date <= initial.endDate && dates.has(row.date)))
    || visibleRows.find((row) => dates.has(row.date));
  if (first) twiiCompareBaselineRows = [first];
  return twiiCompareBaselineRows || [];
}

function resetTwiiCompareBaseline() {
  const fundRows = twiiCompareFund && !twiiCompareFund.unavailable ? twiiFundComparisonRows(twiiCompareFund) : [];
  const rows = (twiiTrendMeta.items || [])
    .filter((row) => row.date && Number(row.close) > 0)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const end = Math.min(rows.length, twiiTrendMeta.endIndex || rows.length);
  const visible = rows.slice(Math.max(0, end - twiiTrendMeta.visibleCount), end);
  const dates = new Set(fundRows.map((row) => row.date));
  const capital = dailyCapitalValuesForRows(visible);
  const hasCapital = capital.some((value) => value > 0);
  if (!fundRows.length && !hasCapital) return false;
  const first = visible.find((row, index) => (!fundRows.length || dates.has(row.date)) && (!hasCapital || capital[index] > 0));
  if (!first) return false;
  twiiCompareBaselineRows = fundRows.length ? [first] : null;
  twiiCompareInitialWindow = { startDate: visible[0].date, endDate: visible.at(-1).date };
  twiiPortfolioBaselineRow = first;
  twiiPortfolioInitialWindow = { ...twiiCompareInitialWindow };
  twiiScaleState.base = null;
  renderTwiiTrendChart();
  return true;
}

function twiiFundComparisonValues(rows, fundRows, baselineRows = rows) {
  if (rows.length < 2 || !fundRows.length) return null;
  const byDate = new Map(fundRows.map((row) => [row.date, row]));
  const first = baselineRows.find((row) => byDate.has(row.date) && Number(row.close) > 0);
  if (!first) return null;
  const matched = rows.filter((row) => byDate.has(row.date));
  if (matched.length < 2) return null;
  const last = matched.at(-1);
  const base = byDate.get(first.date);
  const startTwii = Number(first.close);
  if (!Number.isFinite(startTwii) || startTwii <= 0) return null;
  const points = matched.map((row) => ({ date: row.date, value: startTwii * byDate.get(row.date).nav / base.nav }));
  return {
    points,
    fundReturn: (byDate.get(last.date).nav / base.nav - 1) * 100,
    twiiReturn: (Number(last.close) / startTwii - 1) * 100,
    startDate: base.date,
    fundDate: last.date
  };
}

function twiiFundComparisonPath(points, rows, width, height, padding, minimum, maximum) {
  if (!points?.length || rows.length < 2) return "";
  const positions = new Map(rows.map((row, index) => [row.date, index]));
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  return points.map((point, index) => {
    const x = padding.left + positions.get(point.date) / (rows.length - 1) * plotWidth;
    const y = padding.top + (1 - (point.value - minimum) / (maximum - minimum || 1)) * plotHeight;
    return `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
}

function ownedTwiiCompareFunds() {
  if (!currentUser) return new Map();
  const labels = new Map(funds.map((fund) => [moneyDjFundId(fund.fundId || fund.ticker), fund.name]));
  const owned = new Map();
  purchases.filter((item) => !item.sell_date && !String(item.fund_id || "").startsWith("manual:")).forEach((item) => {
    const id = moneyDjFundId(item.fund_id);
    if (id) owned.set(id, labels.get(id) || item.fund_name || id);
  });
  return owned;
}

function renderTwiiCompareOptions() {
  const select = els.twiiCompareFund;
  if (!select) return;
  const userId = currentUser?.id || null;
  const labels = ownedTwiiCompareFunds();
  if (twiiCompareCacheUserId !== userId || (twiiCompareFundId && !labels.has(twiiCompareFundId))) {
    twiiCompareLoadToken += 1;
    twiiCompareFundId = "";
    twiiCompareFund = null;
    twiiCompareBaselineRows = null;
    twiiCompareInitialWindow = null;
    twiiPortfolioBaselineRow = null;
    twiiPortfolioInitialWindow = null;
  }
  if (twiiCompareCacheUserId !== userId) {
    twiiCompareHistoryCache.clear();
    twiiCompareCacheUserId = userId;
  }
  const ids = [...labels.keys()].sort((a, b) => labels.get(a).localeCompare(labels.get(b), "zh-Hant"));
  const placeholder = !currentUser ? "登入後選擇持有基金" : ids.length ? "不比較基金" : "目前沒有持有基金";
  select.innerHTML = `<option value="">${placeholder}</option>${ids.map((id) =>
    `<option value="${escapeHtml(id)}">${escapeHtml(labels.get(id) || id)}</option>`
  ).join("")}`;
  const preferred = localStorage.getItem("twiiCompareFundId") || "";
  if (!twiiCompareFundId && labels.has(preferred)) {
    void selectTwiiCompareFund(preferred);
  }
  select.value = twiiCompareFundId;
  select.disabled = ids.length === 0;
}

async function selectTwiiCompareFund(fundId) {
  const token = ++twiiCompareLoadToken;
  const userId = currentUser?.id;
  const owned = ownedTwiiCompareFunds();
  const nextFundId = owned.has(fundId) ? fundId : "";
  if (nextFundId !== twiiCompareFundId || !nextFundId) {
    twiiCompareBaselineRows = null;
    twiiPortfolioBaselineRow = null;
    twiiPortfolioInitialWindow = null;
    const rows = twiiTrendMeta.items || [];
    const end = rows[Math.min(rows.length, twiiTrendMeta.endIndex || rows.length) - 1];
    twiiCompareInitialWindow = end ? {
      startDate: shiftIsoDateMonths(end.date, twiiTrendMeta.activeMonths), endDate: end.date
    } : null;
  }
  twiiCompareFundId = nextFundId;
  localStorage.setItem("twiiCompareFundId", twiiCompareFundId);
  twiiCompareFund = null;
  renderTwiiTrendChart();
  if (!twiiCompareFundId || !db) return;
  try {
    let cached = twiiCompareHistoryCache.get(fundId);
    if (!cached || cached.expiresAt <= Date.now()) {
      const { data } = await db.auth.getSession();
      if (token !== twiiCompareLoadToken || currentUser?.id !== userId) return;
      if (data.session?.user?.id !== userId || !data.session.access_token) throw new Error("登入已過期");
      const response = await fetch(NAV_REFRESH_FUNCTION_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: `Bearer ${data.session.access_token}` },
        body: JSON.stringify({ mode: "comparison", fundId })
      });
      if (!response.ok) throw new Error("歷史淨值讀取失敗");
      const payload = await response.json();
      if (String(payload.fundId || "") !== fundId || !Array.isArray(payload.history)) throw new Error("基金歷史資料不相符");
      const history = navHistoryRows({ history: payload.history }).filter((row) => row.date >= "1985-01-01");
      if (history.length < 2) throw new Error("基金歷史資料不足");
      if (token !== twiiCompareLoadToken || currentUser?.id !== userId || !ownedTwiiCompareFunds().has(fundId)) return;
      cached = { payload: { ...payload, history }, expiresAt: Date.now() + 8 * 3600000 };
      twiiCompareHistoryCache.set(fundId, cached);
      while (twiiCompareHistoryCache.size > 20) twiiCompareHistoryCache.delete(twiiCompareHistoryCache.keys().next().value);
    }
    if (token !== twiiCompareLoadToken || currentUser?.id !== userId || !ownedTwiiCompareFunds().has(fundId)) return;
    twiiCompareFund = { ...cached.payload, name: owned.get(fundId) };
  } catch (_error) {
    if (token !== twiiCompareLoadToken) return;
    twiiCompareFund = { fundId, name: "歷史淨值讀取失敗", unavailable: true };
  }
  renderTwiiTrendChart();
}

function dailyCapitalValuesForRows(rows, field = "invested") {
  const sourceMatches = portfolioDailyCapital.sourceUpdatedAt === portfolioSnapshotSource();
  if (!currentUser || !portfolioDailyCapital.loaded || !sourceMatches) {
    return [];
  }
  const capitalRows = portfolioDailyCapital.rows || [];
  let capitalIndex = -1;
  return rows.map((row) => {
    while (capitalIndex + 1 < capitalRows.length && capitalRows[capitalIndex + 1].date <= row.date) {
      capitalIndex += 1;
    }
    const value = capitalIndex >= 0 ? capitalRows[capitalIndex][field] : null;
    return value !== null && value !== undefined && Number.isFinite(Number(value)) ? Number(value) : null;
  });
}

function twiiPortfolioComparison(rows, visibleRows, baselineRows) {
  const capital = dailyCapitalValuesForRows(visibleRows);
  const value = dailyCapitalValuesForRows(visibleRows, "value");
  if (!twiiPortfolioInitialWindow) {
    twiiPortfolioInitialWindow = { startDate: visibleRows[0].date, endDate: visibleRows.at(-1).date };
  }
  if (!baselineRows.length && !twiiPortfolioBaselineRow && capital.length) {
    const initial = twiiPortfolioInitialWindow;
    const candidates = rows.filter((row) => row.date >= initial.startDate && row.date <= initial.endDate);
    const balances = dailyCapitalValuesForRows(candidates);
    twiiPortfolioBaselineRow = candidates.find((_row, index) => balances[index] > 0)
      || visibleRows.find((_row, index) => capital[index] > 0) || null;
  }
  const base = baselineRows[0] || twiiPortfolioBaselineRow;
  const invested = base ? dailyCapitalValuesForRows([base])[0] : null;
  // Both money lines use baseline principal, so existing gains are not rebased away.
  const project = (values) => values.map((amount) => invested > 0 && Number.isFinite(amount) ? base.close * amount / invested : null);
  return { capital, value, base, invested, capitalPoints: project(capital), valuePoints: project(value) };
}

function twiiCapitalPath(rows, values, width, height, padding, minimum, maximum, stepped = true) {
  if (rows.length < 2 || values.length !== rows.length || !(maximum > minimum)) {
    return "";
  }
  let drawing = false;
  return values
    .map((value, index) => {
      if (!Number.isFinite(value)) {
        drawing = false;
        return "";
      }
      const x = padding.left + (index / Math.max(1, rows.length - 1)) * (width - padding.left - padding.right);
      const plotHeight = height - padding.top - padding.bottom;
      const y = padding.top + (1 - (value - minimum) / (maximum - minimum)) * plotHeight;
      if (!drawing) {
        drawing = true;
        return `M${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      return stepped ? `H${x.toFixed(1)} V${y.toFixed(1)}` : `L${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .filter(Boolean)
    .join(" ");
}

function shiftIsoDateMonths(dateValue, monthsBack) {
  const [year, month, day] = String(dateValue || "").split("-").map(Number);
  if (![year, month, day].every(Number.isFinite)) {
    return "";
  }
  const targetMonthIndex = year * 12 + month - 1 - monthsBack;
  const targetYear = Math.floor(targetMonthIndex / 12);
  const targetMonth = targetMonthIndex % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  return `${targetYear}-${String(targetMonth + 1).padStart(2, "0")}-${String(Math.min(day, lastDay)).padStart(2, "0")}`;
}

function twiiMonthLabels(rows, width, height, padding) {
  const labels = [];
  rows.forEach((row, index) => {
    const [year, month] = String(row.date || "").split("-");
    const previousParts = index > 0 ? String(rows[index - 1].date || "").split("-") : [];
    if (index > 0 && year === previousParts[0] && month === previousParts[1]) {
      return;
    }
    const x = padding.left + (index / Math.max(1, rows.length - 1)) * (width - padding.left - padding.right);
    const label = index > 0 && year !== previousParts[0] ? `${year}年` : `${Number(month)}月`;
    labels.push(`
      <path class="twii-month-line" d="M${x.toFixed(1)} ${padding.top} V${height - padding.bottom}"></path>
      <text class="twii-axis-label" x="${x.toFixed(1)}" y="${height - 11}" text-anchor="${index === 0 ? "start" : "middle"}">${label}</text>
    `);
  });
  return labels.join("");
}

function twiiVisibleCrisisMarkers(rows, width, padding) {
  if (rows.length < 2) return [];
  return TWII_CRISIS_EVENTS
    .filter((event) => event.date >= rows[0].date && event.date <= rows.at(-1).date)
    .map((event) => {
      const nextIndex = rows.findIndex((row) => row.date >= event.date);
      let position = nextIndex;
      // Keep non-trading-day milestones between the surrounding trading sessions.
      if (nextIndex > 0 && rows[nextIndex].date !== event.date) {
        const before = Date.parse(rows[nextIndex - 1].date);
        const after = Date.parse(rows[nextIndex].date);
        position = nextIndex - 1 + (Date.parse(event.date) - before) / (after - before);
      }
      const x = padding.left + position / (rows.length - 1) * (width - padding.left - padding.right);
      return { ...event, x };
    });
}

function readTwiiScalePercent() {
  try {
    const value = Number(localStorage.getItem("twiiScalePercent"));
    return Number.isFinite(value) && value >= 5 && value <= 200 ? Math.round(value / 5) * 5 : 50;
  } catch (_error) {
    return 50;
  }
}

function twiiScaleDomain(visibleRows, ratioBase) {
  const base = ratioBase || twiiScaleState.base || visibleRows[0];
  if (!twiiScaleState.base || twiiScaleState.base.date !== base.date || twiiScaleState.base.close !== base.close) {
    const values = visibleRows.flatMap((row) => [row.close, row.ma20, row.ma60].map(Number).filter(Number.isFinite));
    const minimum = Math.min(...values);
    const maximum = Math.max(...values);
    const padding = Math.max((maximum - minimum) * 0.08, maximum * 0.002, 1);
    twiiScaleState.base = { date: base.date, close: base.close };
    twiiScaleState.minimum = Math.max(0, (minimum - padding) / base.close * 100);
  }
  return {
    base: twiiScaleState.base,
    minimum: twiiScaleState.base.close * twiiScaleState.minimum / 100,
    maximum: twiiScaleState.base.close * (twiiScaleState.minimum + twiiScaleState.span) / 100
  };
}

function setTwiiScalePercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return;
  const span = Math.max(5, Math.min(200, Math.round(number / 5) * 5));
  twiiScaleState.span = span;
  try { localStorage.setItem("twiiScalePercent", String(span)); } catch (_error) { /* Storage can be unavailable in private browsing. */ }
  renderTwiiTrendChart();
}

function panTwiiScale(delta, startMinimum = twiiScaleState.minimum) {
  if (startMinimum === null || !Number.isFinite(delta)) return;
  const minimum = Math.max(0, startMinimum + delta);
  if (minimum === twiiScaleState.minimum) return;
  twiiScaleState.minimum = minimum;
  renderTwiiTrendChart();
}

function renderTwiiTrendChart() {
  if (!els.twiiTrendChart) {
    return;
  }
  const rows = (twiiTrendMeta.items || [])
    .filter((item) => item.date && Number(item.close) > 0)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  if (rows.length < 2) {
    if (els.twiiRebase) els.twiiRebase.disabled = true;
    els.twiiTrendChart.innerHTML = '<div class="market-empty">台股均線資料不足</div>';
    if (els.twiiTrendStatus) {
      els.twiiTrendStatus.textContent = twiiTrendMeta.source;
    }
    return;
  }

  document.querySelectorAll("[data-twii-range]").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.twiiRange) === twiiTrendMeta.activeMonths);
  });
  if (!Number.isInteger(twiiTrendMeta.endIndex)) {
    twiiTrendMeta.endIndex = rows.length;
  }
  twiiTrendMeta.endIndex = Math.max(2, Math.min(rows.length, twiiTrendMeta.endIndex));
  const endRow = rows[twiiTrendMeta.endIndex - 1];
  const yearSelect = document.querySelector("#twiiYearSelect");
  if (yearSelect) {
    const years = [...new Set(rows.map((row) => row.date.slice(0, 4)))].reverse();
    if (yearSelect.dataset.years !== years.join(",")) {
      yearSelect.innerHTML = years.map((year) => `<option value="${escapeHtml(year)}">${escapeHtml(year)}年</option>`).join("");
      yearSelect.dataset.years = years.join(",");
    }
    yearSelect.value = endRow.date.slice(0, 4);
    yearSelect.disabled = false;
  }
  const startDate = shiftIsoDateMonths(endRow.date, twiiTrendMeta.activeMonths);
  const startIndex = Math.max(0, rows.findIndex((row, index) => index < twiiTrendMeta.endIndex && row.date >= startDate));
  const visibleRows = rows.slice(startIndex, twiiTrendMeta.endIndex);
  twiiTrendMeta.visibleCount = visibleRows.length;
  const compareRows = twiiCompareFund && !twiiCompareFund.unavailable
    ? twiiFundComparisonRows(twiiCompareFund)
    : [];
  const comparisonBase = compareRows.length ? twiiFundComparisonBaseline(rows, compareRows, visibleRows) : [];
  const comparison = twiiFundComparisonValues(visibleRows, compareRows, comparisonBase);
  const portfolio = twiiPortfolioComparison(rows, visibleRows, comparisonBase);
  if (els.twiiRebase) els.twiiRebase.disabled = !comparison && !portfolio.capital.some((value) => value > 0);
  const capitalValues = showTwiiCapital ? portfolio.capital : [];
  const estimatedValues = showTwiiCapital ? portfolio.value : [];
  const capitalPoints = showTwiiCapital ? portfolio.capitalPoints : [];
  const estimatedPoints = showTwiiCapital ? portfolio.valuePoints : [];
  const width = 680;
  const height = 500;
  const padding = { top: 46, right: 18, bottom: 42, left: 18 };
  const scale = twiiScaleDomain(visibleRows, comparisonBase[0] || portfolio.base);
  const ratioBase = scale.base;
  const chartMinimum = scale.minimum;
  const chartMaximum = scale.maximum;
  if (els.twiiScale) els.twiiScale.value = String(twiiScaleState.span);
  if (els.twiiScaleValue) els.twiiScaleValue.textContent = `${twiiScaleState.span}%`;
  const crisisMarkers = twiiVisibleCrisisMarkers(visibleRows, width, padding);
  const closePath = twiiTrendPath(visibleRows, "close", width, height, padding, chartMinimum, chartMaximum);
  const ma20Path = twiiTrendPath(visibleRows, "ma20", width, height, padding, chartMinimum, chartMaximum);
  const ma60Path = twiiTrendPath(visibleRows, "ma60", width, height, padding, chartMinimum, chartMaximum);
  const fundPath = twiiFundComparisonPath(comparison?.points, visibleRows, width, height, padding, chartMinimum, chartMaximum);
  const capitalPath = twiiCapitalPath(visibleRows, capitalPoints, width, height, padding, chartMinimum, chartMaximum);
  const estimatedValuePath = twiiCapitalPath(visibleRows, estimatedPoints, width, height, padding, chartMinimum, chartMaximum, false);
  const latest = visibleRows.at(-1);
  const latestCapital = capitalValues.length && Number.isFinite(capitalValues.at(-1)) ? capitalValues.at(-1) : null;
  const capitalVisible = showTwiiCapital && latestCapital !== null;
  const latestEstimatedValue = estimatedValues.length && Number.isFinite(estimatedValues.at(-1)) ? estimatedValues.at(-1) : null;
  const estimatedValueVisible = showTwiiCapital && estimatedValues.some(Number.isFinite);

  els.twiiTrendChart.innerHTML = `
    <svg class="twii-trend-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${visibleRows[0].date} 到 ${latest.date} 的台股指數、20日月線、60日季線${comparison ? `與${escapeHtml(twiiCompareFund.name)}同期績效` : ""}${capitalVisible ? "與每日在場本金" : ""}${estimatedValueVisible ? "與持有基金估算現值" : ""}${crisisMarkers.length ? `；紅色三角：${crisisMarkers.map((event) => `${event.date} ${event.name}`).join("、")}` : ""}">
      <defs><clipPath id="twiiOverlayClip"><rect x="${padding.left}" y="${padding.top}" width="${width - padding.left - padding.right}" height="${height - padding.top - padding.bottom}"></rect></clipPath></defs>
      ${twiiMonthLabels(visibleRows, width, height, padding)}
      ${crisisMarkers.map((event) => `<path class="twii-crisis-marker" d="M${(event.x - 10).toFixed(1)} 14 H${(event.x + 10).toFixed(1)} L${event.x.toFixed(1)} 32 Z"><title>${escapeHtml(`${event.date} ${event.name}（${event.milestone}）`)}</title></path>`).join("")}
      <g class="twii-plot" clip-path="url(#twiiOverlayClip)">
      ${fundPath ? `<path class="twii-trend-line twii-fund-line" d="${fundPath}"></path>` : ""}
      <path class="twii-trend-line twii-ma60-line" d="${ma60Path}"></path>
      <path class="twii-trend-line twii-ma20-line" d="${ma20Path}"></path>
      <path class="twii-trend-line twii-close-line" d="${closePath}"></path>
      ${capitalPath ? `<path class="twii-trend-line twii-capital-line" d="${capitalPath}"></path>` : ""}
      ${estimatedValuePath ? `<path class="twii-trend-line twii-value-line" d="${estimatedValuePath}"></path>` : ""}
      </g>
      <text class="twii-capital-scale" x="${width - padding.right}" y="${padding.top - 12}" text-anchor="end">共同比例 ${(chartMinimum / ratioBase.close * 100).toFixed(1)}%～${(chartMaximum / ratioBase.close * 100).toFixed(1)}%</text>
    </svg>
    ${crisisMarkers.length ? `<div class="twii-crisis-notes">${crisisMarkers.map((event) => `<span>${escapeHtml(`${event.date.replaceAll("-", "/")} ${event.name}（${event.milestone}）`)}</span>`).join("")}</div>` : ""}
    <div class="twii-trend-legend">
      <span><i class="twii-close-dot"></i>指數 ${formatMarketPrice(latest.close)}</span>
      <span><i class="twii-ma20-dot"></i>月線 ${formatMarketPrice(latest.ma20)}</span>
      <span><i class="twii-ma60-dot"></i>季線 ${formatMarketPrice(latest.ma60)}</span>
      ${comparison ? `<span><i class="twii-fund-dot"></i>${escapeHtml(twiiCompareFund.name)} ${formatPercent(comparison.fundReturn)}</span>` : ""}
      ${comparison ? `<span><i class="twii-close-dot"></i>台股累計 ${formatPercent(comparison.twiiReturn)}</span>` : ""}
      ${capitalVisible ? `<span><i class="twii-capital-dot"></i>本金 ${compactTwdWan(latestCapital)}</span>` : ""}
      ${estimatedValueVisible || capitalVisible ? `<span><i class="twii-value-dot"></i>估算現值 ${latestEstimatedValue === null ? "暫無資料" : compactTwdWan(latestEstimatedValue)}</span>` : ""}
    </div>
  `;
  if (els.twiiTrendStatus) {
    const capitalNote = capitalVisible || estimatedValueVisible
      ? portfolio.invested > 0
        ? `；共同比例，基準 ${portfolio.base.date.replaceAll("-", "/")} 本金${compactTwdWan(portfolio.invested)}與指數各為100%`
        : "；基準日無可用本金，請重新設為基準"
      : "";
    const incompleteValueNote = estimatedValueVisible && portfolioDailyCapital.rows.some((row) =>
      row.date >= visibleRows[0].date && row.date <= latest.date && row.missing > 0
    ) ? "；部分日期淨值不全，現值為估算" : "";
    const compareNote = comparison
      ? `；${capitalNote && portfolio.invested > 0 ? "" : `固定基準 ${comparison.startDate.replaceAll("-", "/")}，`}累計至 ${comparison.fundDate.replaceAll("-", "/")}，基金淨值未計配息`
      : twiiCompareFundId
        ? (twiiCompareFund?.unavailable ? "；基金歷史淨值暫時無法讀取" : twiiCompareFund ? "；所選基金在此期間沒有足夠淨值" : "；基金淨值載入中")
        : "";
    const coverageNote = twiiCompareFund?.history?.length
      ? `；基金可用歷史自 ${twiiCompareFund.history[0].date.replaceAll("-", "/")}` : "";
    els.twiiTrendStatus.textContent = `${visibleRows[0].date.replaceAll("-", "/")} 到 ${latest.date.replaceAll("-", "/")}，左右滑動查看歷史${capitalNote}${incompleteValueNote}${compareNote}${coverageNote}`;
  }
}

function moveTwiiTrendWindow(nextEnd) {
  const rows = twiiTrendMeta.items || [];
  const maximum = rows.length;
  if (maximum < 2) return;
  const earliestEndDate = shiftIsoDateMonths(rows[0].date, -twiiTrendMeta.activeMonths);
  const firstYearEnd = `${rows[0].date.slice(0, 4)}-12-31`;
  const boundaryDate = earliestEndDate < firstYearEnd ? earliestEndDate : firstYearEnd;
  const boundaryIndex = rows.findIndex((row) => row.date > boundaryDate);
  const minimum = Math.max(2, boundaryIndex < 0 ? maximum : boundaryIndex);
  const clamped = Math.max(minimum, Math.min(maximum, Math.round(nextEnd)));
  if (clamped === twiiTrendMeta.endIndex) {
    return;
  }
  twiiTrendMeta.endIndex = clamped;
  renderTwiiTrendChart();
}

function selectTwiiTrendYear(year) {
  const rows = twiiTrendMeta.items || [];
  if (!/^\d{4}$/.test(String(year)) || !rows.some((row) => row.date.startsWith(`${year}-`))) return;
  const endRow = rows[Math.min(rows.length, Number(twiiTrendMeta.endIndex) || rows.length) - 1];
  const targetDate = `${year}${endRow.date.slice(4)}`;
  let endIndex = rows.findIndex((row) => row.date > targetDate);
  if (endIndex < 0) endIndex = rows.length;
  moveTwiiTrendWindow(endIndex);
}

function initTwiiTrendInteraction() {
  if (!els.twiiTrendChart) {
    return;
  }
  els.twiiTrendChart.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    const svg = event.target.closest?.(".twii-trend-svg");
    if (!svg) return;
    twiiTrendDrag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      axis: null,
      minimum: twiiScaleState.minimum,
      span: twiiScaleState.span,
      plotHeight: Math.max(1, svg.getScreenCTM().d * Number(svg.querySelector("#twiiOverlayClip rect").getAttribute("height"))),
      endIndex: Number(twiiTrendMeta.endIndex) || (twiiTrendMeta.items || []).length
    };
    els.twiiTrendChart.setPointerCapture(event.pointerId);
  });
  els.twiiTrendChart.addEventListener("pointermove", (event) => {
    if (!twiiTrendDrag || event.pointerId !== twiiTrendDrag.pointerId) {
      return;
    }
    const dx = event.clientX - twiiTrendDrag.startX;
    const dy = event.clientY - twiiTrendDrag.startY;
    if (!twiiTrendDrag.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      twiiTrendDrag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    event.preventDefault();
    if (twiiTrendDrag.axis === "y") {
      panTwiiScale(dy / twiiTrendDrag.plotHeight * twiiTrendDrag.span, twiiTrendDrag.minimum);
      return;
    }
    const width = Math.max(1, els.twiiTrendChart.clientWidth);
    const dayWidth = width / Math.max(1, (Number(twiiTrendMeta.visibleCount) || 2) - 1);
    const dayDelta = Math.round(dx / dayWidth);
    moveTwiiTrendWindow(twiiTrendDrag.endIndex - dayDelta);
  });
  const endDrag = (event) => {
    if (twiiTrendDrag && event.pointerId === twiiTrendDrag.pointerId) {
      twiiTrendDrag = null;
    }
  };
  els.twiiTrendChart.addEventListener("pointerup", endDrag);
  els.twiiTrendChart.addEventListener("pointercancel", endDrag);
  els.twiiTrendChart.addEventListener("lostpointercapture", endDrag);
  els.twiiTrendChart.addEventListener("wheel", (event) => {
    const svg = event.target.closest?.(".twii-trend-svg");
    if (!svg || event.ctrlKey) return;
    event.preventDefault();
    const plotHeight = Math.max(1, svg.getScreenCTM().d * Number(svg.querySelector("#twiiOverlayClip rect").getAttribute("height")));
    const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? plotHeight : 1);
    panTwiiScale(-pixels / plotHeight * twiiScaleState.span);
  }, { passive: false });
  els.twiiTrendChart.addEventListener("keydown", (event) => {
    const moves = { ArrowLeft: -5, ArrowRight: 5, PageUp: -22, PageDown: 22 };
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      panTwiiScale(twiiScaleState.span * (event.key === "ArrowUp" ? 0.1 : -0.1));
    } else if (event.key === "Home") {
      event.preventDefault();
      moveTwiiTrendWindow(0);
    } else if (event.key === "End") {
      event.preventDefault();
      moveTwiiTrendWindow((twiiTrendMeta.items || []).length);
    } else if (moves[event.key]) {
      event.preventDefault();
      moveTwiiTrendWindow((Number(twiiTrendMeta.endIndex) || 0) + moves[event.key]);
    }
  });
  document.querySelectorAll("[data-twii-range]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextMonths = Number(button.dataset.twiiRange) || 2;
      twiiTrendMeta.activeMonths = TWII_TREND_MONTHS.includes(nextMonths) ? nextMonths : 2;
      renderTwiiTrendChart();
    });
  });
  els.twiiCapitalToggle?.addEventListener("change", () => {
    showTwiiCapital = els.twiiCapitalToggle.checked;
    renderTwiiTrendChart();
  });
  els.twiiCompareFund?.addEventListener("change", (event) => {
    void selectTwiiCompareFund(event.target.value);
  });
  els.twiiRebase?.addEventListener("click", resetTwiiCompareBaseline);
  els.twiiScale?.addEventListener("input", (event) => setTwiiScalePercent(event.target.value));
  document.querySelector("#twiiYearSelect")?.addEventListener("change", (event) => {
    selectTwiiTrendYear(event.target.value);
  });
}

function marketUrl(market) {
  const fixedUrls = {
    txf: "https://tw.stock.yahoo.com/quote/WTX%26",
    twii: "https://tw.stock.yahoo.com/quote/%5ETWII",
    sp500: "https://tw.stock.yahoo.com/quote/%5EGSPC",
    sox: "https://tw.stock.yahoo.com/quote/%5ESOX",
    nasdaq: "https://tw.stock.yahoo.com/quote/%5EIXIC",
    nasdaqFuture: "https://tw.stock.yahoo.com/quote/NQ%3DF",
    nikkei: "https://tw.stock.yahoo.com/quote/%5EN225",
    kospi: "https://tw.stock.yahoo.com/quote/%5EKS11"
  };
  if (fixedUrls[market.id]) {
    return fixedUrls[market.id];
  }
  if (market.symbol) {
    return `https://finance.yahoo.com/quote/${encodeURIComponent(market.symbol)}`;
  }
  return "";
}

function renderFunds() {
  const list = filteredFunds();
  const visibleCount = Math.min(fundDisplayLimit, list.length);
  const visibleList = list.slice(0, visibleCount);
  els.count.textContent = list.length > visibleCount ? `${list.length} 檔符合，顯示前 ${visibleCount} 檔` : `${list.length} 檔符合`;
  renderMetrics(list);
  renderDataStatus();
  renderScoreExplain();

  if (!visibleList.length) {
    els.grid.innerHTML = '<div class="empty">沒有符合條件的基金，放寬風險或報酬門檻再試一次。</div>';
    return;
  }

  const cardsHtml = visibleList
    .map((fund) => {
      return `
        <article class="fund-card fund-list-row">
          <div class="fund-head">
            <h3>${renderFundName(fund)}</h3>
            <div class="score compact-score" role="button" tabindex="0" data-score-fund="${escapeHtml(fundLookupKey(fund))}" title="查看綜合分數算法">${fund.score}</div>
          </div>
          <div class="fund-action-row">
            <div class="fund-info-block">
              <div class="pill-row">
                ${navTag(fund)}
                ${performanceTag("1年", fund.return1y)}
                ${performanceTag("3年年化", fund.return3y)}
              </div>
              <div class="period-performance-row">
                ${performanceMetric("1月", fund.return1m)}
                ${performanceMetric("3月", fund.return3m)}
                ${performanceMetric("6月", fund.return6m)}
                ${performanceMetric("波動度", fund.volatility, { colorize: false, signed: false })}
              </div>
              ${fund.navDate ? `<span class="fund-data-date">${escapeHtml(fund.navDate)}</span>` : ""}
            </div>
            <div class="card-actions">
              ${renderCompactBuyLink(fund)}
              <button class="record-link" type="button" data-buy-fund="${escapeHtml(fundLookupKey(fund))}">記錄</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
  const remainingCount = Math.max(0, list.length - visibleCount);
  els.grid.innerHTML = `${cardsHtml}${
    remainingCount
      ? `<button class="load-more-funds" type="button" data-load-more-funds>再顯示 ${Math.min(DISPLAY_LIMIT, remainingCount)} 檔<span>還有 ${remainingCount} 檔</span></button>`
      : ""
  }`;

  document.querySelectorAll("[data-buy-fund]").forEach((button) => {
    button.addEventListener("click", () => {
      const fund = funds.find((item) => fundLookupKey(item) === button.dataset.buyFund);
      if (fund) {
        showRecordChoiceModal(fund);
      }
    });
  });
  document.querySelector("[data-load-more-funds]")?.addEventListener("click", () => {
    fundDisplayLimit += DISPLAY_LIMIT;
    renderFunds();
  });

}

function syncLabels() {
  els.riskValue.textContent = els.risk.value;
  els.returnValue.textContent = Number(els.return.value).toLocaleString("zh-TW", { maximumFractionDigits: 1 });
}

function validateFund(item) {
  const required = ["name", "company", "type", "region", "risk", "return3y", "volatility", "sharpe", "aum", "dividend", "minRsp", "tags"];
  return required.every((key) => key in item) && Array.isArray(item.tags);
}

function isTaiwanDollarFund(fund) {
  const text = [fund.currency, fund.name, ...(fund.tags || [])].filter(Boolean).join(" ").toUpperCase();
  if (!text) {
    return false;
  }
  return ["台幣", "新台幣", "新臺幣", "TWD", "NTD"].some((keyword) => text.includes(keyword));
}

function normalizePayload(payload) {
  if (Array.isArray(payload)) {
    return {
      funds: payload.filter(isTaiwanDollarFund),
      meta: {
        source: "匯入資料",
        updatedAt: null
      }
    };
  }

  if (payload && Array.isArray(payload.funds)) {
    return {
      funds: payload.funds.filter(isTaiwanDollarFund),
      meta: {
        source: payload.source || "自動更新資料",
        updatedAt: payload.updatedAt || null
      }
    };
  }

  throw new Error("資料格式不符合欄位需求。");
}

function resetFilters() {
  els.query.value = "";
  els.type.value = "non-etf";
  els.region.value = "all";
  els.risk.value = 5;
  els.return.value = 20;
  els.beatBenchmark.checked = false;
  els.sort.value = "score";
  document.querySelector("input[name='goal'][value='growth']").checked = true;
  fundDisplayLimit = DISPLAY_LIMIT;
  syncLabels();
  renderFunds();
}

[els.query, els.type, els.region, els.risk, els.return, els.beatBenchmark, els.sort].forEach((el) => {
  el.addEventListener("input", () => {
    fundDisplayLimit = DISPLAY_LIMIT;
    syncLabels();
    renderFunds();
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideCashLedgerModal();
    hidePurchaseDetailModal();
    hideRecordChoiceModal();
    hidePeriodDetailModal();
    hideSellModal();
    hideScoreModal();
    return;
  }
  const scoreTrigger = event.target.closest?.("[data-score-fund]");
  if (scoreTrigger && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    showScoreModal(scoreTrigger.dataset.scoreFund);
  }
});

document.addEventListener("click", (event) => {
  const scoreTrigger = event.target.closest?.("[data-score-fund]");
  if (scoreTrigger) {
    showScoreModal(scoreTrigger.dataset.scoreFund);
  }
});

document.querySelectorAll("input[name='goal']").forEach((input) => input.addEventListener("change", () => {
  fundDisplayLimit = DISPLAY_LIMIT;
  renderFunds();
}));
els.reset.addEventListener("click", resetFilters);
els.signIn?.addEventListener("click", signIn);
els.signUp?.addEventListener("click", signUp);
els.signOut?.addEventListener("click", signOut);
els.purchaseForm?.addEventListener("submit", savePurchase);
els.purchaseFundName?.addEventListener("input", () => {
  els.purchaseFundId.value = "";
  clearRecurringPurchaseSelection();
});
els.addRecurringPlan?.addEventListener("click", () => openRecurringPlanForm());
els.cancelRecurringPlan?.addEventListener("click", closeRecurringPlanForm);
els.recurringPlanForm?.addEventListener("submit", saveRecurringPlan);
els.recurringCashSource?.addEventListener("change", syncRecurringSourceHint);
els.recurringStartDate?.addEventListener("input", syncRecurringSourceHint);
els.recurringPlanList?.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-record-plan], button[data-sync-plan], button[data-edit-plan], button[data-toggle-plan], button[data-delete-plan]");
  if (!button) {
    return;
  }
  if (button.dataset.recordPlan) {
    recordRecurringPurchase(button.dataset.recordPlan);
  } else if (button.dataset.syncPlan) {
    void syncRecurringPlans(true);
  } else if (button.dataset.editPlan) {
    openRecurringPlanForm(button.dataset.editPlan);
  } else if (button.dataset.togglePlan) {
    void toggleRecurringPlan(button.dataset.togglePlan);
  } else if (button.dataset.deletePlan) {
    void deleteRecurringPlan(button.dataset.deletePlan);
  }
});
els.refreshPurchases?.addEventListener("click", refreshPurchaseValues);
els.purchaseSort?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-purchase-sort]");
  const mode = button?.dataset.purchaseSort;
  if (!button || !["date", "profit", "box"].includes(mode) || mode === purchaseSortMode) {
    return;
  }
  purchaseSortMode = mode;
  renderPurchases({ includeStats: false });
});
if (els.purchaseDate) {
  els.purchaseDate.value = todayInputValue();
}
if (els.recurringStartDate) {
  els.recurringStartDate.value = todayInputValue();
}
applyPendingPurchaseFund();

async function loadLatestData() {
  try {
    await fetchLatestFundValues();
  } catch (error) {
    sourceMeta = {
      source: "示範資料",
      updatedAt: null
    };
    fundDataLoaded = false;
  } finally {
    syncLabels();
    renderFunds();
    renderRecurringFundOptions();
    renderPurchases();
    if (isPortfolioView && purchases.length) {
      void loadMonthlyNavData();
    }
  }
}

async function loadMarketData() {
  try {
    const response = await fetch("data/markets.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("找不到市場資料。");
    }
    const payload = await response.json();
    marketMeta = {
      source: payload.source || "市場資料",
      updatedAt: payload.updatedAt || null,
      markets: Array.isArray(payload.markets) ? payload.markets : [],
      benchmarks: payload.benchmarks || {}
    };
  } catch (error) {
    marketMeta = {
      source: "市場資料未載入",
      updatedAt: null,
      markets: [],
      benchmarks: {}
    };
  }
  renderMarkets();
  renderFunds();

  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    let response;
    try {
      response = await fetch(MARKET_QUOTES_FUNCTION_URL, {
        signal: controller.signal,
        cache: "no-store",
        headers: {
          "apikey": SUPABASE_KEY,
          "Authorization": `Bearer ${SUPABASE_KEY}`
        }
      });
    } finally {
      window.clearTimeout(timeout);
    }
    if (!response.ok) {
      throw new Error("即時市場資料暫時無法更新。");
    }
    const payload = await response.json();
    const liveMarkets = Array.isArray(payload.markets)
      ? payload.markets.filter((market) => Number.isFinite(Number(market?.price)) && Number(market.price) > 0)
      : [];
    if (!liveMarkets.length) {
      throw new Error("即時市場資料沒有有效報價。");
    }
    const liveById = new Map(liveMarkets.map((market) => [market.id, market]));
    const mergedMarkets = marketMeta.markets.map((market) => liveById.has(market.id) ? { ...market, ...liveById.get(market.id) } : market);
    const existingIds = new Set(mergedMarkets.map((market) => market.id));
    liveMarkets.forEach((market) => {
      if (!existingIds.has(market.id)) {
        mergedMarkets.push(market);
      }
    });
    marketMeta = {
      ...marketMeta,
      source: payload.source || "Yahoo Taiwan market data, 1 minute cache",
      updatedAt: payload.updatedAt || marketMeta.updatedAt,
      markets: mergedMarkets
    };
    renderMarkets();
    renderFunds();
  } catch (_error) {
    // The committed market payload remains visible when the edge quote service is unavailable.
  }
}

async function loadMarginData() {
  try {
    const response = await fetch("data/margin.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("找不到籌碼資料。");
    }
    const payload = await response.json();
    marginMeta = {
      source: payload.source || "TWSE 融資餘額",
      updatedAt: payload.updatedAt || null,
      items: Array.isArray(payload.items) ? payload.items : [],
      activeWindow: marginMeta.activeWindow || 66
    };
  } catch (_error) {
    marginMeta = {
      source: "籌碼資料未載入",
      updatedAt: null,
      items: [],
      activeWindow: marginMeta.activeWindow || 66
    };
  } finally {
    renderMarginChart();
  }
}

async function loadTwiiTrendData() {
  try {
    const response = await fetch("data/twii_history.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("找不到台股均線資料。");
    }
    const payload = await response.json();
    twiiTrendMeta = {
      source: payload.source || "台股日收盤資料",
      updatedAt: payload.updatedAt || null,
      items: Array.isArray(payload.items) ? payload.items : [],
      activeMonths: twiiTrendMeta.activeMonths || 2,
      endIndex: null,
      visibleCount: twiiTrendMeta.visibleCount || 44
    };
  } catch (_error) {
    twiiTrendMeta = {
      source: "台股均線資料未載入",
      updatedAt: null,
      items: [],
      activeMonths: twiiTrendMeta.activeMonths || 2,
      endIndex: null,
      visibleCount: twiiTrendMeta.visibleCount || 44
    };
  } finally {
    renderTwiiTrendChart();
  }
}

document.querySelectorAll("[data-margin-window]").forEach((button) => {
  button.addEventListener("click", () => {
    marginMeta.activeWindow = Number(button.dataset.marginWindow) || 66;
    renderMarginChart();
  });
});

initAuth();
initTwiiTrendInteraction();
loadLatestData();
void loadMonthlyNavIndex();
loadMarketData();
loadMarginData();
loadTwiiTrendData();
