# Optional, locally built simulation engine

This is a **source-only build kit**. It does not ship a simulator executable, a copy of the upstream repository, artwork, game fonts, player inventories, rotations or caches. Starting the optimizer does not download or build anything. To enable local simulation, run the build explicitly or use the exact compatible engine you already have. A regular gcsim release is not interchangeable with the paired, round-proof-capable build.

## Windows x64

Install **Git for Windows** and the **Go 1.27.0** toolchain from [Git](https://git-scm.com/download/win) and [Go](https://go.dev/dl/) if you do not already have them. Double-click **build-engine.cmd**, or run it from a terminal to retain diagnostic output. A successful build places the verified executable in the sibling **runtime/gcsim-paired.exe**, refuses to overwrite an existing file, and never launches the executable. An optional first argument selects a different output file. Launch the optimizer after building. If using an existing compatible engine, its absolute path can be passed as **GCSIM_PATH** instead.

## Linux x86-64

With Git, coreutils, and Go 1.27.0, run **sh build-engine.sh**. The default result is the sibling **runtime/gcsim-paired**. Set **GCSIM_PATH** to its absolute path if your launcher does not autodetect it. The optional first argument selects an alternative output file. Only the Linux variant was executed in the cloud; the Windows artifact was reproduced there by cross-compiling for Windows, not by running a Windows desktop session.

Both helpers fetch the named GitHub repository at the exact revision below, apply the two numbered patches without modifying any existing checkout, and let Go fetch pinned modules when your module cache lacks them. They do not install dependencies, request elevation, run a simulation, use the upstream self-update command or silently fall back to other releases. Expect a significant one-time download and temporary disk use. For an offline build, supply a local Git repository containing the exact commit in ENGINE_GIT_SOURCE, keep the pinned Go dependencies available, and set GOPROXY=off. The source origin may contain upstream art, but none is shipped in this patch kit. No access token is needed.

## Provenance and exact command

- Base: [KQM-git/kqmsim at 00844bb85850969ed23eaeefb8043b8692602368](https://github.com/KQM-git/kqmsim/tree/00844bb85850969ed23eaeefb8043b8692602368); prior source note names [kij00ng/gcsim at the same commit](https://github.com/kij00ng/gcsim/tree/00844bb85850969ed23eaeefb8043b8692602368). Git tree: a1fa5bbe0bd0be9b2870b53149d7e0a6ef540ef1.
- Local modifications, December 2026: **01-paired-seed.patch** makes simulation trial streams repeatable; **02-round-proof.patch** adds the optional per-trial completed-round proof and tests. The patches are distributed under the same **AGPL-3.0-or-later** terms as this revision; the upstream copyright and earlier MIT notice are retained in **LICENSE** and **LICENSE-MIT**. These notices apply to that software, not unrelated game media or third-party data.
- From a pristine checkout: apply the two patches in numerical order using git apply. With CGO_ENABLED=0, GOAMD64=v1, GOARCH=amd64, GOTOOLCHAIN=local, and GOOS=windows (or linux), run:

    go build -p 2 -buildvcs=false -trimpath -mod=readonly -ldflags "-X github.com/genshinsim/gcsim/pkg/simulator.sha1ver=00844bb85850969ed23eaeefb8043b8692602368-paired-seed1-roundproof1" -o YOUR_OUTPUT ./cmd/gcsim

The revision returned by the Linux CLI's **-version** option was **00844bb85850969ed23eaeefb8043b8692602368-paired-seed1-roundproof1**. Expected SHA-256 for this exact recipe, verified from the public commit and patches:

| Platform | SHA-256 |
|---|---|
| Windows amd64 | 0ff84d0978cb8b6f42f14d7f605f2eb72a0cabb61958363ab2b41dab84f91424 |
| Linux amd64 | fc7ba6b612beff81a4268f1ec2a1c1dbbdf44b37d2803aade853708a0b08ed91 |

The Windows file is byte-identical to the audited local build. **go-dependencies.tsv** lists the 24 linked external modules, versions, available checksums and detected top-level notice filenames; this is an inventory, not a claim that all future distribution requirements have been discharged. The base's go.mod and go.sum pin the complete module graph. The executable dependency closure contained no game images or fonts: only protobuf's editions_defaults.binpb was reported as a Go-embedded data file. This does not establish rights over the game's names, numeric data or descriptions. The upstream source tree also contains an unrelated asset server, UI, artwork and a game font, none of which are required for this CLI build. **Do not attach an executable or upstream source archive to this source-only distribution on the assumption these patches and a URL satisfy binary-distribution obligations.**
