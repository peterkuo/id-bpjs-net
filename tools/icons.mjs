// Custom minimalist salary-split bar icon for id-bpjs-net (#f5f3ec/#d99b38/#8ec7b7 on #1f5c4d).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, rx, ry, rw, rh, rad) {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  const cx = Math.max(rx + rad, Math.min(rx + rw - rad, x));
  const cy = Math.max(ry + rad, Math.min(ry + rh - rad, y));
  return Math.hypot(x - cx, y - cy) <= rad;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const pad = n * 0.16;
  const barW = n - pad * 2;
  const barH = n * 0.135;
  const r = barH * 0.38;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      let color = 0x1f5c4d; // Deep emerald-teal background

      // Top bar: Gross / Net take-home (cream)
      if (inRoundedRect(u, v, pad, n * 0.25, barW, barH, r)) {
        color = u < pad + barW * 0.72 ? 0xf5f3ec : 0xd99b38;
      }
      // Middle bar: Employee BPJS split (warm amber + cream)
      else if (inRoundedRect(u, v, pad, n * 0.44, barW * 0.82, barH, r)) {
        color = u < pad + barW * 0.56 ? 0xf5f3ec : 0x8ec7b7;
      }
      // Bottom bar: Employer BPJS split (mist teal + amber)
      else if (inRoundedRect(u, v, pad, n * 0.63, barW * 0.66, barH, r)) {
        color = u < pad + barW * 0.42 ? 0x8ec7b7 : 0xd99b38;
      }

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
