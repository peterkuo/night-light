# night-light 專案知識庫

> 最後壓縮日期：2026-12-25（初次整理）
> 本檔只記錄 `night-light` 專案專屬的關鍵原則、決策與踩坑（壓縮後建議 ≤ 120 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- **R053 分享按鈕位置**：本 App 目前無分享按鈕；依純個人即時工具特性，建議置於「？」說明頁頂端（不增加主畫面按鈕），待確認。
- **R037 清單入口優先（`from=webApps`）**：`site.js`／`sw.js`／`download.js` 目前尚未辨識 `from=webApps` 來源參數，待確認是否於下次改版接入。
- **R034 說明重點粗體**：`index.html`「？」說明已分段，但純用 `textContent` 未對關鍵動作加粗；待確認是否改為支援安全粗體並校對 18 語系。
- **舊名殘留**：`tools/history.mjs` 下載檔名仍為 `webNightLight-vXXX.html`（`versions.js` 與 `index.html` 已改為 `night-light`），待確認下次封存是否改名；另 `docs/RIGHTS.md` 記錄的是原 `webNightLight` 商標檢索結果，待確認是否需補查 `night-light`。

## 🏛️ 第一層：憲法原則（不可動底線）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。

- **極簡床頭燈體驗**：主畫面只留燈景開關、低調版號與設定齒輪（其餘一律收進齒輪面板）；禁止聲響、整頁閃動、強制導覽或過亮初始畫面。
- **預設純黑背景與自動隱藏控制**：純黑背景（`#000`）預設開啟，閒置 3 秒淡出版號（含署名）與齒輪；點螢幕上緣喚回且不切換電源、不取消定時，齒輪原位仍可點擊與鍵盤操作。
- **計時與常亮安全**：調光只改網頁；定時以裝置時鐘計算，熄燈清除定時並釋放 Wake Lock，回前景／重載必核對到期時間避免重亮；常亮失敗必在主畫面提示。
- **偏好鍵向前相容**：已由 `webNightLight` 更名為 `night-light`，但既有 `localStorage` 鍵（`webNightLight.language`、`webNightLight.lamp`、`webNightLight.motion.*`）與封存前綴（`archive:webNightLight:`）必須保留以免遺失使用者偏好。

## ⭐ 第二層：核心重點與現行決策（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-18`｜20 款透明 WebP 燈具與順序｜依風格排四排×五款（寬 ≥ 560 且高 ≤ 445 改 7／6／7 讓兩款月亮相鄰）；`arch`、`camp` 移除後舊偏好回退至 `opal`；`stones` 改為玫瑰鹽燈但沿用原檔名與識別碼｜確保舊設定與排版穩定。
- `2026-12-19`｜預設純黑背景與動態限制｜純黑模式隱藏桌面、環境光與外陰影；僅玻璃燭杯（`votive`、`candle`）與壁爐（`fireplace`）有火焰動畫，預設跟隨 `prefers-reduced-motion` 並支援單燈播放／暫停覆寫｜兼顧低亮度安心與省電。
- `2026-12-20`｜依開啟方式分離快取與歷史版本｜一般瀏覽器自動查版，主畫面獨立安裝版保留 `manual` 快取並由「？」手動更新；歷史版本獨立存於 `history/`、按需載入、以 `archive:webNightLight:<ver>:` 隔離儲存｜避免更新中斷定時。
- `2026-12-20`｜GoatCounter 固定路徑統計｜限定 `https://peterkuo.github.io/night-light/`（含 `index.html`）頂層可見時送出一次 `/night-light/` 固定路徑與標題，排除參數、片段、預覽與離線檔。
- `2026-12-21`｜更名遷移至 `/night-light/`（v011–v012）｜保留 Git 歷史與舊版封存，公開目錄連結改指 `/webApps/`。
- `2026-12-25`｜R042 署名與公開清單連結（v013）｜頁首以 `.build` 包住 `#version` 與 `.byline`（`by TaiOne`，`dir="ltr"`、`pointer-events: auto`、純文字不可點），純黑閒置時同步淡出；「？」footer 末置 `#moreApps` 連向 `https://peterkuo.github.io/webApps/`（18 語系、`aria-label` 註明另開分頁），`tools/history.mjs` 與 `tools/verify.mjs` 採精準單筆白名單放行。
- 語言選單 `#language` 採透明覆蓋於地球圖示 `<select opacity: 0>`，畫面不直接顯示文字，無截字風險（屬合規專案例外）。

### 踩坑與解法（防重踩）
- `2026-12-20`｜舊 SW 升級漏快取 `versions.js`｜舊 worker 以較短清單更新 `index.html` 會導致離線歷史選單缺失；解法：在 `sw.js` `activate` 與 `refresh` 補抓 `./versions.js`，不推進已安裝版號。
- `2026-12-20`｜`votive`／`candle` 燭火比例與倒影校準｜換圖時須同步量測 `shades.js` 的 `silhouettes`、`bowl`、`candleGlass` 與 `drawCandleGlass`（原圖 y=72／680／829／1076 對應杯口／蠟緣／熔池／杯內底）；改預設 `opal` 外型須跑 `node tools/icons.mjs`。
- `2026-12-25`｜`offline.html` 納入 R042 清單連結與封存檢查衝突｜`tools/history.mjs` `fixedHTML()` 與 `tools/verify.mjs` 原以 `/(?:href|src)\s*=(?!"data:image\/webp;base64,)/i` 攔截所有外部連結；解法：以單次字串替換精準白名單 `#moreApps` 指向 `https://peterkuo.github.io/webApps/` 的完整標籤，其餘 `href`/`src` 維持嚴格阻擋。
- `2026-12-25`｜非純黑模式頁首 `pointer-events: none` 會擋住版號選字｜在 `.build` 設 `pointer-events: auto; user-select: text;`，確保兩種背景都能選取複製 `vXXX by TaiOne`，且不冒泡觸發 `#lamp`。
- 開發驗證時若同版號有舊 SW 快取，改用新連接埠（如 `4893`）跑 `node tools/preview.mjs <port>`。

## 📥 第三層：近期討論收件區（待壓縮）

> 日常討論拍板、解坑、換題或點名記錄時自動追加於此；滿 10 則、超過 180 行、滿 30 天或里程碑完成時壓縮上移並清空。

（目前無）
