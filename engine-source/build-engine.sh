#!/bin/sh
# Explicit offline rebuild; no network access or application execution.
set -eu
set -C
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
out=${1:-"$here/../runtime/gcsim-paired"}
case "$out" in /*) ;; *) out=$PWD/$out;; esac
test ! -e "$out" || { echo "Output already exists; refusing to replace: $out" >&2; exit 1; }
archive=${ENGINE_SOURCE_ZIP:-"$here/../engine-corresponding-source.zip"}
case "$archive" in /*) ;; *) archive=$PWD/$archive;; esac
test -f "$archive" || { echo "Download engine-corresponding-source.zip from v0.1.9-beta Releases; see engine-source/README.md." >&2; exit 1; }
test "$(sha256sum "$archive" | cut -d ' ' -f1)" = e2511df45f5eb3d99b31380cd224893c71b93f5c6074032684f49146db04f115 || { echo 'Unexpected source archive digest' >&2; exit 1; }
export GOTOOLCHAIN=local GOOS=linux GOARCH=amd64 GOAMD64=v1 CGO_ENABLED=0 GOWORK=off GOSUMDB=off
unset GOFLAGS GOEXPERIMENT GOFIPS140
go version | grep -Eq ' go1\.27\.0 ' || { echo 'Go 1.27.0 is required' >&2; exit 1; }
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
unzip -q "$archive" -d "$work"
export GOPROXY="file://$work/module-proxy"
(cd "$work" && go build -p 3 -buildvcs=false -trimpath -mod=readonly -ldflags "-X github.com/genshinsim/gcsim/pkg/simulator.sha1ver=00844bb85850969ed23eaeefb8043b8692602368-paired-seed1-roundproof1-buffaudit49-qa20261231" -o "$work/cli-output" ./cmd/gcsim)
test "$(sha256sum "$work/cli-output" | cut -d ' ' -f1)" = bc0575c3e03aae71ea69b1d28f44122c051caa582bc4e9f2b1d276bffb025c9a || { echo 'Unexpected binary digest; see manual build instructions' >&2; exit 1; }
mkdir -p "$(dirname -- "$out")"
cat "$work/cli-output" > "$out"
chmod u+x "$out"
printf 'Built locally: %s\n' "$out"
