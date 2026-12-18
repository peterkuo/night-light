# webNightLight 素材與授權

2026-12-18 本機盤點。TaiOne 僅作個人筆名與著作權署名。公開前依共用庫 legal.md 至智慧局檢索 webNightLight 與 TaiOne 相關商標線索（02553111、02520391）及同名產品，確認使用情境與正式站服務條款。這次尚未進行發布前外部查核。

| 內容與來源 | 權利人與授權 | 修改與散布條件 | 聲明位置 |
| --- | --- | --- | --- |
| webapp-kit 的工具、語言偵測、安裝、離線、共用翻譯與寄語 | TaiOne，MIT | 沿用並修改，可商用及再散布，保留著作權與授權全文 | LICENSE、offline.html |
| 本專案新增的介面、程式、文件、18 語系燈具文字、手繪 SVG 路徑和程式生成燈具、PNG 圖示 | TaiOne，MIT | 以 lamp.js、shades.js 與 tools/icons.mjs 繪製 17 款程式燈型、月面紋理、抱月兔、吐司、臺灣老宅窗景與春字路徑、燭火和壁爐動態光影、桌面紋理與主畫面圖示，散布同上 | LICENSE、offline.html |
| 透明水晶球及森林露營燈 | 以 OpenAI 內建 imagegen 生成，保留原始提示見下方 | lamps/crystal.webp 與 lamps/camp.webp，原尺寸轉 WebP 並內嵌於單檔。公開前另核對適用的生成服務條款與商標風險 | 本文件 |

字型由使用者裝置提供。兩張圖片隨專案打包，不從外站載入。沒有內嵌外部字型、音效、追蹤碼或第三方執行套件。Node.js、Git、Edge 與 Playwright 僅用於開發、測試，未打包。設定與到期時間只存於使用者瀏覽器。

## 素材生成提示

### lamps/crystal.webp

```text
Use case: product-mockup
Create a premium photoreal product cutout of ONE glowing snow globe nightlight, isolated entirely on transparent alpha. Centered front view at eye level. Square. Entire object from top to bottom fully visible, almost fills the frame. A beautiful near-perfect sphere of clear pristine crystal with subtle curved white reflection arcs and a fine double glass edge. The sphere sits directly on a low turned dark walnut base with two delicate brass rings, smooth natural wood grain and no ornament. Glass orb much wider than the base. Inside it is a dreamy tactile miniature winter scene at twilight, lovingly handcrafted and realistic. Focal point: a small enchanting illuminated European castle with ivory stone walls, four asymmetrical slender slate-blue snow-capped turrets with pointed roofs, tiny golden finials, glowing honey-gold arched windows and open luminous entrance, an inviting winding path and a few lanterns leading through velvety fresh white snow. Miniature fir trees heavy with snow frame the left and right edges at different depths. Large, clear central castle and a restrained composition that reads at phone size. Soft ambient blue and lavender snowy night sky INSIDE the sphere only, sparse gently suspended tiny sparkling flakes. Warm golden light shines from the castle, spilling over the snow, with gorgeous natural contrast against deep midnight blue. Cozy, peaceful, magical bedside light at night. Sharp luxury product photography, tangible three-dimensional depth. Exterior of sphere and base is perfectly cut out. No ground, no exterior shadow or glow, no surrounding props, no writing, no label, no characters, no watermark.
```

### lamps/camp.webp

```text
Use case: product-mockup
A single premium modern camping lantern shining warm light at night. Photoreal catalog product cutout isolated entirely on transparent alpha. Absolutely straight-on slightly elevated view. Entire product centered and visible with a little empty space above and below. An elegant compact, sturdy camping table lamp for cozy evenings outdoors. Beautiful minimalist Japanese outdoor product design. Distinctive wide, low, shallow conical forest-green enamel umbrella shade, thin gilded lip, softly glowing underside. Short looped saddle brown leather carrying strap above the dome with visible fine stitching and two brass rivets. Under the wide shade, a very large handsome vertically fluted translucent frosted glass cylinder, brightly lit from within by very soft warm creamy amber light with a luminous pale cream core. The glass is the main subject, about half the height of the lantern. Two fine brass protective posts down the outermost left and right sides. A short robust matte deep pine green cylindrical base with a single small knurled brass dimmer knob at the front, fine brass trim around its bottom. Excellent realistic material textures, slight golden rim lights picking up the shape of the green metal against a dark setting. Quiet, nostalgic, premium. Square composition, product occupies almost full frame. Transparent around the lamp and inside the handle. No scenery, no ground, no cast shadow, no exterior glow, no flames, no oil lamp, no crisscross wire, no brands, no logos, no lettering or numbers, no watermark.
```
