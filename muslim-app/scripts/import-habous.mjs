// Maintainer tool. The mobile and web bundles never import this script.
import { createHash } from 'node:crypto';
import { readFile, writeFile, rename } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import habousFormat from '../app/services/habousFeedFormat.js';

const home = 'https://www.habous.gov.ma/';
const output = fileURLToPath(new URL('../app/data/habousTimes.json', import.meta.url));
const args = process.argv.slice(2);
const localDir = args[0] === '--local-dir' ? args[1] : null;
if (args.length && !(args.length === 2 && localDir)) {
  throw new Error('Usage: node scripts/import-habous.mjs [--local-dir DIRECTORY]');
}

async function load(url) {
  if (localDir) {
    return readFile(join(localDir, url === home ? 'home.html' : basename(new URL(url).pathname)));
  }
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
  return Buffer.from(await response.arrayBuffer());
}

const page = (await load(home)).toString('utf8');
const sources = habousFormat.parseHabousIndex(page);

let bundle;
try {
  bundle = JSON.parse(await readFile(output, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  bundle = { timeZone: 'UTC', timeBasis: 'UTC', sources: {}, cities: {} };
}
if (bundle.timeBasis !== 'UTC' || bundle.timeZone !== 'UTC') throw new Error('Unexpected bundle time basis');

for (const descriptor of sources) {
  const { month, version } = descriptor;
  const url = new URL(`data/horaires-${month}.js?v=${version}`, home).href;
  const bytes = await load(url);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const parsed = habousFormat.parseHabousMonth(bytes.toString('utf8'), descriptor, sha256);
  let cityDays = 0;
  for (const [name, days] of Object.entries(parsed.cities)) {
    const entry = bundle.cities[name] ??= { sourceUrl: home, days: {} };
    Object.assign(entry.days, days);
    cityDays += Object.keys(days).length;
    entry.days = Object.fromEntries(Object.entries(entry.days).sort(([a], [b]) => a.localeCompare(b)));
  }
  bundle.sources[month] = { url, sha256 };
  console.log(`${month}: validated ${cityDays} city-days against Habous (${version})`);
}

const json = JSON.stringify(bundle, null, 2).replace(
  /\[\s*("[0-2]\d:[0-5]\d",\s*){5}"[0-2]\d:[0-5]\d"\s*\]/g,
  row => JSON.stringify(JSON.parse(row))
);
const temp = output + '.' + process.pid + '.tmp';
await writeFile(temp, json + '\n', { flag: 'wx' });
await rename(temp, output);
