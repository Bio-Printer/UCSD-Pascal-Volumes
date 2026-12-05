// Cross-platform build (Node 18+, no npm packages needed).
//   node build/build.mjs
// Produces dist/Smiths_Coupon_Clipper.zip whose entries all live under
// Tmp/Smiths_Coupon_Clipper/ — extract it to C:\ and everything lands in
// C:\Tmp\Smiths_Coupon_Clipper\ — plus dist/version.json for the updater.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ZIP_ROOT = 'Tmp/Smiths_Coupon_Clipper/';
const ZIP_NAME = 'Smiths_Coupon_Clipper.zip';
const SKIP = new Set(['dist', '.vs', 'bin', 'obj', 'node_modules', '.git']);
const SKIP_FILE = /(\.user|\.log|\.pem|~)$/i;

const manifest = JSON.parse(fs.readFileSync(path.join(root, 'extension', 'manifest.json'), 'utf8'));
const version = manifest.version;

function walk(dir, rel = '') {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (SKIP.has(e.name) || SKIP_FILE.test(e.name)) continue;
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) out = out.concat(walk(path.join(dir, e.name), r));
    else out.push(r);
  }
  return out;
}

const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function dosTime(d) {
  return {
    time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
    date: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()
  };
}

function makeZip(entries) {
  const locals = [], centrals = [];
  let offset = 0;
  const { time, date } = dosTime(new Date());
  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8');
    const isDir = name.endsWith('/');
    const comp = isDir ? Buffer.alloc(0) : zlib.deflateRawSync(data, { level: 9 });
    const method = isDir ? 0 : 8;
    const crc = isDir ? 0 : crc32(data);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6);
    lh.writeUInt16LE(method, 8); lh.writeUInt16LE(time, 10); lh.writeUInt16LE(date, 12);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(isDir ? 0 : data.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26); lh.writeUInt16LE(0, 28);
    locals.push(lh, nameBuf, comp);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8);
    ch.writeUInt16LE(method, 10); ch.writeUInt16LE(time, 12); ch.writeUInt16LE(date, 14);
    ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(comp.length, 20); ch.writeUInt32LE(isDir ? 0 : data.length, 24);
    ch.writeUInt16LE(nameBuf.length, 28); ch.writeUInt32LE(isDir ? 0x10 : 0, 38); ch.writeUInt32LE(offset, 42);
    centrals.push(ch, nameBuf);
    offset += 30 + nameBuf.length + comp.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}

const files = walk(root);
const dirs = new Set(['Tmp/', ZIP_ROOT]);
files.forEach(f => {
  const parts = f.split('/');
  for (let i = 1; i < parts.length; i++) dirs.add(ZIP_ROOT + parts.slice(0, i).join('/') + '/');
});
const entries = [...dirs].sort().map(name => ({ name, data: Buffer.alloc(0) }))
  .concat(files.map(f => ({ name: ZIP_ROOT + f, data: fs.readFileSync(path.join(root, f)) })));

fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, ZIP_NAME), makeZip(entries));
fs.writeFileSync(path.join(dist, 'version.json'), JSON.stringify({
  version,
  zip: ZIP_NAME,
  built: new Date().toISOString(),
  notes: `Smith's Coupon Clipper ${version}`
}, null, 2) + '\n');
console.log(`Built dist/${ZIP_NAME} (v${version}, ${files.length} files)`);
