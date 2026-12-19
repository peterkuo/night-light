# webNightLight 素材與授權

2026-12-18 首次發布前盤點。

- [智慧局商標檢索系統](https://cloud.tipo.gov.tw/S282/S282WV1/) 文字近似搜尋 webNightLight 回傳 11 筆，未見完全相同的文字。案號查詢顯示「TaiOne設計字」02553111（第 009、020 類）、02520391（第 042 類）皆為有效註冊案。產品只使用 webNightLight 名稱及燈具圖示。TaiOne 限純文字筆名、作者與著作權署名，避免暗示合作或背書。檢索結果有地域及時間限制，不代表排除所有權利風險。
- 已核對 [OpenAI 使用條款](https://openai.com/policies/terms-of-use/) 的內容條款。生成圖片可能與他人輸出相似，保留來源和提示，僅就可授權範圍隨本專案散布。自有程式與文件依 [MIT](https://opensource.org/license/mit) 授權。
- 已核對 [GitHub 服務條款](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service) 及 [Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)。原始碼和素材公開，網站為免費靜態工具，沒有交易或登入流程。

| 內容與來源 | 權利人與授權 | 修改與散布條件 | 聲明位置 |
| --- | --- | --- | --- |
| webapp-kit 的工具、語言偵測、安裝、離線、共用翻譯與寄語 | TaiOne，MIT | 沿用並修改，可商用及再散布，保留著作權與授權全文 | LICENSE、offline.html |
| 本專案新增的介面、程式、文件、18 語系燈具文字、手繪 SVG 路徑和程式生成燈具、PNG 圖示 | TaiOne，MIT | 以 lamp.js、shades.js 與 tools/icons.mjs 製作燈具合成、調色、燭火和壁爐動態光影、桌面紋理、備援圖形與主畫面圖示，散布同上 | LICENSE、offline.html |
| 20 款透明燈具圖片 | 以 OpenAI 內建 imagegen 生成，保留原始提示見下方 | lamps/ 下所有圖片，原尺寸轉 WebP 並內嵌於單檔。授權核對見上方紀錄 | 本文件 |

字型由使用者裝置提供。20 張圖片隨專案打包，不從外站載入。沒有內嵌外部字型、音效或第三方執行套件。Node.js、Git、Edge 與 Playwright 僅用於開發、測試，未打包。設定與到期時間只存於使用者瀏覽器。

## 素材生成提示

### lamps/crystal.webp

```text
Use case: product-mockup
Create a premium photoreal product cutout of ONE glowing snow globe nightlight, isolated entirely on transparent alpha. Centered front view at eye level. Square. Entire object from top to bottom fully visible, almost fills the frame. A beautiful near-perfect sphere of clear pristine crystal with subtle curved white reflection arcs and a fine double glass edge. The sphere sits directly on a low turned dark walnut base with two delicate brass rings, smooth natural wood grain and no ornament. Glass orb much wider than the base. Inside it is a dreamy tactile miniature winter scene at twilight, lovingly handcrafted and realistic. Focal point: a small enchanting illuminated European castle with ivory stone walls, four asymmetrical slender slate-blue snow-capped turrets with pointed roofs, tiny golden finials, glowing honey-gold arched windows and open luminous entrance, an inviting winding path and a few lanterns leading through velvety fresh white snow. Miniature fir trees heavy with snow frame the left and right edges at different depths. Large, clear central castle and a restrained composition that reads at phone size. Soft ambient blue and lavender snowy night sky INSIDE the sphere only, sparse gently suspended tiny sparkling flakes. Warm golden light shines from the castle, spilling over the snow, with gorgeous natural contrast against deep midnight blue. Cozy, peaceful, magical bedside light at night. Sharp luxury product photography, tangible three-dimensional depth. Exterior of sphere and base is perfectly cut out. No ground, no exterior shadow or glow, no surrounding props, no writing, no label, no characters, no watermark.
```

### lamps/stones.webp

內建 imagegen 生成玫瑰鹽燈，保留透明度並以原尺寸轉為 WebP。沿用舊檔名及設定鍵。

```text
Use case: product-mockup
Create one single photorealistic Himalayan pink rock salt bedside lamp, ON, premium product cutout on a truly transparent background. A large natural uncarved solid chunk of translucent rose Himalayan salt, broad stable base with a slightly asymmetric, softly craggy rounded tapering mountain silhouette, about 1.3 times as tall as wide. Distinctive real halite crystal texture, intricate fine granular rough facets, milky white inclusions, a few delicate rose mineral veins, matte raw natural rock edges with tiny crystalline glints. Beautifully luminous from WITHIN as if a warm bulb is inside the salt, bright creamy apricot and honey gold core gently fading into saturated warm peach, coral salmon and dusky pink edges, a beautiful gradient with visible crystalline texture even over the glowing core. Realistic light scattering. Resting flush on a short round turned dark walnut wood disc base with fine wood grain and subtly rounded edges, about eight percent of total height, barely wider than salt. Calm, tactile, cozy and warm. Straight-on eye-level studio photograph, square canvas, entire lamp centered filling the frame with a small margin, fully visible including bottom. Only the object. Genuine transparent alpha cutout. No surrounding glow outside silhouette, no ground or exterior shadow, no cord, no switch, no other objects, no words or markings, no symbols, no toes of light beams, no stacked pebbles, no geometric gemstone cut, no cartoon.
```

### 其餘 18 款

沿用內建 imagegen，每款先獨立生成，鎢絲燈與壁爐另依原圖調整玻璃及木柴，高玻璃燭杯另以原圖修改蠟面，透明背景。以下共同提示的最後一行接上每款的英文描述。

```text
Use case: product-mockup
A single real, exquisitely crafted bedside nightlight product. Premium photographic product cutout, tactile and three-dimensional, centered straight-on front view, tiny bit of top surface visible. The ENTIRE product visible from the very top to its flat bottom with a small clear margin. Square composition. True transparent alpha background. Warm golden illumination within, realistic fine material textures and gentle rim light as for a product lit in a dark room, minimal, calming, beautifully proportioned. No exterior glow, no floor, no shadow under the product, no surroundings, no wires, no branding, no writing or watermark.
Subject:
```

#### lamps/opal.webp

Minimal designer fluted opal glass nightlight. The luminous lampshade is a large softly rounded squat globe of thick translucent frosted cream opal glass with evenly spaced vertical scalloped ribs running from top to bottom. It radiates a gentle creamy vanilla golden light from within, rich amber caustics toward its edges, white honey center. On a low plain round medium brown walnut pedestal with beautiful fine grain, about one-sixth the height of the product, slightly narrower than the glass globe. A tiny brass trim at the seam. Smooth unbroken front of wood, no buttons or switches, no dark bands on the glass. A real Japanese minimalist designer lamp.

#### lamps/linen.webp

A charming small vintage bedside lamp with a wide tapered shade of warm ivory pleated linen. Fine visible weave, perfectly even crisp pleats, golden light emanating softly from within the fabric. The shade is half the height of the lamp. Short turned warm dark wood stem, fine satin brass hardware and a broad circular low brass and walnut foot. Quiet, understated, midcentury, lovely silhouette, no decoration.

#### lamps/paper.webp

A beautiful real Japanese washi paper lantern table lamp. Gently flattened spherical glowing warm white rice paper shade with delicate natural fibers and thin closely spaced circular horizontal bamboo ribs. At the two poles a thin dark bamboo rim. Large softly rounded body softly glowing from within with a buttery golden halo at the edges of the paper. A tiny low cylindrical walnut wood ring for a foot. No legs, no handle, no tassel, no patterns.

#### lamps/mushroom.webp

Glossy hand-blown Murano mushroom table lamp in translucent warm milky peach and cream glass. Sculptural broad round gently domed mushroom cap with thick rolled lip glowing from within, atop a short chunky softly flaring bell-shaped base. Delicate curved swirling ribbons inside the luminous glossy glass. A single continuous midcentury art glass object. No spots, no face, no metal or wood. Photographic glass highlights and golden edge glow.

#### lamps/lantern.webp

Beautiful traditional antique hurricane lantern in dark cherry oxblood red enameled metal with aged brass accents and a real arched slim wire bail above it. Clear, rounded glass globe in the middle glowing intense warm golden cream from a bright central mantle inside. Classic crossed thin wire guards, two curved metal air tubes on the sides and a rounded vented cap. Sturdy rounded fuel tank base in burgundy satin enamel with a small brass cap and wick adjustment wheel. Outdoor vintage camp lantern, meticulously restored. No visible bare flame.

#### lamps/edison.webp

A real glowing antique tungsten Edison filament lamp on a very short cylindrical turned dark walnut puck base with a richly detailed knurled antique brass socket. Hero is one tall, large classic pear-shaped vintage ST64 amber clear glass lightbulb standing upright with its little glass tip at top. Inside are delicate fine HAIR-THIN long glowing continuous orange-yellow incandescent tungsten filaments, elegantly zigzagging almost vertically between tiny metal hooks in a squirrel-cage configuration around a transparent stem. Realistic rich amber halo INSIDE the smoked glass bulb, clear and polished with beautiful reflections. Darker transparent bulb interior makes the fine filaments readable. No LED rods, no thick wires, no head cap, no switches.

以上一版鎢絲燈為底，內建 imagegen 修改為透亮的淡金玻璃。

```text
Use case: precise-object-edit
Image 1 is the edit target, a working antique tungsten filament lamp. Keep the exact tall pear-shaped glass silhouette with the little glass tip, the same fine luminous zigzag filaments, tiny hooks, transparent glass stem, knurled brass socket and wooden base, proportions and framing. The ONLY change is to turn its dark smoked brown glass into luminous, beautifully clean CLEAR low-iron blown glass with a light champagne tint. The lamp is ON. Bright sunny golden internal light softly fills the entire glass, including the crown and narrow neck, with the brightest fine hot creamy-white tungsten filaments still individually distinct, delicate golden refractions, thin polished white glass rim and curved soft pale reflections. The glass should read as light transmitting, sparkling clean, high key, warm and airy. No sooty or brown tinted patches, no blackened edges, no opaque or frosted glass. Keep the same photorealistic product, entire object visible centered, high resolution square composition. Preserve real transparent alpha background. No external glow, no floor, no shadow, no text, no additional objects.
```

#### lamps/candle.webp

Single clear cylindrical heavy hand-blown glass tumbler candle, approximately 1.2 times as tall as wide. Plain transparent glass with a slightly rounded thick clear foot, polished thin oval lip, gentle warm highlights on both sides. Bottom HALF filled with smooth warm pale ivory wax, softly glowing from inside like an LED light, with a shallow melt pool. The TOP HALF is entirely empty transparent glass. A single short black cotton wick sticks up 2 cm from the center of the flat wax surface. Essential: wick is unlit. NO flame, NO smoke, NO top lid, no decorations, no base, no printed label. A living flame will be added later by our renderer.

高玻璃燭杯再用內建 imagegen 編輯上一步的透明原圖，保留透明度並以原尺寸轉成 WebP。燭火和反光是在程式中繪製的。

```text
Use case: precise-object-edit
Image 1 is the edit target, an unlit glass candle for a bedside app. Change only the fill level and wick height. Reduce the visible wax to just over HALF of its current amount. The wax surface must now lie TWO THIRDS of the way down from the top of the glass, leaving the upper TWO THIRDS pure clear transparent empty glass. Leave a low layer of warmly glowing buttercream ivory wax at the base across the full width of this cylindrical glass, with its smooth elliptical surface and subtle golden highlights. A short fine black cotton wick rises vertically from the center of that lowered wax pool by about 5% of the glass height. Wick UNLIT. No flame, no smoke. Keep this exact same glass, shape and proportions, thick clear base, warm gold glass edge highlights, lighting, center, straight-on camera, realistic luxury product photography. Entire candle visible. True transparent background with alpha also through the clear empty upper part of glass, no external glow, no shadow, no floor, no text, no other objects. Square cutout.
```

以上一步的高玻璃燭杯為底，用內建 imagegen 製作目前的凹面蠟池，保留透明度並以原尺寸轉為 WebP。程式另依杯內高度定位蠟緣、熔池與焰尖。

```text
Use case: precise-object-edit
Image 1 is the edit target, a real cylindrical glass candle. Edit ONLY THE WAX and tiny unlit wick. Raise the wax at the glass walls significantly from the current 24 percent fill to 40 percent of the inner vessel height, a little less than half full. Make it look like a candle that has already burned for several hours. There is a pronounced gently curved scoop-shaped depression in the middle of the wax around the wick where wax has melted down to 30 percent fill. It needs to read as concave even from the front. Smooth opaque ivory wax rises on both sides toward the glass walls and softens into a warm translucent, glossy shallow golden melt pool around the central short charred cotton wick. Let the front wax edge dip gently in the middle to reveal this depression. Soft naturally irregular melted wax edges, subtle honey reflections, exquisite realistic detail. The wick must be unlit, one short black wick, no flame, no smoke. In the 1254 square reference the wax should reach y=670 on left and right, then slope down to the central pool at y=770, with the wick tip at y=710. Preserve this exact glass shape, camera angle, full square framing, fine gold reflections, clear thick foot and warm light. Keep a real transparent alpha background and clear transparent empty glass above the wax. No props, no floor, no shadow, no lettering. Photorealistic product cutout.
```

#### lamps/fireplace.webp

Single tabletop miniature rustic fireplace nightlight, front on symmetrical, very nearly square. Generous stepped dark walnut wood mantel across the top, antique hand laid warm red-brown bricks precisely detailed with mortar, handsome low projecting hearth with a stone slab. A very large arched opening almost full width (70 percent) with blackened firebrick back wall, very dark empty interior. A few dark split firewood logs laid horizontally VERY LOW in the hearth, just above the hearth lip, resting on faintly glowing orange embers. Subtle amber glow only from the embers on the dark logs and on the inner brick walls. NO flames at all, no smoke, no grille, no grate in front, no objects on the mantel. The large dark fireplace interior must be opaque and flame-free for adding procedurally animated flames later.

以上一版壁爐為底，內建 imagegen 增加木柴與炭火。火焰、火星、飛灰由程式另行繪製。

```text
Use case: precise-object-edit
Image 1 is the edit target, a handmade brick miniature fireplace lamp. Edit ONLY the firewood inside the hearth. Build a cozy, generous, natural pile of about seven split hardwood logs, horizontal and diagonal in two or three overlapping layers, with some round cut ends toward the viewer, asymmetrical and varied, occupying roughly the lower THIRD of the firebox opening. Make the stack about twice as tall as the logs in this reference. Realistic deeply textured, partially charred dark brown bark with a little gray ash dust, fine cracks glowing orange-red, and a rich, bright bed of red-gold coals tucked in the gaps. Leave a dark empty blackened back wall visible above the stack. NO visible flames, NO smoke and NO airborne sparks or flying ash as we animate all of those separately. Preserve EXACTLY the same silhouette, framing and front-on camera, brick arch, very dark opaque interior, stepped walnut wood mantel, width, stone hearth slab, bottom, original proportions, material texture and lighting. Nothing outside the opening changes. Photorealistic studio product cutout. Entire fireplace visible. Square. True transparent alpha background, no floor, no exterior shadow or glow, no other objects, no text.
```

#### lamps/oldhouse.webp

A unique handcrafted miniature window light box from a nostalgic 1960s Taiwanese home, square front facade only. Deep teak wooden double window frame set into a narrow border of old glossy moss-green small rectangular ceramic tiles. Beautiful curving dark teal ironwork window grilles with symmetrical flower scrolls in front of translucent patterned pressed begonia glass, warm glowing golden tungsten light shining through richly textured frosted glass. A horizontal transom row of small vintage geometric amber, teal and red glass panes above. Exactly ONE red paper diamond at the center of the window bearing the single traditional Chinese character "春" in black calligraphy, the only text. A small earthenware pot with green leaves and tiny scarlet flowers on the left of the broad salt and pepper speckled gray terrazzo windowsill base. Cozy and authentic. Tightly framed physical model, four finished edges, no extra wall, no scenery, no additional words.

#### lamps/cabin.webp

A single cozy glowing miniature wooden alpine log chalet lamp, from a slight three-quarter front view, handcrafted in richly grained honey-brown timber. Steep dark wood shingled gable roof, a small stone chimney, wide overhanging eaves, a front porch and a round attic window. Golden light pours from all the windows through warm translucent amber panes with fine wood mullions, softly illuminating the timber. Carefully crafted miniature architectural details at a pleasing small scale, as if occupied on a cold evening. No ground beyond the building. No snow, no scenery or people.

#### lamps/moon.webp

A premium realistic illuminated full moon sphere table lamp on a very low dark walnut cylindrical cradle with a thin gold rim. The sphere is a perfect round luminous three-dimensional sculpture of the real moon, occupying almost the entire frame. Authentic softly embossed lunar craters, Tycho streaks, highlands and gently shaded subtle maria seen from Earth. Moon made of finely textured pale ivory translucent porcelain softly lit from within with warm buttery champagne light, realistic relief and gorgeous gradients. Calm subtle contrast, no seams or face. No sky or stars.

#### lamps/crescent.webp

An enchanting tabletop lamp shaped like a thick, softly rounded luminous golden crescent moon, tips towards the right, with ONE small hanging five-point star on a delicate thin gold chain from the upper tip. The adorable puffy star has generously rounded blunted points. Frosted satin opal glass with honey golden internal glow and milky core. A walnut oval plinth with a fine golden seam. Simple, sculptural, soft rounded edges, no faces or markings, snug tabletop proportions.

#### lamps/bunny.webp

A charming, original, real molded silicone nursery nightlight of a chubby seated cream bunny holding a golden-yellow luminous crescent moon in its two small paws at its tummy. Two long round upright ears with peach pink inner ears, closed smiling curved eyes, subtle pink cheeks, a tiny brown nose and a delicate w mouth. Rounded feet. The velvety frosted bunny itself glows softly from within, the crescent moon brighter. An irresistibly sleepy calm expression. No other items.

#### lamps/cat.webp

An adorable real glowing milk white sleeping kitten nightlight, a plump curled-up cat sleeping with paws tucked under its chin and a thick curled tail wrapped around its body in front. Three-quarter front view of the curled kitten facing camera, little pink inner ears, closed curved eyes, tiny pink nose, delicate short whisker lines, soft peach tabby accents. Charming premium Japanese designer night light with frosted, translucent soft silicone glowing from within like warm ivory. Simple sculpted volumes, no fur.

#### lamps/ghost.webp

A very cute real softly glowing little ghost bedside nightlight, frosted warm milky white silicone, rounded domed head, two small upraised nubby arms, simple wavy fluted scallop folds draped along the bottom edge like a soft sheet. Wide-set tiny oval black eyes, a tiny happy u-shaped smile and soft blush cheeks. Adorably friendly, peaceful for bedtime. The whole rounded body emits gentle warm light from inside, brighter at the belly. No accessories or base. Not scary.

#### lamps/toast.webp

A delightful real silicone bedside light shaped like one thick slice of golden buttered toast STANDING upright on its flat bottom. Softly domed top and rounded corners, amber toast crust all the way around, gently luminous ivory face with a subtle real porous bread texture. A raised shiny rounded square pat of yellow butter at a playful angle on the forehead. Two shiny tiny dark round eyes, small smiling mouth, rosy cheeks. Visible warm glow through its frosted resin, adorable rounded toy proportions. No hands, no plate, no legs, no base.

#### lamps/votive.webp

One delicate, extremely thin-walled clear glass round votive holder containing a single tiny round tea light in the center at its bottom. The vessel is a squat stemless tulip wine glass shape, like a beautiful round fishbowl. Very round swelling sides with widest point in the lower third, gently tapering inward to a noticeably smaller circular open mouth at the top. The top rim diameter is only 55 percent of the bowl's maximum width. Flat stable clear bottom, no stem, no foot, no handle. The glass is completely colorless and crystal transparent with fine elegant curved highlights along the bright thin rim and curved walls, subtle golden caustics in its base. It must be possible to see through all the empty glass. Low at the center inside the vessel is ONE TINY tea light made of ivory wax, glowing very warmly from inside in a very low, shallow brushed brass tea light tin, with one short fine black wick in the center. Tea light is only one third the width of the glass. Leave the entire upper 75 percent of the vessel empty and optically clear. Essential: wick is UNLIT, NO FLAME, NO smoke, a small floating flame will be drawn above the wick by a different renderer. No ornamentation, no lid, no flowers, no liquid.

#### lamps/bear.webp

An original irresistibly cozy softly glowing bedside nightlight shaped as a tiny sleepy teddy bear sitting upright with its head gently tilted, round plump little paws resting on its rounded pale buttercream belly, two little feet with tiny peach paw pads. A round soft caramel honey head with two cute round teddy bear ears with peach centers, a small creamy raised oval muzzle, dark brown silky nose, a delicate smiling mouth and warm blush cheeks. BOTH EYES CLOSED in two simple curved sleepy arcs. Peaceful happy bedtime expression. Smooth translucent soft-touch frosted silicone, not fur, with subtle golden rim lighting from the warm glow emanating from within the body and face. An authentic elegant minimalist Japanese nursery night lamp, simple and cuddly proportions. No base, no patterns, no accessories or clothes. Clearly a bear, no tail, no moon.

## 瀏覽統計（2026-12-20）

正式站以 [GoatCounter 計數端點](https://www.goatcounter.com/help/pixel) 統計連線瀏覽。未散布第三方統計程式。固定路徑和標題，排除網址參數、操作與輸入。服務會處理 IP 與瀏覽器資訊以辨識工作階段。見[隱私說明](https://www.goatcounter.com/help/privacy)和[使用條款](https://www.goatcounter.com/help/terms)。公開說明見 README，下載版不啟用。
