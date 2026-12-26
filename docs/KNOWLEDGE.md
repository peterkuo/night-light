# night-light 專案知識庫

> 最後壓縮日期：2026-12-25（升級為四層結構）
> 本檔為 `night-light` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 讓手機、平板與電腦化為一盞安定、極簡、無打擾、離線可用的床頭小夜燈；輕點即開關、預設純黑護眼、睡前安心定時。

### 🏛️ 不可動憲法原則
- **極簡床頭燈體驗**：主畫面只留燈景開關、低調版號與設定齒輪（其餘一律收進齒輪面板）；禁止聲響、整頁閃動、強制導覽或過亮初始畫面。
- **預設純黑背景與自動隱藏控制**：純黑背景（`#000`）預設開啟，閒置 3 秒淡出版號（含署名）與齒輪；點螢幕上緣喚回且不切換電源、不取消定時，齒輪原位仍可點擊與鍵盤操作。
- **計時與常亮安全**：調光只改網頁；定時以裝置時鐘計算，熄燈清除定時並釋放 Wake Lock，回前景／重載必核對到期時間避免重亮；常亮失敗必在主畫面提示。
- **偏好鍵向前相容**：已由 `webNightLight` 更名為 `night-light`，但既有 `localStorage` 鍵（`webNightLight.language`、`webNightLight.lamp`、`webNightLight.motion.*`）與封存前綴（`archive:webNightLight:`）必須保留以免遺失使用者偏好。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-18`（依 `AGENTS.md` 與 `HANDOFF.md` 既有紀錄整理）：「讓手機和平板像一盞安定、極簡的床頭燈」、「一般畫面只有開關，選項收進設定，燈具靠下、有安定的氣氛並提供多款外型」。
- `2026-12-18`（依 `HANDOFF.md`）：「使用者要求燈再大一點，尤其橫放」；高玻璃燭杯「靠杯壁留四成蠟，中央熔池三成，焰尖在八成附近擺動」；薄玻璃圓杯「從外底到杯口最高處計算全高，焰尖在三分之二處輕擺」。
- `2026-12-19`（依 `AGENTS.md`）：「預設開啟純黑背景，保留燈具本身的火焰和倒影」。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

> 用白話記錄平台限制、隱藏假設、技術取捨代價與未來選項，供使用者隨時據以下決定。

- **調光與常亮限制**：網頁滑桿只能調整頁面畫出來的亮度，無法控制硬體螢幕背光；手機鎖屏、切到背景或省電模式會釋放 Wake Lock 並延遲定時器。替代方向僅能靠原生 App 或系統捷徑，純網頁已達上限。
- **離線單檔約 7.8 MB**：因 `offline.html` 將 20 張透明 WebP 燈具圖直接 Base64 內嵌，換取「完全零外部依賴、任何裝置下載單檔即用」；未來若燈款大增須評估圖檔壓縮比與快取空間。
- **一般分頁 vs. 主畫面雙快取隔離**：一般瀏覽器分頁走 `browser` 快取自動查版，加入主畫面的安裝版走 `manual` 快取僅手動更新，以免深夜更新中斷定時。代價是舊 SW 交接期可能需重開一次。
- **歷史封存嚴格白名單**：`tools/history.mjs` 強制 `default-src 'none'` CSP，且只放行 `localStorage.getItem/setItem/removeItem(`（禁用 `localStorage.clear()`）與單一精準 `#moreApps` 連結，防止歷史單檔連網或跨版互相清空偏好。
- **零 CDN 依賴與隱私統計**：執行期零外部字體／CSS／JS CDN；GoatCounter 僅在精準符合 `https://peterkuo.github.io/night-light/`（非框內、連網、前景可見）時送出一次固定路徑 `/night-light/`，`offline.html` 連 `site.js` 都剝除。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-18`｜20 款透明 WebP 燈具與順序｜四排×五款（寬 ≥ 560 且高 ≤ 445 改 7／6／7 讓兩款月亮相鄰）；`arch`、`camp` 移除後舊偏好回退至 `opal`；`stones` 改為玫瑰鹽燈但沿用原檔名與識別碼｜確保舊設定與排版穩定。
- `2026-12-19`｜預設純黑背景與動態限制｜純黑模式隱藏桌面、環境光與外陰影；僅 `votive`、`candle`、`fireplace` 有火焰動畫，跟隨 `prefers-reduced-motion` 並支援單燈播放／暫停覆寫｜兼顧暗房安心與省電。
- `2026-12-20`｜雙快取隔離、歷史封存與 GoatCounter｜瀏覽器自動／主畫面手動更新；`history/` 按需載入並以 `archive:webNightLight:<ver>:` 隔離儲存；統計限定 `/night-light/` 固定路徑。
- `2026-12-21`｜更名遷移至 `/night-light/`（v011–v012）｜保留 Git 歷史與舊版封存，公開目錄連結改指 `/webApps/`。
- `2026-12-25`｜R042 署名與清單連結（v013）｜頁首 `.build` 包住 `#version` 與 `.byline`（`by TaiOne`，純文字不可點），純黑閒置同步淡出；`footer` 末置 `#moreApps` 連 `/webApps/`（18 語系、`aria-label` 註明另開分頁）。
- `2026-12-25`｜R053／R037／R034 與封存檔名對齊（v014）｜純個人即時工具，分享鈕置於「？」頂端（`navigator.share` 優先、剪貼簿備援、離線單檔隱藏）；`from=webApps` 走 `browser` 快取並清參數；`renderText()` 零 `innerHTML` 加粗重點；封存下載檔名改為 `night-light-vXXX.html`。
- `2026-12-25`｜R2 規範升級、UI 打磨與 CI（v015）｜補齊 OG 標籤（含 `og:url`／`og:image` 於 `web:head` 內避免滲入離線檔）、共用 Design Tokens（`--bg`/`--surface`/`--ink`/`--accent`/`--line`/`--radius`/`--tap-min`）、完整 `prefers-reduced-motion`、`?` 開說明與 `Esc` 關彈窗、1.8s 固定浮動不擠動版面的分享 Toast、關燈純黑頁首 AA 對比修正（`#version` 0.9／`.byline` 0.85／`.off header` 0.8）、`schemaVersion: 1` 與獨立 `try/catch` 損毀 JSON 安全清除、全域 `error`/`unhandledrejection` 逃生出口（18 語系）、`.github/workflows/verify.yml`＋`tools/smoke.mjs`、並打磨 `#offline`/`#update`/`.close`/對話框陰影。
- `2026-12-26`｜依 `docs/REVIEW.md` 完成 Top 3 與關鍵 Bug 修繕（v016）｜修復火焰關燈 0ms 瞬斷（改由 `.off #flame` 380ms 淡出後隱藏）、新增定時末段 45 秒線性漸暗、誤關運行中定時於底部浮出 4 秒一鍵復原 `#undoToast`、`#lamp` 垂直拖曳調光＋桌面 `↑↓←→` 快捷鍵、移除嵌套 `#sleep` 彈窗改為 `#panel` 內聯 `#sleepDrawer`、矮螢幕保留 `#modelName`、3 款動態燈加 SVG 小火苗角標、並將「？」內更新／離線／GoatCounter／版本紀錄收斂進單一 `#offlineDetails` 折疊區（18 語系補齊 `timerClearedUndo`/`offlineAndVersions`）。
- 語言選單 `#language` 採透明覆蓋於地球圖示 `<select opacity: 0>`，畫面不直接顯示文字（合規專案例外）。

### 踩坑與解法（防重踩）
- `2026-12-20`｜舊 SW 升級漏快取 `versions.js`｜於 `sw.js` `activate` 與 `refresh` 補抓 `./versions.js`，不推進已安裝版號。
- `2026-12-20`｜`votive`／`candle` 燭火比例與倒影校準｜換圖須同步量測 `shades.js` 的 `silhouettes`、`bowl`、`candleGlass`、`drawCandleGlass`；改預設 `opal` 須跑 `node tools/icons.mjs`。
- `2026-12-25`｜`offline.html` 禁含 `location.reload` 與 `localStorage.clear()`｜`verify.mjs` 禁止離線檔出現 `location.reload`、`history.mjs` 禁止 `localStorage.clear()`；逃生出口改用逐鍵 `localStorage.removeItem(` 原地重設狀態，重載鈕改用 `location.replace(location.href)`。
- `2026-12-25`｜關燈＋純黑模式雙重 `opacity` 拉低 `.byline` 對比｜原 `.off header (0.7)` × `.byline (0.7)` 僅 ≈ 2.96:1，調高後 ≥ 4.9:1 通過 WCAG AA。
- `2026-12-25`｜`offline.html` 納入 `#moreApps` 與 `history.mjs` 檢查衝突｜採單次精準字串替換白名單放行 `#moreApps`，其餘 `href`/`src` 維持封鎖。
- `2026-12-25`｜非純黑頁首 `pointer-events: none` 擋住選字｜於 `.build` 設 `pointer-events: auto; user-select: text;`。
- 開發驗證時若同版號有舊 SW 快取，改用新連接埠跑 `node tools/preview.mjs <port>`。

## 📥 第四層：近期討論收件區（待壓縮）

> 日常討論拍板、解坑、換題或點名記錄時自動追加於此；滿 10 則、超過 180 行、滿 30 天或里程碑完成時壓縮上移並清空。

（目前無）
