#!/bin/sh
# Package app/ as a signed .wgt and install + open it on the TV over Wi-Fi.
#   sh tools/deploy.sh            (TV at 192.168.1.6; set TV=ip:26101 to override)
# Needs: Tizen Studio CLI in ~/tizen-studio, Rosetta, developer mode on the TV with this Mac's IP,
# and the "Lounge" security profile (author cert in ~/tizen-studio-data/keystore/author).
set -e
cd "$(dirname "$0")/.."
TV="${TV:-192.168.1.6:26101}"
T="$HOME/tizen-studio/tools/ide/bin/tizen"
SDB="$HOME/tizen-studio/tools/sdb"
$SDB connect "$TV" >/dev/null
rm -rf build && mkdir -p build/src && cp -R app/. build/src/
$T package -t wgt -s Lounge -- build/src | grep -E "Package File|ERROR|rror" || true
$T install -n Lounge.wgt -s "$TV" -- build/src | grep -E "install completed|successfully|rror|fail" || true
$T run -p LoungeHom1.Lounge -s "$TV" | grep -E "launched|rror" || true
