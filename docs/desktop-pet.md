# 桌面小夥伴 · v0.6

2026 年 11 月 4 日。角色沒有腳、不說人類語言、不使用對話氣泡。動作與音效表達情緒；圖示控制保留螢幕閱讀器標籤，方便操作。

## 直接使用

開啟 `Little Oddlings.app`。桌面版是原生 macOS 透明浮動視窗，完成建置後不需要 Node、瀏覽器或網路。這次提供的是在目前 Apple Silicon Mac 上編譯、測試的本機版本；尚未做跨機型驗證或發行公證。

把游標移近角色，下方會顯示控制列：

- ⠿：拖曳位置。
- ◉：切換三位夥伴。
- ◎：縮小成跟隨游標的小夥伴；從選單列 ◉ → ◎ 關閉。
- ↝／↟：切換蠕動或小跳。
- ☾：趴下休息。
- ♡：安撫。
- 三色點心：拖出分享點心，引來一位朋友。
- ♪：開關無語言音效。每次啟動預設靜音。
- ◇：切換是否置頂。
- ×：暫時隱藏。

選單列的 ◉ 可以叫回角色；選單內 ⏯ 暫停移動，↘ 切換滑鼠穿透，× 結束程式。若開啟穿透後無法點選角色，使用選單的 ◉ 重新顯示即可恢復操作。透明視窗的矩形範圍預設會接收滑鼠事件，穿透模式會讓整個視窗讓出點擊。

蠕動使用身體伸長、壓低、縮回的節奏；小跳先壓扁蓄力，再彈起與落地。休息與過度刺激時不會繼續巡遊。系統的減少動態效果會停用巡遊與裝飾動畫。

## 非語言音效

六種原創合成音效，沒有配音、文字轉語音或外部錄音：小跳的短促啵聲、蠕動的低頻軟音、開心的上行雙音、不耐煩的低顫音、休息的輕柔呼吸感、安撫的下行雙音。三位角色使用不同音高，但不靠發音模仿語言。

互動時才有主要反應；移動音效至少間隔 15 秒，隱藏視窗時不再播放移動音效。全部可靜音。音效試聽檔由 `scripts/render-sounds.mjs` 產生。

## 存檔

桌面版存檔在 `~/Library/Application Support/LittleOddlings/pet-save.json`，與網頁版及原本 `data/save.json` 分開。存檔採原子寫入。無法讀取既有檔案時顯示 ⚠，並避免覆蓋它；資料夾的寫入錯誤也會顯示 ⚠。

開發測試可指定 `ODDLINGS_DESKTOP_DATA_DIR` 使用獨立資料夾。角色養成狀態會儲存；視窗位置、移動模式、置頂和聲音設定目前在重新啟動時使用預設值。

## 從原始碼建置

需要 macOS、Node.js 22+ 和 Apple Command Line Tools 的 Swift 編譯器：

```sh
npm run desktop:build
npm run desktop
```

產物為 `desktop-dist/Little Oddlings.app`。桌面外殼使用 AppKit 與 WKWebView；遊戲引擎、無腳 SVG、音效合成器會一起打包成本機資源。原生橋接只允許隨應用程式附帶的本機頁面，並封鎖遠端導覽。沒有登入、遙測或付費服務。

瀏覽器亦可開啟 `/pet.html` 預覽造型與互動；真正的桌面置頂、跨桌面顯示、拖曳整個視窗與滑鼠穿透只由原生應用程式提供。

游標模式的差異、還原方式與限制見 [游標小夥伴](cursor-companion.md)。

## v0.7 refinements

Follow mode now places the companion beside the pointer immediately, keeps its window above other apps, explicitly fits the embedded view after resizing, and uses a native timer for following. The menu-bar ◉ → ◉ restores normal mode and clickable controls.

Controls appear for eight seconds on launch. The new ⌂ button settles the pet near a lower screen corner and stops roaming until clicked again or another care interaction wakes it. Hand-drawn effects follow the character: rising hearts after gentle care, a burst when startled, rain when overwhelmed, a small storm when cracked, and a drifting moon at rest. Happy and curious faces reinforce the animation. Reduce Motion keeps the effects visible as still artwork. These reactions do not alter saved care rules.

Shared-snack gestures differ by friend. Miso cautiously stretches, Moss bounces eagerly, and Pip looks aside before sneaking closer. Sound remains controlled by the existing toggle.


## v0.8

啟動或從選單列叫回夥伴時，控制列顯示八秒。控制列的 Ⅱ／▷ 可暫停或繼續移動，與選單列的 ⏯ 同步。

桌面夥伴閒置約一分鐘後，會移到最近的下方角落，趴下休息。跟隨游標、暫停、拖曳、隱藏或正在互動時不會自動休息。可以摸摸牠、分享點心、拖曳，或按 ⌂ 讓牠醒來。系統啟用減少動態效果時，夥伴會直接移到角落。

分享點心後，Miso 分兩步靠近；Moss 一躍衝過頭，再退回來；Pip 先把目光轉開，等另一位夥伴看向別處才悄悄靠近。

## v0.9 彩蛋

- 切換成 Moss，分享有冒泡圖案的點心。Moss 會在目前螢幕的可見範圍彈跳，最後在角落睡著。Pip 會等牠停下，再吃掉最後一口。
- 第一次用 Pip 和 Miso 分享點心時，Miso 會先吃，Pip 則紅著臉冒出一圈蒸氣，連帽子也飛起來。
- Miso 不知所措時，按 ♡ 安撫。若 Moss 有空，小雨雲會飄去找 Moss。
- 發現後，可切換到對應的夥伴，按 ↶ 重播。重播不會增加養成數值。桌面版可從選單列暫停來中止；瀏覽器預覽也可用暫停鍵。減少動態效果時，Moss 會在原地演出，聲音沿用靜音開關。


## Toy invitations · v0.10

The patterned ball control starts a short game. Turn off **Quiet Desk** in the
menu bar or system tray to let an awake pet roll the ball out on its own after idling. Click or press Enter on the toy to
nudge it back. A short round ends automatically. If ignored, the pet retrieves
the toy and settles down. Automatic invitations have a three-minute cooldown.

Pause, hiding, cursor-following, other activities and distressed or sleeping
pets interrupt or suppress invitations. Escape dismisses a toy. Reduced motion
keeps the interaction available with stationary poses. Existing sound controls
apply. The toy is transient and does not change care scores or save progress.

## Stay and Follow · v0.11

The desktop app starts in **Stay Here**. Hover over the pet to reveal **⋯**,
or right-click it to open the same menu. A small blink, peek, stretch, wiggle or doze plays
occasionally in place. Which idle poses appear depends on the creature. Idle
poses are silent and do not change care progress.

- Drag the creature itself to set its spot. A short tap pets it. Try the top of
  its shell and then its face or belly for different reactions. Miso leans and
  peeks, Moss wiggles and hops, and Pip bows or gives you a sideways look.
  You can drag the visible pet into any corner of the desktop's usable area.
  The menu opens inward. Transparent space passes clicks to the app below.
- Use **⋯** for **Pat**, **Play**, **Care**, **Follow Cursor**, **Resize Pet**,
  and **Hide Pet**. When following, choose **Stay Here** to return to the saved
  spot. In resize mode, drag the arrow on the pet or use the arrow keys.
  Press Escape to finish.
- The macOS menu bar and Windows system tray provide pet switching, sound,
  always-on-top, pause, click-through, **Quiet Desk**, and **Show Pet**. Quiet Desk
  starts on. You can still start a game directly from **⋯ → Play**.
- The app remembers deliberate placement in `desk-perch.json` alongside its
  local save. It fits the pet onto a visible display if the original spot is
  unavailable. The ball and discovered scenes play within the pet panel.
- Reduced Motion keeps the face and illustrated reaction cues. The browser pet
  preview retains its on-page controls because it has no macOS menu bar.

## 求籤 · v0.12

把游標放在夥伴身上，從 **⋯ → Play** 選擇 **Draw a Fortune**，或從系統選單選「求籤」。
夥伴會穿上青色交領道袍，搖出一支籤。大吉、中吉、小吉、小凶和大凶的機會相同。
吉籤會繞著夥伴轉兩圈，凶籤則由牠分兩口吃掉。籤文只供這次互動，不影響養成數值。
瀏覽器的寵物預覽也可以抽籤。減少動態效果時，吉籤會留在身旁發光。


## macOS and Windows packages · v0.13

- **macOS 13 or newer.** The universal ZIP contains a single app for Intel
  and Apple Silicon Macs. Unzip it and open **Little Oddlings.app**.
  Development builds use an ad hoc signature. Distribution to other Macs
  through Gatekeeper requires Developer ID signing and notarization.
- **Windows 11.** Choose x64 for a 64-bit Intel or AMD PC, or ARM64 for a
  Windows-on-Arm PC. Extract the whole ZIP and run **Little Oddlings.exe**
  from the extracted folder. The notification-area icon holds the same
  Stay, Follow, Pause, and Show/Hide controls as the Mac menu-bar icon.
  Windows development builds are unsigned and may show a SmartScreen prompt.

Both versions run offline with the renderer bundled. The Windows package
includes Electron and its licenses. The first Windows **build** downloads
the pinned runtime and verifies its published SHA-256. Subsequent builds
reuse the verified archive in `desktop-dist/.electron-cache`.

The Mac app keeps its existing save folder. On Windows, pet progress and
desktop placement live in `%APPDATA%\LittleOddlings`. The Windows smoke test
uses a disposable save folder.

### Build and test

Use Node.js 22 or later. On macOS, install the Xcode Command Line Tools.
Windows packaging uses the system `curl` and `tar` programs. From the
repository folder, use the appropriate package command.

```sh
npm run desktop:package
npm run desktop:package -- --platform win32 --arch x64
npm run desktop:package -- --platform win32 --arch arm64
```

The first command packages for the current system. The two explicit Windows
targets can also be packaged on macOS. ZIPs appear in `desktop-dist`.
On a matching Windows machine, hold Shift while right-clicking the extracted
folder and open a terminal there. Run this PowerShell command to check the
packaged app and obtain its exit code.

```powershell
(Start-Process -FilePath ".\Little Oddlings.exe" -ArgumentList "--test-desktop" -Wait -PassThru).ExitCode
```

A result of `0` means the bundled page, compact hover button, mode changes, fortune
draw, and local save passed. The Mac geometry test is available through
`desktop-dist/Little Oddlings.app/Contents/MacOS/LittleOddlings --test-follow-geometry`
(quote the executable path when running it in a shell).
