# Optional, locally built simulation engine

This is a **source-only build kit**. It does not ship a simulator executable, a copy of the upstream repository, artwork, game fonts, player inventories, rotations or caches. Starting the optimizer does not download or build anything. To enable local simulation, run the build explicitly or use the exact compatible engine you already have. A regular gcsim release is not interchangeable with the paired, round-proof and buff-audit build.

## Windows x64

Install **Git for Windows** and the **Go 1.27.0** toolchain from [Git](https://git-scm.com/download/win) and [Go](https://go.dev/dl/) if you do not already have them. Double-click **build-engine.cmd**, or run it from a terminal to retain diagnostic output. A successful build places the verified executable in the sibling **runtime/gcsim-paired.exe**, refuses to overwrite an existing file, and never launches the executable. An optional first argument selects a different output file. Launch the optimizer after building. If using an existing compatible engine, its absolute path can be passed as **GCSIM_PATH** instead.

## Linux x86-64

With Git, coreutils, and Go 1.27.0, run **sh build-engine.sh**. The default result is the sibling **runtime/gcsim-paired**. Set **GCSIM_PATH** to its absolute path if your launcher does not autodetect it. The optional first argument selects an alternative output file. The bundled Windows executable was cross-built with Go 1.27.0; the source-only build helpers were not independently rerun on Windows.

Both helpers fetch the named GitHub repository at the exact revision below, apply the eight numbered patches without modifying any existing checkout, and let Go fetch pinned modules when your module cache lacks them. They do not install dependencies, request elevation, run a simulation, use the upstream self-update command or silently fall back to other releases. Expect a significant one-time download and temporary disk use. For an offline build, supply a local Git repository containing the exact commit in ENGINE_GIT_SOURCE, keep the pinned Go dependencies available, and set GOPROXY=off. The source origin may contain upstream art, but none is shipped in this patch kit. No access token is needed.

## Provenance and exact command

- Base: [KQM-git/kqmsim at 00844bb85850969ed23eaeefb8043b8692602368](https://github.com/KQM-git/kqmsim/tree/00844bb85850969ed23eaeefb8043b8692602368); prior source note names [kij00ng/gcsim at the same commit](https://github.com/kij00ng/gcsim/tree/00844bb85850969ed23eaeefb8043b8692602368). Git tree: a1fa5bbe0bd0be9b2870b53149d7e0a6ef540ef1.
- Local modifications, December 2026: **01-paired-seed.patch** makes simulation trial streams repeatable; **02-round-proof.patch** adds the optional per-trial completed-round proof and tests; **03-buff-audit.patch** fixes 39 previously audited groups of native simulation defects; **04-rotation-qa.patch** corrects additional audited character mechanics; **05-inventory-conditional-qa.patch** adds verified native character, weapon, reaction and round-limit fixes (26 December 2026); **06-mualani-a4-independent-expiry.patch** fixes independent expiry of Mualani A4 stacks; **07-scarlet-stack-snapshot.patch** corrects stack handling for Staff of the Scarlet Sands; **08-optimizer-paired-sample.patch** adds an optional paired-sample CLI flag, retaining the default two-process proof workflow (27 December 2026). The patches are distributed under the same **AGPL-3.0-or-later** terms as this revision; the upstream copyright and earlier MIT notice are retained in **LICENSE** and **LICENSE-MIT**. These notices apply to that software, not unrelated game media or third-party data.
- From a pristine checkout: apply the eight patches in numerical order using git apply. With CGO_ENABLED=0, GOAMD64=v1, GOARCH=amd64, GOTOOLCHAIN=local, and GOOS=windows (or linux), run:

    go build -p 3 -buildvcs=false -trimpath -mod=readonly -ldflags "-X github.com/genshinsim/gcsim/pkg/simulator.sha1ver=00844bb85850969ed23eaeefb8043b8692602368-paired-seed1-roundproof1-buffaudit6" -o YOUR_OUTPUT ./cmd/gcsim

The revision returned by the Linux CLI's **-version** option was **00844bb85850969ed23eaeefb8043b8692602368-paired-seed1-roundproof1-buffaudit6**. SHA-256 of the audited release binaries (different build environments can produce different build IDs; the scripts fail closed on hash mismatch):

| Platform | SHA-256 |
|---|---|
| Windows amd64 | 9d15c3d31a4f3a584888c13924b74c04195ee4eb6246fb900fe1b3a1942b9c95 |
| Linux amd64 | e14ce157c4b421d2fe235c9a0561bbd36ecb24f2b1d266bcb08d8f4f51aab950 |

Linux and Windows executables were built from the same patched source using Go 1.27.0; the Windows file is cross-built and its exact SHA-256 is verified. **go-dependencies.tsv** lists the 24 linked external modules, versions, available checksums and detected top-level notice filenames; this is an inventory, not a claim that all future distribution requirements have been discharged. The base's go.mod and go.sum pin the complete module graph. The executable dependency closure contained no game images or fonts: only protobuf's editions_defaults.binpb was reported as a Go-embedded data file. This does not establish rights over the game's names, numeric data or descriptions. The upstream source tree also contains an unrelated asset server, UI, artwork and a game font, none of which are required for this CLI build. The portable release includes the exact corresponding source and dependency archives separately inside `engine-corresponding-source.zip`.
