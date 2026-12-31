# Changelog

## v0.1.9-beta
- Added universal artifact reroll analysis with sampled outcomes for team or personal DPS, retaining the original artifact and inventory.
- Added source-backed team rotations and fixed combat buffs, skill timing, energy, and equipment/team selection bugs.
- Validated against the paired simulator; still an experimental estimate rather than a live-game measurement.

## v0.1.8-beta
- Faster parallel simulation, gear selection, and conditional rotation checks with adaptive worker limits and bounded repeat-calculation caching.
- Fixed additional inventory import, equipment selection, history, UI and native combat calculation bugs.
- Preserved the 2 GiB RAM start requirement and verified deterministic DPS and equipment results on the tested cases.

## v0.1.7-beta
- Added source-backed rotations and improved team, weapon and artifact search.
- Fixed verified character, constellation, energy and damage calculation bugs.
- Added separate conditional support-constellation diagnostics; clarified artifact icons and damage details.

## v0.1.6-beta
- Added source-backed rotations and fixed verified character, energy and terminal-damage calculation bugs.

## v0.1.5-beta
- Separate teams where another character leads personal DPS; preserve independent average/peak rankings and history.
- Added 28 unique source-backed rotation profiles, including Mizuki/Vodyanitsa; tightened native result validation.

## v0.1.4-beta
- Added 49 source-backed rotations across 46 teams; expanded support for Durin, Albedo, and Lan Yan C6.
- Fixed 39 groups of simulation bugs affecting buffs, reactions, energy and damage.
- Two final regression sweeps passed (74,496 trials total).

## v0.1.3-beta
- Improved team, gear and final-rotation search; fixed energy-dependent lineups.
- Persistent local history, English/Russian interface and 2 GiB RAM threshold.
- 19 priority DPS characters checked against the paired simulator; still experimental.

## v0.1.2-beta
- Import multiple GOOD/JSON files, save them locally and switch between named inventories.
- Inventory-specific current-session optimization history; no reuse across different profiles.
- Compare two verified team results from different inventories, or calculate two captured requests sequentially with cancellation and comparable-condition DPS deltas.
- No changes to the native simulator or rotation data.

## v0.1.1-beta
- Windows x64 portable archive includes the verified Node.js runtime and the same paired simulation engine.
- Simplified player instructions and separate developer build guide.
- Full corresponding engine source and third-party notices are in the portable archive.
- No changes to optimization logic or rotation data.

## v0.1.0-beta

First experimental source release.

- Local GOOD inventory import and main-DPS team, gear and rotation search.
- Average and cumulative peak DPS from the paired simulator; detailed combat statistics.
- Portrait-based character selection, build comparison and saved recent results.
- Windows BAT launcher; compatible simulator is built separately using the included pinned-source instructions.
- Optional integration with a separately obtained local Genshin Optimizer checkout.

This is a beta, not a live-game measurement or proof that every possible team is optimal. See README.md, THIRD_PARTY_NOTICES.md and ARTWORK-NOTICE.md for usage and licensing information.
