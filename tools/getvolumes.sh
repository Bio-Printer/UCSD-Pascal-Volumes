#!/bin/bash
# getvolumes.sh -- download the BLK_format disk images from their GitHub
# releases (tag vol-NAME, file NAME.zip) and unpack them into BLK_format/,
# then check each against MANIFEST_SHA256.txt.
#
#     tools/getvolumes.sh                every disk listed in MANIFEST_SHA256.txt
#     tools/getvolumes.sh BASIC TOOLS    just these
#
# Needs curl, unzip and sha256sum; no login (the repository is public).
# A disk that is already present and matches the manifest is not downloaded again.
set -e
cd "$(dirname "$0")/.."
URL=${VOLUMES_URL:-https://github.com/Bio-Printer/UCSD-Pascal-Volumes/releases/download}
if [ $# -gt 0 ]; then VOLS="$*"
else VOLS=$(sed -n 's#^[0-9a-f]\{64\}  BLK_format/\(.*\)\.BLK$#\1#p' MANIFEST_SHA256.txt); fi
mkdir -p BLK_format
bad=0
for name in $VOLS; do
    want=$(grep "  BLK_format/$name\.BLK\$" MANIFEST_SHA256.txt | cut -c1-64)
    if [ -n "$want" ] && [ -f "BLK_format/$name.BLK" ] && \
       [ "$(sha256sum "BLK_format/$name.BLK" | cut -c1-64)" = "$want" ]; then
        echo "BLK_format/$name.BLK: already up to date"; continue
    fi
    tmp=$(mktemp)
    curl -fsSL -o "$tmp" "$URL/vol-$name/$name.zip"
    unzip -q -o "$tmp" "$name.BLK" -d BLK_format
    rm -f "$tmp"
    if [ -z "$want" ]; then
        echo "BLK_format/$name.BLK: downloaded (not in MANIFEST_SHA256.txt)"
    elif [ "$(sha256sum "BLK_format/$name.BLK" | cut -c1-64)" = "$want" ]; then
        echo "BLK_format/$name.BLK: downloaded, matches the manifest"
    else
        echo "BLK_format/$name.BLK: downloaded, DOES NOT MATCH the manifest"; bad=1
    fi
done
exit $bad
