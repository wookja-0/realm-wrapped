#!/bin/sh
# Builds the gno.land mainnet (gnoland-1) copies of the packages in .mainnet/, then formats, lints and
# tests them. The code is the same as on Onyx; only the package paths change, because mainnet has no
# name namespaces yet and packages live under the deployer's address:
#
#   p/card       gno.land/p/nym-realmwrapped001/card/v0    → gno.land/p/<addr>/card/v0
#   r/wrapped/v3 gno.land/r/nym-realmwrapped001/wrapped/v3 → gno.land/r/<addr>/wrapped/v1
#   r/lounge     gno.land/r/nym-realmwrapped001/lounge     → gno.land/r/<addr>/lounge/v1
#
# Usage: GNOROOT=<gno checkout> ./mainnet.sh   (gno on PATH, or GNO=<binary>)
set -eu
cd "$(dirname "$0")"

ADDR=${ADDR:-g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k} # the deployer; another address deploys its own copy
GNO=${GNO:-gno}
OUT=.mainnet

rm -rf "$OUT"
mkdir -p "$OUT/p" "$OUT/r"
cp -R p/card "$OUT/p/card"
cp -R r/wrapped/v3 "$OUT/r/wrapped"
cp -R r/lounge "$OUT/r/lounge"
: >"$OUT/gnowork.toml"

find "$OUT" -type f \( -name '*.gno' -o -name 'gnomod.toml' \) -exec sed -i.bak \
	-e "s#nym-realmwrapped001/card/v0#$ADDR/card/v0#g" \
	-e "s#nym-realmwrapped001/wrapped/v3#$ADDR/wrapped/v1#g" \
	-e "s#nym-realmwrapped001/lounge#$ADDR/lounge/v1#g" {} +
find "$OUT" -name '*.bak' -delete

if grep -rn 'nym-realmwrapped001' "$OUT"; then
	echo "mainnet.sh: an Onyx path is left" >&2
	exit 1
fi

# From inside $OUT, so its gnowork.toml is the workspace and the imports resolve to these copies.
(
	cd "$OUT"
	"$GNO" fmt -w ./p/card ./r/wrapped ./r/lounge
	"$GNO" lint ./p/card ./r/wrapped ./r/lounge
	"$GNO" test ./p/card ./r/wrapped ./r/lounge
)
echo "mainnet.sh: $OUT is ready"
