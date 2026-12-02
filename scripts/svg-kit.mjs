// Shared helpers for the profile SVG tiles (dark theme, no external fonts).

export const W = 720; // native width of the profile README column

export const F = "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
export const FM = "ui-monospace, SFMono-Regular, Consolas, Menlo, monospace";

export const C = {
  tile: '#161b22',
  hero: '#0b0f19',
  line: '#30363d',
  text: '#e6edf3',
  sub: '#9da7b3',
  muted: '#7d8590',
  link: '#58a6ff',
  empty: '#1f2733',
  g1: '#0e4429',
  g2: '#006d32',
  g3: '#26a641',
  g4: '#39d353',
};

// Chip colour tones: dark tinted background + light text of the same hue.
export const TONES = {
  blue: { bg: '#1c3552', fg: '#79c0ff' },
  violet: { bg: '#2b2250', fg: '#d2a8ff' },
  green: { bg: '#183828', fg: '#7ee787' },
  orange: { bg: '#4a2a14', fg: '#ffa657' },
  aqua: { bg: '#10393c', fg: '#76e4e0' },
  magenta: { bg: '#4a1f3a', fg: '#ff9bd2' },
  yellow: { bg: '#3d3512', fg: '#e3c765' },
  neutral: { bg: '#262c36', fg: '#c9d1d9' },
};

export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Rough text-width estimate (px) for sans-serif fonts, used to size chips and wrap lines.
export function tw(s, size) {
  let w = 0;
  for (const ch of String(s)) {
    if (ch === ' ') w += 0.3;
    else if ("ilI.,'|!:;1ftj".includes(ch)) w += 0.3;
    else if ('mwMW'.includes(ch)) w += 0.86;
    else if (ch >= 'A' && ch <= 'Z') w += 0.66;
    else w += 0.55;
  }
  return w * size;
}

export function wrap(text, maxW, size) {
  const lines = [];
  let cur = '';
  for (const word of String(text).split(' ')) {
    const t = cur ? cur + ' ' + word : word;
    if (tw(t, size) > maxW && cur) {
      lines.push(cur);
      cur = word;
    } else {
      cur = t;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export function open(w, h, title) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" ` +
    `role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>`
  );
}

export function card(x, y, w, h, fill = C.tile) {
  return `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="14" fill="${fill}" stroke="${C.line}"/>`;
}

export function chip(label, tone) {
  const t = TONES[tone];
  const w = Math.ceil(tw(label, 12) + 18);
  return {
    w,
    svg:
      `<rect width="${w}" height="24" rx="6" fill="${t.bg}"/>` +
      `<text x="${w / 2}" y="16" text-anchor="middle" font-family="${F}" font-size="12" fill="${t.fg}">${esc(label)}</text>`,
  };
}

// Lay chips out in rows. Each group starts on a new line. Returns svg + total height.
export function chipFlow(groups, x0, y0, maxW) {
  let x = x0;
  let y = y0;
  let out = '';
  groups.forEach((g, gi) => {
    if (gi > 0) {
      x = x0;
      y += 34;
    }
    for (const label of g.items) {
      const c = chip(label, g.tone);
      if (x + c.w > x0 + maxW && x > x0) {
        x = x0;
        y += 30;
      }
      out += `<g transform="translate(${x} ${y})">${c.svg}</g>`;
      x += c.w + 6;
    }
  });
  return { svg: out, height: y - y0 + 24 };
}
