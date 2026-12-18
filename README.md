# Cosmos Native Context Menu (Restore Right-Click & Image Downloads on cosmos.so)

Cosmos (`cosmos.so`) intercepts right-clicks on images with a custom menu (`MediaContextMenuGuard`), which blocks Chrome's default **Save image as**, **Copy image**, and **Open image in new tab** options. This lightweight Tampermonkey / Violentmonkey userscript restores the native browser right-click menu on images and videos.

If cosmos.so blocks right-click, disables saving or downloading an image, or replaces Chrome's context menu with its own, install the script and use the normal browser menu again.

## Install

**[Install with Tampermonkey / Violentmonkey](https://raw.githubusercontent.com/Jellouse/cosmos-native-context-menu/main/cosmos-native-context-menu.user.js)**

1. Install [Tampermonkey](https://www.tampermonkey.net/) (Violentmonkey works too).
2. Click the install link above, then click **Install**.
3. Refresh `cosmos.so` and right-click an image.

## What it fixes

- Save image as, and download images from Cosmos
- Copy image
- Copy image address
- Open image in new tab
- Right-click and macOS Ctrl+click
- Leaves normal buttons and other UI alone

## How it works

- Blocks `MediaContextMenuGuard` in the capture phase on `window`, before the site's custom context menu can replace the browser menu.
- Temporarily passes right-click hit-testing through transparent overlays so the browser targets the underlying `<img>` or `<video>`.

## License

MIT. See [LICENSE](LICENSE).
