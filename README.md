# webNightLight

[Open webNightLight](https://peterkuo.github.io/webNightLight/) · [Standalone HTML](https://peterkuo.github.io/webNightLight/offline.html) · [Browse all apps](https://peterkuo.github.io/webApps/)

A quiet bedside light for iPhone, iPad, Android phones and tablets, and desktop browsers. Tap the lamp to switch the light on or off. Tap the gear to open **Settings**. Close the panel with × or tap outside it to return to the lamp.

**Black background** is on by default. After three seconds of inactivity, the version and gear fade out. Tap the top of the screen or move the pointer to bring them back without switching off the lamp. You can still tap the gear’s usual spot to open Settings. Turn off **Black background** at the bottom of Settings to show the table, shadows and room lighting. The flame, glass reflections and fireplace embers remain visible. This setting applies to all 20 lamps and is saved on this device.

The 20 lamp thumbnails are arranged by style. Bedside designs include fluted glass, paper, pleated linen, a glass mushroom and a pink salt lamp. The next group includes a clear champagne-glass filament bulb, a vintage lantern, a tea light in a round glass bowl, a tall glass candle with a recessed pool of melted wax and a brick fireplace. The Taiwanese window, wooden cottage and snow globe lead into the full moon and crescent. The moon bunny, sleeping cat, sleepy bear, ghost and toast are together at the end. On a small screen, swipe up within the thumbnails to see more lamps.

Both candles burn more gently than the wood fire. Their wicks stay still as the tips sway. The tea light’s flame reaches about two thirds of the way up the bowl. Both glass holders catch an inverted reflection on each side. In the round bowl, each reflection curves with the glass and has a fainter glint beside it. In the fireplace, flames rise and curl between six stacked logs. Fine ash drifts upward. Occasionally two or three glowing embers float past the arch and slowly fade to red. Animation stops when the page is hidden or the light is off.

The fireplace and each candle follow your device’s reduced motion setting by default. In **Settings**, select one of those lamps and tap **Play** or **Pause** beside the globe. The app remembers your choice for that lamp in this browser. Switching back to the device default clears the override.

The controls sit below the light on a phone in portrait and beside it in wide layouts. Use the slider to dim the light and choose amber, warm, soft white or cool white. Picking a lamp or adjusting the light turns it on.

In **Settings**, choose **Timer** for 15, 30, 60 or 120 minutes. Open Settings again to see minutes and seconds remaining. Tap the time to change or cancel it. Turning the lamp off clears the timer. It switches off silently.

The slider changes the light drawn on the page. Use your device settings to adjust screen brightness. Keep the page visible. The app requests a screen wake lock while the lamp is on and warns you if it cannot keep the display awake. Locking the screen or switching apps can interrupt the light and delay the timer. When reopened, the app checks the deadline against the device clock.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/webNightLight/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Home screen and offline use

- **iPhone and iPad** — In Safari, choose Share → Add to Home Screen → Add.
- **Android phones and tablets** — In Chrome, open the ⋮ menu, select Install or Add to Home screen and follow the prompts.

Open the installed app once online to cache its files. For a standalone copy, use **Ctrl+S**, **⌘S** or **Settings → ? → Download offline HTML**. Open `webNightLight.html` by itself in a browser that runs JavaScript. Some mobile file viewers only show a preview. The file includes the translations and license. Download a fresh copy for updates.

## Updates

Browser tabs check for a newer release each time you open or reload the page. Installed apps keep a separate cached version. Use **Settings → ? → Check for updates and install** inside the installed app to upgrade it. A successful download takes effect on your next opening so it won't interrupt a running timer. If an update fails, the installed copy remains available. Browser storage can be cleared, so download the current HTML before updating if you want to keep it. The downloaded file stays on its original version even when online.

## Language and privacy

Automatic uses the browser’s primary language, falling back to English. Choose from 18 languages using the globe in Settings. A link such as `?lang=zh-TW` overrides your saved choice for that visit. The app saves the language, power, lamp style, background, animation preferences, brightness, color and timer deadline locally when storage is available. The downloaded file contains no personal settings. No accounts or external assets are required.

## Local development

The suggested Home Screen name follows the current interface language. Run `node tools/offline.mjs` after editing `tools/directory-names.json` or the base manifest. Keep `home-names.js`, all 18 manifests and the offline HTML together.

Use Node.js 22.15+ or 24+ and Git. Run from the project root.

```sh
node tools/offline.mjs
node --test tools/verify.mjs
node tools/preview.mjs 4893
```

[Open the local preview](http://127.0.0.1:4893/) after starting the server.

The 20 transparent WebP images in `lamps/` are included in the web cache and the standalone copy. If you change a lamp, check the silhouette bounds and flame alignment in `shades.js`. Run `node tools/icons.mjs` to redraw the home screen icons after changing the default fluted glass artwork. Commit the generated icons and standalone file with the source. To avoid an old development cache, choose another port.

GitHub Pages serves the root of `main` in [peterkuo/webNightLight](https://github.com/peterkuo/webNightLight). For an authorized release, confirm the GitHub origin and Pages settings first. Run `node tools/publish.mjs` on a clean main branch. It checks the remote revision, sets the release number, rebuilds the standalone page, runs tests, pushes and verifies the remote commit. Verify Pages and the live version separately.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md) · [Sources](docs/RIGHTS.md)

## Version history

Open Help (?) and expand **Version history** while online to open a previous release in a new tab or download its standalone HTML. The three latest older releases appear first. Saved settings stay separate. Older builds are fixed and do not get updates. For a confirmed release, run `node tools/publish.mjs` on a clean main branch after verifying the previous deployment. The publisher archives that release before incrementing the version. See [handoff](docs/HISTORY.md).
