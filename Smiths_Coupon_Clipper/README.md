# Smith's Coupon Clipper (Chrome / Edge extension)

Clips every **grocery** digital coupon on
[smithsfoodanddrug.com](https://www.smithsfoodanddrug.com/savings/cl/coupons/)
in one click. When an item has **more than one coupon** (for example two
different "Kroger Shredded Cheese" offers), it is *not* clipped automatically:
it is flagged in orange and listed in a panel on the page so you can pick
which coupon should be the active one.

The popup shows the version number, the last run's results, and an
**Update now** button that pulls in the latest release.

## Install (prebuilt)

1. Download `dist/Smiths_Coupon_Clipper.zip`.
2. Extract it to **`C:\`**. Every entry in the zip is stored under
   `Tmp\Smiths_Coupon_Clipper\`, so everything lands in
   **`C:\Tmp\Smiths_Coupon_Clipper\`**.
   (In Explorer: right-click → *Extract All…* → type `C:\`.)
3. Double-click **`C:\Tmp\Smiths_Coupon_Clipper\install.cmd`**. This registers the
   updater helper for Chrome, Edge, Brave and Chromium (current user, no admin).
4. Open `chrome://extensions` (or `edge://extensions`), turn on **Developer
   mode**, click **Load unpacked** and pick
   `C:\Tmp\Smiths_Coupon_Clipper\extension`.
   The extension ID is always `bnjpdnpiaiiihajkfjdiobomhiciagcb`.

## Use

1. Sign in at smithsfoodanddrug.com in the same browser.
2. Click the extension icon → **Clip all grocery coupons**.
   The Digital Coupons page opens, every coupon is loaded, and each grocery
   coupon is clipped (green outline). A panel on the right shows progress.
3. Items with several coupons are outlined orange and listed in the panel.
   Pick one per item and press **Make my picks the active coupons** — the
   chosen coupon is clipped and the item's other coupons are un-clipped.
4. **Scan only & review duplicates** does the same scan without clipping.

### Settings (popup → Settings)

| Setting | Default | Meaning |
|---|---|---|
| Grocery only | on | Skip coupons whose text contains a "non-grocery" word (fuel, pharmacy, shampoo, vitamin, …). The word list is editable. |
| Duplicate sensitivity | 0.6 | How alike two coupon descriptions must be to count as the same item. Lower flags more. |
| Pause between clips | 700 ms | Be gentle with the site. |
| Stop after | 250 | Kroger-family stores cap how many coupons a card can hold. |
| Update location | this repo's `dist/` folder | Where `version.json` and the zip are fetched from. |

## Updating

Popup → **Check for update** → **Update now**. The extension asks the small
helper in `native-host\` (PowerShell, registered by `install.cmd`) to download
the zip from GitHub and copy it over `C:\Tmp\Smiths_Coupon_Clipper\`, then the
extension reloads itself. If the helper is not installed, the zip is
downloaded to your Downloads folder instead; extract it to `C:\` and click
**Reload** on the extensions page.

The helper only accepts `https://` GitHub URLs and only answers this
extension's ID. It logs to `native-host\updater.log`.

## Build it yourself

Version number lives in one place: `extension/manifest.json` → `"version"`.
Bump it before building a release. All three builds give identical output
(`dist/Smiths_Coupon_Clipper.zip` + `dist/version.json`):

* **Visual Studio 2026** — open `vs\SmithsCouponClipper.slnx` and *Build →
  Build Solution*. The project uses the `Microsoft.Build.NoTargets` SDK
  (restored from NuGet on first build); nothing is compiled, the build step
  stages the files and zips them.
  Command line: `dotnet build vs\SmithsCouponClipper.csproj`
* **PowerShell** — `powershell -ExecutionPolicy Bypass -File build\build.ps1`
* **Node.js 18+** — `node build/build.mjs` (no npm packages needed)

To publish an update: bump the version, build, commit `dist/`, push. Every
installed copy then sees it under **Check for update**.

## Layout

```
C:\Tmp\Smiths_Coupon_Clipper\
  extension\        the browser extension (load this folder)
  native-host\      updater helper (updater.bat / updater.ps1 + host manifest)
  build\            build.ps1, build.mjs
  vs\               Visual Studio 2026 solution + project
  install.cmd / install.ps1 / uninstall.ps1
```

## Notes and limits

* The site has no public API for this, so the extension works the page the
  way you would: it finds buttons labelled **Clip**, clicks them, and reads
  the coupon text around each one. If Smith's redesigns the coupons page,
  the button/text detection in `extension/content.js` may need adjusting.
* "Grocery" is decided by the keyword list, since coupon cards don't
  reliably show a category.
* Use is at your own risk and subject to the store's terms.
