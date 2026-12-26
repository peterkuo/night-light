# night-light 接手紀錄

## v016 依 `docs/REVIEW.md` 完成 Top 3 與關鍵 Bug 修繕（2026-12-26）

- **前版基準**：`v015`（`86cc784`）。
- **本版修繕內容**：
  - **修復火焰 0ms 瞬斷＋45 秒日落漸暗＋誤關定時 4 秒復原（R098/R099）**：`app.js` `syncFire()` 關燈時不再立刻設 `flame.hidden = true`，改由 `.off #flame { opacity: 0 }` 走完 `380ms` 淡出後再透過 `transitionend`／420ms fallback 隱藏；`tick()` 與 `applyLight()` 於定時最後 45 秒線性漸暗 `--level` 與 `--intensity`；手動點擊 `#lamp` 關閉正在倒數的燈時，於底部浮出 4 秒可一鍵恢復原定時的 `#undoToast`（不增加主頁常駐按鈕，維持純黑極簡憲法）。
  - **垂直滑動直接調光＋桌面快捷鍵＋內聯定時抽屜＋矮螢幕保留燈名**：`#lamp` 支援垂直拖曳調光（> 16px 判定為調光不觸發開關，並於 `#dimReadout` 短暫顯示 `%`），補上桌面鍵盤 `↑/↓` 調光與 `←/→` 換燈；移除雙層嵌套 `<dialog id="sleep">`，改於 `#panel` 內點擊 `#timer` 就地展開 `#sleepDrawer` 膠囊列（2 步完成定時）；矮螢幕改為隱藏 `#modelTitle` 並保留 `#modelName`；`.close` 全面換為統一筆劃 SVG `X`，`.stage` 新增平滑縮放過渡。
  - **凸顯動態火焰護城河與「？」說明頁瘦身**：`votive`、`candle`、`fireplace` 縮圖右上角加上 10px 暖金單色 SVG 小火苗角標 `.flame-badge`；`#info` 內的更新鈕、自動查版說明、GoatCounter 標註、離線 HTML 下載與 `#versions` 整併為單一 `<details id="offlineDetails">`（安裝版預設展開、一般網頁預設收合）；18 語系補齊 `timerClearedUndo` 與 `offlineAndVersions`；重建 `offline.html`。
- **已測項目與結果**：
  - `node tools/offline.mjs` 重建成功；`node --test tools/verify.mjs`：**39/39 通過**（含新增 v016 規格驗證）。
  - 共用庫靜態檢查 `stability-lint.mjs night-light`：**PASS（0 error, 0 warn）**。
  - 共用庫無頭瀏覽器混沌煙霧 `stability-smoke.mjs night-light`：**PASS（5/5 gates）**。
- **已知限制與下一步**：
  - 實機待測：iPhone／iPad Safari 與 Android Chrome（垂直滑動調光手感、誤關復原 Toast、定時最後 45 秒漸暗與 Wake Lock）。
  - 公開清單 `webApps` 同步已入隊（或留待總控統一同步 v016）。

## v015 R2 規範升級、UI 打磨、CI 與 v014 封存（2026-12-25）

- **前版基準**：`v014`（`415eb55360150ec3cba5d58768ff8c1d8e4caa90`，已封存至 `history/v014.html` 並登錄 `history/index.json`）。
- **本版內容**：
  - **四層 `docs/KNOWLEDGE.md`**：對齊 `webapp-kit` `d6540e5` 四層結構（🎯 願景／憲法／真人原話 → 💡 給人看的技術真相與決策依據 → ⭐ 核心決策與踩坑 → 📥 近期收件區），保留所有既有原則與決策。
  - **穩健性底線（防禦性前端）**：`app.js` 拆開 `language`／`lamp` 讀取之 `try/catch`，損毀 JSON 安全清除並回退預設值；儲存帶 `schemaVersion: 1`；新增全域 `error`/`unhandledrejection` 逃生出口 `#errorBar`（18 語系 `errorMsg`／`errorReset`／`errorReload`，逐鍵 `localStorage.removeItem(` 原地重設且禁用 `localStorage.clear()`，重載鈕採 `location.replace(location.href)` 避開離線檔禁用 `location.reload` 限制）。
  - **Open Graph 與共用 Design Tokens**：`index.html` 補齊 `og:type`/`og:title`/`og:description`（另於 `web:head` 內補 `og:url`/`og:image`，不滲入 `offline.html`）；`style.css` 導入 `--bg`/`--surface`/`--ink`/`--accent`/`--line`/`--radius`/`--tap-min: 44px` 與完整 `@media (prefers-reduced-motion: reduce)`。
  - **微互動與 UI/UX 打磨**：`site.js` 將 R053 `#shareStatus` 升級為固定浮動不擠動版面的 **1.8s 自動淡出 Toast**（複製失敗仍顯示可選取網址 `.fallback`）；`app.js` 補全域 `?` 開啟說明快捷鍵（搭配原生 `Esc` 關彈窗與 `Ctrl/⌘+S` 下載）；修正純黑關燈模式頁首雙重 `opacity` 導致 `.byline` 對比僅 2.96:1 問題（調整為 `#version` 0.9／`.byline` 0.85／`.off header` 0.8，實測 5.42:1／4.91:1 達 WCAG AA）；打磨 `#offline` 膠囊下載鈕、`#update` 主鈕、`.close` 圓形懸停、對話框柔和陰影與微距壓感回饋。
  - **GitHub Actions CI**：新增 `.github/workflows/verify.yml`（執行 `node --test tools/verify.mjs`、Playwright `tools/smoke.mjs` 與公開 `main` 推送後 `--url` 查核）。
- **已測項目與結果**：
  - 全數 JS/MJS `node --check` 語法通過；`node --test tools/verify.mjs`：**38/38 通過**（含 `history.test.mjs`、`v014` 封存驗證與新增 R2 規格測試）。
  - 無頭 Edge（CDP）**46/46 斷言通過**：`1280×800` 與 `390×844` × `en`/`zh-TW`/`ar` 均 0 重複 `id`、0 水平溢位、主按鍵 ≥ 44px、`ar` 為 `rtl`、關燈純黑頁首對比 5.42/4.91、`schemaVersion: 1` 重整還原、損毀 JSON 安全回退、`?`／`Esc`／`#share` 1.8s 不擠動 Toast、錯誤逃生出口、`file://` 離線單檔 `offline.html` 正常，且 0 筆 `console.error`/`pageerror`/失敗請求。
- **已知限制與下一步**：
  - 實機待測：iPhone／iPad Safari 與 Android Chrome（系統分享面板、瀏覽器與主畫面模式、安全區、頂端清晰度、Wake Lock 與跨版快取更新）、Mac 原生 `Cmd+S`、18 語新增錯誤提示文案母語校對。
  - 公開清單 `webApps` 同步交由協調者統一批次執行。

## v014 分享鍵、清單入口、說明重點粗體與封存檔名對齊（2026-12-25）

- **前版基準**：`v013`（`2221737`，已推送至 `origin/main` 並完成 Pages 建置）。
- **本版內容**：
  - **R053 分享按鈕**：依純個人即時工具定位，於「？」說明頁頂端新增 `#share`（18 語系 `share`／`shared`／`shareCopied`），由 `site.js` 優先呼叫 `navigator.share` 分享正式網址（非預設語系附 `?lang=`、排除私人參數），取消不報錯，桌面備援剪貼簿複製或顯示可選取網址；離線單檔由 `tools/offline.mjs` 剝除 `<!-- web:share -->`。
  - **R037 清單入口優先（`from=webApps`）**：`sw.js` 偵測 `from=webApps` 時強制走 `browser` 快取（不觸動 `manual` 安裝快取）、注入 `window.__fromDirectory = true` 並以 `history.replaceState` 移除 `from` 與 `__launch`（保留 `lang`）；`site.js` 同步將該次瀏覽視為非安裝模式（隱藏手動更新鍵、顯示自動查版說明、首次快取預熱走 `browser`）。
  - **R034 說明重點粗體**：`app.js` 新增純 DOM（零 `innerHTML`）的 `renderText()`，於全部 18 語系「？」段落（`usage`、`controlsHelp`、`limit`、`updates`、`downloadHelp`、`fixedVersion`、`installApple`、`installAndroid`）自動加粗關鍵動作與條件。
  - **封存下載檔名對齊**：`tools/history.mjs` 未來封存下載檔名改為 `night-light-vXXX.html`（既有 `localStorage` 鍵 `webNightLight.*` 與封存前綴 `archive:webNightLight:` 依 v011 決議持續保留）。
- **已測項目與結果**：
  - `node --test tools/verify.mjs`：**37/37 通過**（新增 R053、R034、R037 測試）。
  - 無頭 Edge（CDP）：`1280×800`、`390×844`、`320×568` × `en`/`zh-TW`/`ar` 驗證 0 筆 `console.error`／`pageerror`／失敗請求、0 水平溢位、`#share` 觸控高度 ≥ 44px 與點擊複製回饋、`from=webApps&lang=zh-TW` 自動清理內部參數且保留 `lang`、「？」段落實際渲染 `<strong>`、以及 `file://` 單檔離線版正常運作且不含 `#share`。
- **已知限制與下一步**：
  - 實機待測：iPhone／iPad Safari 與 Android Chrome（含系統分享面板、瀏覽器與主畫面模式、安全區、頂端清晰度、Wake Lock 與跨版快取更新）、Mac 原生 `Cmd+S`、18 語新增文案母語校對。

## v013 規範檢查與修補（2026-12-25）

- **前版基準**：`v012`（`7205ac5`，已推至 `origin/main` 並更新 `/webApps/` 連結）。
- **本版修補內容**：
  - `version.js` 編為 `v013` 並以 `node tools/offline.mjs` 重建 `offline.html`。
  - **R042 署名與清單連結**：`index.html` 頁首改為 `<span class="build" dir="ltr"><small id="version"></small> <span class="byline">by TaiOne</span></span>`（`style.css` 設 `pointer-events: auto; user-select: text; white-space: nowrap;` 並於純黑閒置時同步淡出，非純黑模式亦可選字複製且不觸發電源）；`<footer>` 末新增 `#moreApps` 連向 `https://peterkuo.github.io/webApps/`（`target="_blank" rel="noopener noreferrer"`，18 語系 `moreApps`／`moreAppsLabel` 均保留 `TaiOne` 並標註另開新分頁，觸控高度 ≥ 44px）；`tools/history.mjs` 與 `tools/verify.mjs` 以單次精準字串白名單放行該單一 `#moreApps` 標籤，其餘外部 `href`/`src` 維持封鎖。
  - 建立 [docs/KNOWLEDGE.md](KNOWLEDGE.md) 三層專案知識庫。
  - 核對 `site.js` 的 GoatCounter 固定路徑已為 `/night-light/`（下方 v007 與舊發布段落中 `/webNightLight/` 及「未配置 GoatCounter」敘述已過時，僅留歷史脈絡）。
- **已測項目與結果**：
  - `node --test tools/verify.mjs`：**34/34 通過**（含 `history.test.mjs`、R042 署名與清單連結、18 語系、離線單檔、SW 快取與 GoatCounter 隔離）。
  - 靜態檢查：18 個 JS/MJS 語法、34 筆本地引用與 `tools/preview.mjs` 放行清單全過，`index.html` 與 `offline.html` 均 0 重複 `id`、0 根相對路徑。
  - 無頭 Edge（CDP）：`1280×800` 完整互動／歷史展開／R042 選字不關燈／`localStorage` 重整還原／過期定時熄燈／純黑閒置 3 秒淡出均 0 筆 `console.error`、`pageerror` 或失敗請求；`1280×800`、`390×844`、`320×568` × `en`/`zh-TW`/`ar` 共 9 組無水平溢位、無重疊且主按鍵與 `#moreApps` ≥ 44px；`file://` 開啟 `offline.html` 0 錯誤、0 失敗請求。
- **已知限制與實機待測**：
  - iPhone／iPad Safari 與 Android 手機／平板 Chrome 實機測試未做（含瀏覽器與主畫面模式、安全區、頂端清晰度、觸控長按選字、Wake Lock 與省電中斷、跨版快取更新）。
  - Mac 原生 `Cmd+S` 快捷鍵與 18 語系新增的 `moreApps`／`moreAppsLabel` 母語校對待補。
  - 專案例外備註：`#language` 採透明覆蓋於地球圖示的 `<select opacity: 0>`，畫面不直接顯示文字，無截字風險。
- **下一步（待下次維護討論與排程）**：
  - **R053 分享按鈕**：本 App 為純個人即時工具，建議置於「？」說明頁頂端（不增加主畫面按鈕），待確認。
  - **R037 清單入口優先（`from=webApps`）**：`site.js`／`sw.js`／`download.js` 尚未辨識清單來源參數，待確認是否於下次改版接入。
  - **R034 說明重點粗體**：目前「？」已分段但純用 `textContent` 未加粗關鍵動作，待確認是否調整。
  - **舊名殘留**：`tools/history.mjs` 下載檔名仍為 `webNightLight-vXXX.html`（偏好鍵 `webNightLight.*` 與 `archive:webNightLight:` 依 v011 決議刻意保留）；另 `docs/RIGHTS.md` 為原 `webNightLight` 商標查核紀錄，是否補查 `night-light` 待確認。

## v010 更新說明（R030）

- 「？」把更新與下載說明各自放在對應操作旁。另存目前版本不會更新主畫面版。區網 HTTP 無 Service Worker 時不顯示手動更新指示。保留既有更新機制，依本輪授權提交及發布，手機實測待確認。

## v007 正式站瀏覽統計

- 使用 taione 的 GoatCounter，限定正式站 /webNightLight/ 及其 index.html。線上頂層頁面可見時只計一次，僅傳固定路徑、固定標題及隨機防快取值。不載入第三方統計腳本。此設定取代先前統計相關紀錄，搜尋驗證維持原狀。
- 執行 node --test tools/verify.mjs 檢查私人參數隔離及離線、預覽、其他路徑不計數。發布時另核對正式請求，後台收件須獨立確認。

## v006 依開啟方式更新

- 一般分頁在開啟或重載時自動查版，主畫面與獨立安裝版保留舊有 manual 快取，只有從說明按「檢查更新並安裝」才更新。browser 快取獨立，整批取得成功才換版。離線沿用可用快取，下載的 HTML 維持原版。此規則取代下方舊版兩種方式都手動更新的紀錄。
- 保留 version.js 與原專案的操作保護。舊版 Service Worker 尚未交接時，可能需要再開啟一次。實機待測 iPhone、iPad、Android 手機與平板，特別是主畫面與瀏覽器交替開啟。
- 本機驗證通過 Node 測試 28 項。Edge 手機尺寸模擬以先前 Git 版建立快取，再切換新版，確認一般分頁自動升級、模擬主畫面保留原版、手動更新後兩種模式均可離線重開。

### 先前紀錄

- 本次發布目標 v005，分支 main。已驗證 18 份安裝檔及 Edge 本機繁中預填「小夜燈」。Node 測試 27 項通過。 上線後核對公開目錄、正式快取與本機清單。

## 主畫面預設名稱

- 安裝名稱跟隨當前介面，包含網址指定、手動選擇與切回自動。 名稱沿用公開目錄，啟動位置不隨語言改變。
- 修改 tools/directory-names.json 或圖示後執行 node tools/offline.mjs，同步更新 home-names.js、18 份安裝檔與單檔離線版。 sw.js 快取各語系安裝檔。
- 本機共用清單已刷新。Edge 手機尺寸模擬驗證 Apple 名稱、瀏覽器解析的安裝檔、語言切換和斷網重開。另測 file:// 離線開啟。 iPhone、iPad 及 Android 的實機新增、圖示文字與啟動仍待驗證。既有圖示不保證自動改名。本次主畫面名稱更新列入 v005，沿用 https://peterkuo.github.io/webNightLight/ 的 main 根目錄部署。

## 共用協作流程

webapp-kit 已更新所有 Web App 的兩次確認規範。先討論並確認需求，再問「要開始實做嗎？」明確同意才實作。測試與預覽後問「要不要 git & gh？」同意後才依範圍提交或發布。這項新規則取代舊版按階段自動存檔的指示。本次已另獲發布授權。

## 純黑背景自動隱藏控制

- 本機已加入純黑背景下的版號與齒輪自動隱藏，與主畫面名稱一併列入 v005。此偏好僅適用於小夜燈。
- app.js 在閒置 3 秒後標記 controls-idle，style.css 以 380 毫秒淡出，系統減少動態時直接隱藏。只隱藏版號與齒輪，保留常亮警告及鍵盤焦點。輕點頂端、移動滑鼠或按鍵可喚回，齒輪原位仍可直接開設定。純黑時頂端不切換電源，以免取消定時。關閉設定或回到前景會重新計時，桌面背景不隱藏。
- Edge 實測淡出前後燈位不變、觸控喚回不影響壁爐與定時、點燈切換電源、鍵盤可操作齒輪、切回桌面背景持續顯示。模擬 10 組手機平板直橫向與安全區，確認齒輪位置和關閉面板後的操作。斷網快取、三種下載及獨立單檔重開通過。行動裝置實機待驗證。

## 舊版手動更新與頂端檢查（歷史紀錄）

已列入 [webApps](https://peterkuo.github.io/webApps/) 公開目錄，README 加入回程連結。當時首次成功快取後，僅在問號內按「檢查更新並安裝」才查版。

Edge 模擬手機、平板直橫向與安全區，測過重開、復線不換版、更新失敗保留原版，以及安裝後斷網重開。仍需在 iPhone、iPad 的 Safari 和主畫面實測頂端清晰度及工具列伸縮，Android 手機和平板 Chrome 亦待實機確認。

2026-12-19。main 分支，源自相鄰 webapp-kit 的 tools/new.mjs。使用者要一盞適合手機、平板的實體感小夜燈，重視 KISS、安心與穩定。專案獨立，未改 webTimer 或共用庫。已同步 webapp-kit 的手動更新規則、快取流程、說明與 18 語系。v003 新增純黑背景選項。

## 純黑背景（2026-12-19）

- v004 將純黑背景設為小夜燈的預設值，含頁面載入、主畫面啟動色與離線單檔。此變更僅適用於小夜燈。
- Edge 模擬 390×844、768×1024 及其橫向，驗證首次黑底、切換兩種背景並重載、未設定背景的壁爐偏好、網頁快取斷網重開。三種下載方式與產物一致，獨立單檔斷網開啟也預設純黑，切換後可重載並操作電源。實機待測。
- 設定底部的「純黑背景」適用全部燈型。首次使用或沒有有效的 blackBackground 設定時預設開啟。v003 啟動就會儲存設定，無法區分自動寫入和手動選擇的 false，兩者都沿用原設定。開啟後背景為 #000，隱藏桌面、周圍光暈和陰影。玻璃杯的動態光限制在杯內，壁爐保留飛灰和餘燼，三款皆停畫桌面反射。換燈或重開保留偏好，切換背景不影響電源或定時。換燭杯素材時需核對 shades.js 的 glassOutline。
- Edge 無頭模式驗證全部 20 款切換、偏好保存、定時及電源互不干擾。18 語系在 32 組手機與平板模擬尺寸、直橫向及安全區下，開關都在面板內可見。小螢幕保留縮圖捲動。Ctrl+S、Meta+S、說明入口皆下載相同單檔。獨立 file:// 和網頁快取皆已斷網重開，確認背景切換、播放兩款燭火與壁爐、重載。
- 本機 webApps.html 已登記小夜燈。發布驗收後執行 node ../webapp-kit/tools/catalog.mjs --refresh，核對兩端版號及內容。公開目錄沿用既有 18 語系名稱，保存在 tools/directory-names.json。

## 目前設計

- 使用者明確要求一般畫面只有開關，選項收進設定，燈具靠下、有安定的氣氛並提供多款外型。輕點燈景切換電源，純黑時頂端保留給控制操作，常亮失敗時短暫提示。設定內有 20 款燈的實際縮圖、亮度、4 光色、15／30／60／120 分鐘定時、語言和問號。點外側關閉設定不切換電源。到點靜默熄燈，手動關燈取消定時。
- 預設保留木座玻璃燈、暖黃 55%。設定依風格連排，依序為木座玻璃、和紙、褶布、蘑菇、玫瑰鹽燈，接著鎢絲、復古提燈、薄玻璃圓杯、玻璃燭杯與壁爐，再來是臺灣老宅、小木屋、水晶球、月球、彎月，最後是抱月兔、瞌睡貓、睡臉小熊、小幽靈、吐司。預設四排，每排五款，寬度至少 560 且高度不超過 445 CSS px 時改為 7／6／7 款，讓兩種月亮相鄰。高度不足時可以捲動縮圖，開啟時會自動顯示選取的燈型。已移除拱門燈及森林露營燈，這兩款的舊偏好回到預設燈型，保留其他設定。使用者多以螢幕直立使用，復古燈泡採透亮的淡金色長梨形玻璃與前後細燈絲，直向依燈型利用透明邊界放大。選燈或調整光線會點亮。直向設定在下，寬橫向在側邊，預覽保留燈景。整片可點方便裝置平放，未使用姿態感測器。使用者要求燈再大一點，尤其橫放。橫向燈具畫布寬以可用高度的 87.5% 為基準，關閉純黑背景時保留底部桌面。
- index.html 和 style.css 管理介面、安全區與光暈。lamp.js 管理燈款順序、陰影、圖示與缺圖備援、偏好復原與時間換算。shades.js 使用 Canvas 繪製燈具、縮圖與木紋，app.js 處理控制、常亮及定時。20 款均使用 lamps/ 的透明 WebP。第一排第五款改為粉橘原礦與胡桃木底座的玫瑰鹽燈，保留原疊石燈的 stones 識別碼、檔名和已儲存的偏好。薄玻璃圓杯燈（votive）採上窄下寬的圓杯。依指定從外底到杯口最高處計算全高（y=915 到 19），焰尖在三分之二處輕擺。火身加寬，光暈跟隨火身中心。以弧形近似玻璃的曲面，將同一幀的火苗逐列偏移，反向縮窄成左右倒影，再疊加較淡的外層反射。高玻璃燭杯（candle）以杯內底面到杯口的距離計算高度，排除厚底。依使用者指定，靠杯壁留四成蠟，中央熔池三成，焰尖在八成附近擺動。shades.js 的 candleGlass 和 drawCandleGlass 以原圖杯口、蠟緣、熔池、杯內底面 y=72、680、829、1076 對應顯示位置，換圖時需重新量測。兩款採用與壁爐共用的多尺度雜訊，另以 120×216 畫布模擬較柔和的單束火苗，將同一幀縮窄、反轉映在左右杯壁。1000×920 的燈具座標中，圓杯燈芯頂端為 (500,691)，高杯約為 (501,543)。睡臉小熊燈（bear）排在第四排正中，緊鄰瞌睡貓。燈具依不透明部分的位置對齊桌面，暖色直接顯示，其他光色只在換燈或換色時調整亮部。更新圖片後同步核對 sw.js、tools/preview.mjs、tools/offline.mjs 及 docs/RIGHTS.md。兩款燭杯只重畫獨立的火焰與反光圖層，燈芯固定，焰尖以不同頻率微幅擺動。壁爐共用同一動畫圖層，六根木柴交錯堆放，以 256×144 畫布分前後兩層合成火焰，重用多尺度雜訊與像素緩衝區，依高度、氣流和熱度讓火焰上升、分岔及變色。灰屑縮細，另有偶爾兩三顆錯開上升的餘燼，越過磚拱後慢慢轉紅、熄滅。若更換壁爐圖片，需同步校準爐口、前後柴堆輪廓。預設跟隨系統減少動態效果。只有選取壁爐或兩款燭杯時，設定上方地球旁顯示播放或暫停鈕，分燈款記住選擇。熄燈、換成靜態燈、背景時取消動畫。其他燈具不持續重繪。只調整網頁出光，不能代替系統亮度。常亮請求失敗或系統釋放會提示。切到背景、鎖屏可能中斷照明、延遲關燈，回前景與重開都核對裝置時鐘。
- localStorage 的 webNightLight.lamp 記開關、燈型、光色、亮度、純黑背景和截止時間。webNightLight.language 保存手動語言。webNightLight.motion. 加燈款識別碼，儲存與系統預設不同的 play 或 pause，切回預設時移除。locales.js 沿用 18 種語言，網址優先、自動只看首選，未支援用英文。儲存不可用時當頁仍能操作。
- 安裝版問號內「檢查更新並安裝」由 site.js 向 sw.js 送出手動請求。快取以註冊範圍區分，一般分頁開啟或重載時自動查版。安裝版首次下載後僅手動查版，下載成功於下次開啟套用，避免中斷定時。download.js 攔截 Ctrl+S 和 ⌘S。offline.html 自帶圖形、介面、語言、MIT 全文，無連外服務，下載檔名 webNightLight.html。作者寄語與素材見 docs/RIGHTS.md。

## 操作與驗證

在專案根目錄執行。更動預設燈具圖案時先跑 `node tools/icons.mjs`。

```sh
node tools/offline.mjs
node --test tools/verify.mjs
node tools/preview.mjs 4893
```

- [本機預覽](http://127.0.0.1:4893/)。這版另用 4893，避開舊預覽快取。開發中若同版號有舊快取，換連接埠測試。
- Node.js 24.20.0，26 項通過，包含 19 個語言與自動入口、網站地圖和單檔排除正式站標記。新增減少動態下的壁爐手動播放、重載、各燈獨立、暫停及回前景測試。涵蓋語言、下載、授權、版本、快取清單、設定防呆、逾期、倒數、四款燈色、20 款燈型、移除拱門與森林露營燈後的舊設定相容性及火焰位移範圍。
- Windows Edge 159.0.4402.55 無頭模式，Playwright 實測整片開關、20 款縮圖切換及保存、點外側收起面板、調光、換色、定時與取消、重載、模擬時鐘跳過截止時間後回前景熄燈。模擬儲存被拒、常亮失敗、系統釋放及前景重取。檢查自動語言、首選不支援、手選保存、網址覆寫、阿拉伯文方向。
- 桌面模擬 32 組視窗，含 320×568、390×844、768×1024、800×1280 及橫向。18 語系皆測一般尺寸與模擬安全區（直向上下 47/34、橫向左右各 44 底部 21 CSS px），核對控制位置、文字溢出與對話框。以非透明像素邊界驗證 20 款燈未被直橫向安全區裁切。
- Edge 模擬 Control+S、Meta+S 與按鈕下載，三者皆與 offline.html 位元組一致。把下載檔單獨放入暫存資料夾，以新的離線瀏覽器環境 file:// 開啟，驗證開關、20 款燈的四種光色、語言、重載、MIT 和無網路請求。另驗證一般網頁斷網快取重開與語言網址、延遲載入水晶球後主燈與縮圖更新，以及 320×480 縮圖捲至選取燈型。兩種離線情境都以畫布像素比對確認兩款燭火、左右杯壁、蠟面、壁爐左右與中間火光、桌面反光隨時間變動，模擬減少動態效果時靜止，模擬隱藏、回前景及熄燈時正確停止或恢復。在獨立本機伺服器模擬新版，確認啟動、復線、回前景不查版，無新版有提示，故意讓一張圖失敗後保留原版。定時中更新成功不重載，當頁下載保留原版，重開套用新版並保留定時與燈型。
- 以 Edge 檢查 360×760 第四排五款燈，睡臉小熊中心位於 x=180，重載保留選取。檢視 390×844、844×390、768×1024 的兩款燭杯。
- 以 25 fps 取樣一分鐘共 1,500 個動畫時間點，高杯焰尖相對杯內高度為 78.42% 至 81.60%，平均 80.00%。新增測試檢查縮圖及主燈的蠟緣與熔池高度、焰尖範圍。另以 Edge 檢視手機直橫向與平板直向的凹面蠟池、焰尖和杯壁反光，重驗上述 32 組版面、單檔與網頁快取離線操作。
- 檢視手機和平板模擬畫面，鎢絲燈上方同一區域的畫布 RGB 加權亮度從 39 提高到 170（0–255，非裝置亮度）。在 32 組模擬視窗重驗版面與 18 語系，確認網頁快取及單檔離線都有磚拱上方的灰屑像素變化，減少動態效果、熄燈和背景時停止。另測灰屑軌跡、範圍與消散。
- 重驗 32 組視窗、離線單檔與快取，確認火焰與磚拱上方的灰屑動態，檢視直橫向手機和直向平板。Edge 模擬 768×1024，約 3.2 秒重畫 64 次。測試十個週期的餘燼數量、上飄高度、亮度漸變及間歇。8 秒預覽取自真實渲染畫面，單獨存放，不打包到網站或離線檔。
- 用 Edge 取樣圓杯 360 格，以火焰紋理首個不透明度達 12/255 的像素換算焰尖，平均為全杯高 66.66%，範圍 65.42% 至 68.15%。兩側倒影亮部的水平位移與火苗傾斜方向相反。另對照前版 60 格，640×704 動畫層兩側不透明度達 175/255 的像素合計平均從 1,793 增至 3,301。高杯與壁爐在 0、1.3、2.8 秒的畫布像素與前版一致。
- 圓杯改版時重驗 4 組手機、平板尺寸的直橫向與模擬安全區共 16 組。Ctrl+S 下載與 offline.html 一致，在斷網的網頁快取及獨立單檔檢查縮圖、圓杯四種光色、開關及減少動態效果。7 秒動態預覽另存。
- 先前在內建瀏覽器重現 4889 壁爐靜止，確認系統回報減少動態，舊版只繪製第一格。4890 在相同條件下按播放，確認爐火、飛灰及餘燼移動，重載後仍播放。透過本機網址開啟 offline.html，驗證暫停、恢復、切換兩款燭杯再返回壁爐。檢視 319×439 設定，另量測 320×568、390×844、768×1024 各直橫向，播放鈕為 44×44 CSS px，面板未水平溢出。
- 仍待 iPhone、iPad 的 Safari 及 Android 手機、平板 Chrome 實機。分別檢查瀏覽器與主畫面直橫向、觸控、安全區、暗房亮度、火焰流暢度及耗電、長時間常亮與省電模式、計時、鎖屏與切換 App、離線冷啟動和跨版更新。iPhone 另待實機確認 Safari 工具列伸縮、主畫面滿版效果與版號及齒輪在頂端的清晰度。另待 Mac 原生快捷鍵、語系母語者校對。

## 發布

- 使用者已確認建立公開的 [peterkuo/webNightLight](https://github.com/peterkuo/webNightLight)，origin 使用 HTTPS，Pages 來源為 main 根目錄。[正式入口](https://peterkuo.github.io/webNightLight/) 和 GitHub 英文 About 已設定。商標及授權查核見 docs/RIGHTS.md。
- v001 首次發布，v002 加入手動更新，v003 新增純黑背景，v004 改為預設開啟。明確要求發布時在乾淨 main 執行 `node tools/publish.mjs`。此版發布工具未內建目錄同步，推送成功後在同一目錄執行 `node ../webapp-kit/tools/public-directory.mjs`，等待 Pages 並更新公開目錄的小夜燈版號。用 `git rev-parse HEAD`、`git ls-remote origin refs/heads/main` 及 `gh api repos/peterkuo/webNightLight/pages/builds/latest` 比對提交。另核對網站 version.js、頁面版號、offline.html 與本機內容，附正式入口 QR Code。
- 已配置自動與 18 語系共 19 個入口、hreflang、依網址語言指定 canonical 及 [sitemap.xml](https://peterkuo.github.io/webNightLight/sitemap.xml)。未配置 GoatCounter、Search Console，未提交網站地圖，未確認收錄。待有此專案的資料再個別設定。

## v011 · 直接更名

- webNightLight 移至 [night-light](https://peterkuo.github.io/night-light/)，保留 Git 歷史、舊版封存與原有偏好儲存鍵。舊圖示可能需要從新網址重新加入主畫面。後續使用新專案名稱，較早的紀錄沿用當時路徑。
