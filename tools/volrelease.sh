#!/bin/bash
# volrelease.sh -- upload BLK_format disk images to their GitHub releases.
#
# Each disk has its own release, tag vol-NAME, whose download is NAME.zip
# (NAME.BLK zipped: a 5 MB disk is usually a few hundred KB). Uploading
# again replaces the old zip, so GitHub keeps only the newest copy of each
# disk. Upload only the disks that changed, after updating the extracted
# files and MANIFEST_SHA256.txt (tools/extract_all.py BLK_format .) and
# committing those.
#
#     tools/volrelease.sh BASIC TOOLS    upload BLK_format/BASIC.BLK and TOOLS.BLK
#     tools/volrelease.sh --all          upload every BLK_format/*.BLK
#
# Needs zip and the GitHub CLI (gh), logged in with push access.
set -e
cd "$(dirname "$0")/.."
REPO=Bio-Printer/UCSD-Pascal-Volumes
if [ "$1" = "--all" ]; then
    set -- $(ls BLK_format/*.BLK | sed 's#BLK_format/##; s#\.BLK$##')
fi
[ $# -gt 0 ] || { echo "usage: tools/volrelease.sh NAME ... | --all"; exit 1; }
tmpd=$(mktemp -d)
trap 'rm -rf "$tmpd"' EXIT
for name in "$@"; do
    [ -f "BLK_format/$name.BLK" ] || { echo "volrelease: no BLK_format/$name.BLK"; exit 1; }
    (cd BLK_format && zip -q -9 -X "$tmpd/$name.zip" "$name.BLK")
    sum=$(sha256sum "BLK_format/$name.BLK" | cut -c1-64)
    notes="Disk image $name.BLK (zipped). SHA-256 of $name.BLK: $sum"
    if gh release view "vol-$name" -R $REPO >/dev/null 2>&1; then
        gh release upload "vol-$name" "$tmpd/$name.zip" --clobber -R $REPO
        gh release edit "vol-$name" --notes "$notes" -R $REPO >/dev/null
    else
        gh release create "vol-$name" "$tmpd/$name.zip" --title "Disk $name" --notes "$notes" -R $REPO
    fi
    echo "vol-$name: BLK_format/$name.BLK uploaded"
done
