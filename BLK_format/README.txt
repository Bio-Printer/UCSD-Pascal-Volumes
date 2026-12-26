The .BLK disk images are not stored in the repository: each one is a release
download (tag vol-NAME, file NAME.zip holding NAME.BLK) on
https://github.com/Bio-Printer/UCSD-Pascal-Volumes/releases

    tools/getvolumes.sh              download every disk into this folder
    tools/getvolumes.sh BASIC TOOLS  download just these
    python tools/getvolumes.py       the same on Windows (needs only Python)
    tools/volrelease.sh BASIC        upload a changed disk (replaces its old copy)

getvolumes.sh checks every disk against MANIFEST_SHA256.txt.
