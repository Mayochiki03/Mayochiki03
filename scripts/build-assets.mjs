// Builds the static SVG tiles into assets/ from profile.config.mjs.
// Usage: node scripts/build-assets.mjs

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { profile } from '../profile.config.mjs';
import { C, F, FM, W, esc, tw, wrap, open, card, chip, chipFlow } from './svg-kit.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'assets');
mkdirSync(outDir, { recursive: true });

function save(name, svg) {
  writeFileSync(join(outDir, name), svg + '\n');
}

const BOTTOM = 10; // transparent gap under each tile so stacked images keep a 10px rhythm

// ---------- hero ----------
{
  const h = 222;
  let s = open(W, h + BOTTOM, `${profile.name}. ${profile.tagline.join(' ')}`);
  s += card(0, 0, W, h, C.hero);
  s += `<circle cx="30" cy="26" r="5" fill="#ff5f56"/><circle cx="48" cy="26" r="5" fill="#ffbd2e"/><circle cx="66" cy="26" r="5" fill="#27c93f"/>`;
  s += `<text x="28" y="62" font-family="${FM}" font-size="12" fill="${C.muted}">$ whoami</text>`;
  s += `<text x="28" y="102" font-family="${F}" font-size="34" font-weight="700" fill="${C.text}">${esc(profile.name)}</text>`;
  s += `<text x="28" y="132" font-family="${F}" font-size="17" fill="${C.sub}">${esc(profile.tagline[0])}</text>`;
  s += `<text x="28" y="156" font-family="${F}" font-size="17" fill="${C.text}">${esc(profile.tagline[1])}` +
    `<tspan font-family="${FM}" fill="${C.g4}">_<animate attributeName="fill-opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1.1s" repeatCount="indefinite"/></tspan></text>`;
  let x = 28;
  for (const label of profile.chips) {
    const c = chip(label, 'neutral');
    s += `<g transform="translate(${x} 176)">${c.svg}</g>`;
    x += c.w + 8;
  }
  s += '</svg>';
  save('hero.svg', s);
}

// ---------- now building ----------
{
  const n = profile.now.length;
  const gap = 10;
  const tileW = Math.floor((W - gap * (n - 1)) / n);
  const inner = tileW - 40;
  const blocks = profile.now.map((t) => wrap(t.text, inner, 13));
  const maxLines = Math.max(...blocks.map((b) => b.length));
  const h = 78 + 18 * maxLines + 10;
  let s = open(W, h + BOTTOM, 'What I am working on now');
  profile.now.forEach((t, i) => {
    const x = i * (tileW + gap);
    const w = i === n - 1 ? W - x : tileW;
    s += card(x, 0, w, h);
    s += `<circle cx="${x + 24}" cy="24" r="3.5" fill="${t.dot}"/>`;
    s += `<text x="${x + 34}" y="28" font-family="${F}" font-size="12" fill="${C.muted}">${esc(t.label)}</text>`;
    s += `<text x="${x + 20}" y="58" font-family="${F}" font-size="17" font-weight="600" fill="${C.text}">${esc(t.title)}</text>`;
    blocks[i].forEach((line, li) => {
      s += `<text x="${x + 20}" y="${80 + li * 18}" font-family="${F}" font-size="13" fill="${C.sub}">${esc(line)}</text>`;
    });
  });
  s += '</svg>';
  save('now.svg', s);
}

// ---------- skills (2 x 2 tiles) ----------
{
  const gap = 10;
  const tileW = Math.floor((W - gap) / 2);
  const inner = tileW - 40;
  const flows = profile.skills.map((t) => chipFlow(t.groups, 20, 46, inner));
  const rows = [];
  for (let i = 0; i < profile.skills.length; i += 2) {
    const hs = [flows[i].height, flows[i + 1] ? flows[i + 1].height : 0];
    rows.push(46 + Math.max(...hs) + 18);
  }
  const total = rows.reduce((a, b) => a + b, 0) + gap * (rows.length - 1);
  let s = open(W, total + BOTTOM, 'Skills grouped by Build, Run, AI and IoT, and Tools');
  let y = 0;
  rows.forEach((rh, ri) => {
    for (let c = 0; c < 2; c++) {
      const idx = ri * 2 + c;
      if (!profile.skills[idx]) continue;
      const x = c * (tileW + gap);
      const w = c === 1 ? W - x : tileW;
      s += card(x, y, w, rh);
      s += `<text x="${x + 20}" y="${y + 28}" font-family="${F}" font-size="12" fill="${C.muted}">${esc(profile.skills[idx].title)}</text>`;
      s += `<g transform="translate(${x} ${y})">${flows[idx].svg}</g>`;
    }
    y += rh + gap;
  });
  s += '</svg>';
  save('skills.svg', s);
}

// ---------- public projects (one svg per tile, so each can be a link) ----------
profile.projects.forEach((p, i) => {
  const pad = 5;
  const tileW = 360 - pad * 2;
  const lines = wrap(p.text, tileW - 40, 13);
  const h = 82 + 18 * lines.length + 40;
  let s = open(360, h + BOTTOM, `Public project ${p.name}. ${p.text}`);
  s += card(pad, 0, tileW, h);
  s += `<text x="${pad + 20}" y="28" font-family="${F}" font-size="12" fill="${C.muted}">Public</text>`;
  s += `<text x="${pad + 20}" y="56" font-family="${F}" font-size="17" font-weight="600" fill="${C.link}">${esc(p.name)}</text>`;
  lines.forEach((line, li) => {
    s += `<text x="${pad + 20}" y="${80 + li * 18}" font-family="${F}" font-size="13" fill="${C.sub}">${esc(line)}</text>`;
  });
  const c = chip(p.lang, 'neutral');
  s += `<g transform="translate(${pad + 20} ${h - 38})">${c.svg}</g>`;
  s += '</svg>';
  save(`project-${i + 1}.svg`, s);
});

// ---------- private work ----------
{
  const rowH = 36;
  const h = 46 + rowH * profile.private.length + 4;
  let s = open(W, h + BOTTOM, 'Private work, names withheld');
  s += card(0, 0, W, h);
  s += `<text x="20" y="28" font-family="${F}" font-size="12" fill="${C.muted}">Private work, names withheld</text>`;
  profile.private.forEach((t, i) => {
    const y = 40 + i * rowH;
    s += `<line x1="20" y1="${y}" x2="${W - 20}" y2="${y}" stroke="${C.line}"/>`;
    const iy = y + 11;
    s += `<rect x="22" y="${iy + 5}" width="13" height="10" rx="2" fill="${C.muted}"/>`;
    s += `<path d="M25 ${iy + 5} v-2.5 a3.5 3.5 0 0 1 7 0 v2.5" fill="none" stroke="${C.muted}" stroke-width="1.8"/>`;
    s += `<text x="48" y="${y + 23}" font-family="${F}" font-size="13.5" fill="${C.text}">${esc(t)}</text>`;
  });
  s += '</svg>';
  save('private.svg', s);
}

// ---------- link pills ----------
for (const l of profile.links) {
  const w = Math.ceil(tw(l.label, 13) + 40);
  let s = open(w + 8, 36, l.label);
  s += `<rect x="0.5" y="0.5" width="${w - 1}" height="33" rx="17" fill="${C.tile}" stroke="${C.line}"/>`;
  s += `<text x="${w / 2}" y="21" text-anchor="middle" font-family="${F}" font-size="13" fill="${C.text}">${esc(l.label)}</text>`;
  s += '</svg>';
  save(l.file, s);
}

console.log('assets written to', outDir);
