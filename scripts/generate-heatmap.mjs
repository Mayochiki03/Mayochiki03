// Writes assets/heatmap.svg from the GitHub GraphQL contribution calendar.
//   node scripts/generate-heatmap.mjs          (needs GH_TOKEN and GH_LOGIN)
//   node scripts/generate-heatmap.mjs --demo   (offline preview with sample data)

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHeatmap } from './heatmap-svg.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = join(root, 'assets', 'heatmap.svg');
mkdirSync(dirname(outFile), { recursive: true });

function demoData(endISO = '2026-12-02', targetTotal = 335) {
  let a = 7;
  const rnd = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const end = new Date(endISO + 'T00:00:00Z');
  const start = new Date(end.getTime() - 364 * 86400000);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());
  const days = [];
  for (let d = new Date(start); d <= end; d = new Date(d.getTime() + 86400000)) {
    const t = (d - start) / (end - start);
    let p = t < 0.62 ? 0.09 : t < 0.8 ? 0.26 : 0.68;
    const wd = d.getUTCDay();
    if (wd === 0 || wd === 6) p *= 0.35;
    const count = rnd() < p ? Math.ceil(rnd() * (t > 0.8 ? 9 : 4)) : 0;
    days.push({ count, date: d.toISOString().slice(0, 10), weekday: wd });
  }
  const sum = () => days.reduce((n, x) => n + x.count, 0);
  const k = targetTotal / sum();
  for (const x of days) if (x.count) x.count = Math.max(1, Math.round(x.count * k));
  let guard = 0;
  while (sum() !== targetTotal && guard++ < 5000) {
    const diff = targetTotal - sum();
    const pick = days.filter((x) => x.count > 1 || diff > 0).sort((p, q) => q.count - p.count)[0];
    pick.count += diff > 0 ? 1 : -1;
  }
  const weeks = [];
  for (const d of days) {
    if (d.weekday === 0 || !weeks.length) weeks.push({ days: [] });
    weeks[weeks.length - 1].days.push(d);
  }
  return { total: sum(), weeks, includesPrivate: true, footnote: 'Preview data, replaced on the first update' };
}

async function liveData() {
  const token = process.env.GH_TOKEN;
  const login = process.env.GH_LOGIN;
  if (!token || !login) throw new Error('GH_TOKEN and GH_LOGIN are required (or pass --demo).');
  const query = `query($login:String!){user(login:$login){contributionsCollection{restrictedContributionsCount contributionCalendar{totalContributions weeks{contributionDays{contributionCount date weekday}}}}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-assets' },
    body: JSON.stringify({ query, variables: { login } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors || !json.data?.user) {
    throw new Error('GitHub API error: ' + JSON.stringify(json.errors || json).slice(0, 300));
  }
  const col = json.data.user.contributionsCollection;
  const cal = col.contributionCalendar;
  return {
    total: cal.totalContributions,
    weeks: cal.weeks.map((w) => ({
      days: w.contributionDays.map((d) => ({ count: d.contributionCount, date: d.date, weekday: d.weekday })),
    })),
    includesPrivate: col.restrictedContributionsCount > 0,
    footnote: 'Updated ' + new Date().toISOString().slice(0, 10),
  };
}

const data = process.argv.includes('--demo') ? demoData() : await liveData();
writeFileSync(outFile, renderHeatmap(data) + '\n');
console.log(`heatmap written: ${data.total} contributions, ${data.weeks.length} weeks`);
