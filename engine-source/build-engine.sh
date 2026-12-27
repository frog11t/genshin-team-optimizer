#!/bin/sh
# Manual opt-in source build. No output is published or executed.
set -eu
set -C
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
out=${1:-"$here/../runtime/gcsim-paired"}
case "$out" in /*) ;; *) out=$PWD/$out;; esac
test ! -e "$out" || { echo "Output already exists; refusing to replace it: $out" >&2; exit 1; }
rev=00844bb85850969ed23eaeefb8043b8692602368
export GOTOOLCHAIN=local GOOS=linux GOARCH=amd64 GOAMD64=v1 CGO_ENABLED=0
unset GOFLAGS GOEXPERIMENT GOFIPS140 GOWORK
export GOWORK=off
go version | grep -Eq ' go1\.27\.0 ' || { echo "Go 1.27.0 is required" >&2; exit 1; }
src=${ENGINE_GIT_SOURCE:-https://github.com/KQM-git/kqmsim.git}
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
git -C "$work" init -q
git -C "$work" -c core.autocrlf=false fetch -q --depth=1 "$src" "$rev"
git -C "$work" -c core.autocrlf=false checkout -q --detach FETCH_HEAD
test "$(git -C "$work" rev-parse HEAD)" = "$rev"
git -C "$work" apply --whitespace=nowarn "$here/patches/01-paired-seed.patch"
git -C "$work" apply --whitespace=nowarn "$here/patches/02-round-proof.patch"
git -C "$work" apply --whitespace=nowarn "$here/patches/03-buff-audit.patch"
git -C "$work" apply --whitespace=nowarn "$here/patches/04-rotation-qa.patch"
git -C "$work" apply --whitespace=nowarn "$here/patches/05-inventory-conditional-qa.patch"
git -C "$work" apply --whitespace=nowarn "$here/patches/06-mualani-a4-independent-expiry.patch"
git -C "$work" apply --whitespace=nowarn "$here/patches/07-scarlet-stack-snapshot.patch"
git -C "$work" apply --whitespace=nowarn "$here/patches/08-optimizer-paired-sample.patch"
(cd "$work" && go build -p 3 -buildvcs=false -trimpath -mod=readonly \
    -ldflags "-X github.com/genshinsim/gcsim/pkg/simulator.sha1ver=${rev}-paired-seed1-roundproof1-buffaudit6" \
    -o "$work/cli-output" ./cmd/gcsim)
actual=$(sha256sum "$work/cli-output" | cut -d ' ' -f1)
test "$actual" = e14ce157c4b421d2fe235c9a0561bbd36ecb24f2b1d266bcb08d8f4f51aab950 || { echo "Unexpected binary hash: $actual" >&2; exit 1; }
mkdir -p "$(dirname -- "$out")"
# noclobber guards against an output created after the initial check.
cat "$work/cli-output" > "$out"
chmod u+x "$out"
printf 'Built locally: %s\n' "$out"
