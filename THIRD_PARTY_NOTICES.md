# Third-party notices

These notices describe individual components. They do **not** assign one license to the whole repository or grant rights in game art, guides, individual configuration files, or other people's work.

### Genshin Optimizer

Copyright (c) 2020-present, frzyc. The [MIT notice](licenses/Genshin-Optimizer-MIT.txt) is retained for code or substantial portions obtained from Genshin Optimizer. In particular, `gear-catalog-data.mjs` projects numeric character/weapon metadata, stat curves and set keys from [`libs/gi/stats/src/allStat_gen.json` at 39eccbe](https://github.com/frzyc/genshin-optimizer/blob/39eccbe92791c5ca4f43d52dbfc91c93378f6bd0/libs/gi/stats/src/allStat_gen.json); [upstream license at that commit](https://github.com/frzyc/genshin-optimizer/blob/39eccbe92791c5ca4f43d52dbfc91c93378f6bd0/LICENSE). The projection is not a license for game assets in unrelated files. GOOD is the inventory interchange format used by [Genshin Optimizer](https://frzyc.github.io/genshin-optimizer/).

### Simulation engine

Copyright (c) 2021 The gcsim contributors. The required base is [`00844bb85850969ed23eaeefb8043b8692602368`](https://github.com/KQM-git/kqmsim/tree/00844bb85850969ed23eaeefb8043b8692602368), with the project's paired-seed, per-round verification and buff-audit patches (December 2026). A generic build from the upstream release page is not a substitute.

The [license for this revision](https://raw.githubusercontent.com/KQM-git/kqmsim/00844bb85850969ed23eaeefb8043b8692602368/LICENSE) is **AGPL-3.0-or-later**. Upstream also retains the [earlier MIT notice](https://raw.githubusercontent.com/KQM-git/kqmsim/00844bb85850969ed23eaeefb8043b8692602368/LICENSE-MIT); that does not make the current engine MIT-only. The engine is a separate local executable, not a download performed by the launcher. See [the engine build instructions](engine-source/README.md) for the pinned base, ordered patches and build commands. The upstream [AGPL notice](engine-source/LICENSE) and [legacy MIT notice](engine-source/LICENSE-MIT) are included with the patches. The classic GO integration is not part of the tested standalone path.

### Rotations, guides and scripts

The project distinguishes a gameplay sequence (the actions to take) from a particular author's script implementing it. Some registry entries describe normalized actions and link to the scenario or guide that informed them. Those links identify references; they are not permission to redistribute original source files, comments, guide prose, screenshots, or entire databases. This project does not claim authorship of third-party scripts. Keep the applicable license and notices with any third-party code that is actually included. A GOOD export is the individual player's input, not example data for the repository.

### Game names and artwork

Genshin Impact and its related marks, game artwork, and other protected materials belong to their respective rights holders. Neither noncommercial distribution nor a code license by itself grants rights to raw game images. Refer to [the game terms](https://genshin.hoyoverse.com/en/company/terms) and [HoYoverse's fan-content guidance](https://support.hoyoverse.com/hc/en-us/articles/51005649400729-What-are-the-guidelines-for-creating-and-selling-fan-made-content); the latter addresses fan creations and merchandise, not a blanket license for repackaging raw assets into software. This separate visual edition includes original game UI image files. They are excluded from the source-code license; see ARTWORK-NOTICE.md. Classic GO is not included as a bundled site.
