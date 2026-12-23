# Genshin Team Optimizer

[Русский](README.ru.md) · [Source build / developers](BUILDING.md)

Independent, unofficial project based in part on [Genshin Optimizer](https://github.com/frzyc/genshin-optimizer), using a modified gcsim engine for team DPS simulation. Compare teams, equipment and rotations using your own inventory. All calculations run locally without signing in to the game.

## Quick start (Windows x64)

1. Download **Genshin-Team-Optimizer-Windows-x64-Portable.zip** from the [Releases page](https://github.com/frog11t/genshin-team-optimizer/releases). Choose the portable ZIP, not the automatically generated Source code ZIP.
2. Extract the entire archive and double-click **Start-Team-Optimizer.bat**. Keep the window open. No installation of Node.js, Git or Go is needed.
3. Import your GOOD/JSON inventory with characters, weapons and artifacts; choose your main damage dealer and optimize.

If the browser does not open, visit http://127.0.0.1:8791/team-optimizer/. To stop, press Ctrl+C in the launcher.

## About
- Average and peak team DPS, rotations, equipment recommendations and detailed combat analytics.
- Experimental simulator, not a live gameplay measurement. The search is limited to available generated and validated rotations.
- This version supports Windows x64. The classic GO tab is an optional separate source integration.
- The portable package contains the engine, Node.js, applicable notices and corresponding engine source. For building from source, see [BUILDING.md](BUILDING.md).
- Unofficial; not an official product of or endorsed by HoYoverse, Genshin Optimizer or KQM. [Third-party notices](THIRD_PARTY_NOTICES.md) and [artwork notice](ARTWORK-NOTICE.md): game illustrations are separately owned and public redistribution permission is unconfirmed.
