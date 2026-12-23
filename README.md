# Genshin Team Optimizer

An independent, unofficial project based in part on [Genshin Optimizer](https://github.com/frzyc/genshin-optimizer), using a modified gcsim engine for team DPS simulation.

[Русский](README.ru.md) · [Third-party notices](THIRD_PARTY_NOTICES.md)

Pick a main damage dealer and compare teams, equipment and rotations using **your own inventory**. The optimizer runs on your computer. It does not sign in to Genshin Impact, read the game process, or equip anything in the game.

## Windows quick start

1. Extract the entire folder. Install [Node.js **24.x**](https://nodejs.org/en/download) if needed. No `npm install` is required.
2. For DPS calculations, build the **paired simulator** once using [the engine instructions](engine-source/README.md). On Windows the supplied `engine-source/build-engine.cmd` requires Git and Go 1.27.0 and writes `runtime/gcsim-paired.exe`. If you already have the exact compatible engine, point `GCSIM_PATH` to its absolute path instead. This source package does not include that executable. Without it you can open the interface and import a file, but cannot calculate DPS.
3. Double-click **`Start-Team-Optimizer.bat`**. Keep its window open. If the browser does not open, visit [the local optimizer](http://127.0.0.1:8791/team-optimizer/). Press **Ctrl+C** in the launcher window to stop the server.
4. Choose **Открыть GOOD / JSON** and open your own GOOD export containing characters, weapons **and** artifacts. Select **Главный герой** (main damage dealer), then **Оптимизировать отряд**. A friend uses the same files and imports their own account, not yours.

## Reading the result

**Average DPS** measures team damage over the full simulated fight. **Peak DPS** is the highest cumulative team DPS measured from the start of the fight at eligible timestamps from 10 seconds onwards, using damage averaged across trials. It is not your biggest hit. Compare builds with the same enemy, fight length and rotation settings.

This is an **experimental simulator**. Teams and rotations are limited to those the optimizer can generate and validate. An empty result does not mean the team is impossible in-game; a simulated result is not a live damage test.

**Artwork.** This separately prepared visual edition includes 930 original game UI PNGs from the local Genshin Optimizer asset set. They are not covered by the application code license. Public redistribution permission has not been confirmed. See [ARTWORK-NOTICE.md](ARTWORK-NOTICE.md); use the separate artwork-free source edition if you need to avoid distributing these files.

The standalone candidate does not bundle the classic Genshin Optimizer interface. If you want the classic tab, see the [optional source-only integration](optional-classic/README.md). It is unofficial and not endorsed by HoYoverse, Genshin Optimizer or KQM. Do not include personal GOOD exports when sharing the project.
