# 台灣基金雷達

一個台灣基金篩選網站原型。網站會優先讀取 `data/funds.json`，重點是完成「設定條件、篩選基金、排序、比較、自動更新資料」的使用流程。

## 使用方式

本機執行時先從歷史淨值快取產生按基金拆分的檔案，再啟動伺服器：

```sh
node scripts/build-nav-history.mjs
python3 -m http.server 8000
```

然後開啟 `http://localhost:8000`。

## 自動更新

更新器是 `update_funds.py`。它會從設定檔指定的 JSON URL 抓資料，驗證欄位後寫入 `data/funds.json`。

`data/monthly_nav.json` 是更新器的完整歷史淨值快取。部署時會自動產生 `data/nav_history/index.json`、共用交易日期表及每檔基金的淨值檔；首頁只讀取小索引，「我的基金」只讀取買過的基金。產生檔不進 Git，完整快取保留供後續更新及讀取故障時備援。快取超過 25 MiB 時建置紀錄會提出警示，不會刪除既有紀錄或損益快照。

## 損益估值一致性

目前持有的單筆與定期定額，總覽和日／週／月／年損益共用基金列表與已載入歷史中日期較新的淨值；同日沿用歷史淨值。列表報價先更新時，計算期間終值會納入該報價，不改寫歷史來源檔。淨值日期及數值也納入快照版本，避免總覽已更新但期間仍沿用舊快照。資金收支不是投資損益，已賣出紀錄仍使用實際賣出資料。總損益包含歷年，年度只包含該年；當所有交易都在同一年且歷史資料完整，金額應對得起來，跨年則不應強制相等。百分比沿用各自分母，不保證相同。

回歸測試：`node scripts/portfolio-period-test.mjs`，涵蓋歷史較新、列表較新、報價更正、資金流動、已賣出與跨年案例。

手動更新淨值及排程更新同時支援 MoneyDJ 舊版頁面與新版 Astro 頁面的產品資料；新版必須核對請求代碼、頁面代碼及產品代碼一致，僅取產品當日淨值，不取年度高低價。查詢失敗保留原淨值，不回報成「沒有新淨值」；畫面顯示目前階段及成功／失敗檔數。每次來源請求有逾時上限。新版精簡頁面樣本位於 `scripts/fixtures/moneydj-mobile-product.html`，前後端共用樣本回歸測試：`node scripts/nav-refresh-history-test.mjs`、`python3 scripts/test_nav_refresh.py`。修改 Edge Function 後需另外部署 `supabase/functions/refresh-nav/index.ts`，不只發布靜態頁面。

## 定期定額紀錄

先在既有 Supabase 專案依序執行 `supabase-recurring-investments.sql`、`supabase-recurring-auto-debits.sql` 和 `supabase-recurring-amount-history.sql`。每個計畫設定基金、每月金額、扣款日、開始日期，以及一筆自己的「資金」紀錄作為扣款來源。新增計畫的自動起算日是設定當天，舊計畫選定資金後也從當天起算，不追溯建立舊扣款；暫停後恢復時也從恢復日重新起算。修改每月金額從台灣時間次日起生效；每期自動扣款按預定扣款日查當時的金額版本，不能用最新金額補記舊月份。已入帳的買入紀錄不被重寫。同日多次修改以最後一次金額為準。開啟「我的基金」時，網站檢查已到期計畫，在扣款日先把資金轉成同額「待淨值」本金，讓當日與後續日／週／月的在場本金不會重複或減少。找到扣款日或其後七天內的第一筆公開每日淨值後，才補入估算買入日期、價格與單位。沒有淨值時本金仍以成本列示；資金不足時不扣款。不使用舊淨值猜測，也不向銀行發出真實申購指令。公開淨值不能證明銀行實際成交日期或價格，估算紀錄可在確認對帳單後編輯。資料庫將扣款、待淨值紀錄和防重複標記放在同一個交易中；刪除買入會退回記帳資金，但該期不會自動重建。既有資金的原始買入金額不被改寫，已有自動扣款的計畫不可刪除，但可以暫停或更換未來的資金來源；更換來源不重設原自動起算日，也不改寫已扣款與待淨值紀錄。

### 更換未來資金來源

在自動扣款、金額歷史與資金調整功能之後執行 `supabase-recurring-cash-source-history.sql`。依預定扣款日選用當時的資金版本；變更從台灣時間次日起生效，且不早於計畫開始日或新資金期初日。同日多次變更以最後一次為準。舊月份補登與舊待淨值入帳使用原來源，既有扣款的來源不可改寫。表單和計畫清單顯示生效日期，儲存確認採資料庫回傳的日期。

回歸測試：`node scripts/recurring-source-history-test.mjs`；`scripts/recurring-source-history-test.sql` 使用合成資料及回滾測試，包含已扣款後換來源、補登、跨月淨值、重複執行與帳號隔離。

## 資金流水帳

在既有資金調整功能後，依序執行 `supabase-cash-rename.sql`、`supabase-cash-ledger.sql`。資金原始金額作為期初餘額，存入與支出透過 `record_cash_flow` 依日期追加，原始餘額和歷史流水不能刪除或覆寫；更正以追加反向收支處理。日期介於期初日期與台灣今天，金額為非零整數。資料庫鎖定資金來源、防止歷史透支，並以請求 UUID 避免重試重複入帳。自動扣款沿用原本買入紀錄，不另外建立重複的支出。改名只更新顯示名稱，名稱保留「資金」開頭以維持既有分類與扣款連結。

交易測試：`node scripts/cash-ledger-test.mjs`；資料庫測試使用 `scripts/cash-ledger-test.sql`，所有測試資料皆回滾。

## 線上部署

建議部署到 GitHub Pages。網站是靜態檔案，Python 更新器會由 GitHub Actions 在 GitHub 雲端執行，不需要你的 MacBook 開著。

預設資料來源是兆豐基金/MoneyDJ 國內基金公開資料，涵蓋多家台灣投信的境內基金。更新器會抓取報酬率、年化標準差、Sharpe、基金規模與 RR 等級，並以台北富邦銀行與基富通公開基金清單補上可申購連結，然後寫入 `data/funds.json`。

流程：

1. 建立一個 GitHub repository，將本專案推上去。
2. 到 repository 的 `Settings` -> `Pages`，把 `Build and deployment` 的 source 設成 `GitHub Actions`。
3. 如要使用自訂資料來源，到 `Settings` -> `Secrets and variables` -> `Actions` 設定：
   - `FUND_SOURCE_URL`: 真實基金資料 JSON/API URL。可用 secret 或 variable。
   - `FUND_SOURCE_NAME`: 顯示在網站上的資料來源名稱。可用 variable。
4. 到 `Actions` 手動執行 `Update data and deploy Pages` 一次。

之後 `.github/workflows/pages.yml` 會在台灣時間每天 04:00、12:00、20:00 自動執行：

```yaml
schedule:
  - cron: "15 0-3,22-23 * * *"
    timezone: "Asia/Taipei"
  - cron: "15 6-11 * * *"
    timezone: "Asia/Taipei"
  - cron: "15 14-19 * * *"
    timezone: "Asia/Taipei"
```

GitHub 排程事件可能延遲數小時，因此 workflow 會提早建立輕量等待工作，在目標整點才進行資料更新。每個目標時段只會實際抓取一次資料，後續備援工作會檢查該時段是否已完成，不會覆寫成較晚的更新時間。

如果沒有設定 `FUND_SOURCE_URL`，workflow 會改抓 MoneyDJ 台灣基金資料，並補上富邦銀行或基富通可買連結。設定 `FUND_SOURCE_URL` 之後，才會改用你的自訂 JSON/API 來源。

先建立設定檔：

```sh
cp config/source.example.json config/source.json
```

把 `config/source.json` 裡的 `sourceUrl` 改成你的基金資料來源。資料來源需要回傳 JSON 陣列，或回傳含有 `funds` 陣列的 JSON 物件。

手動更新一次：

```sh
python3 update_funds.py --config config/source.json --once
```

本機 watch 模式預設仍可依設定檔的 `intervalHours` 重複更新；線上 GitHub Pages 部署則使用上面的三個固定時間：

```sh
python3 update_funds.py --config config/source.json --watch
```

使用預設國內基金資料更新一次：

```sh
python3 update_funds.py --provider combined-tw-funds --once
```

使用元大基金資料更新一次：

```sh
python3 update_funds.py --provider yuanta-funds --once
```

使用 Yahoo Finance 台灣 ETF 市場資料更新一次：

```sh
python3 update_funds.py --provider yahoo-tw-etf --once
```

正式部署時建議用系統排程執行 `--once`，例如每天台灣時間 04:00、12:00、20:00 的 cron：

```cron
0 4,12,20 * * * cd /path/to/new-chat && python3 update_funds.py --config config/source.json --once
```

## 資料欄位

`data/funds.json` 和資料匯入區都接受 JSON 陣列。每筆基金需包含：

```json
{
  "name": "基金名稱",
  "company": "投信公司",
  "type": "台股",
  "region": "台灣",
  "risk": 4,
  "return3y": 8.2,
  "fee": 1.1,
  "volatility": 14.8,
  "sharpe": 0.62,
  "aum": 320,
  "dividend": "累積型",
  "minRsp": 3000,
  "tags": ["電子", "大型股"]
}
```

也可以使用含 metadata 的格式：

```json
{
  "source": "基金資料供應商",
  "updatedAt": "2026-06-25T12:00:00+08:00",
  "funds": []
}
```

## 真實資料來源建議

- 投信投顧公會：https://www.sitca.org.tw/
- 基金資訊觀測站：https://announce.fundclear.com.tw/MOPSFundWeb/

匯入真實資料前，建議保留資料日期與來源欄位。基金績效、淨值、費用率與風險等級都會變動，本專案不構成投資建議。

## 配息型移動箱

- 雲端歷史淨值更新時，僅對該批配息基金另抓一次 MoneyDJ 手機版配息表，依確切基金代碼配對，記錄除息日、每單位息值、查核日期與涵蓋起日。
- 歷史淨值乘以其後各次 `除息日淨值 / (除息日淨值 + 每單位息值)`，換算至最新原始淨值基準。此為配息再投入的報酬比較，不更動持有單位或帳戶損益。
- 每筆買入獨立計算，箱底為還原高點的 80%；資料庫保存高點當日的原始淨值，重載時重新換算，避免重複還原。
- 配息表只提供近期紀錄；新舊資料有重疊才合併延長涵蓋期間。缺紀錄、錯誤級別、缺除息日淨值，或最新淨值超過配息查核日期時，保守暫停訊號，不假設沒有配息。
- 測試：`python3 scripts/test_distributions.py`、`node scripts/fund-box-test.mjs`、`node scripts/sanity-check.mjs`。Sanity 需搭配雲端最新資料，儲存庫內的靜態資料可能過期。
