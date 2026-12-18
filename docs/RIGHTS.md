# webNightLight 素材與授權

2026-12-18 本機盤點。TaiOne 僅作個人筆名與著作權署名。公開前依共用庫 legal.md 至智慧局檢索 webNightLight 與 TaiOne 相關商標線索（02553111、02520391）及同名產品，確認使用情境與正式站服務條款。這次尚未進行發布前外部查核。

| 內容與來源 | 權利人與授權 | 修改與散布條件 | 聲明位置 |
| --- | --- | --- | --- |
| webapp-kit 的工具、語言偵測、安裝、離線、共用翻譯與寄語 | TaiOne，MIT | 沿用並修改，可商用及再散布，保留著作權與授權全文 | LICENSE、offline.html |
| 本專案新增的介面、程式、文件、18 語系燈具文字、手繪 SVG 路徑和程式生成燈具、PNG 圖示 | TaiOne，MIT | 以 lamp.js、shades.js 與 tools/icons.mjs 製作燈具合成、調色、燭火和壁爐動態光影、桌面紋理、備援圖形與主畫面圖示，散布同上 | LICENSE、offline.html |
| 19 款透明燈具圖片 | 以 OpenAI 內建 imagegen 生成，保留原始提示見下方 | lamps/ 下所有圖片，原尺寸轉 WebP 並內嵌於單檔。公開前另核對適用的生成服務條款與商標風險 | 本文件 |

字型由使用者裝置提供。19 張圖片隨專案打包，不從外站載入。沒有內嵌外部字型、音效、追蹤碼或第三方執行套件。Node.js、Git、Edge 與 Playwright 僅用於開發、測試，未打包。設定與到期時間只存於使用者瀏覽器。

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

### 其餘 17 款

沿用內建 imagegen，每款獨立生成一次，透明背景。以下共同提示的最後一行接上每款的英文描述。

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

#### lamps/stones.webp

A luxury spa nightlight sculpture of THREE plump glowing frosted translucent alabaster river pebbles stacked on top of one another, very smooth low organically asymmetrical flattened ovals with softly rounded edges. Broadest stone rests flat at the bottom, slightly tilted medium pebble in the middle and a small round smooth pebble at top. The three ivory stone shapes each glow from within with a soft warm honey light, fine subtle natural marble veins and shadow where the stones touch, cozy and zen. No pedestal, no leaves or decorative elements.

#### lamps/lantern.webp

Beautiful traditional antique hurricane lantern in dark cherry oxblood red enameled metal with aged brass accents and a real arched slim wire bail above it. Clear, rounded glass globe in the middle glowing intense warm golden cream from a bright central mantle inside. Classic crossed thin wire guards, two curved metal air tubes on the sides and a rounded vented cap. Sturdy rounded fuel tank base in burgundy satin enamel with a small brass cap and wick adjustment wheel. Outdoor vintage camp lantern, meticulously restored. No visible bare flame.

#### lamps/edison.webp

A real glowing antique tungsten Edison filament lamp on a very short cylindrical turned dark walnut puck base with a richly detailed knurled antique brass socket. Hero is one tall, large classic pear-shaped vintage ST64 amber clear glass lightbulb standing upright with its little glass tip at top. Inside are delicate fine HAIR-THIN long glowing continuous orange-yellow incandescent tungsten filaments, elegantly zigzagging almost vertically between tiny metal hooks in a squirrel-cage configuration around a transparent stem. Realistic rich amber halo INSIDE the smoked glass bulb, clear and polished with beautiful reflections. Darker transparent bulb interior makes the fine filaments readable. No LED rods, no thick wires, no head cap, no switches.

#### lamps/candle.webp

Single clear cylindrical heavy hand-blown glass tumbler candle, approximately 1.2 times as tall as wide. Plain transparent glass with a slightly rounded thick clear foot, polished thin oval lip, gentle warm highlights on both sides. Bottom HALF filled with smooth warm pale ivory wax, softly glowing from inside like an LED light, with a shallow melt pool. The TOP HALF is entirely empty transparent glass. A single short black cotton wick sticks up 2 cm from the center of the flat wax surface. Essential: wick is unlit. NO flame, NO smoke, NO top lid, no decorations, no base, no printed label. A living flame will be added later by our renderer.

#### lamps/fireplace.webp

Single tabletop miniature rustic fireplace nightlight, front on symmetrical, very nearly square. Generous stepped dark walnut wood mantel across the top, antique hand laid warm red-brown bricks precisely detailed with mortar, handsome low projecting hearth with a stone slab. A very large arched opening almost full width (70 percent) with blackened firebrick back wall, very dark empty interior. A few dark split firewood logs laid horizontally VERY LOW in the hearth, just above the hearth lip, resting on faintly glowing orange embers. Subtle amber glow only from the embers on the dark logs and on the inner brick walls. NO flames at all, no smoke, no grille, no grate in front, no objects on the mantel. The large dark fireplace interior must be opaque and flame-free for adding procedurally animated flames later.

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
