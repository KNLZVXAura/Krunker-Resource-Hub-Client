# KRH Client

[![Downloads](https://img.shields.io/github/downloads/KNLZVXAura/Krunker-Resource-Hub-Client/total?style=flat&logo=github&label=Downloads)](https://github.com/KNLZVXAura/Krunker-Resource-Hub-Client/releases)
[![Stars](https://img.shields.io/github/stars/KNLZVXAura/Krunker-Resource-Hub-Client?style=flat&logo=github&label=Stars)](https://github.com/KNLZVXAura/Krunker-Resource-Hub-Client/stargazers)
[![Latest Release](https://img.shields.io/github/v/release/KNLZVXAura/Krunker-Resource-Hub-Client?style=flat&label=Latest)](https://github.com/KNLZVXAura/Krunker-Resource-Hub-Client/releases/latest)
[![License](https://img.shields.io/github/license/KNLZVXAura/Krunker-Resource-Hub-Client?style=flat&label=License)](https://github.com/KNLZVXAura/Krunker-Resource-Hub-Client/blob/main/LICENSE)

<img src="assets/KRHPOSTER.webp" alt="KRH Client">

KRH Client is the official client of the [Krunker Resource Hub](https://krunker-resources-hub.pages.dev/). It is a high-performance Krunker client that runs on a patched Electron build, and it is based on the [Krunker Civilian Client](https://github.com/bigjakk/krunker-civilian-client) (KCC).

**Download:** [Windows (x64): Setup, MSI or Portable](https://github.com/KNLZVXAura/Krunker-Resource-Hub-Client/releases/latest) -
[Linux (AppImage or .deb)](https://github.com/KNLZVXAura/Krunker-Resource-Hub-Client/releases/latest) -
[Build for macOS](#building-from-source)

| File | For |
| --- | --- |
| `KRH.Client-4.2.0-Setup.exe` | Windows 64-bit, installer |
| `KRH.Client-4.2.0-Setup.msi` | Windows 64-bit, MSI installer (per-user or all users) |
| `KRH.Client-4.2.0-Portable.exe` | Windows 64-bit, no installation |
| `KRH.Client-4.2.0-linux-x64.deb` | Debian, Ubuntu, Mint |
| `KRH.Client-4.2.0-linux-x64.AppImage` | Linux, run `chmod +x` first |
| `KRH.Client-4.2.0-Uninstaller.exe` | Windows, removes KRH Client however it was installed and asks whether your data goes too |
| `KRH.Client-4.2.0-linux-uninstall.sh` | Linux, removes the `.deb` or the AppImage and asks whether your data goes too |

The builds are not code-signed, so Windows SmartScreen may show an "Unknown publisher" warning on first launch. Check the SHA-256 checksums on the release page before running a download.

**If the MSI does not open or install:** the builds are not code-signed. On "Windows protected your PC" click **More info > Run anyway**. If the file is blocked, right-click it > **Properties** > tick **Unblock** > **OK**. Error 1603 / 1618: close other installers or restart Windows, and uninstall an older KRH Client first. To get a log, run `msiexec /i "<file>.msi" /L*v install.log` in Command Prompt and send `install.log` in an issue. The `Setup.exe` and the Portable version work without MSI.

## Uninstalling

Every release has an uninstaller next to the installers. It removes the program and asks about your data:

- **Keep my data** (the default): settings, saved accounts, userscripts, swapper files, statistics and backups stay, so a later reinstall picks up where you left off.
- **Delete my data**: everything in `%APPDATA%\krh-client` (Windows) or `~/.config/krh-client` (Linux), and the temporary update files.
- **Also delete the recordings, clips and pictures** KRH Client saved in your Videos and Pictures folders, and the mods in Downloads. A separate tick on purpose: those are your own files. Folders you picked yourself (for example a backup copy folder) are never touched, and neither is anything else in Videos, Pictures or Downloads.

**Windows:** run `KRH.Client-<version>-Uninstaller.exe`. It finds a copy installed with `Setup.exe` or the `.msi` (for this user or for all users: for all users start it with *Run as administrator*), closes KRH Client if it is running and asks before deleting any data. A **portable** copy has nothing to uninstall: delete its `.exe` yourself, and the uninstaller can still remove its data. The Setup.exe copy can also be removed from *Settings > Apps*; its uninstaller asks the same question. For scripts: `KRH.Client-<version>-Uninstaller.exe /S [/DELETEDATA] [/DELETEMEDIA] [/KEEPPROGRAM]` (silent; the data is kept unless `/DELETEDATA` is given; `/DELETEMEDIA` only counts together with `/DELETEDATA`).

**Linux:** `bash KRH.Client-<version>-linux-uninstall.sh` (add `--dry-run` first to see what it would remove). It finds the `.deb` package and AppImages in the usual folders (give another with `--appimage FILE`). Options: `-y` (no questions: data kept unless `--delete-data`), `--delete-data`, `--delete-media`, `--keep-program`.

**macOS:** drag KRH Client from Applications to the Trash. To delete the data as well, remove `~/Library/Application Support/krh-client`.

**Proxy:** Settings > Performance > Proxy sends all traffic of the client through a SOCKS5 / SOCKS4 / HTTP / HTTPS proxy of your choice (optional login, password stored encrypted, restart needed). It is a proxy, not a VPN, and only affects this client.

## How it works

- The client opens on the **KRH Dashboard**: quick buttons for Play, the KRH website, Krunker Social, the Krunker Editor and the Krunker Viewer, and pages for Custom CSS (with an editor), Userscripts (with an editor), the Resource Swapper, Client Settings and Themes.
- The **Krunker Resource Hub** website loads in the background and opens from the **KRH** button. Inside KRH Client, posts on the website have a **Use in KRH Client** button (CSS and legal userscripts).
- **Play** launches the game in its own window.
- **Editor**, **Games**, **Viewer**, **Docs** and **Guides** each open in a separate window.
- Closing the game window takes you back to the dashboard. Closing the KRH website window only hides it: it never closes the client.
- The KRH website window can stay open while you play (alt-tab back to it any time). It is frozen while the game has focus, so it uses no CPU or GPU time, and it resumes as soon as you switch to it.

## Features

### KRH Dashboard and website integration (2.0.0.0, refreshed in 2.0.1 and 2.1.0)

- **KRH Dashboard** (the first window; while you play it is hidden, and `Ctrl+Shift+D` shows it over the game and hides it again, changeable under Settings > Client > Hotkeys): Home, Custom CSS, Userscripts, Resource Swapper and Client Settings, plus Themes, Servers (ping per region, favourite regions), History, Profiles, Keybinds, Diagnostics (a copyable bug report), What's new and Maintenance (cache limit, clear cache, clear Krunker data). Quick buttons open Play, the KRH website, Krunker Social, the Krunker Editor and the Krunker Viewer, and Restart Client is always one click away
- **Themes**: Aurora Glass (default), Sky (new, bright), Midnight, Crimson Night, Emerald, Sunset and Slate, plus your own background picture (from your computer, your backgrounds folder or a link)
- **Performance doctor** (2.1.0): Diagnostics > Run check explains low FPS (Electron build, FPS and GPU settings, display scaling, busy processes) and copies a report
- **Userscript guard** (2.1.0): a new or edited userscript that crashes or hangs the game is switched off automatically; Home shows what was turned off
- **Krunker news** (2.1.0): updates and events from the KRH website on the dashboard
- **Server List Filter** (3.0.0): hides the servers whose map name contains your words (default: infect, trade, trading, fun-parkour), in Settings > Server List. Based on j4k0xb's Krunker Serverlist Filter, but it reads the server list answer instead of replacing the game's fetch.
- **Separate Game Loop** (3.0.0, experimental, off by default): Settings > Experiments. Runs the game's frame on a timer between screen frames and draws only once per screen frame, an idea by KNLZVX to get low input delay without uncapped FPS.
- **Font** (2.1.0): dashboard font, color and size, 150 font families (2.1.3). The dashboard is English only since 3.0.0; the real-time chat translator is separate and stays
- **Krunker Sandbox** (2.0.1) button next to Krunker Viewer (opens `krunker.io/?sandbox` in the game window)
- **Light while you play** (2.0.1): the dashboard window is closed and the KRH website window unloads itself while a game runs, so nothing extra runs next to the game; both come back when you need them
- **Brightness** (2.0.1): the dashboard now starts lighter, and Themes > Brightness has a Brightness slider, a Panel solidness slider and three one-click looks (Bright, Balanced, Dark). Your picture's own Darken slider is separate
- **Animated** (2.0.1): entrance and hover animations like the KRH website (cards rise in one after another, shine sweep, lift and glow on hover, ripple on buttons, smooth switches, a slowly drifting glow, numbers that count up, a short "wake" animation each time the dashboard comes back). Switch them off in Themes > Effects > Animations
- **Dashboard over the game** (2.0.1): `Ctrl+Shift+D` floats the dashboard above the (fullscreen) game, also works from the KRH website window, and pressing it again, clicking back into the game or closing the dashboard hides it. The game keeps running. A short reminder of the key shows once per session when the game opens
- **Userscript editor**: write or paste a script, press Save and the script is on (the open game can be reloaded). Userscripts use a `// ==UserScript==` header; Tampermonkey-only features (`GM_*`, `@match`) are not supported
- **CSS editor**: write CSS and see it in the open game while you type, with a switch per file; files stack in name order on top of your theme
- **Client Settings** in the dashboard are the same options as Settings > Client in the game and are saved to the same place. 2.1.3: a search box on top (or `Ctrl+F`) finds a setting in any category while you type
- **Use in KRH Client** on the KRH website (only inside KRH Client): Ready CSS posts and legal userscripts are added to your Custom CSS / userscripts and switched on. The client only takes files from the KRH website's own storage, checks their size and never runs anything itself. Cheat scripts cannot be switched on from the website
- **Fair-play lockdown**: if the client finds a known cheat client, a cheat script, a cheat menu in the game page or a debugger flag, it locks itself (every window closes, only a Quit / Check again window stays). It is a client-side check that knows only the cheats on its list (`src/main/integrity.ts`), not a replacement for server-side anti-cheat

### Added in KRH Client

- **GPU-aware performance** (NVIDIA, Intel and weak GPUs): at startup the client reads your graphics adapters from the OS and picks matching Chromium settings
  - **Auto GPU profile** (Settings > Performance > System > GPU Profile): Standard, Low-End (weak or old GPUs) or Off. The detected GPU is shown under the dropdown and written to the log
  - **Hybrid laptops** (Intel/AMD iGPU + NVIDIA): the discrete GPU is selected from the very first launch
  - **Intel graphics**: hardware rasterization and zero-copy uploads; the risky "Extra Performance Tweaks" switches (driver workarounds off, no software fallback) are skipped automatically on Intel and on weak GPUs, where they are a common cause of black screens
  - **Low-End PC preset**: one button (also offered once at first start when a weak GPU is detected) that turns off animated video skins, motion blur, instant replay and the death-screen animation
  - **Ignore Display Scaling**: renders at 100% on 125% / 150% Windows scaling, which cuts the pixel count a lot on laptops
  - Linux: Mesa GL threading for Intel/AMD and a persistent NVIDIA shader cache. For NVIDIA Optimus on Linux, start the client with `prime-run` / `__NV_PRIME_RENDER_OFFLOAD=1`
- **Gameplay recording** (`F8` to start/stop, `F7` to pause/resume)
  - MP4 (H.264) output, with an automatic WebM fallback if H.264 is not available
  - choose the source: game window only, or the entire screen (other windows included)
  - quality presets (Low / Medium / High) and 30 or 60 FPS
  - audio: game audio, system audio (Windows), or none, with an optional microphone mixed in
  - files are saved to `Videos/KRH Client`
- **Area screenshot** (`Shift+F9`): freeze the game, drag a box over the part you want (with the mouse, or hold `Shift` and move the mouse), and it is copied to the clipboard. Hold `Ctrl` while dragging for a square, hold `Space` to move the box (the full-window screenshot stays on `F9`)
- **Ranked leaderboard search**: loads the top 1000 players and adds a search box to the leaderboard (works on the social page and in the in-game leaderboard)
- **CPU throttling** (in game and in menus) for systems where the GPU is the bottleneck
- **Cleaner Menu** and **Selectable Chat** options
- **Twitch chat overlay**: read-only chat in-game, no login or API key needed
  - set the channel in Settings > Appearance > Twitch Chat (name or twitch.tv link)
  - Twitch emotes plus BTTV, FrankerFaceZ and 7TV emotes (global and channel sets)
  - channel badges (broadcaster, mod, VIP, subscriber and more) as colored tags
  - **auto placement**: sits on the left in the free space between the top-left HUD (timer, mode info) and the in-game chat, so it covers neither (turn it off in the settings to use your own X / Y)
  - adjustable size, font size and background; `Ctrl+Alt+T` shows or hides it
  - messages **never fade away** (like the in-game chat); the newest 150 are kept, and it always follows the newest message while you play
  - **select and copy**: while the mouse is free (press `Esc`, or in menus / spectating) drag over the messages like text in a browser (blue highlight) and press `Ctrl+C`. It copies as `name: message`, with emotes copied as their names. You can also scroll back through the history with the mouse wheel. While you are aiming the chat stays click-through
  - connects only while the game window is open, so it costs nothing in the hub
- **Twitch `!link` command** (idea from the [LaF Client](https://github.com/LaFClient/LaF)): when a viewer types `!link` in your chat, the client answers `@viewer <link of the game you are in>`
  - turn it on in Settings > Appearance > Twitch Chat (use your **own** channel; the Twitch chat overlay has to be on)
  - sending needs a chat token of your account with the `chat:edit` scope (for example from [twitchtokengenerator.com](https://twitchtokengenerator.com), "Bot Chat Token"). Paste it in the settings; it is stored encrypted on your computer and never shown to the game page
  - answers only while you are really in a match, only while you are live (can be turned off), and at most once every 15 seconds per viewer
- **Built-in LaF themes**: five ready-made CSS themes from the LaF Client (Minimal, Sakura, White Diabodos, NeonStorm, Kartoon) in Settings > Appearance > CSS Theme, no files to copy. They were made in 2021, so parts may not match the current Krunker interface
- **Extras** (Settings > Extras):
  - **Chat filters** (idea from Water Client): type `/players`, `/kills`, `/unbox`, `/server` in the in-game chat to show only that kind of message, `/all` to show everything again; `F3` cycles through them. The command is never sent to the server and hidden messages are only hidden, not deleted
  - **Chat Logs** (idea from PC7 Client): `F1` opens a window with the newest 2000 chat messages; filter by kind, search, select and copy, clickable links. Only the in-game chat is logged
  - **Quick Play grid** (idea from Water Client): `F2` opens a tile picker for regions, gamemodes and maps (the same filters as Settings > Matchmaker) with a Find Match button
  - **Raid finder and Trade Plaza** (idea from Lombre_Blanche): in the Quick Play window (`F2`), join a Soul Sanctum, Khepri, Tortuga, Laboratory, Facility or Bastion raid lobby (least or most players first), the busiest open Trade Plaza (with live player count) or the **ARG** server (`?host=hidden_echo`) with one click. The Quick Play key can be rebound in Settings > Matchmaker
  - **Custom crosshair** (idea from Lombre_Blanche): cross, plus, circle, square, hollow shapes or any symbol, with size, thickness, gap, centre dot, outline and colours. It is drawn once on a static canvas while you aim, so it costs no performance
  - **Auto Find After Disconnect** (idea from Lombre_Blanche, off by default): starts a custom matchmaker search by itself when Krunker shows its update / disconnect screen
  - **No instant re-join**: the custom matchmaker now prefers lobbies you have not just been in (it remembers the last 20)
  - **One-click mod downloader** (idea from Water Client): a download icon on every mod in Krunker's Mods window; the zip is saved to `Downloads/KRH Client/Mods` under the mod's name, never overwriting. Only krunker.io https links are accepted
  - **Ranked badges on the leaderboard**: the normal in-game leaderboard shows each player's ranked badge next to their name (taken from the ranked list once it has been shown)
  - **Settings profiles** (idea from Water Client): save your current in-game Krunker settings under a name and load them again with one click
  - **Display mode** (idea from Water Client): open in Windowed, Maximized or Fullscreen (`F11` still toggles fullscreen)
  - **Userscript hot reload** (idea from Water Client): when a file in your userscripts folder changes, show a notice or reload the page automatically
  - **Hide menu elements** (idea from Water Client): tick which menu parts to hide (Challenges, Leaderboards, Turf Wars, streams panel, terms info, ...). Menu entries are found by their title, so reordering by Krunker does not break it
  - **Discord presence buttons** (idea from Water Client): up to two https link buttons on your Discord status
  - **External resource swapper** (idea from PC7 Client): `externalResourceSwapper.json` in the swapper folder points a Krunker resource at a web link instead of a local file: `{ "/textures/foo.png": "https://example.com/foo.png" }` (https only; the link has to allow cross-origin loading)
  - **Readable logs** (idea from Water Client's Better Console): log lines carry the time with milliseconds and a `MAIN` / `RENDERER` tag (renderer lines need Verbose Logging); coloured when started from a terminal
- **Copy System Info** (Settings > Client): copies your KRH version, OS, CPU, RAM and GPU for bug reports, plus a button that opens the log folder
- **Spotify overlay**: now-playing card (title, artist, progress) in-game, with controls
  - **works with no login and with free accounts**: it reads what is playing on your PC (Spotify desktop app or Spotify in a browser tab) from the system media controls. Windows needs nothing extra; Linux needs `playerctl`
  - live streams (like a Twitch tab) are skipped, and you can list words to ignore. Windows only shows ONE media entry per browser, so if a stream tab is the one playing, pause or close it or use the Spotify desktop app
  - optional: connect your own Spotify developer app to also get album art, see [Spotify setup](#spotify-setup) (Spotify requires a Premium account for that)
  - sits at the top centre of the screen by default
  - `Ctrl+Alt+P` play / pause, `Ctrl+Alt+N` next, `Ctrl+Alt+B` previous, `Ctrl+Alt+S` show / hide; when the mouse is free the card also shows buttons
  - adjustable scale, position, background; can hide itself while nothing plays
  - your login stays on your computer (encrypted with the system keychain when available) and is never visible to the game page; it only polls while the game window is open
- **Quick alt login** (`Ctrl+Alt+1-3`) and a **temporary CSS toggle** (`Ctrl+Shift+F1`)
- **Custom URL blocklist and Chromium flags** through `user_blocklist.json` and `user_flags.json` (Settings > Advanced > Custom Blocklist & Flags)
- **Resource packs** (Settings > Extras): install a zip of textures, sounds or models from a link or a file and switch it on or off any time, with saved loadouts. Packs never run code, and your own swapper files always win
- **Share codes**: copy a Krunker settings profile, your crosshair or a pack loadout as a piece of text and import a code from someone else. No server involved
- **Discord Presence+**: class icon, map picture and a Join button on your presence (needs matching Art Assets, see `DISCORD-ART.md`)
- **Background updates**: the client starts at once, downloads a new version quietly and offers "Restart to update" in the KRH Hub (optionally installs when you close it)
- **Instant replay**: keeps the last 10-120 seconds in memory and saves a clip on a key or at a kill streak
- **Session stats**: kills, deaths, play time, matches and maps for the session and all time, plus K/D per class, K/D per map and a 7-day kill chart, kept on your computer, with a summary when you leave the game
- **Network HUD** (4.0.0): ping, average, jitter, packet loss and a 60-second graph on a key (`Ctrl+Alt+H`), with a region tip when another region measures much faster. It only reads numbers from the existing ping measurement and never changes your region
- **Hotkey conflict warnings** (4.0.0): the key fields in Settings warn when a combination is already used by another feature
- **Script Health** (4.0.0): Settings > Userscripts shows how every script is doing (running, failed, skipped, hints from its code, a warning when two scripts wrap WebSocket)
- **Auto Profiles** (4.0.0): rules by class, mode, map, server region and game type, shareable as codes, that switch a Sensitivity preset, a FOV preset, the crosshair and extra CSS files while you play
- **Ping History** (4.0.0): average ping per region and hour of the day, to see which region is usually fastest for you
- **Automatic backups** (4.0.0): a backup is saved before an update is installed and on a daily or weekly schedule (newest 3 of each kept), with a Restore list in Settings > Extras and an optional second copy in a folder you choose
- **Ready To Play** (4.0.0): one check before a session (connection, scripts, Safe Mode, performance drops, FPS settings)
- **Performance Changes** (4.0.0): a quiet notice when FPS on a map or ping to a region is clearly lower than last week
- **Replay Clips** (4.0.0): clips named after map, class and kill streak, with a gallery to open, rename and delete them
- **Restore preview** (4.0.0): the restore confirmation shows which settings and files would change
- **Scripts changed outside the client** (4.0.0): a notice and a list when a userscript was edited, added or removed by something else
- **Earlier versions** (4.0.0): go back to a previous release from Settings > Extras (installed Windows build)
- **Session labels** (4.0.0): label sessions (ranked, scrim ...) and see the statistics per label
- **Storage** (4.0.0): disk use of the client and cleaning of old logs, backups and replay clips
- **Weekly summary** (4.0.0): a quiet notification on the first start of a week
- **Play Log and Connection Journal** (4.0.0): K/D by ping range, latest rounds, and a journal of disconnects and ping spikes you can copy for your provider
- **Performance coach, Best regions, Weekly card, Warm-up insight** (4.1.0): FPS suggestions you can test with a before/after measurement, the regions worth searching in, a shareable picture of your week and a note when you start slow or tire in long sessions
- **Auto clip at many kills and Discord webhook** (4.1.0): clips saved by themselves at N kills within a few seconds, optionally posted to your own Discord channel
- **Userscript updates from the KRH website** (4.1.0): newer versions of scripts you added from the website, with a diff summary, one-click update, automatic update of safe ones and an undo
- **Weekly leaderboard** (4.1.0): optional, off by default: share one summary per week with the KRH website leaderboard
- **Krunker-update warning, Battery profile, The minute before a disconnect, Did that change help?** (4.1.0): a banner when a Krunker update breaks scripts, power saving on battery, FPS and ping before every disconnect with a guess at who is guilty, and a careful before/after K/D check after you change crosshair or presets
- **Setup bundles and Share ping** (4.1.0): one-click setups from the KRH website (crosshair, settings profile, legal scripts) and an optional "best region for your time zone" panel fed by shared ping averages
- **Menu FPS Cap, Desktop Notifications, matchmaker Auto-Retry / Skip Last Lobbies / Auto-Collect, Client Stats, Graphite theme, Linux self-update** (4.2.0): time on the client per account, a frame cap for Krunker's menu and the background, system notifications that stay off until you switch them on (Settings > Extras), a matchmaker that can search again by itself, skip your last lobbies and collect end-of-match rewards, and a flat default Dashboard look
- **Logs page** (4.0.0): the client log in the dashboard with filters and search
- **Network Doctor** (4.0.0): one test that says whether the problem is your connection, your DNS, the route to a region or just distance
- **FPS by map and class** (4.0.0): average FPS and 1% low per map and class, measured with a light counter during matches
- **Settings history with Undo** (4.0.0): a list of recent settings changes, each with an Undo button
- **Find The Problem Script** (4.0.0): switches scripts off in halves to name the script that causes a problem
- **Daily goal and break reminder** (4.0.0): a kills-per-day goal and a break message after long play, plus a comparison with your average in the session summary
- **Backup and restore** (4.0.0): Dashboard > Maintenance saves your client settings, userscripts, custom CSS, built-in script preferences and stats in one JSON file (never saved accounts or the swapper folder). Only restore backups you made yourself
- **Overlay layout editor**: drag the stat counters, Spotify card and Twitch chat where you want them
- **Streamer mode**: hides your Discord presence, saved accounts and the Spotify card with one key
- **Safe Mode**: after repeated crashes (or `--safe-mode`) the client offers to start without userscripts, swapper, themes and extras, or to reset the settings with a backup
- **Better performance on NVIDIA systems**
  - Linux: PRIME render offload is enabled automatically on hybrid-graphics laptops when the NVIDIA driver is loaded
  - Windows: KRH Client is registered for the high-performance GPU on hybrid-graphics laptops

### KRH's own

- **Ctrl+S** opens Krunker Social and **Ctrl+E** opens the Krunker Editor (changeable in Settings > Hotkeys)

### Features from Krunker Civilian Client 1.3.2 and Kute 1.3.0

- **Stat Counters**, **Game Brightness**, **High-Performance GPU**, live **matchmaker** map and mode lists, an always-on **resource swapper** with a wrong-folder warning, instantly applied **CSS themes** and `community.krunker.io` links in a client tab (from [Krunker Civilian Client](https://github.com/bigjakk/krunker-civilian-client) 1.3.2)
- **My Inventory** keeps its scroll place after a sale (from [Kute](https://github.com/NullDev/Kute) 1.3.0) and **Ranked Match Sound Volume**
- **Live Data** dashboard page (players, clans, Turf Wars, leaderboards, item market), using Krunker's public game API as documented by [krapio](https://nulldev.github.io/krapio/)

### Features from WOK Client and Kute

All of these are off by default unless noted. They are in Settings > Extras.

- **Motion Blur** (from [WOK Client](https://github.com/Alx8g/wok-client)): a slight blur trail while the camera turns. The HUD, crosshair and menus stay sharp, and nothing runs while you stand still. Strength 0-100 and three quality levels (Native, Balanced, Performance)
- **Quick Class Picker** (from WOK Client): the class icons above the play buttons, one click to switch class
- **Classic Menu** (from [Kute](https://github.com/NullDev/Kute)): the Season 9 main menu layout over the current menu
- **Disable Video Skins** (idea from Kute): animated video skins are never downloaded, which saves FPS (applies on the next load)
- **Ranked Match Alert** (idea from Kute, on by default): brings the client to the front, or flashes the taskbar, when Krunker's ranked queue finds a match while you are in another window
- **Keep Friend Chat Drafts** (from Kute, on by default): the unsent text of a friend chat message is put back when Krunker clears the box
- **End Message Per Account** (from Kute): Krunker's Match End Message is remembered for each account, so an alt never sends your main account's message
- **Secure DNS (fixed)**: all lookups of the client use DNS-over-HTTPS, Cloudflare (1.1.1.1) first and Google (8.8.8.8) if Cloudflare fails. It is not a setting and there is no fallback to the DNS of your system or provider, so if both are blocked on your network the client cannot connect
- **Built-in scripts** (3.0.1): Kill Streak (KRH, a +N pop-up for every kill in a row), Class Roulette (from Kute), Krunker Reconnector (Swat) and Quick Krunker Docs Integration (KNLZVX) are part of the client now, each with its own on/off switch in Settings > Userscripts (and the dashboard). They work even when the scripts folder is off, and they start switched off. Userscripts written for Tampermonkey work as they are: `unsafeWindow`, `GM_setClipboard`, `@match` / `@exclude` and `@require` of the bundled msgpack library are supported. A script can offer settings and an unload function with `this.settings` and `this.unload`, no `return this` needed

### Inherited from KCC

- unlimited FPS with no aim freeze (custom Electron build, see [below](#custom-electron-build))
- unobtrusive: nearly all features can be disabled
- ad hiding
- resource swapper (textures, sounds, models)
- CSS theme system with `@import` support (drop `.css` files in `swap/themes/`)
- separate CSS themes for social/hub tabs (`swap/socialthemes/`)
- custom loading screen backgrounds (`swap/backgrounds/`)
- sky swapper: recolour the in-game sky or replace it with an image (`swap/skies/`)
- customizable matchmaker with lobby scan animation
  - filter by region, gamemode, map, player count, remaining time
  - auto-join with server capacity verification
- external ranked queue (works even when the game is closed)
- rank progress tracker with ELO bar and rank distribution popup
- tabbed social pages with drag-and-drop reorder
- better chat: merged team/all chat with `[T]`/`[M]` prefixes
- chat history preservation
- real-time chat translator (15 languages)
- userscript support (Tampermonkey-style metadata, per-script settings)
- battle pass claim all button
- alt account manager with encrypted credential storage
- Discord Rich Presence (gamemode, map, class, spectator status)
- raw input / unadjusted movement (Windows)
- numeric ping in the player list
- direct server ping option
- hardpoint enemy counter HUD
- keystrokes overlay for streaming
- configurable keybinds with a visual rebinding dialog
- configurable ANGLE backend (D3D11, OpenGL, D3D11on12)
- advanced Chromium flag tweaks (GPU rasterization, high-performance GPU, debloat, and more)

## Hotkeys

The game hotkeys can be rebound in the settings. The tab shortcuts (`Ctrl+T`/`W`/`Tab`/`Shift+Tab`/`1-9`) are fixed.

| Key | Action |
|-----|--------|
| `F4` | New match (triggers the matchmaker if enabled) |
| `F5` | Reload page |
| `F6` | Open matchmaker |
| `F7` | Pause / resume recording |
| `F8` | Start / stop recording |
| `F9` | Screenshot of the game window (copied to the clipboard) |
| `Shift+F9` | Screenshot of a selected area (drag or hold `Shift` = draw, `Ctrl` = square, `Space` = move) |
| `F11` | Toggle fullscreen |
| `F12` | DevTools |
| `Ctrl+L` | Copy game link |
| `Ctrl+J` | Join game from clipboard |
| `Ctrl+T` | New tab (social) |
| `Ctrl+W` | Close tab |
| `Ctrl+Shift+F1` | Temporarily remove / restore the custom CSS theme |
| `Ctrl+Alt+1-3` | Quick login with the 1st / 2nd / 3rd saved alt account |
| `Ctrl+Alt+T` | Show / hide the Twitch chat overlay |
| `Ctrl+Alt+P` | Spotify play / pause |
| `Ctrl+Alt+N` | Spotify next track |
| `Ctrl+Alt+B` | Spotify previous track |
| `Ctrl+Alt+S` | Show / hide the Spotify overlay |
| `Ctrl+Alt+M` | Streamer mode on / off (configurable) |
| `Ctrl+Alt+R` | Save an instant replay clip (configurable, needs Instant Replay on) |
| `Ctrl+Alt+K` | Session stats panel (configurable) |
| `Ctrl+Alt+H` | Network HUD: ping, jitter, packet loss (configurable) |
| `Ctrl+Alt+L` | Overlay layout editor (configurable) |
| `F1` | Chat Logs window (configurable in Settings > Extras) |
| `F2` | Quick Play tile picker (configurable) |
| `F3` | Cycle the chat filter (configurable) |
| `Ctrl+Tab` | Next tab |
| `Ctrl+Shift+Tab` | Previous tab |
| `Ctrl+Shift+T` | Reopen closed tab |
| `Ctrl+1-9` | Jump to tab |

## Spotify setup

**You do not need this for the basic overlay.** Out of the box the card shows whatever is playing on your PC (desktop app or browser tab), with play / pause / next / previous, for free and Premium accounts alike. It has no album art in this mode.

The steps below are only for the optional Web API mode (adds album art). Since February 2026 Spotify only lets **Premium** accounts use the Web API; if it refuses your login, the client quietly falls back to the no-login mode and tells you in the card.

Spotify requires every integration to use its own app registration, so you create one for yourself (free, about two minutes). No client secret is involved.

1. Open the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard), log in and press **Create app**.
2. Any name and description. Under **Redirect URIs** add exactly `http://127.0.0.1:53682/callback` and tick **Web API**.
3. Save, then copy the **Client ID** from the app settings.
4. In KRH Client open Settings > Appearance > Spotify, turn the overlay on, paste the Client ID and press **Connect**. Your browser opens, you approve, and the settings show *Connected*.

Notes:

- Spotify currently requires the owner of a developer app to have **Spotify Premium** (see [Spotify's February 2026 notice](https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide)); development-mode apps are limited to a handful of users. Playback controls (play / pause / next / previous) need Premium for the account that plays the music. Showing what is playing works with whatever Spotify reports.
- The card shows what plays on any of your Spotify devices (desktop app, phone, web player).
- Port `53682` on your own computer is used only while you press Connect, for the login redirect.
- *Disconnect* in the settings forgets the login. You can also revoke KRH Client at spotify.com/account/apps.

## Recording notes

- Recording works while the game window is open. It stops on its own when the game window is closed, and the file is kept.
- **System Audio** records everything you hear, including Discord voice chat (Windows only). **Game Audio** records only the game.
- Encoding is done in software, so on slower PCs choose 30 FPS or a lower quality if the game starts to stutter.
- Optional environment variables: `KRH_NO_NVIDIA_ENV=1` (Linux) disables the NVIDIA offload variables, and `KRH_NO_GPU_PREFERENCE=1` (Windows) stops KRH Client from registering the high-performance GPU preference.

## Userscripts

Settings > Userscripts lists the **Built-in Scripts** (Kill Streak, Class Roulette, Krunker Reconnector, Quick Krunker Docs Integration) with a switch each. They are part of the client, so they need no scripts folder and no install step. Quick Krunker Docs Integration runs in the map editor and the scripting window, the others in the game.

Any `.js` file in the scripts folder is loaded as a userscript if userscripts are enabled in the settings. Scripts support Tampermonkey-style metadata blocks (`@name`, `@author`, `@version`, `@desc`) and can define custom settings (boolean, number, select, color, keybind).

> **Use userscripts at your own risk.** Do not write or use userscripts that give you a competitive advantage.

## Custom Electron Build

This client uses a custom-patched Electron build to avoid the aim freeze present in current Electron versions. The patched binary is downloaded automatically during `npm install`.

For details on the patch and on how to build it, see [Electron-Websocket-Fix](https://github.com/bigjakk/Electron-Websocket-Fix).

## Building From Source

1. Install [git](https://git-scm.com/downloads), [Node.js](https://nodejs.org/) and npm
2. Clone and install:
   ```bash
   git clone https://github.com/KNLZVXAura/Krunker-Resource-Hub-Client.git
   cd krh-client
   npm install
   ```
3. Run it: `npm start`, or `npm run dev` (development mode with sourcemaps)
4. Package it: `npm run dist:win`, `npm run dist:mac` or `npm run dist:linux`

The macOS build needs a Mac. Without one you can build the DMG on GitHub: open the **Actions** tab, run **Build macOS DMG (unsigned test build)**, and download the DMG from the run's artifacts.

## Feedback

Found a bug or have an idea? [Open an issue](https://github.com/KNLZVXAura/Krunker-Resource-Hub-Client/issues).

## Credits

- [Krunker Civilian Client](https://github.com/bigjakk/krunker-civilian-client) by bigjakk: the base of this client
- [Lombre_Blanche's Krunker scripts](https://lombreblanche34.github.io/krunker_scripts/): the ideas of the raid finder, Trade Plaza joiner, ARG shortcut, custom crosshair, auto find after disconnect and avoiding recently joined lobbies, written from scratch for KRH Client
- [PC7 Client](https://github.com/PC7-Client/PC7-Client) (discontinued): the ideas of the Chat Logs window and the external resource swapper, written from scratch. No PC7 code or assets are used (its license does not allow it)
- [Water Client](https://github.com/ghostypostie/Water) by ghostypostie: the ideas of chat filters, Quick Play grid, one-click mod downloader, settings profiles, display mode, userscript hot reload, hide-menu options, Discord buttons and readable logs, all written from scratch for KRH Client
- [LaF Client](https://github.com/LaFClient/LaF) by Hiro527 and sh (MIT license): the idea of the `!link` command and the system info button (both written from scratch for KRH Client), and the five built-in CSS themes, made by NamekujiLSDs, which are included unmodified with their original headers. The MIT license text is in [`assets/laf-themes/LICENSE-LaF.txt`](assets/laf-themes/LICENSE-LaF.txt)
- [WOK Client](https://github.com/Alx8g/wok-client) by Alx8g (GPL-3.0): the motion blur (code adapted for KRH Client) and the quick class picker (idea and styling)
- [NM/NZ Client](https://github.com/nmallik1029/nm-nez-client) by nmallik1029 (GPL-3.0-or-later): updating without the installer, fast Escape, live accuracy, the frame-time HUD, sensitivity and FOV presets and friend / clan name colours (code adapted for KRH Client), plus Linux launcher and blocklist improvements
- [krapio](https://github.com/NullDev/krapio) by NullDev (MIT): the documentation of Krunker's public game API, which the Live Data page uses (endpoint paths and fields only, no code copied)
- [Kute](https://github.com/NullDev/Kute) by NullDev (GPL-3.0): the classic menu styling, friend chat drafts and per-account end message (adapted for KRH Client), the ranked match alert, video skin blocking and ranked match sound volume (ideas, written for KRH Client), the My Inventory scroll fix (ported), the motion blur saturation fix (idea), and the Class Roulette example userscript (included unmodified, MIT header kept). No Kute website or API is used (the Live Data page reads Krunker's own public game API, documented by krapio)
- [Crankshaft](https://github.com/KraXen72/crankshaft) by KraXen72: matchmaker and keystrokes overlay
- [Glorp](https://github.com/slavcp/glorp) by slav: external ranked queue, plus several features reworked for KRH Client (CPU throttling, cleaner menu, selectable chat, custom blocklist and flags)
- [Lombre_Blanche - Krunker Scripts](https://lombreblanche34.github.io/krunker_scripts/): author of the ranked leaderboard userscript that the leaderboard search feature is based on
- [NXT Client](https://github.com/vaqqq/nxt-client) by vaqqq and the NXT team: inspiration for the quick alt login, temporary CSS toggle, Twitch chat and Spotify features. No NXT code is used; NXT is proprietary software and these features were written independently from its public feature list
- [Electron-Websocket-Fix](https://github.com/bigjakk/Electron-Websocket-Fix) by bigjakk: the patched Electron build

Which files use or adapt code from other projects, and what was changed, is listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Modified files carry the notice of the project they come from, as the GPL-3.0 asks.

## License

The source code of KRH Client is released under the [GPL-3.0](LICENSE) license. It has to be: KRH Client is built on the Krunker Civilian Client, and since 1.0.1 also contains code from WOK Client and Kute, all of which are GPL-3.0 projects. That license lets everyone use, study, modify and share the code as long as the same license, the credits and the notes about changes are kept. The full terms are in the LICENSE file.

**Name and logo:** "KRH", "KRH Client", the KRH logo and the artwork of the Krunker Resource Hub are not covered by the GPL. They may not be used for a modified or redistributed version in a way that suggests it is the official KRH Client. A fork has to use its own name and logo.

KRH Client is an unofficial community project. It is not affiliated with or endorsed by FRVR or Krunker.

## Website login (Google / Discord)

"Continue with Google / Discord" and "Link account" open the system browser. The site detects it was started from the
client (user agent `KRHClient/`), and after the browser login it asks to go back with `krh://auth?code=...`
(handled in `src/main/index.ts`, `authDeepLinkToHubUrl` in `src/main/hub-window.ts`). The hub window then finishes the
login, sign up or account link.
