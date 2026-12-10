/**
 * Lightweight SVG images for the sample data: handwritten-style signatures
 * and placeholder document scans. SVG keeps each image to ~1–2 KB, so the
 * large sample database stays small and loads quickly. Real uploads and
 * signatures drawn in the app are still stored as the actual files/PNGs.
 */

/** Small deterministic PRNG so every reset produces the same images */
export function seededRandom(seedText: string) {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r1 = (n: number) => Math.round(n * 10) / 10;

/** A flowing, loop-heavy stroke that reads as a handwritten signature. */
export function makeSignatureSvg(name: string): string {
  const rand = seededRandom(name);
  const parts = name.split(/\s+/).filter(Boolean).slice(0, 2);
  let x = 30;
  let d = '';
  parts.forEach((part, pi) => {
    let y = 120 + (rand() - 0.5) * 16;
    d += `M${r1(x)} ${r1(y)} C${r1(x + 10)} ${r1(y - 90)} ${r1(x + 40)} ${r1(y - 80)} ${r1(x + 22)} ${r1(y + 6)} `;
    x += 26;
    for (let i = 0; i < Math.min(part.length, 8); i++) {
      const w = 15 + rand() * 13;
      const up = 22 + rand() * 32;
      const ny = y + (rand() - 0.5) * 8;
      d += `C${r1(x + w * 0.2)} ${r1(y - up)} ${r1(x + w * 0.9)} ${r1(y - up * 0.6)} ${r1(x + w)} ${r1(ny)} `;
      x += w;
      y += (rand() - 0.5) * 6;
    }
    if (pi === parts.length - 1) {
      d += `C${r1(x + 30)} ${r1(y + 20)} ${r1(x + 60)} ${r1(y - 10)} ${r1(Math.min(x + 100, 580))} ${r1(y - 22)} `;
    }
    x += 26;
  });
  const swash = `M45 160 C200 ${r1(150 + rand() * 10)} 360 172 ${r1(Math.min(x, 560))} 150`;
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 200" width="600" height="200">` +
      `<rect width="600" height="200" fill="#fff"/>` +
      `<g fill="none" stroke="#0f1d3a" stroke-linecap="round" stroke-linejoin="round">` +
      `<path d="${d.trim()}" stroke-width="2.6"/><path d="${swash}" stroke-width="1.8"/></g></svg>`
  );
}

export type SampleDocKind = 'passport' | 'photo' | 'certificate' | 'medical' | 'pan' | 'bank';

/** A scan-like placeholder for an uploaded supporting document. */
export function makeDocumentSvg(opts: {
  kind: SampleDocKind;
  title: string;
  rows: [string, string][];
  footer?: string[];
}): string {
  const { kind, title, rows, footer = [] } = opts;
  if (kind === 'photo') {
    return svgUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 450" width="350" height="450">` +
        `<rect width="350" height="450" fill="#ffffff"/><rect x="8" y="8" width="334" height="434" fill="#e9eef3" stroke="#c9cfd6"/>` +
        `<circle cx="175" cy="180" r="78" fill="#8b97a3"/><ellipse cx="175" cy="440" rx="150" ry="140" fill="#8b97a3"/>` +
        `<text x="175" y="40" font-family="monospace" font-size="11" text-anchor="middle" fill="#746e62">SAMPLE PHOTO · MOCK DATA</text></svg>`
    );
  }
  const paper = kind === 'passport' ? '#e8eee4' : kind === 'pan' ? '#e7eef6' : '#fbfaf6';
  const left = kind === 'passport' ? 190 : 32;
  const rowSvg = rows
    .map(
      ([k, v], i) =>
        `<text x="${left}" y="${118 + i * 44}" font-family="monospace" font-size="11" fill="#746e62">${esc(k.toUpperCase())}</text>` +
        `<text x="${left}" y="${138 + i * 44}" font-family="monospace" font-size="16" fill="#1d1c19">${esc(v)}</text>`
    )
    .join('');
  const photo =
    kind === 'passport'
      ? `<rect x="32" y="100" width="130" height="165" fill="#c9d2c4"/><circle cx="97" cy="160" r="36" fill="#8f9a8b"/><rect x="50" y="205" width="94" height="60" fill="#8f9a8b"/>`
      : '';
  const foot = footer
    .map((line, i) => `<text x="32" y="${380 + i * 26}" font-family="monospace" font-size="15" fill="#1d1c19">${esc(line)}</text>`)
    .join('');
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440" width="640" height="440">` +
      `<rect width="640" height="440" fill="${paper}"/><rect x="10" y="10" width="620" height="420" fill="none" stroke="#b9b3a5" stroke-width="2"/>` +
      `<text x="32" y="52" font-family="Georgia, serif" font-size="20" font-weight="600" fill="#1d1c19">${esc(title.toUpperCase())}</text>` +
      `<text x="32" y="74" font-family="monospace" font-size="11" fill="#9c3b2e">SAMPLE DOCUMENT · MOCK DATA · NOT A REAL DOCUMENT</text>` +
      photo +
      rowSvg +
      foot +
      `</svg>`
  );
}
