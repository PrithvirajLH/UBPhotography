// pw.mjs - locates Playwright 1.66.0 in the npx cache (fetched by `npx -y playwright@1.66.0 --version`; no project install,
// no browser install by these tools). Set PW_MODULE to a playwright package folder to override.
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const find = () => {
  if (process.env.PW_MODULE) return process.env.PW_MODULE;
  const base = join(process.env.LOCALAPPDATA || '', 'npm-cache', '_npx');
  const hits = (existsSync(base) ? readdirSync(base) : []).map((d) => join(base, d, 'node_modules', 'playwright')).filter((p) => existsSync(join(p, 'package.json')));
  return hits.find((p) => JSON.parse(readFileSync(join(p, 'package.json'), 'utf8')).version === '1.66.0') || hits[0];
};
const mod = await import(pathToFileURL(join(find(), 'index.mjs')).href);
export const PW = mod.default ?? mod;
export const BASE = process.env.UB_BASE || 'http://127.0.0.1:4185/';
