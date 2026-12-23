# Building from source (for developers only)

Players do not need any development tools: download the Windows portable ZIP from the Releases page.

The automatically generated GitHub source archive does not contain binaries. For a source build:

1. Install Node.js 24.x from https://nodejs.org/en/download and Git and Go 1.27.0 from their official websites.
2. Use the pinned engine recipe in [engine-source/README.md](engine-source/README.md). The corresponding source ZIP supplied inside the portable release includes the exact engine source and Go dependency archives, and can also be used to rebuild offline after obtaining Go.
3. Run Start-Team-Optimizer.bat. For a separate native engine, provide its absolute path via GCSIM_PATH.
4. The [optional classic GO integration](optional-classic/README.md) requires a matching upstream GO checkout built separately.

The application code is under AGPL-3.0-or-later, with retained original MIT and third-party notices. See LICENSE, LICENSING.md, THIRD_PARTY_NOTICES.md, ARTWORK-NOTICE.md. Included game images are not covered by the code licenses; public redistribution permission has not been confirmed.
