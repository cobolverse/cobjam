// SPDX-License-Identifier: MIT
// The smallest .zip that unzips: files stored, not compressed. Used by the
// site's build for the starter kit and by the page for your own version of it.
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
const crc32 = bytes => { let c = 0xffffffff; for (const b of bytes) c = TABLE[(c ^ b) & 255] ^ (c >>> 8); return ~c >>> 0; };

// files: { 'folder/name': string | Uint8Array }
export function zip(files) {
  const parts = [], index = []; let at = 0;
  for (const [name, content] of Object.entries(files)) {
    const path = new TextEncoder().encode(name), data = typeof content === 'string' ? new TextEncoder().encode(content) : content, crc = crc32(data);
    // version 2.0, UTF-8 names, stored, 1 January 2026, crc, sizes
    const common = v => { v(0x0800, 2); v(0, 2); v(0, 2); v((46 << 9) | (1 << 5) | 1, 2); v(crc, 4); v(data.length, 4); v(data.length, 4); v(path.length, 2); v(0, 2); };
    const head = record(v => { v(0x04034b50, 4); v(20, 2); common(v); });
    index.push(record(v => { v(0x02014b50, 4); v(20, 2); v(20, 2); common(v); v(0, 2); v(0, 2); v(0, 2); v(0, 4); v(at, 4); }), path);
    parts.push(head, path, data); at += head.length + path.length + data.length;
  }
  const size = index.reduce((a, b) => a + b.length, 0), n = Object.keys(files).length;
  const end = record(v => { v(0x06054b50, 4); v(0, 2); v(0, 2); v(n, 2); v(n, 2); v(size, 4); v(at, 4); v(0, 2); });
  const out = new Uint8Array(at + size + end.length); let to = 0;
  for (const p of [...parts, ...index, end]) { out.set(p, to); to += p.length; }
  return out;
}
function record(write) {
  const bytes = [];
  write((value, n) => { for (let i = 0; i < n; i++) bytes.push((value >>> (8 * i)) & 255); });
  return Uint8Array.from(bytes);
}
