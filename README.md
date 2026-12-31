# Genshin Team Optimizer

[Русский](README.ru.md) · [Source build / developers](BUILDING.md)

Independent, unofficial project based in part on [Genshin Optimizer](https://github.com/frzyc/genshin-optimizer), using a modified gcsim engine for team DPS simulation. Compare teams, equipment and rotations using your own inventory. All calculations run locally without signing in to the game.

The artifact-reroll panel compares the existing artifact with simulated reroll outcomes for team or personal DPS; it does not edit your inventory.

## Quick start (Windows x64)

1. Download **Genshin-Team-Optimizer-Windows-x64-Portable-v0.1.9-beta.zip** from the [Releases page](https://github.com/frog11t/genshin-team-optimizer/releases). Choose the portable ZIP, not the automatically generated Source code ZIP.
2. Extract the entire archive and double-click **Start-Team-Optimizer.bat**. Keep the window open. No installation of Node.js, Git or Go is needed. The new portable ZIP omits original game artwork; labels and placeholders appear instead.
3. Add one or more GOOD/JSON inventory files with characters, weapons and artifacts. Use the inventory selector to switch between saved accounts, then choose your main damage dealer and optimize.

A separate conditional results section may show a source rotation whose support constellation is missing. It uses the actual imported constellation, is explicitly unavailable as an exact source result, and never competes in the normal DPS ranking.

If the browser does not open, visit http://127.0.0.1:8791/team-optimizer/. To stop, press Ctrl+C in the launcher.

## Update from v0.1.8-beta

Close the optimizer and back up the existing installation. Extract **Genshin-Team-Optimizer-Windows-x64-Update-v0.1.8-to-v0.1.9-beta.zip** over its root folder and confirm file replacement. Do not remove `optimizer-history/` or `team-optimizer/media/`; this update contains no raw game artwork and leaves any existing local images and history intact. Reopen using the same launcher and browser profile.

## Compare two inventories
1. Import up to 12 inventory files and select profile A. Choose a character, team settings and click **Add calculation A** (Добавить расчёт A).
2. Switch to profile B, choose its settings and click **Add calculation B** (Добавить расчёт B).
3. Click **Calculate both in order** (Рассчитать оба по очереди). The optimizer executes the two independent requests consecutively, not simultaneously. Alternatively, use the A/B buttons on already measured results. The comparison shows both teams, average/peak DPS and the difference only when measurement conditions match.

The local inventory files are not changed; saved profiles stay in this browser. Completed optimization history is saved in the local `optimizer-history/` folder; repeating the same inventory and settings updates the existing entry. Comparison selections are session-only.

## About
- Average and peak team DPS, rotations, equipment recommendations and detailed combat analytics.
- Experimental simulator, not a live gameplay measurement. The search is limited to available generated and validated rotations.
- Multiple named inventories are saved locally in the browser. You can switch, rename or remove them without reimporting. Optimization history stays separate by inventory and engine revision. The optimizer dynamically uses available logical CPU threads and starts new simulations with at least 2 GiB of available RAM; worker concurrency adapts to memory pressure.
- The portable package contains the engine, Node.js, applicable notices and corresponding engine source. For building from source, see [BUILDING.md](BUILDING.md).
- Unofficial; not an official product of or endorsed by HoYoverse, Genshin Optimizer or KQM. [Third-party notices](THIRD_PARTY_NOTICES.md) and [artwork notice](ARTWORK-NOTICE.md): game illustrations are separately owned and public redistribution permission is unconfirmed.
