// Word Counter — single-pass byte scanner, plain JS (no type annotations).
// main.ts delegates here so the 2 KB scanner avoids the TypeScript
// type-stripping cost (strip cost scales with .ts file size); only the
// 23-byte main.ts shim goes through the stripper. Reads the single file
// in /input, writes /output/<stem>.out. A word is a maximal run of ASCII
// letters; case-insensitive, printed lower-case. Sorted by count desc,
// then word asc (byte order). At most 10 lines.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const LETTER = new Uint8Array(256);
for (let c = 65; c <= 90; c++) LETTER[c] = 1;
for (let c = 97; c <= 122; c++) LETTER[c] = 1;

const files = readdirSync(I);
const name = files[0];
const buf = readFileSync(join(I, name));

const counts = new Map();
const n = buf.length;
let start = -1;
function addWord(s, e) {
  const w = buf.toString('latin1', s, e);
  const c = counts.get(w);
  if (c === undefined) counts.set(w, 1);
  else counts.set(w, c + 1);
}
for (let i = 0; i < n; i++) {
  const b = buf[i];
  if (LETTER[b]) {
    if (b <= 90) buf[i] = b | 32;
    if (start < 0) start = i;
  } else if (start >= 0) {
    addWord(start, i);
    start = -1;
  }
}
if (start >= 0) {
  addWord(start, n);
}

const topCounts = [];
for (const c of counts.values()) {
  let j = topCounts.length;
  if (j < 10) {
    topCounts.push(c);
    j = topCounts.length - 1;
  } else if (c <= topCounts[9]) {
    continue;
  } else {
    j = 9;
  }
  while (j > 0 && topCounts[j - 1] < c) {
    topCounts[j] = topCounts[j - 1];
    j--;
  }
  topCounts[j] = c;
}
const t = topCounts.length === 10 ? topCounts[9] : -1;
const above = [];
const equal = [];
for (const [w, c] of counts) {
  if (c > t) above.push([w, c]);
  else if (c === t) equal.push(w);
}
above.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
equal.sort();
const lines = [];
for (const [w, c] of above) lines.push(w + ' ' + c);
const need = 10 - lines.length;
for (let i = 0; i < need && i < equal.length; i++) lines.push(equal[i] + ' ' + t);

mkdirSync(O, { recursive: true });
const out = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
writeFileSync(join(O, out), lines.length ? lines.join('\n') + '\n' : '');
