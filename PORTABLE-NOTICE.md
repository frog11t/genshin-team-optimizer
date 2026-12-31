# Portable runtime and sources

Node.js v24.24.0 win-x64 from https://nodejs.org/dist/v24.24.0/win-x64/node.exe. SHA-256 verified against the official release list: 48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e; signed by OpenJS Foundation. The complete upstream license and bundled notices are in licenses/NODE-JS-LICENSE.txt. Source: https://github.com/nodejs/node/tree/v24.24.0.

The separate gcsim-paired.exe uses the paired-seed, round-proof and audited QA49 variant, revision 00844bb85850969ed23eaeefb8043b8692602368-paired-seed1-roundproof1-buffaudit49-qa20261231; Windows SHA-256: 4beefd43940cad7c90388a7aacc286299bb49663e0829873ddef894dab582a15; AGPL-3.0-or-later with legacy MIT notices. The exact corresponding source, bundled Go module archives and rebuild directions are included in engine-corresponding-source.zip at the root of this distribution. Dependency licenses are in licenses/engine-dependencies/. The original application source is directly included, not obfuscated; the build instructions are in BUILDING.md. Rebuilding with the developer tools is optional and never happens when the player launches the app.

The new v0.1.9-beta portable and update archives omit raw game images. Existing local images are not overwritten by the update. Game images are not covered by the code license. See ARTWORK-NOTICE.md.
