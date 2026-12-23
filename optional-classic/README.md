# Optional classic Genshin Optimizer tab (build from your legitimate local checkout)
The main BAT works without this optional part. This optional integration patch itself includes no artwork, executable, game archive, or built classic website. The separate visual edition may include its own game UI image directory (see ARTWORK-NOTICE.md in the root). Do not publish the built classic checkout or its images based on this integration patch.
1. Use a clean local checkout of [Genshin Optimizer](https://github.com/frzyc/genshin-optimizer) at commit `39eccbe92791c5ca4f43d52dbfc91c93378f6bd0`. In its root, run `git apply --check <path-to-this-patch>`, then `git apply <path-to-this-patch>` (quote paths if needed).
2. In that checkout, use its pinned Yarn and build the existing production frontend, following the [upstream instructions](https://github.com/frzyc/genshin-optimizer/tree/39eccbe92791c5ca4f43d52dbfc91c93378f6bd0). If its dependencies are already present, `node .yarn/releases/yarn-3.4.1.cjs nx run frontend:build:production`. Use only a checkout and assets you have rights to use.
3. In a new Windows command prompt in the **standalone optimizer** root:
   ```bat
   set "GO_TEAM_FRONTEND=D:\path\to\genshin-optimizer\dist\apps\frontend"
   node tools\team-optimizer\launch.mjs --classic
   ```
   Stop your own earlier standalone window with Ctrl+C first. The combined optimizer uses the same local origin. Import GOOD in the classic settings, then choose the optimizer tab. Only the active inventory is shared with the custom app; no saved-team/notes export is requested by the child. No cloud import.
4. Remove or change the environment variable to point at a different local build, or launch the normal BAT for standalone mode.
This source-only patch adds a top/mobile tab, a same-origin read-only GOOD bridge, a settings link, and patches the pinned local frontend build configuration. Only selected environment definitions are embedded. No remote downloading in the startup script.
Verified: patch applies cleanly to the pinned upstream source, TSX parse/transpile and bridge contract on a two-sided test double. A production rebuild of complete classic GO and Windows GUI end-to-end were not completed for this candidate. These tests do not certify third-party asset rights. Upstream GO's MIT notice is included in the main package.
