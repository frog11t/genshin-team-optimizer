# Native engine corresponding source — v0.1.9-beta

A regular gcsim release is not interchangeable with this project's paired-seed / round-proof engine.

[Download the exact corresponding source ZIP](https://github.com/frog11t/genshin-team-optimizer/releases/download/v0.1.9-beta/engine-corresponding-source.zip) (also included in portable and update packages). SHA-256:

    e2511df45f5eb3d99b31380cd224893c71b93f5c6074032684f49146db04f115

The complete patched Go source, pinned go.mod / go.sum, offline module-proxy archives, legacy MIT and AGPL-3.0-or-later notices, and third-party licenses are included there. Base: [KQM-git/kqmsim commit 00844bb85850969ed23eaeefb8043b8692602368](https://github.com/KQM-git/kqmsim/tree/00844bb85850969ed23eaeefb8043b8692602368). The patches/ directory in this repository retains historical v0.1.8 patches and selected QA43–QA49 incremental fixes, but is not a complete independent rebuild recipe. **Do not apply them to the prepatched source.**

## Build (manual; no downloads or builds during application startup)

Install Go 1.27.0. Save the corresponding source ZIP in the folder containing Start-Team-Optimizer.bat or set ENGINE_SOURCE_ZIP to its full path. Run build-engine.cmd on Windows or sh build-engine.sh on Linux. The helper verifies the archive digest and rebuilds from extracted exact sources using the local Go module proxy and pinned module checksums. It refuses to overwrite an existing engine or install a binary with unexpected digest. A different toolchain/build environment may yield a different digest; manual offline commands and source instructions are in BUILDING.md inside the exact source archive.

Native revision: 00844bb85850969ed23eaeefb8043b8692602368-paired-seed1-roundproof1-buffaudit49-qa20261231

| Platform | SHA-256 |
|---|---|
| Windows amd64 | 4beefd43940cad7c90388a7aacc286299bb49663e0829873ddef894dab582a15 |
| Linux amd64 | bc0575c3e03aae71ea69b1d28f44122c051caa582bc4e9f2b1d276bffb025c9a |

The engine license is AGPL-3.0-or-later, with prior MIT notices preserved. See LICENSE and LICENSE-MIT; rights to unrelated game content are separate.
