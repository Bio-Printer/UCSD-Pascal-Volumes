#!/usr/bin/env python3
"""getvolumes.py -- download the BLK_format disk images from their GitHub
releases (tag vol-NAME, file NAME.zip) into BLK_format/ and check each one
against MANIFEST_SHA256.txt.  The same as tools/getvolumes.sh, for Windows
(or anywhere with Python 3 and no bash); needs nothing but Python itself.

    python tools/getvolumes.py                every disk in MANIFEST_SHA256.txt
    python tools/getvolumes.py BASIC TOOLS    just these

A disk already present and matching the manifest is not downloaded again.
Exit status 1 if a disk does not match the manifest or cannot be downloaded."""
import hashlib, io, os, re, sys, urllib.request, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = os.environ.get('VOLUMES_URL',
                     'https://github.com/Bio-Printer/UCSD-Pascal-Volumes/releases/download')

def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()

def main(names):
    manifest = {}
    with open(os.path.join(ROOT, 'MANIFEST_SHA256.txt')) as f:
        for line in f:
            m = re.match(r'([0-9a-f]{64})  BLK_format/(.+)\.BLK$', line.rstrip('\r\n'))
            if m:
                manifest[m.group(2)] = m.group(1)
    blk = os.path.join(ROOT, 'BLK_format')
    os.makedirs(blk, exist_ok=True)
    bad = 0
    for name in names or list(manifest):
        path = os.path.join(blk, name + '.BLK')
        want = manifest.get(name)
        if want and os.path.isfile(path) and sha256(path) == want:
            print('BLK_format/%s.BLK: already up to date' % name)
            continue
        try:
            with urllib.request.urlopen('%s/vol-%s/%s.zip' % (URL, name, name)) as r:
                data = r.read()
            with zipfile.ZipFile(io.BytesIO(data)) as z, open(path, 'wb') as out:
                out.write(z.read(name + '.BLK'))
        except Exception as e:
            print('BLK_format/%s.BLK: download failed: %s' % (name, e))
            bad = 1
            continue
        if not want:
            print('BLK_format/%s.BLK: downloaded (not in MANIFEST_SHA256.txt)' % name)
        elif sha256(path) == want:
            print('BLK_format/%s.BLK: downloaded, matches the manifest' % name)
        else:
            print('BLK_format/%s.BLK: downloaded, DOES NOT MATCH the manifest' % name)
            bad = 1
    return bad

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
