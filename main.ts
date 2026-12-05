// Entry for make.fun's "Sum up 4 December's world news in one image" (news-image-20261204).
// The picture is drawn ahead of time from layout/map.html (rendered by render.sh) and committed as entry.png;
// this program, Node 22 standard library only, copies it to /output/entry.png (MAKEFUN_OUTPUT_DIR outside the grader).
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const source = new URL('./entry.png', import.meta.url);
const target = join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'entry.png');
if (!existsSync(source)) {
  console.error('entry.png is missing: run ./render.sh first');
  process.exit(1);
}
copyFileSync(source, target);

// The output must be the committed picture, byte for byte, so every run gives the same file.
const bytes = readFileSync(source);
if (!bytes.equals(readFileSync(target))) {
  console.error(`copy to ${target} does not match entry.png`);
  process.exit(1);
}

// Warn locally when the committed picture breaks a gate limit (1 MiB, 1024x1024, PNG or JPEG).
const size = imageSize(bytes);
if (bytes.length > 1048576) console.error(`entry.png is ${bytes.length} bytes, over the 1 MiB cap`);
if (!size) console.error('entry.png is neither a PNG nor a JPEG');
else if (size.w > 1024 || size.h > 1024) console.error(`entry.png is ${size.w}x${size.h}, over 1024x1024`);

function imageSize(b: Buffer): { w: number; h: number } | null {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47 && b.toString('latin1', 12, 16) === 'IHDR') {
    return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  }
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < b.length && b[i] === 0xff) {
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
    if (m === 0xd9 || m === 0xda) return null;
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}
