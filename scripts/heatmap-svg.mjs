// Renders the contribution heatmap tile as an SVG string.
// weeks: [{ days: [{ count, date: 'YYYY-MM-DD', weekday: 0..6 }] }]

import { C, F, W, esc, open, card } from './svg-kit.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function renderHeatmap({ total, weeks, includesPrivate, footnote }) {
  const padX = 24;
  const step = (W - padX * 2) / weeks.length;
  const size = step - 2.6;
  const gy = 112;
  const gridH = 7 * step;
  const h = Math.ceil(gy + gridH + 52);

  let max = 0;
  for (const w of weeks) for (const d of w.days) max = Math.max(max, d.count);
  const level = (n) => {
    if (n <= 0) return 0;
    const r = n / max;
    return r <= 0.25 ? 1 : r <= 0.5 ? 2 : r <= 0.75 ? 3 : 4;
  };
  const fills = [C.empty, C.g1, C.g2, C.g3, C.g4];

  let s = open(W, h + 10, `${total} contributions in the last 12 months`);
  s += card(0, 0, W, h);
  s += `<text x="${padX}" y="34" font-family="${F}" font-size="12" fill="${C.muted}">Contributions, last 12 months</text>`;
  s += `<text x="${padX}" y="76" font-family="${F}" font-size="38" font-weight="700" fill="${C.text}">${esc(total)}</text>`;
  if (includesPrivate) {
    s += `<text x="${W - padX}" y="74" text-anchor="end" font-family="${F}" font-size="12" fill="${C.muted}">Includes private work</text>`;
  }

  const labels = [];
  let prevMonth = -1;
  weeks.forEach((w, wi) => {
    if (!w.days.length) return;
    const m = parseInt(w.days[0].date.slice(5, 7), 10) - 1;
    if (m !== prevMonth) {
      prevMonth = m;
      labels.push({ x: padX + wi * step, m });
    }
  });
  // The first column is usually a partial month; drop it when the next label would collide with it.
  if (labels.length > 1 && labels[1].x - labels[0].x < 34) labels.shift();
  for (const l of labels) {
    s += `<text x="${l.x.toFixed(1)}" y="${gy - 8}" font-family="${F}" font-size="11" fill="${C.muted}">${MONTHS[l.m]}</text>`;
  }

  weeks.forEach((w, wi) => {
    for (const d of w.days) {
      const x = padX + wi * step;
      const y = gy + d.weekday * step;
      s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${size.toFixed(1)}" height="${size.toFixed(1)}" rx="2.5" fill="${fills[level(d.count)]}"><title>${esc(d.date)}: ${d.count}</title></rect>`;
    }
  });

  const ly = gy + gridH + 28;
  if (footnote) {
    s += `<text x="${padX}" y="${ly + 9}" font-family="${F}" font-size="11" fill="${C.muted}">${esc(footnote)}</text>`;
  }
  const right = W - padX;
  s += `<text x="${right}" y="${ly + 9}" text-anchor="end" font-family="${F}" font-size="11" fill="${C.muted}">More</text>`;
  let lx = right - 34 - 5 * 13;
  s += `<text x="${lx - 6}" y="${ly + 9}" text-anchor="end" font-family="${F}" font-size="11" fill="${C.muted}">Less</text>`;
  for (let i = 0; i < 5; i++) {
    s += `<rect x="${lx + i * 13}" y="${ly}" width="10" height="10" rx="2.5" fill="${fills[i]}"/>`;
  }
  s += '</svg>';
  return s;
}
