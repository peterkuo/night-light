# webNightLight 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 先查 README.md、docs/HANDOFF.md、docs/RIGHTS.md 和 Git 工作區。保留既有修改。新偏好依共用流程維護，不在多個專案重複改寫。
- 修改後執行 `node tools/offline.mjs`、`node --test tools/verify.mjs` 及產品測試，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。按階段本機存檔。
- 收到明確「存檔並發布」才依共用流程發布。確認該 App 的 GitHub 目的地、隱私、授權與 Pages 設定，乾淨的 main 使用 `node tools/publish.mjs`，不可跳過版本更新。另行等待 Pages 部署並核對線上版號及離線檔。

- 使用者已確認公開儲存庫 [peterkuo/webNightLight](https://github.com/peterkuo/webNightLight) 與 [正式網站](https://peterkuo.github.io/webNightLight/)，Pages 從 main 根目錄部署。發布後比對提交、版號與單檔，附正式網址及已核對的 QR Code。

## 本專案特有需求

- 讓手機和平板像一盞安定、極簡的床頭燈。輕點燈景切換開關。純黑背景閒置 3 秒後淡出版號與設定齒輪，點螢幕上緣喚回且不影響電源和定時。保留齒輪原位的點擊及鍵盤操作。燈具重心偏下。選項一律收進齒輪設定，保留低調版號。直放、橫放、平放都要容易操作。細節優先看手機直立效果，橫向加大燈具。預設開啟「純黑背景」，保留燈具本身的火焰和倒影。在設定中關閉後顯示桌面、環境光與外部陰影，重開沿用已存選擇。只有玻璃燭杯與壁爐的火焰、火星、飛灰和局部反光輕柔變化，尊重減少動態效果，切到背景或熄燈後停止。避免聲響、整頁閃動、強制導覽或過亮的初始畫面。
- 調光只改網頁，定時以裝置時鐘計算。熄燈時清除定時、釋放常亮請求。恢復前景和重載須核對到期時間，避免重新亮起。常亮失敗要在主畫面提示。
- 修改預設木座玻璃燈外型時以 `node tools/icons.mjs` 同步三張主畫面圖示。單檔成品為 `offline.html`，下載名稱為 `webNightLight.html`。
